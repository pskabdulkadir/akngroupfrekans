import React, { useState } from 'react';
import { ArrowRight, ShieldCheck, FileText, ChevronRight } from 'lucide-react';
import { LegalContractsModal, LegalContractTab } from './LegalContractsModal';
import { MedicalDisclaimerModal } from './MedicalDisclaimerModal';

interface WelcomePageProps {
  onEnterApp: () => void;
}

const HERO_IMAGE_SRC = '/src/assets/images/welcome_emerald_resonance_1796080282167.jpg';

export const WelcomePage: React.FC<WelcomePageProps> = ({ onEnterApp }) => {
  const [legalModalTab, setLegalModalTab] = useState<LegalContractTab | null>(null);
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState<boolean>(false);
  const [imageFailed, setImageFailed] = useState<boolean>(false);

  const openLegalTab = (tab: LegalContractTab) => {
    setLegalModalTab(tab);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col overflow-x-hidden max-w-full">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-emerald-100">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-2 sm:gap-8">
          <a
            href="#platform"
            className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 truncate min-w-0"
          >
            AKN Global Group
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#platform"
              className="hover:text-emerald-800 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Platform
            </a>
            <a
              href="#features"
              className="hover:text-emerald-800 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Özellikler
            </a>
            <a
              href="#legal"
              className="hover:text-emerald-800 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Yasal Bilgilendirme
            </a>
            <a
              href="#contracts"
              className="hover:text-emerald-800 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Sözleşmeler
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onEnterApp}
              className="px-3 sm:px-4 py-2 text-[11px] sm:text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              akngroupfrekans Aç
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-full overflow-x-hidden">
        {/* Hero Welcome Section */}
        <section id="platform" className="pt-10 pb-12 sm:pt-20 sm:pb-20 px-4 sm:px-6">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <div className="flex items-center justify-center gap-2 text-sm font-medium text-slate-600">
              <span className="text-slate-900 font-semibold">AKN Global Group</span>
              <span aria-hidden="true" className="text-emerald-600">·</span>
              <span className="text-emerald-700">akngroupfrekans Platformu</span>
            </div>

            <p className="text-xs sm:text-sm font-semibold tracking-[0.14em] text-emerald-700">
              AKN GROUP FREKANS PLATFORMU
            </p>

            <h1
              className="font-display font-bold tracking-tight text-slate-900 text-balance mx-auto"
              style={{ fontSize: 'clamp(2.5rem, 5vw, 3.75rem)', lineHeight: 1.08 }}
            >
              Hoş Geldiniz
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-xl mx-auto leading-relaxed">
              akngroupfrekans sayfasına başlamak için aşağıdaki butona tıklayın.
            </p>

            {/* Primary Center Welcome CTA */}
            <div className="pt-3 flex justify-center">
              <button
                type="button"
                onClick={onEnterApp}
                className="w-full sm:w-auto max-w-full inline-flex items-center justify-center gap-2.5 sm:gap-3 px-5 sm:px-8 py-3.5 sm:py-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] text-white font-semibold text-sm sm:text-base shadow-lg shadow-emerald-900/15 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer text-center"
              >
                <span>akngroupfrekans Platformuna Başla</span>
                <ArrowRight className="w-5 h-5 shrink-0" />
              </button>
            </div>
          </div>

          {/* Balanced 2-Column Visual & Platform Capabilities Split */}
          <div
            id="features"
            className="max-w-6xl mx-auto mt-14 sm:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
          >
            <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-emerald-200/80 bg-emerald-50/40 min-h-[280px] sm:min-h-[360px]">
              {!imageFailed ? (
                <img
                  src={HERO_IMAGE_SRC}
                  alt="AKN Global Group akngroupfrekans platformu beyaz ve zümrüt yeşili mimari rezonans alanı"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-full lg:h-full object-cover block"
                />
              ) : (
                <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center p-10 bg-gradient-to-br from-white via-emerald-50 to-emerald-100/70 text-center space-y-3">
                  <div className="w-16 h-16 rounded-2xl border border-emerald-300 bg-white flex items-center justify-center text-emerald-700">
                    <ShieldCheck className="w-8 h-8" />
                  </div>
                  <p className="font-display text-lg font-semibold text-slate-900">
                    akngroupfrekans Platformu
                  </p>
                  <p className="text-sm text-emerald-800">
                    Bio-Rezonans, Çakra &amp; Letaif Analizi, Ses Motoru
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-emerald-200/80 bg-emerald-50/35 p-4 sm:p-8 flex flex-col justify-between space-y-6 sm:space-y-8">
              <div className="space-y-2">
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                  akngroupfrekans Platformu
                </h2>
                <p className="text-sm font-medium text-emerald-800">
                  Bio-Rezonans, Çakra &amp; Letaif Analizi, Ses Motoru
                </p>
              </div>

              <div className="divide-y divide-emerald-200/70">
                <div className="py-4 first:pt-0">
                  <h3 className="text-sm font-semibold text-slate-900">
                    01. Bio-Rezonans Analiz Motoru
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    Optik kamera tabanlı enerji alanı ve bireysel frekans farkındalık analizi.
                  </p>
                </div>

                <div className="py-4">
                  <h3 className="text-sm font-semibold text-slate-900">
                    02. Çakra &amp; Letaif Analizi
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    7 çakra ve 7 letaif merkezi için yapılandırılmış rezonans eşleştirme modülleri.
                  </p>
                </div>

                <div className="py-4 last:pb-0">
                  <h3 className="text-sm font-semibold text-slate-900">
                    03. Akustik Ses Motoru
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    Yaşam kalitesi ve zihinsel dengeleme odaklı çok katmanlı frekans ses oturumları.
                  </p>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={onEnterApp}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 rounded-xl border border-emerald-700 bg-white hover:bg-emerald-50 text-emerald-800 font-semibold text-xs sm:text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer text-center"
                >
                  <span>akngroupfrekans Uygulamasını Aç</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Mandatory Legal Information Section */}
        <section id="legal" className="pb-12 sm:pb-16 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 sm:p-10 space-y-5">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div className="space-y-3 min-w-0">
                  <h2 className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900">
                    YASAL ZORUNLU BİLGİLENDİRME: TIBBİ TEŞHİS VE TEDAVİ AMACI TAŞIMAZ
                  </h2>
                  <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed max-w-4xl">
                    AKN Global Group bünyesindeki Bio-Rezonans, Çakra &amp; Letaif Analiz motorları ve frekans uygulamaları tıbbi bir cihaz veya tedavi yöntemi DEĞİLDİR. Hastalıkları teşhis, tedavi veya rehabilite etmez. Sadece bireysel farkındalık, yaşam kalitesi ve enerji dengeleme amaçlı dijital analiz yazılımıdır. Her türlü sağlık sorununuz için lütfen uzman bir doktora veya sağlık kuruluşuna başvurunuz.
                  </p>
                </div>
              </div>

              <div className="pt-1 sm:pl-8">
                <button
                  type="button"
                  onClick={() => setIsDisclaimerOpen(true)}
                  className="w-full sm:w-auto inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-lg border border-emerald-700/30 bg-white hover:bg-emerald-50 text-emerald-800 text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer text-left"
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>Detaylı Tıbbi Sorumluluk Reddi (Medical Disclaimer) Metnini Görüntüle</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer with Legal Contracts & Corporate Credentials */}
      <footer id="contracts" className="border-t border-emerald-100 bg-white py-8 sm:py-10 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-600">
            <button
              type="button"
              onClick={() => openLegalTab('distanceSale')}
              className="hover:text-emerald-800 hover:underline underline-offset-4 transition-colors text-left cursor-pointer"
            >
              Mesafeli Satış Sözleşmesi
            </button>
            <button
              type="button"
              onClick={() => openLegalTab('preInfo')}
              className="hover:text-emerald-800 hover:underline underline-offset-4 transition-colors text-left cursor-pointer"
            >
              Ön Bilgilendirme Formu
            </button>
            <button
              type="button"
              onClick={() => openLegalTab('cancellationRefund')}
              className="hover:text-emerald-800 hover:underline underline-offset-4 transition-colors text-left cursor-pointer"
            >
              İptal, İade &amp; Cayma Hakkı Şartları
            </button>
            <button
              type="button"
              onClick={() => openLegalTab('terms')}
              className="hover:text-emerald-800 hover:underline underline-offset-4 transition-colors text-left cursor-pointer"
            >
              Kullanım Koşulları &amp; Güvenlik
            </button>
            <button
              type="button"
              onClick={() => openLegalTab('kvkk')}
              className="hover:text-emerald-800 hover:underline underline-offset-4 transition-colors text-left cursor-pointer"
            >
              KVKK Aydınlatma &amp; Gizlilik Politikası
            </button>
            <button
              type="button"
              onClick={() => setIsDisclaimerOpen(true)}
              className="hover:text-emerald-800 hover:underline underline-offset-4 transition-colors text-left cursor-pointer"
            >
              Tıbbi Sorumluluk Reddi (Disclaimer)
            </button>
          </div>

          <div className="pt-6 border-t border-emerald-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs sm:text-sm text-slate-600">
            <div className="font-semibold text-slate-900">
              AKN Global Group — Abdulkadir Kan
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
              <span>T.C. Kimlik No: 72469002796</span>
              <span aria-hidden="true" className="text-emerald-400">·</span>
              <span>Yetkili: Abdulkadir Kan</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Legal Contracts Modal */}
      {legalModalTab && (
        <LegalContractsModal
          key={legalModalTab}
          isOpen={true}
          initialTab={legalModalTab}
          onClose={() => setLegalModalTab(null)}
        />
      )}

      {/* Medical Disclaimer Modal */}
      <MedicalDisclaimerModal
        isOpen={isDisclaimerOpen}
        onAccept={() => setIsDisclaimerOpen(false)}
      />
    </div>
  );
};
