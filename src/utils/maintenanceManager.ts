import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface MaintenanceState {
  enabled: boolean;
  message: string;
  updatedAt?: string;
  updatedBy?: string;
}

export const DEFAULT_MAINTENANCE_MESSAGE =
  'Sistem kısa süreli bakımda. Lütfen daha sonra tekrar deneyin.';

const MAINTENANCE_ADMIN_UIDS = [
  '7PdsazilJVWkns7Bx9OU6kv71ae2',
  'YiHbrF9Sx1eeeS9Gd86uqo9XTN42',
];

export function canBypassMaintenance(user: { uid?: string; role?: string } | null | undefined): boolean {
  if (!user) return false;
  return user.role === 'admin' || (!!user.uid && MAINTENANCE_ADMIN_UIDS.includes(user.uid));
}

const maintenanceRef = () => doc(db, 'system_settings', 'maintenance');

export function subscribeToMaintenance(onChange: (state: MaintenanceState) => void): () => void {
  return onSnapshot(
    maintenanceRef(),
    (snap) => {
      const data = snap.data();
      onChange({
        enabled: data?.enabled === true,
        message: typeof data?.message === 'string' && data.message.trim()
          ? data.message
          : DEFAULT_MAINTENANCE_MESSAGE,
        updatedAt: typeof data?.updatedAt === 'string' ? data.updatedAt : undefined,
        updatedBy: typeof data?.updatedBy === 'string' ? data.updatedBy : undefined,
      });
    },
    (err) => {
      console.warn('Bakım durumu okunamadı:', err);
      onChange({ enabled: false, message: DEFAULT_MAINTENANCE_MESSAGE });
    }
  );
}

export async function setMaintenanceState(
  enabled: boolean,
  message: string,
  updatedBy: string
): Promise<void> {
  await setDoc(
    maintenanceRef(),
    {
      enabled,
      message: message.trim() || DEFAULT_MAINTENANCE_MESSAGE,
      updatedBy,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );
}
