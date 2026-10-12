// Offline caching utility using IndexedDB / LocalStorage fallback
const DB_NAME = 'rakthyn_offline_db';
const DB_VERSION = 1;
const HOSPITALS_STORE = 'cached_hospitals';
const DOCTORS_STORE = 'cached_doctors';

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      return resolve(null);
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(HOSPITALS_STORE)) {
        db.createObjectStore(HOSPITALS_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(DOCTORS_STORE)) {
        db.createObjectStore(DOCTORS_STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
  });
}

export async function saveCachedHospitals(arg1: any, arg2?: any): Promise<void> {
  const items = Array.isArray(arg1) ? arg1 : Array.isArray(arg2) ? arg2 : [];
  const storeKey = typeof arg1 === 'string' ? arg1 : 'cached_hospitals';

  try {
    const db = await openDb();
    if (db) {
      const tx = db.transaction(HOSPITALS_STORE, 'readwrite');
      const store = tx.objectStore(HOSPITALS_STORE);
      for (const item of items) {
        if (item && item.id) {
          store.put(item);
        }
      }
    } else {
      localStorage.setItem(storeKey, JSON.stringify(items.slice(0, 50)));
    }
  } catch (err) {
    console.warn('Error saving to offline cache:', err);
  }
}

export async function getCachedHospitals(key: string = 'cached_hospitals'): Promise<any[]> {
  try {
    const db = await openDb();
    if (db) {
      return new Promise((resolve) => {
        const tx = db.transaction(HOSPITALS_STORE, 'readonly');
        const store = tx.objectStore(HOSPITALS_STORE);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      });
    } else {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : [];
    }
  } catch (err) {
    console.warn('Error reading from offline cache:', err);
    return [];
  }
}

export async function saveCachedDoctors(arg1: any, arg2?: any): Promise<void> {
  const items = Array.isArray(arg1) ? arg1 : Array.isArray(arg2) ? arg2 : [];
  const storeKey = typeof arg1 === 'string' ? arg1 : 'cached_doctors';

  try {
    const db = await openDb();
    if (db) {
      const tx = db.transaction(DOCTORS_STORE, 'readwrite');
      const store = tx.objectStore(DOCTORS_STORE);
      for (const item of items) {
        if (item && item.id) {
          store.put(item);
        }
      }
    } else {
      localStorage.setItem(storeKey, JSON.stringify(items.slice(0, 50)));
    }
  } catch (err) {
    console.warn('Error saving doctors to offline cache:', err);
  }
}

export async function getCachedDoctors(key: string = 'cached_doctors'): Promise<any[]> {
  try {
    const db = await openDb();
    if (db) {
      return new Promise((resolve) => {
        const tx = db.transaction(DOCTORS_STORE, 'readonly');
        const store = tx.objectStore(DOCTORS_STORE);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      });
    } else {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : [];
    }
  } catch (err) {
    console.warn('Error reading doctors from offline cache:', err);
    return [];
  }
}
