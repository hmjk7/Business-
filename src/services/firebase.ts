import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getDatabase, type Database } from 'firebase/database';
import { doc, getDocFromServer, getFirestore, type Firestore } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: 'AIzaSyDFBlxvVUmPTeX0FkfFU0kZOHWqY6Uk13M',
  authDomain: 'watch-2f9a9.firebaseapp.com',
  databaseURL: 'https://watch-2f9a9-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'watch-2f9a9',
  storageBucket: 'watch-2f9a9.firebasestorage.app',
  messagingSenderId: '876301474941',
  appId: '1:876301474941:web:24efe871fa741b0b9fa514',
} as const;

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
  };
}

export function isTestRuntime(): boolean {
  const env = (import.meta as { env?: { MODE?: string; VITEST?: boolean } }).env;
  if (env?.VITEST || env?.MODE === 'test') return true;
  return typeof process !== 'undefined' && Boolean(process.env?.VITEST);
}

const app: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db: Firestore = getFirestore(app);
const rtdb: Database = getDatabase(app, firebaseConfig.databaseURL);

export { app, db, rtdb };

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      email: null,
      emailVerified: null,
      isAnonymous: null,
      tenantId: null,
      providerInfo: [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirebaseConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    return false;
  }
}
