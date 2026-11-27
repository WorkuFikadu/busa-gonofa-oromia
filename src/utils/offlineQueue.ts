import { IncidentReport, InKindDonationManifest, Volunteer } from '../types';

const DB_NAME = 'BusaGonofaOfflineDB';
const DB_VERSION = 1;
const STORE_INCIDENTS = 'offline_incidents';
const STORE_MANIFESTS = 'offline_manifests';
const STORE_VOLUNTEERS = 'offline_volunteers';

const OFFLINE_INCIDENTS_KEY = 'bg_offline_incidents';
const OFFLINE_MANIFESTS_KEY = 'bg_offline_manifests';
const OFFLINE_VOLUNTEERS_KEY = 'bg_offline_volunteers';

function openDB(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      resolve(null);
      return;
    }
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_INCIDENTS)) {
          db.createObjectStore(STORE_INCIDENTS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_MANIFESTS)) {
          db.createObjectStore(STORE_MANIFESTS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_VOLUNTEERS)) {
          db.createObjectStore(STORE_VOLUNTEERS, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbPut<T extends { id: string }>(storeName: string, lsKey: string, item: T): Promise<void> {
  // Always keep mirror in localStorage for instant synchronous reads
  try {
    const existing: T[] = JSON.parse(localStorage.getItem(lsKey) || '[]');
    existing.push(item);
    localStorage.setItem(lsKey, JSON.stringify(existing));
  } catch (e) {
    console.error('Failed to save to localStorage mirror', e);
  }

  const db = await openDB();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function idbGetAll<T>(storeName: string, lsKey: string): Promise<T[]> {
  const db = await openDB();
  if (db) {
    const items = await new Promise<T[] | null>((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).getAll();
        req.onsuccess = () => resolve((req.result as T[]) || []);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    if (items && items.length > 0) return items;
  }
  try {
    return JSON.parse(localStorage.getItem(lsKey) || '[]');
  } catch {
    return [];
  }
}

async function idbClear(storeName: string, lsKey: string): Promise<void> {
  localStorage.removeItem(lsKey);
  const db = await openDB();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export const saveOfflineIncident = (incident: IncidentReport): void => {
  void idbPut(STORE_INCIDENTS, OFFLINE_INCIDENTS_KEY, { ...incident, syncedFromOffline: true });
};

export const getOfflineIncidents = (): IncidentReport[] => {
  try {
    return JSON.parse(localStorage.getItem(OFFLINE_INCIDENTS_KEY) || '[]');
  } catch {
    return [];
  }
};

export const getOfflineIncidentsAsync = (): Promise<IncidentReport[]> =>
  idbGetAll<IncidentReport>(STORE_INCIDENTS, OFFLINE_INCIDENTS_KEY);

export const clearOfflineIncidents = (): void => {
  void idbClear(STORE_INCIDENTS, OFFLINE_INCIDENTS_KEY);
};

export const saveOfflineManifest = (manifest: InKindDonationManifest): void => {
  void idbPut(STORE_MANIFESTS, OFFLINE_MANIFESTS_KEY, { ...manifest, syncedFromOffline: true });
};

export const getOfflineManifests = (): InKindDonationManifest[] => {
  try {
    return JSON.parse(localStorage.getItem(OFFLINE_MANIFESTS_KEY) || '[]');
  } catch {
    return [];
  }
};

export const getOfflineManifestsAsync = (): Promise<InKindDonationManifest[]> =>
  idbGetAll<InKindDonationManifest>(STORE_MANIFESTS, OFFLINE_MANIFESTS_KEY);

export const clearOfflineManifests = (): void => {
  void idbClear(STORE_MANIFESTS, OFFLINE_MANIFESTS_KEY);
};

export const saveOfflineVolunteer = (volunteer: Volunteer): void => {
  void idbPut(STORE_VOLUNTEERS, OFFLINE_VOLUNTEERS_KEY, volunteer);
};

export const getOfflineVolunteersAsync = (): Promise<Volunteer[]> =>
  idbGetAll<Volunteer>(STORE_VOLUNTEERS, OFFLINE_VOLUNTEERS_KEY);

export const clearOfflineVolunteers = (): void => {
  void idbClear(STORE_VOLUNTEERS, OFFLINE_VOLUNTEERS_KEY);
};
