export interface PersistedPortalState {
  incidents?: unknown[];
  monetaryDonations?: unknown[];
  inKindManifests?: unknown[];
  volunteers?: unknown[];
  earlyWarningAlerts?: unknown[];
  auditLog?: unknown[];
  warehouseHubs?: unknown[];
  beneficiaries?: unknown[];
  distributions?: unknown[];
  rebalanceTransfers?: unknown[];
  staffAccounts?: unknown[];
  convoyMissions?: unknown[];
  budgetAllocations?: unknown[];
  gadisaSessions?: unknown[];
  tickerActive?: boolean;
  tickerMessage?: string;
  updatedAt?: string;
}

const DB_NAME = 'BusaGonofaStateDB';
const DB_VERSION = 1;
const STORE_NAME = 'portal_state';
const STATE_KEY = 'singleton';
const LS_FALLBACK_KEY = 'bg_portal_state_v1';

function openStateDB(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      resolve(null);
      return;
    }
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadPersistedState(): Promise<PersistedPortalState | null> {
  const db = await openStateDB();
  if (db) {
    const idbData = await new Promise<PersistedPortalState | null>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(STATE_KEY);
        req.onsuccess = () => resolve((req.result as PersistedPortalState) || null);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    if (idbData) return idbData;
  }

  try {
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    return raw ? (JSON.parse(raw) as PersistedPortalState) : null;
  } catch {
    return null;
  }
}

export async function savePersistedState(state: PersistedPortalState): Promise<void> {
  const payload = { ...state, updatedAt: new Date().toISOString() };
  try {
    localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }

  const db = await openStateDB();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(payload, STATE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function clearPersistedState(): Promise<void> {
  localStorage.removeItem(LS_FALLBACK_KEY);
  const db = await openStateDB();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(STATE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
