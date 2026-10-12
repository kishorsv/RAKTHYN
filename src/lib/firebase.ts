import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAucDv5yjj9txTgD5Xhlts8O98w5fRt0og",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "savvy-yucca-r4dh4.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "savvy-yucca-r4dh4",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "savvy-yucca-r4dh4.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "181315851322",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:181315851322:web:01c5bfe08665278fa21103"
};

export const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);

const customDbId = import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID;
let firestoreInstance;
try {
  if (customDbId && customDbId !== "(default)") {
    firestoreInstance = getFirestore(app, customDbId);
  } else {
    firestoreInstance = getFirestore(app);
  }
} catch {
  firestoreInstance = getFirestore(app);
}

export const db = firestoreInstance;

export enum OperationType {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
}

export function handleFirestoreError(error: any, operationType: OperationType, path?: string) {
  const errMessage = error?.message || String(error);
  console.error(`Firestore error during ${operationType} on ${path || 'resource'}:`, errMessage);
  return {
    error: true,
    operationType,
    path,
    message: errMessage,
  };
}

export default app;
