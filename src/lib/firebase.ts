import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { doc, getDocFromServer, initializeFirestore } from 'firebase/firestore';
import staticFirebaseConfig from '../../firebase-applet-config.json';

const firebaseConfig = {
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || staticFirebaseConfig.projectId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || staticFirebaseConfig.appId,
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || staticFirebaseConfig.apiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || staticFirebaseConfig.authDomain,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || staticFirebaseConfig.storageBucket,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || staticFirebaseConfig.messagingSenderId,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || staticFirebaseConfig.measurementId,
};
const firestoreDatabaseId =
  import.meta.env.VITE_FIREBASE_DATABASE_ID || staticFirebaseConfig.firestoreDatabaseId || '(default)';

const app = initializeApp(firebaseConfig);
// Initializing firestore with specific settings to handle connectivity issues in sandboxed environments
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
  // Using a specific host can sometimes help with discovery in restrictive environments
  host: "firestore.googleapis.com",
  ssl: true,
}, firestoreDatabaseId);
export const auth = getAuth();

async function testConnection() {
  // Wait a bit for the app to settle and network to be established
  setTimeout(async () => {
    try {
      // Quietly test connection in the background
      await getDocFromServer(doc(db, 'test', 'connection'));
    } catch (error: any) {
      // Only log if it's not a standard connectivity delay
      if (error?.code !== 'unavailable' && !error?.message?.includes('offline')) {
        console.warn("Initial Firestore connectivity check failed. This is often temporary.", error);
      }
    }
  }, 5000); // 5 seconds wait
}
testConnection();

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
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
