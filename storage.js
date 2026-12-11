(() => {
  'use strict';

  const DB_NAME = 'margem-library';
  const STORE = 'state';
  const STATE_ID = 'library-v1';
  const DOCUMENTS_KEY = 'margem-documents-v1';
  const FOLDERS_KEY = 'margem-folders-v1';
  const MIGRATION_KEY = 'margem-storage-v1';
  let database = null;
  let backend = 'localStorage';

  function normalizeDocuments(input) {
    if (!Array.isArray(input)) return [];
    return input.filter(doc => doc && typeof doc === 'object' && typeof doc.id === 'string' && doc.id.length > 0)
      .map(doc => ({
        id: doc.id.slice(0, 128), title: typeof doc.title === 'string' ? doc.title.slice(0, 500) : 'Sem título',
        content: window.MargemSecurity.sanitizeRichHTML(typeof doc.content === 'string' ? doc.content : ''),
        updated: Number.isFinite(doc.updated) ? doc.updated : Date.now(),
        words: Number.isFinite(doc.words) && doc.words >= 0 ? Math.floor(doc.words) : 0,
        favorite: Boolean(doc.favorite), folderId: typeof doc.folderId === 'string' ? doc.folderId : null,
        folderOrder: Number.isFinite(doc.folderOrder) ? doc.folderOrder : null
      }));
  }

  function normalizeFolders(input) {
    if (!Array.isArray(input)) return [];
    const seen = new Set();
    return input.filter(folder => folder && typeof folder === 'object' && typeof folder.id === 'string' &&
      folder.id.length > 0 && typeof folder.name === 'string' && folder.name.trim() && !seen.has(folder.id) && seen.add(folder.id))
      .map(folder => ({ id: folder.id.slice(0, 128), name: folder.name.trim().slice(0, 80), created: Number.isFinite(folder.created) ? folder.created : Date.now() }));
  }

  function normalizeState(state) {
    return {
      documents: normalizeDocuments(state?.documents),
      folders: normalizeFolders(state?.folders)
    };
  }

  function readLegacy() {
    let documents = [];
    let folders = [];
    try { documents = JSON.parse(localStorage.getItem(DOCUMENTS_KEY) || '[]'); }
    catch (error) { console.warn('A biblioteca antiga não pôde ser lida; a cópia original foi mantida.', error); }
    try { folders = JSON.parse(localStorage.getItem(FOLDERS_KEY) || '[]'); }
    catch (error) { console.warn('As pastas antigas não puderam ser lidas; a cópia original foi mantida.', error); }
    return normalizeState({ documents, folders });
  }

  function openDatabase() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('IndexedDB indisponível'));
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE, { keyPath: 'id' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Não foi possível abrir o armazenamento local'));
      request.onblocked = () => reject(new Error('O armazenamento está ocupado em outra janela'));
    });
  }

  function readState(db) {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE, 'readonly');
      const request = transaction.objectStore(STORE).get(STATE_ID);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error('Não foi possível ler a biblioteca'));
      transaction.onabort = () => reject(transaction.error || new Error('A leitura da biblioteca foi cancelada'));
    });
  }

  function writeState(db, state) {
    const snapshot = normalizeState(state);
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE, 'readwrite');
      transaction.objectStore(STORE).put({ id: STATE_ID, version: 1, documents: snapshot.documents, folders: snapshot.folders, savedAt: Date.now() });
      transaction.oncomplete = () => resolve(snapshot);
      transaction.onerror = () => reject(transaction.error || new Error('Não foi possível salvar a biblioteca'));
      transaction.onabort = () => reject(transaction.error || new Error('O salvamento da biblioteca foi cancelado'));
    });
  }

  function writeLegacy(state) {
    const snapshot = normalizeState(state);
    const previousDocuments = localStorage.getItem(DOCUMENTS_KEY);
    const previousFolders = localStorage.getItem(FOLDERS_KEY);
    try {
      localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(snapshot.documents));
      localStorage.setItem(FOLDERS_KEY, JSON.stringify(snapshot.folders));
      return snapshot;
    } catch (error) {
      try {
        if (previousDocuments === null) localStorage.removeItem(DOCUMENTS_KEY);
        else localStorage.setItem(DOCUMENTS_KEY, previousDocuments);
        if (previousFolders === null) localStorage.removeItem(FOLDERS_KEY);
        else localStorage.setItem(FOLDERS_KEY, previousFolders);
      } catch (rollbackError) {
        console.error('Não foi possível restaurar a cópia local anterior.', rollbackError);
      }
      throw error;
    }
  }

  async function load() {
    let wasMigrated = false;
    try { wasMigrated = localStorage.getItem(MIGRATION_KEY) === 'indexedDB'; }
    catch (error) { console.warn('Não foi possível verificar o estado da migração local.', error); }
    const legacy = readLegacy();
    try {
      database = await openDatabase();
      const saved = await readState(database);
      if (saved && saved.version === 1 && Array.isArray(saved.documents) && Array.isArray(saved.folders)) {
        backend = 'indexedDB';
        try { localStorage.setItem(MIGRATION_KEY, 'indexedDB'); } catch (error) { console.warn('Não foi possível registrar a migração local.', error); }
        return { ...normalizeState(saved), backend, migrated: false };
      }

      // Commit and verify before switching reads to IndexedDB. Keep the old keys as rollback copies.
      const migrated = await writeState(database, legacy);
      const verified = await readState(database);
      const roundTrip = normalizeState(verified);
      if (JSON.stringify(roundTrip) !== JSON.stringify(migrated)) throw new Error('A verificação da migração não corresponde à origem');
      backend = 'indexedDB';
      try { localStorage.setItem(MIGRATION_KEY, 'indexedDB'); } catch (error) { console.warn('Não foi possível registrar a migração local.', error); }
      return { ...migrated, backend, migrated: true };
    } catch (error) {
      if (wasMigrated) {
        database?.close();
        database = null;
        backend = null;
        throw new Error('Não foi possível acessar sua biblioteca IndexedDB. A cópia antiga pode estar desatualizada e foi mantida sem restauração automática. Não limpe os dados do navegador; tente recarregar ou exportar uma cópia se a biblioteca voltar a abrir.');
      }
      console.warn('O Margem continuará usando a cópia local existente.', error);
      database = null;
      backend = 'localStorage';
      return { ...legacy, backend, migrated: false };
    }
  }

  async function save(state) {
    if (backend === 'indexedDB' && database) return writeState(database, state);
    return writeLegacy(state);
  }

  window.MargemStorage = Object.freeze({ load, save, normalizeState });
})();
