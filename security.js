(() => {
  'use strict';

  const ALLOWED_TAGS = new Set([
    'P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U',
    'H1', 'H2', 'H3', 'H4', 'UL', 'OL', 'LI',
    'DIV', 'BLOCKQUOTE', 'SPAN', 'IMG', 'MARK'
  ]);
  const DROP_WITH_CONTENT = new Set([
    'SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH',
    'TEMPLATE', 'NOSCRIPT', 'FORM', 'INPUT', 'BUTTON', 'VIDEO', 'AUDIO'
  ]);
  const SAFE_IMAGE = /^data:image\/(?:webp|png|jpeg|gif);base64,[A-Za-z0-9+/]+={0,2}$/i;
  const SAFE_WIDTH = /^(?:\d{1,3}(?:\.\d{1,2})?)%$/;
  const SAFE_FONTS = new Map([
    ['arial', 'Arial'], ['georgia', 'Georgia'], ['times new roman', '"Times New Roman"'],
    ['courier new', '"Courier New"'], ['verdana', 'Verdana'], ['trebuchet ms', '"Trebuchet MS"'],
    ['system-ui', 'system-ui']
  ]);

  function safeWidth(value) {
    const width = String(value || '').trim();
    const number = Number.parseFloat(width);
    return SAFE_WIDTH.test(width) && number >= 5 && number <= 100 ? width : '';
  }

  function safeColor(value) {
    const color = String(value || '').trim();
    if (/^#[0-9a-f]{6}$/i.test(color)) return color;
    const rgb = color.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i);
    if (!rgb || rgb.slice(1).some(channel => Number(channel) > 255)) return '';
    return '#' + rgb.slice(1).map(channel => Number(channel).toString(16).padStart(2, '0')).join('');
  }

  function sanitizeRichHTML(dirtyHTML) {
    const template = document.createElement('template');
    template.innerHTML = String(dirtyHTML ?? '');
    const cleanRoot = document.createElement('div');

    function copyChildren(source, destination) {
      for (const child of source.childNodes) {
        if (child.nodeType === Node.TEXT_NODE) {
          destination.append(document.createTextNode(child.nodeValue ?? ''));
          continue;
        }
        if (child.nodeType !== Node.ELEMENT_NODE) continue;

        const tag = child.tagName.toUpperCase();
        if (DROP_WITH_CONTENT.has(tag)) continue;
        if (!ALLOWED_TAGS.has(tag)) {
          copyChildren(child, destination);
          continue;
        }

        const clean = document.createElement(tag.toLowerCase());
        if (tag === 'IMG') {
          const src = child.getAttribute('src') || '';
          if (!SAFE_IMAGE.test(src)) continue;
          clean.setAttribute('src', src);
          clean.setAttribute('alt', (child.getAttribute('alt') || '').slice(0, 500));
          const width = safeWidth(child.style.width);
          if (width) clean.style.width = width;
          clean.style.height = 'auto';
          const floatSide = child.getAttribute('data-float');
          if (floatSide === 'left' || floatSide === 'right') clean.setAttribute('data-float', floatSide);
        } else {
          if (tag === 'SPAN') clean.style.color = safeColor(child.style.color);
          if (tag === 'MARK') clean.style.backgroundColor = safeColor(child.style.backgroundColor);
          if (tag === 'SPAN') {
            const family = child.style.fontFamily.replace(/["']/g, '').trim().toLowerCase();
            if (SAFE_FONTS.has(family)) clean.style.fontFamily = SAFE_FONTS.get(family);
            const size = Number.parseFloat(child.style.fontSize);
            if (/^\d+(?:\.\d+)?(?:px|pt)$/.test(child.style.fontSize) && size >= 8 && size <= 72) clean.style.fontSize = size + (child.style.fontSize.endsWith('pt') ? 'pt' : 'px');
          }
          if (tag === 'P' && child.getAttribute('data-text-style') === 'subtitle') clean.setAttribute('data-text-style', 'subtitle');
          copyChildren(child, clean);
        }
        destination.append(clean);
      }
    }

    copyChildren(template.content, cleanRoot);
    return cleanRoot.innerHTML;
  }

  function insertSanitizedHTML(target, dirtyHTML, range = null) {
    const selection = window.getSelection();
    if (!range || !target.contains(range.commonAncestorContainer)) {
      range = document.createRange();
      range.selectNodeContents(target);
      range.collapse(false);
    }
    range.deleteContents();
    const fragment = range.createContextualFragment(sanitizeRichHTML(dirtyHTML));
    const last = fragment.lastChild;
    range.insertNode(fragment);
    if (last && selection) {
      range.setStartAfter(last);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
    }
  }

  window.MargemSecurity = Object.freeze({ sanitizeRichHTML, insertSanitizedHTML });
})();
