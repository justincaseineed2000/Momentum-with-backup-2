const DB_NAME = "momentum";
const STORE = "state";
const KEY = "app-state";
const LS_KEY = "momentum-state";

export interface AppState {
  name: string;
  theme: string;
  mode: "light" | "dark";
  subjects: unknown[];
  music: unknown;
  [key: string]: unknown;
}

const DEFAULT_STATE: AppState = {
  name: "",
  theme: "forest",
  mode: "light",
  subjects: [],
  music: null,
};

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function idbGet(): Promise<AppState | null> {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).get(KEY);
      req.onsuccess = () => resolve((req.result as AppState) ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function idbSet(value: AppState): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(value, KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    /* ignore */
  }
}

function lsGet(): AppState | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? (JSON.parse(raw) as AppState) : null;
  } catch {
    return null;
  }
}

function lsSet(value: AppState): void {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

// Normalize anything loaded from storage so consumers always get valid shapes.
function normalize(raw: unknown): AppState {
  const base: AppState = { ...DEFAULT_STATE };
  if (!raw || typeof raw !== "object") return base;
  const obj = raw as Record<string, unknown>;

  if (typeof obj.name === "string") base.name = obj.name;
  if (typeof obj.theme === "string") base.theme = obj.theme;
  if (obj.mode === "light" || obj.mode === "dark") base.mode = obj.mode;
  if (Array.isArray(obj.subjects)) base.subjects = obj.subjects;
  if (obj.music !== undefined) base.music = obj.music;

  return base;
}

// Load from local storage (IndexedDB first, then localStorage fallback).
export async function loadState(): Promise<AppState | null> {
  const local = (await idbGet()) ?? lsGet();
  return local ? normalize(local) : null;
}

// Save to local storage.
export async function saveState(value: AppState): Promise<void> {
  const safe = normalize(value);
  lsSet(safe);
  void idbSet(safe);
}