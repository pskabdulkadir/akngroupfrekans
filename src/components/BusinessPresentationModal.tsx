import React, { useState, useEffect } from 'react';
import {
  X,
  ArrowLeft,
  Sparkles,
  Share2,
  Copy,
  Check,
  CheckCircle2,
  FileText,
  Download,
  TrendingUp,
  ShieldCheck,
  Coins,
  Briefcase,
  Smartphone,
  Activity,
  Zap,
  Award,
  ArrowRight,
  Compass,
  Calculator,
  BookOpen,
  ChevronRight,
  Send,
  Lock,
  Layers,
  ListChecks,
  Radio,
} from 'lucide-react';
import { UserMember, BANK_INFO, ADMIN_PHONE, isDealerFullyApproved } from '../utils/authManager';
import {
  Reseller,
  DealerPackage,
  getDealerPackages,
  getActiveResellerSession,
  getStoredReferralCode,
  setStoredReferralCode,
  getResellerByCode,
  detectAndSaveReferralCodeFromUrl,
} from '../utils/resellerManager';
import { downloadTechnicalReportWord, downloadTechnicalReportPDF } from '../utils/technicalReportExport';

interface BusinessPresentationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: UserMember | null;
  onOpenAuthModal?: (mode?: 'login' | 'register' | 'dealer') => void;
  onOpenResellerModal?: (tab?: 'overview' | 'packages' | 'share') => void;
}

type PresentationSection =
  | 'what_it_is'
  | 'earnings'
  | 'how_to_use'
  | 'simulator'
  | 'packages'
  | 'share';

const SECTION_ITEMS: {
  id: PresentationSection;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'what_it_is',
    title: '1. Platform & Güncel Özellikler',
    subtitle: 'AKN Global Group • akngroupfrekans.com teknolojisi',
    icon: Sparkles,
  },
  {
    id: 'earnings',
    title: '2. Şeffaf Seans Gelir Modeli',
    subtitle: '1,00 $ / Seans birim maliyetli kazanç yapısı',
    icon: TrendingUp,
  },
  {
    id: 'how_to_use',
    title: '3. Seans & Raporlama Akışı',
    subtitle: '15 sn sensör taraması, Dualar, Paranormal & %0 arınma',
    icon: ListChecks,
  },
  {
    id: 'simulator',
    title: '4. Gelir Hesaplama Simülatörü',
    subtitle: 'Aylık ve yıllık seans kâr projeksiyonu',
    icon: Calculator,
  },
  {
    id: 'packages',
    title: '5. Tüm Kredi Paketleri (14 Paket)',
    subtitle: '101 — 6.031 Seans arası tüm USD paketler',
    icon: Coins,
  },
  {
    id: 'share',
    title: '6. Paylaşım Linki & Bayi Başvurusu',
    subtitle: 'akngroupfrekans.com linki, PDF/Word katalog ve kayıt',
    icon: Share2,
  },
];

export const BusinessPresentationModal: React.FC<BusinessPresentationModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onOpenAuthModal,
  onOpenResellerModal,
}) => {
  const [activeSection, setActiveSection] = useState<PresentationSection>('what_it_is');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [activeReseller, setActiveReseller] = useState<Reseller | null>(() => getActiveResellerSession());
  const [referredDealerInfo, setReferredDealerInfo] = useState<Reseller | null>(null);
  const [dealerPackages, setDealerPackages] = useState<DealerPackage[]>(() => getDealerPackages());

  // Interactive Session Earnings Calculator State (clean per-session economics)
  const [calcClientsPerMonth, setCalcClientsPerMonth] = useState<number>(30);
  const [calcPricePerSession, setCalcPricePerSession] = useState<number>(50);
  const [calcSelectedPkgPrice, setCalcSelectedPkgPrice] = useState<number>(603);

  const activeReferralCode =
    activeReseller?.referralCode ||
    currentUser?.dealerDetails?.referralCode ||
    currentUser?.referredByCode ||
    detectAndSaveReferralCodeFromUrl() ||
    getStoredReferralCode() ||
    '';

  const isUserDealer =
    isDealerFullyApproved(currentUser, activeReseller?.status) ||
    activeReseller?.status === 'active';

  useEffect(() => {
    if (!isOpen) return;
    const res = getActiveResellerSession();
    if (res) {
      setActiveReseller(res);
      setReferredDealerInfo(res);
    }
    setDealerPackages(getDealerPackages());

    const resolveDealer = async () => {
      const code = activeReferralCode || detectAndSaveReferralCodeFromUrl() || getStoredReferralCode();
      if (code) {
        setStoredReferralCode(code);
        const match = await getResellerByCode(code);
        if (match) {
          setReferredDealerInfo(match);
        }
      }
    };
    resolveDealer();
  }, [isOpen, currentUser, activeReferralCode]);

  if (!isOpen) return null;

  const currentOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'https://akngroupfrekans.com';
  const fullShareUrl = activeReferralCode
    ? `${currentOrigin}/?ref=${encodeURIComponent(activeReferralCode)}&view=presentation`
    : `${currentOrigin}/?view=presentation`;
  const registerShareUrl = activeReferralCode
    ? `${currentOrigin}/?ref=${encodeURIComponent(activeReferralCode)}#register`
    : `${currentOrigin}/#register`;

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(fullShareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleCopyCode = () => {
    if (activeReferralCode && navigator.clipboard) {
      navigator.clipboard.writeText(activeReferralCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2500);
    }
  };

  const waShareText = encodeURIComponent(
    `AKN Global Group • akngroupfrekans.com Dijital İş Sunum Kataloğu\n\n` +
      `15 sn canlı kamera & sensör taraması, 114 Kur'an Suresi (Dualar), Paranormal Temizleme & Yıldız Yükseltme (1-30 dk), sınırsız çoklu frekans yükleme, %0 arınma doğrulamalı 12 bölümlü PDF rapor ve 1,00 $ / Seans maliyetli 14 kredi paketini inceleyin:\n` +
      `${fullShareUrl}` +
      (activeReferralCode ? `\n\nDavet Kodu: ${activeReferralCode}` : '')
  );
  const waShareLink = `https://wa.me/?text=${waShareText}`;
  const tgShareLink = `https://t.me/share/url?url=${encodeURIComponent(fullShareUrl)}&text=${encodeURIComponent(
    'AKN Global Group - akngroupfrekans.com İş Sunum Kataloğu'
  )}`;

  // Clean session profit calculation
  const unitSessionCost = 1; // 1,00 $ / Seans
  const monthlySessionRevenue = calcClientsPerMonth * calcPricePerSession;
  const monthlySessionCost = calcClientsPerMonth * unitSessionCost;
  const monthlySessionProfit = monthlySessionRevenue - monthlySessionCost;
  const yearlyProjectedEarnings = monthlySessionProfit * 12;
  const selectedSimPkg =
    dealerPackages.find((p) => p.price === calcSelectedPkgPrice) || dealerPackages[5] || dealerPackages[0];
  const breakEvenSessions = selectedSimPkg
    ? Math.max(1, Math.ceil(selectedSimPkg.price / Math.max(1, calcPricePerSession)))
    : 12;

  return (
    <div className="fixed inset-0 z-[70] w-screen h-[100dvh] bg-white text-slate-900 overflow-y-auto overflow-x-hidden flex flex-col">
      {/* Sticky Crisp White Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-emerald-100 shadow-xs shrink-0">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Geri Dön</span>
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-sm sm:text-lg font-black text-slate-900 truncate">
                  AKN Global Group • İş Sunum Kataloğu
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-bold tracking-wider shrink-0">
                  akngroupfrekans.com
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 truncate">
                akngroupfrekans.com Kurumsal Sunum, Çoklu Frekans Teknolojisi ve 14 Kredi Paketi Kataloğu
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyLink}
              className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Link Kopyalandı' : 'Sunum Linkini Paylaş'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border border-slate-200 transition-colors cursor-pointer"
              title="Kapat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Referring Dealer Info Strip (if present) */}
      {(referredDealerInfo || activeReferralCode) && (
        <div className="bg-emerald-50 border-b border-emerald-200/80">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-emerald-900">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Yetkili Bayi Sunumu:{' '}
                <strong className="font-bold">
                  {referredDealerInfo?.resellerName || 'AKN Global Group Yetkili Bayi'}
                </strong>
                {activeReferralCode && (
                  <span className="ml-2 font-mono text-[11px] px-2 py-0.5 rounded bg-white border border-emerald-200 text-emerald-800">
                    Kod: {activeReferralCode}
                  </span>
                )}
              </span>
            </div>
            {!currentUser && onOpenAuthModal && (
              <button
                type="button"
                onClick={() => onOpenAuthModal('dealer')}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition-colors cursor-pointer"
              >
                Bu Referansla Bayi Başvurusu Yap
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Content Container: List Navigation Buttons + Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 items-start">
          {/* LEFT COLUMN: LIST-STYLE VERTICAL NAVIGATION BUTTONS */}
          <aside className="lg:col-span-4 space-y-3 lg:sticky lg:top-24">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between px-1 pb-1">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                  Katalog Bölümleri (Liste)
                </span>
                <span className="text-[11px] font-semibold text-slate-500">6 Bölüm</span>
              </div>

              <div className="flex flex-col gap-2">
                {SECTION_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveSection(item.id)}
                      className={`w-full text-left p-3 sm:p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                        isActive
                          ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/20'
                          : 'bg-white border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-bold leading-snug break-words">
                            {item.title}
                          </div>
                          <div
                            className={`text-[11px] leading-snug break-words ${
                              isActive ? 'text-emerald-100' : 'text-slate-500'
                            }`}
                          >
                            {item.subtitle}
                          </div>
                        </div>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-white' : 'text-slate-400'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick PDF / Word Report Card */}
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-xs">
                <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Kurumsal Teknik Dosyalar</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => downloadTechnicalReportPDF()}
                  className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF Katalog & Rapor İndir</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => downloadTechnicalReportWord()}
                  className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Word (.doc) Dosyası İndir</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </button>
              </div>
            </div>
          </aside>

          {/* RIGHT COLUMN: ACTIVE SECTION CONTENT */}
          <section className="lg:col-span-8 space-y-6 min-w-0">
            {/* SECTION 1: PLATFORM & LATEST FEATURES */}
            {activeSection === 'what_it_is' && (
              <div className="space-y-5">
                <div className="p-5 sm:p-7 rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 border border-emerald-200 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    <span>AKN Global Group — akngroupfrekans.com Güncel Platform</span>
                  </div>
                  <h2 className="text-xl sm:text-3xl font-black text-slate-900 leading-tight">
                    Bio-Rezonans, Dualar (114 Sure), Paranormal Temizlik & Çoklu Frekans Motoru
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    <strong>akngroupfrekans.com</strong>; 15 saniyelik kamera tabanlı optik spektrum ve sensör analiziyle 7 çakra, 7 letaif, 4 aurik katman ve biyo-enerji dengesini ölçen; tarama sonrasında <strong>Dualar (114 Kur'an Suresi)</strong>, <strong>Paranormal Temizleme & Yıldız Yükseltme</strong>, <strong>Rapor Bölümleri</strong> ve tüm ekollerden sınırsız çoklu frekans yüklemesi yaparak öncesi-sonrası kıyaslamalı 12 bölümlü PDF/Word raporu üreten yeni nesil dijital wellness platformudur.
                  </p>
                </div>

                {/* Feature List Cards */}
                <div className="space-y-3">
                  <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                      <Zap className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">
                        Dualar (114 Sure), Paranormal Modülü & Sınırsız Çoklu Frekans Yükleme
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Şifa Ansiklopedisi altında konumlanan <strong>Dualar</strong> bölümünde Kur'an-ı Kerim'in tüm 114 suresi (detaylar, meal açıklamaları ve frekanslar), <strong>Paranormal</strong> bölümünde varlık temizleme, aura arındırma ve yıldız yükseltme frekansları ile <strong>Rapor Bölümleri</strong> seçimleri yer alır. Tüm modüllerde <strong>1, 3, 5, 10, 20, 30 dakikalık</strong> terapi süreleri seçilebilir ve sınırsız çoklu frekans yüklemesi yapılabilir; yüklenen her frekansın detaylı faydaları rapora otomatik işlenir.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">
                        Sensör Bazlı Yüzdelik Tespit & Frekans Sonrası %0 Tam Arınma Doğrulaması
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        15 saniyelik canlı taramada <strong>kamera ışıkları, sensör titreşimleri, görüntü gölgelenmeleri, mikrofon ses/frekans dalgaları ve renk spektrumu</strong> analiz edilerek paranormal enerji ve varlık tespiti her zaman yüzdelik oran olarak raporda gösterilir. Frekans yüklemesi bitirilip <strong>"Taramayı Bitir"</strong> butonuna tıklandığında ise tüm varlık ve sensör anomalilerinin bedenden, alandan ve auradan <strong>tamamen arındırıldığı (%0)</strong>, enerji yüklemesi ve yıldız yükseltme yüzdesinin arttığı raporlanır.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                      <Activity className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">
                        10 Bölümlü Menü Listesi, Çakışmasız 12 Bölümlü PDF & Kalıcı Oturum
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Rapor içerisindeki 1–10 arası tüm bölümler ekran dışına taşmayan açılır menü listesiyle yönetilir ve tek tıkla 12 bölümlü şık, sıralı PDF veya Word raporu indirilir. Sayfa yenilendiğinde en son kalınan ekran otomatik geri yüklenir, karşılama ekranına tek tıkla dönülebilir ve bayi kayıt/ödeme süreçleri T.C. Kimlik No gerekmeksizin yönetici panelinden anında onaylanır.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 2: CLEAN PER-SESSION REVENUE MODEL */}
            {activeSection === 'earnings' && (
              <div className="space-y-5">
                <div className="p-5 sm:p-6 rounded-3xl bg-emerald-50 border border-emerald-200 space-y-2">
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                    Şeffaf Seans Maliyeti & Kazanç Yapısı
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Sistemimizde tüm bayilik ve danışman paketleri sabit <strong>1,00 $ / Seans</strong> birim kredi maliyeti esasına dayanır. Yöneticinin bayi kaydını onaylaması ile seçilen paketteki seans kredileri hesaba tek seferde tanımlanır.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2">
                    <div className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                      1. Doğrudan Seans Uygulama Geliri
                    </div>
                    <div className="text-2xl font-black text-slate-900 font-mono">1,00 $ / Seans</div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Kendi danışanlarınıza veya merkezlerinize uyguladığınız her tam analiz, çoklu frekans seansı ve öncesi/sonrası PDF raporu başına sabit 1 seans kredisi düşer; seans fiyatlandırmanızı serbestçe belirlersiniz.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2">
                    <div className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                      2. Anlık Yönetici Onayı & Kredi Havuzu
                    </div>
                    <div className="text-2xl font-black text-slate-900 font-mono">Tek Seferde Net Kredi</div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Yeni bayi kayıtlarında yönetici onayı tamamlandığı anda yalnızca satın alınan paketin seans kredisi yüklenir ve Bayi Paneli tüm özellikleri ile anında aktif hale gelir.
                    </p>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Award className="w-4 h-4 text-emerald-600" />
                    <span>Örnek Seans Kârlılık Özeti</span>
                  </h3>
                  <ul className="space-y-2 text-xs text-slate-700">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Seçilen Örnek Paket:</strong> Altın Pro Danışman Paketi — 603 Seans Kredisi ($603)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Ortalama Danışan Seans Ücreti ($50):</strong> Yalnızca 13 danışan seansında paket maliyeti karşılanır; kalan 590 seans net gelir oluşturur.
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {/* SECTION 3: STEP BY STEP WORKFLOW */}
            {activeSection === 'how_to_use' && (
              <div className="space-y-4">
                <div className="p-5 sm:p-6 rounded-3xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                    Uçtan Uca Seans, Çoklu Frekans ve Raporlama Akışı
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Danışan karşılama anından öncesi/sonrası PDF raporunun teslimine kadar tüm adımlar tek panelde tamamlanır.
                  </p>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      step: '01',
                      title: 'Karşılama Ekranı, Kalıcı Oturum & Güvenli Giriş',
                      desc: 'akngroupfrekans.com beyaz-yeşil karşılama sayfasından tek tıkla frekans paneline geçilir. Sayfa yenilense bile son aktif ekran korunur; üst menüden istendiğinde karşılama sayfasına geri dönülür.',
                    },
                    {
                      step: '02',
                      title: '15 Sn Canlı Kamera & Çoklu Sensör Ön Taraması',
                      desc: 'Kamera insan siluetini algıladığında 15 saniyelik sensör analizi başlar. Kamera ışıkları, sensör titreşimleri, görüntü gölgelenmeleri, mikrofon ses dalgası ve renk analizinden elde edilen paranormal/varlık oranları yüzdelik olarak raporda gösterilir.',
                    },
                    {
                      step: '03',
                      title: 'Dualar (114 Sure), Paranormal & Sınırsız Çoklu Frekans Yükleme',
                      desc: 'Menüden Şifa Ansiklopedisi altındaki Dualar (114 Kur’an Suresi), Paranormal temizleme/yıldız yükseltme ve Rapor Bölümleri frekanslarından sınırsız seçim yapılıp 1, 3, 5, 10, 20 veya 30 dakikalık sürelerle yükleme başlatılır.',
                    },
                    {
                      step: '04',
                      title: 'Taramayı Bitir, %0 Tam Arınma & 12 Bölümlü PDF İndirme',
                      desc: 'Frekanslar tamamlandıktan sonra kullanıcı/bayi "Taramayı Bitir" butonuna tıklar. Açılan 10 bölümlü menü raporunda ve indirilen 12 bölümlü PDF/Word dosyasında tüm varlık/sensör anomalilerinin %0’a temizlendiği, yıldızın yükseltildiği ve yüklenen tüm frekansların faydaları gösterilir.',
                    },
                  ].map((row) => (
                    <div
                      key={row.step}
                      className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 flex items-start gap-4"
                    >
                      <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-mono font-black text-sm flex items-center justify-center shrink-0">
                        {row.step}
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-sm sm:text-base font-bold text-slate-900">{row.title}</h3>
                        <p className="text-xs text-slate-600 leading-relaxed">{row.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SECTION 4: SESSION REVENUE SIMULATOR */}
            {activeSection === 'simulator' && (
              <div className="space-y-5">
                <div className="p-5 sm:p-6 rounded-3xl bg-white border border-emerald-200 shadow-xs space-y-5">
                  <div className="space-y-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                      <Calculator className="w-5 h-5 text-emerald-600" />
                      <span>Seans Gelir Simülatörü</span>
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600">
                      Aylık danışan sayınızı ve seans ücretinizi ayarlayarak 1,00 $ / Seans birim maliyet sonrası net gelirinizi hesaplayın.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                        <span>Aylık Danışan / Seans Sayısı</span>
                        <span className="font-mono text-emerald-700 text-sm">{calcClientsPerMonth} Seans</span>
                      </div>
                      <input
                        type="range"
                        min={5}
                        max={250}
                        step={5}
                        value={calcClientsPerMonth}
                        onChange={(e) => setCalcClientsPerMonth(Number(e.target.value))}
                        className="w-full accent-emerald-600 cursor-pointer"
                      />
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                        <span>Ortalama Seans Ücretiniz ($)</span>
                        <span className="font-mono text-emerald-700 text-sm">${calcPricePerSession}</span>
                      </div>
                      <input
                        type="range"
                        min={15}
                        max={200}
                        step={5}
                        value={calcPricePerSession}
                        onChange={(e) => setCalcPricePerSession(Number(e.target.value))}
                        className="w-full accent-emerald-600 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 block">
                      Başlangıç Paketinizle Amorti Hesabı:
                    </label>
                    <select
                      value={calcSelectedPkgPrice}
                      onChange={(e) => setCalcSelectedPkgPrice(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm font-semibold text-slate-800 outline-none focus:border-emerald-500"
                    >
                      {dealerPackages.map((pkg) => (
                        <option key={pkg.id} value={pkg.price}>
                          {pkg.name} — {pkg.scanCredits.toLocaleString('tr-TR')} Seans (${pkg.price.toLocaleString('tr-TR')})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                      <div className="text-[11px] font-bold text-emerald-700">Aylık Net Seans Kârı</div>
                      <div className="text-2xl font-black font-mono text-emerald-900 mt-1">
                        ${monthlySessionProfit.toLocaleString('tr-TR')}
                      </div>
                      <div className="text-[11px] text-emerald-700 mt-0.5">
                        (${monthlySessionRevenue.toLocaleString('tr-TR')} ciro - ${monthlySessionCost} kredi)
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200">
                      <div className="text-[11px] font-bold text-teal-800">12 Aylık Net Projeksiyon</div>
                      <div className="text-2xl font-black font-mono text-teal-950 mt-1">
                        ${yearlyProjectedEarnings.toLocaleString('tr-TR')}
                      </div>
                      <div className="text-[11px] text-teal-700 mt-0.5">Yıllık tahmini seans geliri</div>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                      <div className="text-[11px] font-bold text-slate-600">Paket Amorti Süresi</div>
                      <div className="text-2xl font-black font-mono text-slate-900 mt-1">
                        {breakEvenSessions} Seans
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">Seçili paketi karşılama eşiği</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 5: ALL 14 PACKAGES */}
            {activeSection === 'packages' && (
              <div className="space-y-4">
                <div className="p-5 rounded-3xl bg-emerald-50 border border-emerald-200 space-y-1">
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                    Tüm Sistem Paketleri (14 Bayi & Seans Havuzu Paketi)
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Tüm paketlerde birim seans maliyeti <strong>1,00 $ / Seans</strong> olarak sabitlenmiştir.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {dealerPackages.map((dp) => (
                    <div
                      key={dp.id}
                      className={`p-5 rounded-2xl border flex flex-col justify-between gap-4 bg-white ${
                        dp.popular
                          ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md'
                          : 'border-slate-200'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                            {dp.badge || 'SEANS PAKETİ'}
                          </span>
                          {dp.popular && (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                              ★ EN ÇOK TERCİH EDİLEN
                            </span>
                          )}
                        </div>

                        <div>
                          <div className="text-lg font-black text-emerald-700 font-mono">
                            {dp.scanCredits.toLocaleString('tr-TR')} Seans Kredisi
                          </div>
                          <div className="text-xs font-bold text-slate-500">
                            {dp.unitCostText || '1,00 $ / Seans'}
                          </div>
                          <h3 className="text-base font-extrabold text-slate-900 mt-1">{dp.name}</h3>
                          <p className="text-xs text-slate-600 mt-1">{dp.targetAudience}</p>
                        </div>

                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                          <div>
                            <div className="text-[10px] text-slate-500 font-medium">Paket Satış Tutarı</div>
                            <div className="text-lg font-black text-slate-900 font-mono">
                              {dp.priceText || `$${dp.price.toLocaleString('tr-TR')}`}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-[10px] text-slate-500 font-medium">Birim Seans</div>
                            <div className="text-xs font-bold text-emerald-700 font-mono">
                              {dp.unitCostText || '1,00 $ / Seans'}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          {(dp.features || []).map((feat, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{feat}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (isUserDealer && onOpenResellerModal) {
                            onOpenResellerModal('packages');
                          } else if (onOpenAuthModal) {
                            onOpenAuthModal('dealer');
                          }
                        }}
                        className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>{isUserDealer ? 'Bayi Panelinden Seç' : 'Bu Paketle Başvur'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SECTION 6: SHARE LINK & REGISTRATION */}
            {activeSection === 'share' && (
              <div className="space-y-5">
                <div className="p-5 sm:p-6 rounded-3xl bg-white border border-emerald-200 space-y-4">
                  <div className="space-y-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                      Kataloğu Link İle Paylaşın & Doğrudan Başvurun
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      Aşağıdaki bağlantı paylaşıldığında alıcı doğrudan bu beyaz tam sayfa iş sunum kataloğunu açar. Başvuru butonuna tıklandığında referans kodunuz kayıt formuna otomatik işlenir.
                    </p>
                  </div>

                  {activeReferralCode && (
                    <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs text-emerald-900">
                        <span className="font-semibold">Aktif Bayi Referans Kodu: </span>
                        <strong className="font-mono">{activeReferralCode}</strong>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyCode}
                        className="px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedCode ? 'Kopyalandı' : 'Kodu Kopyala'}</span>
                      </button>
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 block">
                      Tam Sayfa Paylaşım Bağlantısı:
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        readOnly
                        value={fullShareUrl}
                        className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-800 font-mono outline-none select-all"
                      />
                      <button
                        type="button"
                        onClick={handleCopyLink}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                      >
                        {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        <span>{copiedLink ? 'Link Kopyalandı' : 'Linki Kopyala'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <a
                      href={waShareLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Smartphone className="w-4 h-4" />
                      <span>WhatsApp ile Paylaş</span>
                    </a>
                    <a
                      href={tgShareLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Send className="w-4 h-4" />
                      <span>Telegram ile Paylaş</span>
                    </a>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-700">
                    <div className="font-bold text-slate-900">Resmi Platform, Ödeme & Destek Kanalları</div>
                    <div>
                      <strong>Resmi Web Platformu:</strong>{' '}
                      <span className="font-mono font-bold text-emerald-700">akngroupfrekans.com</span>
                    </div>
                    <div>
                      <strong>Banka / Hesap:</strong> {BANK_INFO.bankName} — {BANK_INFO.accountHolder}
                    </div>
                    <div className="font-mono select-all">
                      <strong>IBAN:</strong> {BANK_INFO.iban}
                    </div>
                    <div>
                      <strong>Kurumsal WhatsApp Destek:</strong> {ADMIN_PHONE}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    {onOpenAuthModal && (
                      <button
                        type="button"
                        onClick={() => onOpenAuthModal('dealer')}
                        className="flex-1 min-w-[200px] py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <Briefcase className="w-4 h-4" />
                        <span>Hemen Bayi Başvurusu Yap</span>
                      </button>
                    )}
                    {isUserDealer && onOpenResellerModal && (
                      <button
                        type="button"
                        onClick={() => onOpenResellerModal('overview')}
                        className="flex-1 min-w-[200px] py-3 px-4 rounded-xl bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-300 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <Compass className="w-4 h-4" />
                        <span>Bayi Paneline Git</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-[11px] text-slate-500 leading-relaxed">
                  <strong>Yasal Bilgilendirme:</strong> AKN Global Group — <strong>akngroupfrekans.com</strong> platformu tıbbi teşhis ve tedavi cihazı değildir; bireysel farkındalık, yaşam kalitesi ve enerji dengeleme amaçlı dijital analiz yazılımıdır. Kayıt Bağlantısı: <span className="font-mono">{registerShareUrl}</span>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

export default BusinessPresentationModal;
