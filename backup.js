(() => {
  'use strict';

  const MAX_FILE_BYTES = 100 * 1024 * 1024;
  const MAX_DOCUMENTS = 10000;
  const MAX_FOLDERS = 1000;

  function serialize(documents, folders) {
    return JSON.stringify({
      format: 'margem-backup', version: 1, exportedAt: new Date().toISOString(),
      documents, folders
    }, null, 2);
  }

  function parse(fileText) {
    if (typeof fileText !== 'string') throw new Error('O arquivo não é texto JSON válido.');
    let input;
    try { input = JSON.parse(fileText); } catch (_) { throw new Error('Não foi possível ler o JSON. Confira se o arquivo está completo.'); }

    const legacy = Array.isArray(input);
    if (!legacy && (!input || input.format !== 'margem-backup' || input.version !== 1 ||
      !Array.isArray(input.documents) || !Array.isArray(input.folders))) {
      throw new Error('Este arquivo não tem um formato de backup do Margem reconhecido.');
    }
    const sourceDocuments = legacy ? input : input.documents;
    const sourceFolders = legacy ? [] : input.folders;
    if (sourceDocuments.length > MAX_DOCUMENTS || sourceFolders.length > MAX_FOLDERS) throw new Error('O backup contém itens demais para ser restaurado.');

    const documentIds = new Set();
    const documents = sourceDocuments.map((doc, index) => {
      if (!doc || typeof doc !== 'object' || Array.isArray(doc) || typeof doc.id !== 'string' || !doc.id.trim() || doc.id.length > 128 ||
        (doc.title !== undefined && typeof doc.title !== 'string') || (doc.content !== undefined && typeof doc.content !== 'string') ||
        (doc.folderId !== undefined && doc.folderId !== null && typeof doc.folderId !== 'string')) {
        throw new Error('O documento ' + (index + 1) + ' está incompleto ou inválido. Nenhum item foi restaurado.');
      }
      if (documentIds.has(doc.id)) throw new Error('O backup contém identificadores de documento duplicados. Nenhum item foi restaurado.');
      documentIds.add(doc.id);
      return {
        id: doc.id, title: (doc.title || 'Sem título').slice(0, 500),
        content: window.MargemSecurity.sanitizeRichHTML(doc.content || ''),
        updated: Number.isFinite(doc.updated) ? doc.updated : Date.now(),
        words: Number.isFinite(doc.words) && doc.words >= 0 ? Math.floor(doc.words) : 0,
        favorite: Boolean(doc.favorite), folderId: doc.folderId || null,
        folderOrder: Number.isFinite(doc.folderOrder) ? doc.folderOrder : null
      };
    });

    const folderIds = new Set();
    const folders = sourceFolders.map((folder, index) => {
      if (!folder || typeof folder !== 'object' || Array.isArray(folder) || typeof folder.id !== 'string' || !folder.id.trim() ||
        folder.id.length > 128 || typeof folder.name !== 'string' || !folder.name.trim()) {
        throw new Error('A pasta ' + (index + 1) + ' está incompleta ou inválida. Nenhum item foi restaurado.');
      }
      if (folderIds.has(folder.id)) throw new Error('O backup contém identificadores de pasta duplicados. Nenhum item foi restaurado.');
      folderIds.add(folder.id);
      return { id: folder.id, name: folder.name.trim().slice(0, 80), created: Number.isFinite(folder.created) ? folder.created : Date.now() };
    });
    for (const doc of documents) if (doc.folderId && !folderIds.has(doc.folderId)) doc.folderId = null;
    return { documents, folders, legacy };
  }

  window.MargemBackup = Object.freeze({ serialize, parse, MAX_FILE_BYTES });
})();
