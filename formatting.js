(() => {
  'use strict';

  function selectedTextNodes(editor, range) {
    const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.nodeValue && range.intersectsNode(node)) nodes.push(node);
    }
    return nodes;
  }

  function unwrap(mark) {
    const parent = mark.parentNode;
    while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
    parent.removeChild(mark);
  }

  function marksInRange(editor, range, nodes = selectedTextNodes(editor, range)) {
    return [...new Set(nodes.map(node => node.parentElement?.closest('mark')).filter(Boolean))];
  }

  function removeHighlights(editor, range) {
    if (!range || !editor.contains(range.commonAncestorContainer)) return false;
    const marks = marksInRange(editor, range);
    marks.forEach(unwrap);
    return marks.length > 0;
  }

  function applyColor(editor, range, tagName, property, color) {
    if (!range || !editor.contains(range.commonAncestorContainer) || range.collapsed || !/^#[0-9a-f]{6}$/i.test(color)) return false;
    const nodes = selectedTextNodes(editor, range);
    let changed = false;
    for (const node of nodes.reverse()) {
      const start = range.startContainer === node ? range.startOffset : 0;
      const end = range.endContainer === node ? range.endOffset : node.length;
      if (end <= start) continue;
      const selected = node.splitText(start);
      selected.splitText(end - start);
      const wrapper = document.createElement(tagName);
      wrapper.style[property] = color;
      selected.parentNode.insertBefore(wrapper, selected);
      wrapper.append(selected);
      changed = true;
    }
    return changed;
  }

  function applyInlineStyle(editor, range, property, value) {
    if (!range || !editor.contains(range.commonAncestorContainer) || range.collapsed) return false;
    const nodes = selectedTextNodes(editor, range);
    let changed = false;
    for (const node of nodes.reverse()) {
      const start = range.startContainer === node ? range.startOffset : 0;
      const end = range.endContainer === node ? range.endOffset : node.length;
      if (end <= start) continue;
      const selected = node.splitText(start);
      selected.splitText(end - start);
      const wrapper = document.createElement('span');
      if (value) wrapper.style[property] = value;
      selected.parentNode.insertBefore(wrapper, selected);
      wrapper.append(selected);
      changed = true;
    }
    return changed;
  }

  function applyParagraphStyle(editor, range, style) {
    if (!range || !editor.contains(range.commonAncestorContainer)) return false;
    const map = {
      normal: ['P', ''], title: ['H1', ''], subtitle: ['P', 'subtitle'],
      heading1: ['H2', ''], heading2: ['H3', ''], heading3: ['H4', '']
    };
    const target = map[style];
    if (!target) return false;
    let blocks = [...editor.querySelectorAll('p,h1,h2,h3,h4,blockquote')].filter(block => {
      try { return range.intersectsNode(block); } catch (_) { return false; }
    });
    if (!blocks.length) {
      const node = range.startContainer.nodeType === Node.ELEMENT_NODE ? range.startContainer : range.startContainer.parentElement;
      const block = node?.closest('p,h1,h2,h3,h4,blockquote');
      if (block && editor.contains(block)) blocks = [block];
      else {
        const content = node?.closest('.writing-page-content');
        if (!content || !editor.contains(content)) return false;
        const paragraph = document.createElement('p');
        while (content.firstChild) paragraph.append(content.firstChild);
        content.append(paragraph);
        blocks = [paragraph];
      }
    }
    for (const block of blocks) {
      const replacement = document.createElement(target[0].toLowerCase());
      if (target[1]) replacement.setAttribute('data-text-style', target[1]);
      while (block.firstChild) replacement.append(block.firstChild);
      block.replaceWith(replacement);
    }
    return blocks.length > 0;
  }

  function toggleHighlight(editor, range = null) {
    if (!range) {
      const selection = window.getSelection();
      if (!selection?.rangeCount || selection.isCollapsed || !editor.contains(selection.anchorNode)) return 'no-selection';
      range = selection.getRangeAt(0).cloneRange();
    }
    if (!editor.contains(range.commonAncestorContainer) || range.collapsed) return 'no-selection';

    let nodes = selectedTextNodes(editor, range);
    if (!nodes.length) return 'no-selection';
    const marks = marksInRange(editor, range, nodes);
    if (marks.length && nodes.every(node => node.parentElement?.closest('mark'))) {
      marks.forEach(unwrap);
      return 'removed';
    }

    // Remove any touched mark wrappers first so repeated formatting never nests marks.
    marks.forEach(unwrap);
    nodes = selectedTextNodes(editor, range);
    let changed = false;
    for (const node of nodes.reverse()) {
      const start = range.startContainer === node ? range.startOffset : 0;
      const end = range.endContainer === node ? range.endOffset : node.length;
      if (end <= start) continue;
      const selected = node.splitText(start);
      selected.splitText(end - start);
      const mark = document.createElement('mark');
      selected.parentNode.insertBefore(mark, selected);
      mark.append(selected);
      changed = true;
    }
    return changed ? 'applied' : 'no-selection';
  }

  window.MargemFormatting = Object.freeze({
    toggleHighlight,
    removeHighlights,
    applyTextColor: (editor, range, color) => applyColor(editor, range, 'span', 'color', color),
    applyHighlightColor: (editor, range, color) => applyColor(editor, range, 'mark', 'backgroundColor', color),
    applyFontFamily: (editor, range, family) => applyInlineStyle(editor, range, 'fontFamily', family),
    applyFontSize: (editor, range, size) => applyInlineStyle(editor, range, 'fontSize', size),
    applyParagraphStyle
  });
})();
