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

import { clearNavigationState } from './utils/navigationState';

const STORAGE_ENTERED_APP_KEY = 'akn_has_entered_app_v1';
const STORAGE_MANUAL_WELCOME_KEY = 'akn_manual_welcome_v1';

function isDirectEntryLinkActive(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const viewParam = (searchParams.get('view') || searchParams.get('modal') || searchParams.get('sayfa') || '').toLowerCase();
    const hasHashNav = Boolean(window.location.hash && window.location.hash.length > 1);
    const hasReferralParam = Boolean(
      searchParams.get('ref') ||
      searchParams.get('referral') ||
      searchParams.get('bayi') ||
      searchParams.get('dealer') ||
      searchParams.get('bayilik') ||
      searchParams.get('mode')
    );
    const hasDirectView =
      viewParam === 'presentation' ||
      viewParam === 'business_presentation' ||
      viewParam === 'sunum' ||
      viewParam === 'technical' ||
      viewParam === 'technical_report' ||
      viewParam === 'register' ||
      viewParam === 'card' ||
      viewParam === 'bayi' ||
      viewParam === 'reseller' ||
      viewParam === 'reseller_dashboard' ||
      searchParams.get('demo') === '1' ||
      searchParams.get('trial') === '1';

    if (hasHashNav || hasDirectView || hasReferralParam) return true;

    if (sessionStorage.getItem(STORAGE_MANUAL_WELCOME_KEY) === 'true') {
      return false;
    }

    const storedLocal = localStorage.getItem(STORAGE_ENTERED_APP_KEY);
    const storedSession = sessionStorage.getItem(STORAGE_ENTERED_APP_KEY);
    if (storedLocal === 'true' || storedSession === 'true') return true;

    // Preserve last opened app page/session across refreshes even if iframe/browser cleared the entered flag
    const hasSavedNav = Boolean(
      sessionStorage.getItem('aurabio_navigation_state_v2') ||
      localStorage.getItem('aurabio_navigation_state_v2')
    );
    const hasActiveSession = Boolean(localStorage.getItem('aurabio_active_session_v1'));
    const rawDemo = localStorage.getItem('aurabio_device_demo_status_v1');
    const hasStartedDemo = Boolean(rawDemo && rawDemo.includes('"isStarted":true'));

    return hasSavedNav || hasActiveSession || hasStartedDemo;
  } catch {
    return false;
  }
}

export default function App() {
  const [hasEnteredApp, setHasEnteredApp] = useState<boolean>(() => isDirectEntryLinkActive());
  const [currentUser, setCurrentUser] = useState<UserMember | null>(() =>
    getActiveMemberSession()
  );
  const [systemStatus, setSystemStatus] = useState<SystemMaintenanceState>(() =>
    getSystemMaintenanceStatus()
  );

  useEffect(() => {
    if (hasEnteredApp) {
      try {
        sessionStorage.removeItem(STORAGE_MANUAL_WELCOME_KEY);
        localStorage.setItem(STORAGE_ENTERED_APP_KEY, 'true');
        sessionStorage.setItem(STORAGE_ENTERED_APP_KEY, 'true');
      } catch {
        // ignore
      }
    }
  }, [hasEnteredApp]);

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

  const handleEnterApp = () => {
    try {
      sessionStorage.removeItem(STORAGE_MANUAL_WELCOME_KEY);
      localStorage.setItem(STORAGE_ENTERED_APP_KEY, 'true');
      sessionStorage.setItem(STORAGE_ENTERED_APP_KEY, 'true');
    } catch {
      // ignore
    }
    setHasEnteredApp(true);
  };

  const handleReturnToWelcome = () => {
    try {
      soundEngine.stop();
    } catch {
      // Ignore
    }
    try {
      sessionStorage.setItem(STORAGE_MANUAL_WELCOME_KEY, 'true');
      localStorage.removeItem(STORAGE_ENTERED_APP_KEY);
      sessionStorage.removeItem(STORAGE_ENTERED_APP_KEY);
      clearNavigationState();
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch {
      // ignore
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
        <WelcomePage onEnterApp={handleEnterApp} />
      ) : (
        <FrequencyApp onReturnToWelcome={handleReturnToWelcome} />
      )}
    </>
  );
}
