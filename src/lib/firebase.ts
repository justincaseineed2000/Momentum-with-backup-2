import { initializeApp, type FirebaseApp } from "firebase/app";
import {
  getFirestore,
  type Firestore,
  doc,
  getDoc,
  setDoc,
} from "firebase/firestore";

// Fill these in from your Firebase console:
// Project settings -> General -> Your apps -> Web app -> SDK setup and config.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

let app: FirebaseApp | null = null;
let db: Firestore | null = null;

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.projectId &&
      firebaseConfig.appId
  );
}

export function getDb(): Firestore | null {
  if (!isFirebaseConfigured()) return null;
  if (!db) {
    app = initializeApp(firebaseConfig as Record<string, string>);
    db = getFirestore(app);
  }
  return db;
}

// A single document holds the whole app state, keyed by a "sync code" the
// user chooses. Both devices enter the same code and share the same data.
export interface CloudSnapshot {
  data: unknown;
  updatedAt: number;
}

export async function pullCloud(code: string): Promise<CloudSnapshot | null> {
  const database = getDb();
  if (!database) return null;
  const ref = doc(database, "studySync", code);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const raw = snap.data() as CloudSnapshot | undefined;
  if (!raw || typeof raw.updatedAt !== "number") return null;
  return raw;
}

export async function pushCloud(code: string, data: unknown): Promise<void> {
  const database = getDb();
  if (!database) return;
  const ref = doc(database, "studySync", code);
  await setDoc(ref, { data, updatedAt: Date.now() });
}