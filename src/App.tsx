import { useEffect, useState } from 'react';
import { ShieldCheck, Power, AlertTriangle } from 'lucide-react';
import { WelcomePage } from './components/WelcomePage';
import { SystemMaintenanceOverlay } from './components/SystemMaintenanceOverlay';
import FrequencyApp from './FrequencyApp';
import { soundEngine } from './utils/soundEngine';
import {
  getActiveMemberSession,
  isUserAdmin,
  UserMember,
} from './utils/authManager';
import {
  getSystemMaintenanceStatus,
  setSystemMaintenanceMode,
  subscribeToSystemStatus,
  SystemMaintenanceState,
} from './utils/systemStatusManager';

function isPresentationLinkActive(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const viewParam = (searchParams.get('view') || searchParams.get('modal') || '').toLowerCase();
    const hashLower = (window.location.hash || '').toLowerCase();
    return (
      viewParam === 'presentation' ||
      viewParam === 'business_presentation' ||
      viewParam === 'sunum' ||
      hashLower.includes('presentation') ||
      hashLower.includes('sunum')
    );
  } catch {
    return false;
  }
}

export default function App() {
  const [hasEnteredApp, setHasEnteredApp] = useState<boolean>(() => isPresentationLinkActive());
  const [currentUser, setCurrentUser] = useState<UserMember | null>(() =>
    getActiveMemberSession()
  );
  const [systemStatus, setSystemStatus] = useState<SystemMaintenanceState>(() =>
    getSystemMaintenanceStatus()
  );

  useEffect(() => {
    const unsubscribeSystem = subscribeToSystemStatus((nextState) => {
      setSystemStatus(nextState);
    });

    const syncSession = () => {
      setCurrentUser(getActiveMemberSession());
    };

    window.addEventListener('aurabio_session_updated', syncSession);
    window.addEventListener('storage', syncSession);

    return () => {
      unsubscribeSystem();
      window.removeEventListener('aurabio_session_updated', syncSession);
      window.removeEventListener('storage', syncSession);
    };
  }, []);

  const isAdmin = isUserAdmin(currentUser);
  const isSystemLockedForVisitor = systemStatus.isStopped && !isAdmin;

  // Automatically halt audio playback if the system is locked for non-admin visitors
  useEffect(() => {
    if (isSystemLockedForVisitor) {
      try {
        soundEngine.stop();
      } catch {
        // Ignore if audio context is inactive
      }
    }
  }, [isSystemLockedForVisitor]);

  const handleReturnToWelcome = () => {
    try {
      soundEngine.stop();
    } catch {
      // Ignore
    }
    setHasEnteredApp(false);
  };

  if (isSystemLockedForVisitor) {
    return (
      <SystemMaintenanceOverlay
        onAdminAuthenticated={() => {
          setCurrentUser(getActiveMemberSession());
        }}
      />
    );
  }

  return (
    <>
      {/* Non-blocking Admin Maintenance Banner when system is stopped for visitors */}
      {systemStatus.isStopped && isAdmin && (
        <div className="bg-rose-950 text-rose-100 border-b border-rose-500/50 px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-3 z-[60] relative">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>
              Sistem Güncelleniyor Modu Aktif — Ziyaretçilere kilitli. Yalnızca yetkili yönetici işlem yapabilir.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1 text-emerald-300 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Yetkili Yönetici</span>
            </span>
            <button
              type="button"
              onClick={() => setSystemMaintenanceMode(false, currentUser?.email)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors cursor-pointer"
            >
              <Power className="w-3.5 h-3.5" />
              <span>Sistemi Aktif Et</span>
            </button>
          </div>
        </div>
      )}

      {!hasEnteredApp ? (
        <WelcomePage onEnterApp={() => setHasEnteredApp(true)} />
      ) : (
        <FrequencyApp onReturnToWelcome={handleReturnToWelcome} />
      )}
    </>
  );
}
