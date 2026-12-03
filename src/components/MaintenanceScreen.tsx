import React, { useEffect, useState } from 'react';
import { Wrench, Power, ShieldCheck } from 'lucide-react';
import {
  DEFAULT_MAINTENANCE_MESSAGE,
  MaintenanceState,
  setMaintenanceState,
  subscribeToMaintenance,
} from '../utils/maintenanceManager';

export const MaintenanceScreen: React.FC<{ message: string; onOpenAdmin: () => void }> = ({
  message,
  onOpenAdmin,
}) => (
  <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
    <div className="max-w-md w-full text-center space-y-5">
      <div className="mx-auto w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center">
        <Wrench className="w-8 h-8 text-amber-300" />
      </div>
      <h1 className="text-2xl font-bold">Bakım Çalışması</h1>
      <p className="text-sm text-slate-300 leading-relaxed">{message}</p>
      <button
        onClick={onOpenAdmin}
        className="text-xs text-slate-500 hover:text-slate-300 underline underline-offset-4 cursor-pointer"
      >
        Yönetici girişi
      </button>
    </div>
  </div>
);

export const MaintenanceControlCard: React.FC<{ updatedBy: string }> = ({ updatedBy }) => {
  const [state, setState] = useState<MaintenanceState>({
    enabled: false,
    message: DEFAULT_MAINTENANCE_MESSAGE,
  });
  const [draftMessage, setDraftMessage] = useState<string>(DEFAULT_MAINTENANCE_MESSAGE);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return subscribeToMaintenance((next) => {
      setState(next);
      setDraftMessage(next.message);
    });
  }, []);

  const toggle = async () => {
    setIsSaving(true);
    setError(null);
    try {
      await setMaintenanceState(!state.enabled, draftMessage, updatedBy);
    } catch (err) {
      console.error('Bakım durumu kaydedilemedi:', err);
      setError('Bakım durumu kaydedilemedi. Bağlantınızı kontrol edip tekrar deneyin.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="px-6 py-3 bg-slate-950/70 border-b border-slate-800 shrink-0">
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <ShieldCheck className={`w-4 h-4 ${state.enabled ? 'text-amber-300' : 'text-emerald-400'}`} />
          <span className="text-xs font-bold">
            {state.enabled ? 'Sistem bakımda: kullanıcı erişimi kapalı' : 'Sistem açık'}
          </span>
        </div>
        <input
          value={draftMessage}
          onChange={(e) => setDraftMessage(e.target.value)}
          disabled={state.enabled}
          maxLength={300}
          placeholder="Bakım ekranında gösterilecek mesaj"
          className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 disabled:opacity-60"
        />
        <button
          onClick={toggle}
          disabled={isSaving}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 ${
            state.enabled
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
          }`}
        >
          <Power className="w-4 h-4" />
          {state.enabled ? 'Bakımı Kaldır' : 'Bakımı Başlat'}
        </button>
      </div>
      {error && <p className="mt-2 text-xs text-rose-400">{error}</p>}
    </div>
  );
};
