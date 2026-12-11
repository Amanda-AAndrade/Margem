(() => {
  'use strict';

  const PAGE = 'writing-page';
  const CONTENT = 'writing-page-content';

  function pageContent(page) {
    return page.querySelector('.' + CONTENT);
  }

  function makePage(number) {
    const page = document.createElement('section');
    page.className = PAGE;
    page.setAttribute('aria-label', 'Página ' + number);
    const content = document.createElement('div');
    content.className = CONTENT;
    content.contentEditable = 'true';
    content.spellcheck = true;
    content.setAttribute('data-placeholder', 'Comece a escrever...');
    content.setAttribute('role', 'textbox');
    content.setAttribute('aria-multiline', 'true');
    content.setAttribute('aria-label', 'Página ' + number + ' do documento');
    const footer = document.createElement('div');
    footer.className = 'writing-page-number';
    footer.contentEditable = 'false';
    footer.setAttribute('aria-hidden', 'true');
    footer.textContent = String(number);
    page.append(content, footer);
    return page;
  }

  function getBlocks(editor) {
    const pages = [...editor.querySelectorAll(':scope > .' + PAGE)];
    return pages.length
      ? pages.flatMap(page => [...pageContent(page).childNodes])
      : [...editor.childNodes];
  }

  function textNodes(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      if (!walker.currentNode.parentElement?.closest('.writing-page-number')) nodes.push(walker.currentNode);
    }
    return nodes;
  }

  function selectionOffsets(editor) {
    const selection = window.getSelection();
    if (!selection?.rangeCount || !editor.contains(selection.anchorNode) || !editor.contains(selection.focusNode)) return null;
    const offsetOf = (target, offset) => {
      let total = 0;
      for (const node of textNodes(editor)) {
        if (node === target) return total + Math.min(offset, node.length);
        total += node.length;
      }
      return total;
    };
    return { anchor: offsetOf(selection.anchorNode, selection.anchorOffset), focus: offsetOf(selection.focusNode, selection.focusOffset) };
  }

  function pointAt(editor, offset) {
    let remaining = offset;
    const nodes = textNodes(editor);
    for (const node of nodes) {
      if (remaining <= node.length) return [node, remaining];
      remaining -= node.length;
    }
    if (nodes.length) return [nodes[nodes.length - 1], nodes[nodes.length - 1].length];
    const content = editor.querySelector('.' + CONTENT);
    return [content || editor, 0];
  }

  function splitOverflowingBlock(block, content) {
    const bottom = content.getBoundingClientRect().bottom - 3;
    let cutoff = null;
    for (const node of textNodes(block)) {
      const words = [];
      const matcher = /\S+\s*/g;
      let match;
      while ((match = matcher.exec(node.nodeValue || ''))) words.push(match.index + match[0].length);
      let low = 0;
      let high = words.length - 1;
      let fit = -1;
      const range = document.createRange();
      while (low <= high) {
        const middle = Math.floor((low + high) / 2);
        range.setStart(node, 0);
        range.setEnd(node, words[middle]);
        const rect = range.getBoundingClientRect();
        if (rect.height && rect.bottom <= bottom) {
          fit = middle;
          low = middle + 1;
        } else high = middle - 1;
      }
      if (fit >= 0) cutoff = { node, offset: words[fit] };
      if (fit < words.length - 1) break;
    }
    if (!cutoff) return null;
    const tailRange = document.createRange();
    tailRange.setStart(cutoff.node, cutoff.offset);
    tailRange.setEnd(block, block.childNodes.length);
    const tailFragment = tailRange.extractContents();
    if (!tailFragment.textContent.trim() && !tailFragment.querySelector('img')) return null;
    const tail = block.cloneNode(false);
    tail.append(tailFragment);
    return tail;
  }

  function updateNumbers(pages) {
    pages.forEach((page, index) => {
      const number = index + 1;
      page.setAttribute('aria-label', 'Página ' + number);
      pageContent(page).setAttribute('aria-label', 'Página ' + number + ' do documento');
      page.querySelector('.writing-page-number').textContent = String(number);
    });
  }

  function paginate(editor) {
    const selection = window.getSelection();
    const savedOffsets = selectionOffsets(editor);
    let pages = [...editor.querySelectorAll(':scope > .' + PAGE)];
    if (!pages.length) {
      const blocks = [...editor.childNodes];
      editor.replaceChildren();
      const firstPage = makePage(1);
      editor.append(firstPage);
      pages = [firstPage];
      blocks.forEach(block => pageContent(firstPage).append(block));
      if (!blocks.length) pageContent(firstPage).focus({ preventScroll: true });
    }

    function nextPageAfter(index) {
      let next = pages[index + 1];
      if (!next) {
        next = makePage(index + 2);
        editor.insertBefore(next, pages[index + 1] || null);
        pages.splice(index + 1, 0, next);
      }
      return pageContent(next);
    }

    for (let index = 0; index < pages.length; index++) {
      const content = pageContent(pages[index]);
      while (content.scrollHeight > content.clientHeight + 2) {
        if (content.childNodes.length > 1) {
          nextPageAfter(index).prepend(content.lastChild);
          continue;
        }
        if (!content.firstChild) break;
        const tail = splitOverflowingBlock(content.firstChild, content);
        if (!tail) break;
        nextPageAfter(index).prepend(tail);
      }
    }

    updateNumbers(pages);
    if (selection && savedOffsets) {
      const [anchorNode, anchorOffset] = pointAt(editor, savedOffsets.anchor);
      const [focusNode, focusOffset] = pointAt(editor, savedOffsets.focus);
      const activeWasEditor = document.activeElement === editor || editor.contains(document.activeElement);
      if (activeWasEditor) anchorNode.parentElement?.closest('.' + CONTENT)?.focus({ preventScroll: true });
      try { selection.setBaseAndExtent(anchorNode, anchorOffset, focusNode, focusOffset); } catch (_) { /* Selection may have changed during an edit. */ }
    }
    return pages.length;
  }

  function toHTML(editor) {
    const pages = [...editor.querySelectorAll(':scope > .' + PAGE)];
    if (!pages.length) return window.MargemSecurity.sanitizeRichHTML(editor.innerHTML);
    return window.MargemSecurity.sanitizeRichHTML(pages.map(page => pageContent(page).innerHTML).join(''));
  }

  function plainText(editor) {
    const pages = [...editor.querySelectorAll(':scope > .' + PAGE)];
    if (!pages.length) return editor.innerText;
    return pages.map(page => pageContent(page).innerText).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  function wordCount(editor) {
    const text = plainText(editor).trim();
    return text ? text.split(/\s+/).length : 0;
  }

  function characterCount(editor) {
    const pages = [...editor.querySelectorAll(':scope > .' + PAGE)];
    const text = pages.length
      ? pages.map(page => (pageContent(page).innerText || '').replace(/\n+$/, '')).join('')
      : editor.innerText || '';
    const count = value => typeof Intl.Segmenter === 'function'
      ? [...new Intl.Segmenter('pt-BR', { granularity: 'grapheme' }).segment(value)].length
      : Array.from(value).length;
    return { withSpaces: count(text), withoutSpaces: count(text.replace(/\s/g, '')) };
  }

  function schedule(editor, callback) {
    clearTimeout(editor._paginationTimer);
    editor._paginationTimer = setTimeout(() => {
      const count = paginate(editor);
      if (callback) callback(count);
    }, 180);
  }

  window.MargemPagination = Object.freeze({ paginate, schedule, toHTML, plainText, wordCount, characterCount });
})();
