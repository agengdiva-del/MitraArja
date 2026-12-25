import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, Auth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer, Firestore } from 'firebase/firestore';
import appletConfig from '../../firebase-applet-config.json';

function cleanEnv(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith('YOUR_') || trimmed.includes('PLACEHOLDER')) {
    return undefined;
  }
  return trimmed;
}

const resolvedConfig = {
  apiKey: cleanEnv(import.meta.env.VITE_FIREBASE_API_KEY) || cleanEnv(appletConfig.apiKey),
  authDomain: cleanEnv(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN) || cleanEnv(appletConfig.authDomain),
  projectId: cleanEnv(import.meta.env.VITE_FIREBASE_PROJECT_ID) || cleanEnv(appletConfig.projectId),
  storageBucket: cleanEnv(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET) || cleanEnv(appletConfig.storageBucket),
  messagingSenderId: cleanEnv(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID) || cleanEnv(appletConfig.messagingSenderId),
  appId: cleanEnv(import.meta.env.VITE_FIREBASE_APP_ID) || cleanEnv(appletConfig.appId),
};

export const firebaseDatabaseId: string =
  cleanEnv(import.meta.env.VITE_FIREBASE_DATABASE_ID) ||
  cleanEnv(appletConfig.firestoreDatabaseId) ||
  '(default)';

export const firebaseProjectId: string = resolvedConfig.projectId || '';

export const isFirebaseConfigured: boolean = Boolean(
  resolvedConfig.apiKey &&
  resolvedConfig.projectId &&
  resolvedConfig.appId
);

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;

if (isFirebaseConfigured) {
  try {
    appInstance = getApps().length > 0 ? getApp() : initializeApp(resolvedConfig);
    authInstance = getAuth(appInstance);
    // Always pass firestoreDatabaseId explicitly when using a named database
    dbInstance =
      firebaseDatabaseId && firebaseDatabaseId !== '(default)'
        ? getFirestore(appInstance, firebaseDatabaseId)
        : getFirestore(appInstance);
  } catch (err) {
    console.warn('Firebase initialization skipped, falling back to local mode:', err);
    appInstance = null;
    authInstance = null;
    dbInstance = null;
  }
}

export const app = appInstance;
export const auth = authInstance;
export const db = dbInstance;
export const isFallbackMode = !appInstance || !dbInstance || !authInstance;

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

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
    userId?: string;
    email?: string | null;
    emailVerified?: boolean;
    isAnonymous?: boolean;
    tenantId?: string | null;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo:
        auth?.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  return errInfo;
}

export async function testConnection(): Promise<boolean> {
  if (!db) return false;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore client is offline, using local fallback.');
      return false;
    }
    // Permission denied on test/connection still confirms server reachability
    return true;
  }
}
