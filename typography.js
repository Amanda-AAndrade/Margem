(() => {
  'use strict';

  const attached = new WeakSet();
  const styleOptions = [
    ['normal', 'Texto normal'], ['title', 'Título'], ['subtitle', 'Subtítulo'],
    ['heading1', 'Título 1'], ['heading2', 'Título 2'], ['heading3', 'Título 3']
  ];
  const fontOptions = [
    ['Georgia', 'Georgia'], ['Arial', 'Arial'], ['Times New Roman', 'Times New Roman'],
    ['Courier New', 'Courier New'], ['Verdana', 'Verdana'], ['Trebuchet MS', 'Trebuchet MS'],
    ['system-ui', 'Fonte do sistema']
  ];
  const sizeOptions = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 72];

  function select(className, label, options) {
    const control = document.createElement('select');
    control.className = 'format-select ' + className;
    control.setAttribute('aria-label', label);
    for (const [value, title] of options) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = title;
      control.append(option);
    }
    return control;
  }

  function attach(editor, toolbar) {
    if (attached.has(editor)) return;
    attached.add(editor);

    const controls = document.createElement('div');
    controls.className = 'format-controls';
    const paragraphStyle = select('paragraph-style-select', 'Estilo do parágrafo', styleOptions);
    const fontFamily = select('font-family-select', 'Fonte', fontOptions);
    const fontSize = select('font-size-select', 'Tamanho da fonte', [['', 'Tamanho'], ...sizeOptions.map(size => [size + 'pt', String(size)])]);
    controls.append(paragraphStyle, fontFamily, fontSize);
    toolbar.prepend(controls);

    let savedRange = null;
    const syncControls = node => {
      const element = node?.nodeType === Node.ELEMENT_NODE ? node : node?.parentElement;
      if (!element || !editor.contains(element)) return;
      const block = element.closest('h1,h2,h3,h4,p');
      const blockStyle = block?.matches('h1') ? 'title' : block?.matches('h2') ? 'heading1' :
        block?.matches('h3') ? 'heading2' : block?.matches('h4') ? 'heading3' :
        block?.getAttribute('data-text-style') === 'subtitle' ? 'subtitle' : 'normal';
      paragraphStyle.value = blockStyle;
      const familySpan = element.closest('span[style*="font-family"]');
      const sizeSpan = element.closest('span[style*="font-size"]');
      const rawFamily = (familySpan?.style.fontFamily || 'Georgia').replace(/["']/g, '').trim().toLowerCase();
      const matchedFont = fontOptions.find(([value]) => value.toLowerCase() === rawFamily);
      fontFamily.value = matchedFont?.[0] || 'Georgia';
      fontSize.value = sizeSpan?.style.fontSize || '';
    };
    const capture = () => {
      const selection = window.getSelection();
      if (selection?.rangeCount && editor.contains(selection.anchorNode) && editor.contains(selection.focusNode)) {
        savedRange = selection.getRangeAt(0).cloneRange();
        syncControls(selection.anchorNode);
      }
    };
    const focusRange = range => {
      const selection = window.getSelection();
      const anchor = range.startContainer.nodeType === Node.ELEMENT_NODE ? range.startContainer : range.startContainer.parentElement;
      anchor?.closest('.writing-page-content')?.focus({ preventScroll: true });
      selection?.removeAllRanges();
      selection?.addRange(range);
    };
    const apply = (control, method) => {
      control.addEventListener('pointerdown', capture);
      control.addEventListener('change', () => {
        if (!savedRange || !editor.contains(savedRange.commonAncestorContainer)) return;
        const range = savedRange.cloneRange();
        focusRange(range);
        if (method(range, control.value)) editor.dispatchEvent(new Event('input', { bubbles: true }));
      });
    };
    apply(paragraphStyle, (range, value) => window.MargemFormatting.applyParagraphStyle(editor, range, value));
    apply(fontFamily, (range, value) => window.MargemFormatting.applyFontFamily(editor, range, value));
    apply(fontSize, (range, value) => value && window.MargemFormatting.applyFontSize(editor, range, value));
    for (const eventName of ['keyup', 'mouseup', 'touchend', 'click']) editor.addEventListener(eventName, capture);

    const count = () => {
      const words = window.MargemPagination.wordCount(editor);
      const chars = window.MargemPagination.characterCount(editor);
      const format = value => new Intl.NumberFormat('pt-BR').format(value);
      const output = document.querySelector('#wordCount');
      if (output) output.textContent = format(words) + ' palavra' + (words === 1 ? '' : 's') +
        ' · ' + format(chars.withSpaces) + ' caracteres (com espaços) · ' + format(chars.withoutSpaces) + ' sem espaços';
    };
    editor.addEventListener('input', count);
    count();
  }

  function scan() {
    const editor = document.querySelector('#writing');
    const toolbar = document.querySelector('#main .editor-tools');
    if (editor && toolbar) attach(editor, toolbar);
  }

  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  scan();
})();
