import React, { useState } from 'react';

interface WelcomeScreenProps {
  onLogin: () => void;
  onRegister: () => void;
  onGuestDemo: () => Promise<void>;
  children?: React.ReactNode;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onLogin, onRegister, onGuestDemo, children }) => {
  const [isStartingDemo, setIsStartingDemo] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGuestDemo = async () => {
    setIsStartingDemo(true);
    setErrorMsg(null);
    try {
      await onGuestDemo();
    } catch {
      setErrorMsg('Demo başlatılırken bir sorun oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsStartingDemo(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md text-center space-y-8">
        <header className="space-y-3">
          <p className="text-xs uppercase tracking-[0.3em] text-emerald-400">AKN Global Group</p>
          <h1 className="text-3xl font-bold text-white">AuraBio Frekans</h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Biyo-akustik frekans rehberi; ön tarama, seans uygulaması ve karşılaştırmalı raporlama ile
            kişisel frekans takibinizi tek bir yerden yönetmenizi sağlar.
          </p>
        </header>

        <div className="space-y-3">
          <button
            onClick={onLogin}
            className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-colors cursor-pointer"
          >
            Giriş Yap
          </button>
          <button
            onClick={onRegister}
            className="w-full py-3 rounded-2xl border border-emerald-500/50 hover:bg-emerald-500/10 text-emerald-300 font-semibold transition-colors cursor-pointer"
          >
            Kayıt Ol / Bayi Başvurusu
          </button>
          <button
            onClick={handleGuestDemo}
            disabled={isStartingDemo}
            className="w-full py-3 rounded-2xl text-slate-300 hover:text-white hover:bg-slate-800/60 font-medium transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
          >
            {isStartingDemo ? 'Demo hazırlanıyor...' : 'Misafir Olarak Dene (30 dakika)'}
          </button>
          {errorMsg && <p className="text-sm text-rose-400">{errorMsg}</p>}
        </div>

        <footer className="pt-6 border-t border-slate-800">
          <p className="text-xs text-slate-500 leading-relaxed">
            Bu uygulama tıbbi teşhis koymaz ve hiçbir tedavinin yerini tutmaz. Sağlık şikâyetleriniz için
            mutlaka bir hekime başvurun.
          </p>
        </footer>
      </div>
      {children}
    </div>
  );
};
