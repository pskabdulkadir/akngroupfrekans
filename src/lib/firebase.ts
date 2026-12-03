import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeFirestore, getFirestore, Firestore, setLogLevel, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';
import { getAuth, Auth, browserLocalPersistence, setPersistence } from 'firebase/auth';

export const firebaseConfig = {
  apiKey: "AIzaSyAwc6DNin86x7uskR6tkK29urGyvrzITwM",
  authDomain: "akngroupfrekans.firebaseapp.com",
  projectId: "akngroupfrekans",
  storageBucket: "akngroupfrekans.firebasestorage.app",
  messagingSenderId: "860522413382",
  appId: "1:860522413382:web:06fab57f4af2837599b947"
};

// Suppress noisy Firestore internal offline connection retry logs
try {
  setLogLevel('silent');
} catch {
  // Ignore
}

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

let firestoreDb: Firestore;
try {
  firestoreDb = initializeFirestore(app, {
    ignoreUndefinedProperties: true,
    experimentalAutoDetectLongPolling: true,
    // Keep Firestore data available immediately after refresh and coordinate tabs.
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager(),
    }),
  });
} catch {
  firestoreDb = getFirestore(app);
}

export const db: Firestore = firestoreDb;
export const auth: Auth = getAuth(app);

// Keep any Firebase Auth session across reloads without creating anonymous users.
// The application has its own dealer/member credentials, so an anonymous sign-up
// request would be unnecessary and fails when Anonymous Authentication is disabled.
let authPersistenceReady: Promise<void> | null = null;
if (typeof window !== 'undefined') {
  authPersistenceReady = setPersistence(auth, browserLocalPersistence).catch((error) => {
    console.debug('Firebase Auth persistence notice:', error);
  });
}

export async function ensureFirebaseAuthUser(_email?: string, _password?: string): Promise<any> {
  try {
    if (authPersistenceReady) {
      await authPersistenceReady;
    }
    return auth.currentUser || null;
  } catch (error) {
    // Firestore is also used with the app's local member session and public rules.
    console.debug('Firebase Auth availability notice:', error);
    return auth.currentUser || null;
  }
}

function parseFirestoreRestValue(val: any): any {
  if (!val || typeof val !== 'object') return undefined;
  if ('stringValue' in val) return val.stringValue;
  if ('booleanValue' in val) return val.booleanValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('timestampValue' in val) return val.timestampValue;
  if ('nullValue' in val) return null;
  if ('arrayValue' in val) {
    const arr = Array.isArray(val.arrayValue?.values) ? val.arrayValue.values : [];
    return arr.map(parseFirestoreRestValue).filter((v: any) => v !== undefined);
  }
  if ('mapValue' in val) {
    return parseFirestoreRestFields(val.mapValue?.fields || {});
  }
  return undefined;
}

function parseFirestoreRestFields(fields: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = {};
  if (!fields || typeof fields !== 'object') return out;
  for (const [k, v] of Object.entries(fields)) {
    const parsed = parseFirestoreRestValue(v);
    if (parsed !== undefined) out[k] = parsed;
  }
  return out;
}

export async function fetchFirestoreCollectionRest<T = Record<string, any>>(
  collectionName: string,
  idField: string = 'uid'
): Promise<T[] | null> {
  if (typeof fetch !== 'function') return null;
  try {
    const baseUrl = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents/${encodeURIComponent(collectionName)}`;
    const items: T[] = [];
    let pageToken: string | undefined = undefined;
    let safety = 0;

    do {
      const url = pageToken
        ? `${baseUrl}?pageSize=200&pageToken=${encodeURIComponent(pageToken)}`
        : `${baseUrl}?pageSize=200`;
      const res = await fetch(url, { method: 'GET', cache: 'no-store' });
      if (!res.ok) return null;
      const json = await res.json();
      const docs = Array.isArray(json?.documents) ? json.documents : [];
      for (const d of docs) {
        const docId = typeof d?.name === 'string' ? d.name.split('/').pop() : '';
        if (!docId) continue;
        const parsed = parseFirestoreRestFields(d.fields || {});
        items.push({ ...parsed, [idField]: docId } as T);
      }
      pageToken = json?.nextPageToken;
      safety++;
    } while (pageToken && safety < 5);

    return items;
  } catch {
    return null;
  }
}

export default { db, auth, ensureFirebaseAuthUser, firebaseConfig, fetchFirestoreCollectionRest };
