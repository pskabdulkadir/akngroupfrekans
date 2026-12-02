import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface SystemMaintenanceState {
  isStopped: boolean;
  updatedAt: string;
  updatedBy?: string;
  message?: string;
}

const LOCAL_MAINTENANCE_KEY = 'akngroupfrekans_system_maintenance_v1';
const MAINTENANCE_EVENT_NAME = 'akngroupfrekans_system_status_changed';

const DEFAULT_STATE: SystemMaintenanceState = {
  isStopped: false,
  updatedAt: new Date(0).toISOString(),
  updatedBy: '',
  message: 'Tüm Sistem Güncelleniyor',
};

function parseTimestamp(iso?: string): number {
  if (!iso) return 0;
  const ts = Date.parse(iso);
  return Number.isNaN(ts) ? 0 : ts;
}

export function getSystemMaintenanceStatus(): SystemMaintenanceState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(LOCAL_MAINTENANCE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<SystemMaintenanceState>;
    return {
      isStopped: Boolean(parsed.isStopped),
      updatedAt: parsed.updatedAt || DEFAULT_STATE.updatedAt,
      updatedBy: parsed.updatedBy || '',
      message: parsed.message || DEFAULT_STATE.message,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function saveLocalMaintenanceStatus(state: SystemMaintenanceState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LOCAL_MAINTENANCE_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent(MAINTENANCE_EVENT_NAME, { detail: state }));
  } catch {
    // Ignore storage quota errors
  }
}

export async function setSystemMaintenanceMode(
  isStopped: boolean,
  updatedBy?: string
): Promise<SystemMaintenanceState> {
  const nextState: SystemMaintenanceState = {
    isStopped,
    updatedAt: new Date().toISOString(),
    updatedBy: updatedBy || 'Sistem Yöneticisi',
    message: isStopped
      ? 'Tüm Sistem Güncelleniyor'
      : 'Sistem Aktif',
  };

  saveLocalMaintenanceStatus(nextState);

  try {
    const docRef = doc(db, 'system_config', 'maintenance_status');
    await setDoc(docRef, nextState, { merge: true });
  } catch (err) {
    console.debug('Firestore system maintenance sync notice (local state active):', err);
  }

  return nextState;
}

export function subscribeToSystemStatus(
  onChange: (state: SystemMaintenanceState) => void
): () => void {
  let active = true;
  let current = getSystemMaintenanceStatus();
  onChange(current);

  const applyIfNewer = (incoming: SystemMaintenanceState) => {
    if (!active) return;
    const incomingTs = parseTimestamp(incoming.updatedAt);
    const currentTs = parseTimestamp(current.updatedAt);
    if (incomingTs >= currentTs) {
      current = incoming;
      saveLocalWithoutEvent(incoming);
      onChange(incoming);
    }
  };

  function saveLocalWithoutEvent(state: SystemMaintenanceState) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(LOCAL_MAINTENANCE_KEY, JSON.stringify(state));
    } catch {
      // Ignore
    }
  }

  const handleCustomEvent = (e: Event) => {
    const customEvent = e as CustomEvent<SystemMaintenanceState>;
    const next = customEvent.detail || getSystemMaintenanceStatus();
    current = next;
    if (active) onChange(next);
  };

  const handleStorageEvent = (e: StorageEvent) => {
    if (e.key === LOCAL_MAINTENANCE_KEY) {
      const next = getSystemMaintenanceStatus();
      current = next;
      if (active) onChange(next);
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener(MAINTENANCE_EVENT_NAME, handleCustomEvent);
    window.addEventListener('storage', handleStorageEvent);
  }

  // Hydrate once from Firestore and subscribe to real-time updates
  let unsubFirestore: (() => void) | null = null;
  try {
    const docRef = doc(db, 'system_config', 'maintenance_status');
    getDoc(docRef)
      .then((snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<SystemMaintenanceState>;
          applyIfNewer({
            isStopped: Boolean(data.isStopped),
            updatedAt: data.updatedAt || DEFAULT_STATE.updatedAt,
            updatedBy: data.updatedBy || '',
            message: data.message || DEFAULT_STATE.message,
          });
        }
      })
      .catch(() => {});

    unsubFirestore = onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<SystemMaintenanceState>;
          applyIfNewer({
            isStopped: Boolean(data.isStopped),
            updatedAt: data.updatedAt || DEFAULT_STATE.updatedAt,
            updatedBy: data.updatedBy || '',
            message: data.message || DEFAULT_STATE.message,
          });
        }
      },
      () => {
        // Silently ignore permission errors when Firestore rules are restrictive
      }
    );
  } catch {
    // Ignore
  }

  return () => {
    active = false;
    if (typeof window !== 'undefined') {
      window.removeEventListener(MAINTENANCE_EVENT_NAME, handleCustomEvent);
      window.removeEventListener('storage', handleStorageEvent);
    }
    if (unsubFirestore) unsubFirestore();
  };
}
