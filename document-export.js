(() => {
  'use strict';

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
  }

  function createHTML(title, content) {
    const safeTitle = escapeHTML(title || 'Documento sem título');
    const safeContent = window.MargemSecurity.sanitizeRichHTML(content || '');
    return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + safeTitle + '</title><style>' +
      'body{margin:0;padding:32px;background:#f4f3ee;color:#302e29;font:18px/1.7 Georgia,"Times New Roman",serif}.document{box-sizing:border-box;max-width:794px;min-height:1123px;margin:0 auto;padding:72px 94px;background:white;box-shadow:0 2px 18px #0001;overflow-wrap:anywhere}.document h1{font-size:2em;line-height:1.2}.document h2{font-size:1.55em}.document h3{font-size:1.25em}.document p{margin:0 0 1em}.document img{display:block;max-width:100%;height:auto;margin:18px auto;object-fit:contain}.document img[data-float="left"]{float:left;margin:.25em 1em .65em 0}.document img[data-float="right"]{float:right;margin:.25em 0 .65em 1em}.document:after{content:"";display:block;clear:both}@media(max-width:600px){body{padding:0;background:white}.document{min-height:100vh;padding:32px 24px;box-shadow:none}}@media print{body{padding:0;background:white}.document{max-width:none;min-height:0;margin:0;padding:0;box-shadow:none}img{break-inside:avoid}}' +
      '</style></head><body><main class="document"><h1>' + safeTitle + '</h1>' + safeContent + '</main></body></html>';
  }

  function filename(title, extension = 'html') {
    const safe = String(title || 'documento').normalize('NFKC').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '-').trim().slice(0, 100);
    return (safe || 'documento') + '.' + extension;
  }

  window.MargemDocumentExport = Object.freeze({ createHTML, filename });
})();
