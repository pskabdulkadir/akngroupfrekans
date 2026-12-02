import React, { useState } from 'react';
import { RefreshCw, ShieldCheck, Lock, AlertCircle, ArrowRight } from 'lucide-react';
import { verifyAdminCredentials, activateAdminSession } from '../utils/authManager';

interface SystemMaintenanceOverlayProps {
  onAdminAuthenticated: () => void;
}

export const SystemMaintenanceOverlay: React.FC<SystemMaintenanceOverlayProps> = ({
  onAdminAuthenticated,
}) => {
  const [showAdminLogin, setShowAdminLogin] = useState<boolean>(false);
  const [emailInput, setEmailInput] = useState<string>('psikologabdulkadirkan@gmail.com');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      verifyAdminCredentials(emailInput, passwordInput) ||
      verifyAdminCredentials(passwordInput)
    ) {
      activateAdminSession(emailInput);
      setErrorMsg(null);
      onAdminAuthenticated();
    } else {
      setErrorMsg('Yetkili yönetici bilgileri hatalı. Lütfen kontrol edip tekrar deneyin.');
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col justify-between px-6 py-10">
      {/* Top Minimal Brand Header */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between gap-4 pb-6 border-b border-emerald-100">
        <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
          AKN Global Group
        </span>
        <span className="text-xs font-semibold text-emerald-800 whitespace-nowrap">
          akngroupfrekans Platformu
        </span>
      </header>

      {/* Main Maintenance Notice */}
      <main className="max-w-xl w-full mx-auto my-auto py-12">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/35 p-8 sm:p-10 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl border border-emerald-200 bg-white text-emerald-700 mx-auto flex items-center justify-center shadow-sm">
            <RefreshCw className="w-7 h-7 animate-spin" style={{ animationDuration: '3.2s' }} />
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold tracking-[0.14em] text-emerald-700">
              AKN GROUP FREKANS PLATFORMU
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Tüm Sistem Güncelleniyor
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Sistemimiz şu anda yetkili yönetici tarafından bakım ve güncelleme moduna alınmıştır. Güncelleme tamamlandığında tüm modüller otomatik olarak tekrar aktif hale gelecektir.
            </p>
          </div>

          <div className="pt-2 border-t border-emerald-200/70">
            {!showAdminLogin ? (
              <button
                type="button"
                onClick={() => setShowAdminLogin(true)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-emerald-700/30 bg-white hover:bg-emerald-50 text-emerald-800 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Yetkili Yönetici Girişi</span>
              </button>
            ) : (
              <form onSubmit={handleAdminSubmit} className="mt-4 text-left space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Yetkili Yönetici Doğrulaması</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAdminLogin(false);
                      setErrorMsg(null);
                    }}
                    className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    Vazgeç
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Yönetici E-posta
                  </label>
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                    placeholder="psikologabdulkadirkan@gmail.com"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Yönetici Şifresi veya PIN
                  </label>
                  <input
                    type="password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                    placeholder="Yönetici şifrenizi girin"
                  />
                </div>

                {errorMsg && (
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>Yetkili Olarak Giriş Yap</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="max-w-5xl w-full mx-auto pt-6 border-t border-emerald-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
        <span className="font-semibold text-slate-800">AKN Global Group — Abdulkadir Kan</span>
        <span>Yetkili: Abdulkadir Kan · T.C. Kimlik No: 72469002796</span>
      </footer>
    </div>
  );
};
