import { initializeApp } from 'firebase/app';
import { browserSessionPersistence, getAuth, setPersistence } from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'gen-lang-client-0978124683',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:1062645597910:web:a2b5e3c7beda20cc10ab77',
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyC6ca_fkhvUx4IQ39-roZk7_5HT_lq21Z4',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'gen-lang-client-0978124683.firebaseapp.com',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'gen-lang-client-0978124683.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '1062645597910',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || undefined,
};
const firestoreDatabaseId = import.meta.env.VITE_FIREBASE_DATABASE_ID || 'ai-studio-e853d1fa-e7d6-407d-89f7-0080aae0ace8';

export const firebaseEnvironmentConfigured = Boolean(
  firebaseConfig.projectId &&
  firebaseConfig.appId &&
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain
);

const app = initializeApp(
  firebaseEnvironmentConfigured
    ? firebaseConfig
    : {
        projectId: 'nmapl-unconfigured',
        appId: '1:000000000000:web:0000000000000000000000',
        apiKey: 'nmapl-unconfigured',
        authDomain: 'nmapl-unconfigured.firebaseapp.com',
      }
);
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
  host: "firestore.googleapis.com",
  ssl: true,
}, firestoreDatabaseId);
export const auth = firebaseEnvironmentConfigured ? getAuth() : null;

if (auth) {
  void setPersistence(auth, browserSessionPersistence).catch(() => {
    // Authentication remains protected by Firebase even if persistence cannot be configured.
  });
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  if (import.meta.env.DEV) {
    // Technical details are intentionally logged only in development.
    console.error('Firestore operation failed:', { operationType, path, code: error instanceof Error ? error.message : 'unknown' });
  }
  throw new Error('The requested operation could not be completed.');
}
