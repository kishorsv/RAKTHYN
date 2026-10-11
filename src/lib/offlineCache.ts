// IndexedDB Offline Cache Utility for Hospital Locations and Map Tiles

const DB_NAME = 'rakthyn_offline_db';
const DB_VERSION = 1;
const STORE_HOSPITALS = 'hospitals_cache';
const STORE_TILES = 'maptiles_cache';

export function openOfflineDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      return reject(new Error('IndexedDB not supported'));
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_HOSPITALS)) {
        db.createObjectStore(STORE_HOSPITALS);
      }
      if (!db.objectStoreNames.contains(STORE_TILES)) {
        db.createObjectStore(STORE_TILES);
      }
    };
  });
}

export async function saveCachedHospitals(key: string, data: any[]): Promise<void> {
  try {
    const db = await openOfflineDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_HOSPITALS, 'readwrite');
      const store = transaction.objectStore(STORE_HOSPITALS);
      const request = store.put({ data, timestamp: Date.now() }, key);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.warn('Failed to save cached hospitals to IndexedDB:', err);
  }
}

export async function getCachedHospitals(key: string): Promise<any[] | null> {
  try {
    const db = await openOfflineDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_HOSPITALS, 'readonly');
      const store = transaction.objectStore(STORE_HOSPITALS);
      const request = store.get(key);
      request.onsuccess = () => {
        const result = request.result;
        if (result && result.data) {
          resolve(result.data);
        } else {
          resolve(null);
        }
      };
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.warn('Failed to retrieve cached hospitals from IndexedDB:', err);
    return null;
  }
}

export async function saveCachedTile(url: string, blob: Blob): Promise<void> {
  try {
    const db = await openOfflineDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_TILES, 'readwrite');
      const store = transaction.objectStore(STORE_TILES);
      const request = store.put({ blob, timestamp: Date.now() }, url);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.warn('Failed to save map tile to IndexedDB:', err);
  }
}

export async function getCachedTile(url: string): Promise<Blob | null> {
  try {
    const db = await openOfflineDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_TILES, 'readonly');
      const store = transaction.objectStore(STORE_TILES);
      const request = store.get(url);
      request.onsuccess = () => {
        const result = request.result;
        if (result && result.blob) {
          resolve(result.blob);
        } else {
          resolve(null);
        }
      };
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.warn('Failed to retrieve map tile from IndexedDB:', err);
    return null;
  }
}
