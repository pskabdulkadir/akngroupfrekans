import React, { useState, useEffect } from 'react';
import { 
  X, 
  BookOpen, 
  Volume2, 
  VolumeX, 
  Play, 
  Square, 
  Sparkles, 
  ShieldCheck, 
  Camera, 
  Radio, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  HelpCircle, 
  Layers, 
  Activity, 
  Compass, 
  Sun, 
  UserCheck, 
  Download,
  Info,
  ChevronRight,
  Zap,
  Flame,
  Award,
  Mic,
  Moon,
  LifeBuoy,
  Smartphone,
  Check,
  Watch,
  Globe,
  Brain,
  Clock,
  Users,
  Repeat,
  Heart,
  Crown
} from 'lucide-react';
import { voiceAssistant } from '../utils/voiceAssistant';
import { TOTAL_HEALING_COUNT } from '../data/healingLibrary';

interface UserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export type GuideTab = 
  | 'steps' 
  | 'wearables' 
  | 'mindspace'
  | 'mandala_ecosystem' 
  | 'encyclopedia' 
  | 'acoustic' 
  | 'schools' 
  | 'reports_comparison'
  | 'mobile_tools' 
  | 'theory' 
  | 'tips' 
  | 'faq';

export const UserGuideModal: React.FC<UserGuideModalProps> = ({ isOpen, onClose }) => {
  const [activeSection, setActiveSection] = useState<GuideTab>('steps');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [activeSpeechStep, setActiveSpeechStep] = useState<number | null>(null);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [isVoiceMuted, setIsVoiceMuted] = useState<boolean>(false);

  useEffect(() => {
    setIsVoiceMuted(voiceAssistant.isMute());
    const unsubscribe = voiceAssistant.subscribe((speaking) => {
      setIsSpeaking(speaking);
      if (!speaking) {
        setActiveSpeechStep(null);
      }
    });

    return () => {
      unsubscribe();
      voiceAssistant.stop();
    };
  }, []);

  if (!isOpen) return null;

  const handleClose = () => {
    voiceAssistant.stop();
    onClose();
  };

  const toggleVoiceMute = () => {
    const nextMuted = voiceAssistant.toggleMute();
    setIsVoiceMuted(nextMuted);
  };

  const handleRateChange = (rate: number) => {
    setSpeechRate(rate);
    voiceAssistant.setRate(rate);
  };

  // Full Narration Script
  const playFullGuide = () => {
    voiceAssistant.unlockMobileSpeech();
    const script = `AKN Global Group akngroupfrekans.com Biyo-Rezonans, Çakra, Letaif, Dualar ve Paranormal Arınma Kılavuzuna hoş geldiniz.
    Sistemimiz beyaz-yeşil karşılama ekranından tek tıkla açılır, son açık kaldığınız sayfayı hatırlar ve dilediğiniz an karşılama sayfasına geri dönebilirsiniz. Kayıt işlemlerinde T.C. Kimlik Numarası istenmez.
    Bir: 15 saniyelik canlı optik kamera ve 5 sensör taraması ile 7 çakra, 7 letaif merkezi, kamera ışıkları, sensör titreşimleri, görüntü gölgelenmeleri, mikrofon ses dalgaları, renk sapması ve paranormal enerji varlık tespiti yüzdelik oranlarla ölçülür.
    İki: Tarama sonrası menüdeki Rapor Bölümleri, Şifa Ansiklopedisi, Dualar yani 114 Kur'an Suresi ve Paranormal temizleme ile yıldız yükseltme modüllerinden 1, 3, 5, 10, 20 veya 30 dakikalık sürelerle sınırsız sayıda çoklu frekans yükleyebilirsiniz.
    Üç: Frekanslar tamamlandığında rapor otomatik açılmaz; bayi veya kullanıcı Taramayı Bitir butonuna tıkladığında 10 bölümlü menü listesiyle açılır ve yüklenen tüm frekansların faydalarıyla birlikte paranormal varlık ve 5 sensör analizinin yüzde 0 olarak tamamen arındırıldığı 12 bölümlü şık PDF veya Word raporu indirilir.
    Dört: Tüm 14 bayi paketi 1 dolar birim seans maliyetiyle çalışır ve yönetici onayıyla tek seferde aktive edilir. Sağlıklı seanslar dileriz.`;

    setActiveSpeechStep(-1);
    voiceAssistant.speak(script, true);
  };

  const playSection = (stepNum: number, text: string) => {
    voiceAssistant.unlockMobileSpeech();
    setActiveSpeechStep(stepNum);
    voiceAssistant.speak(text, true);
  };

  const stopVoice = () => {
    voiceAssistant.stop();
    setActiveSpeechStep(null);
  };

  const stepTexts = [
    {
      step: 1,
      title: "1. Adım: Karşılama Ekranı, TCKN'siz Kayıt & Oturum Hafızası",
      desc: "akngroupfrekans.com karşılama ekranından tek tıkla giriş yapın. Kayıtlarda T.C. Kimlik No sorulmaz; bayi başvuruları Yönetici Paneli'nde anında görünür ve onaylandığında seçilen paket kredisi ($1,00 / Seans) tek seferde tanımlanır. Sayfa yenilense bile kaldığınız ekran korunur; üst menüden istediğiniz an Karşılama Sayfasına dönebilirsiniz.",
      voiceText: "Birinci Adım: akngroupfrekans.com karşılama ekranından T.C. Kimlik Numarası olmadan kolayca kayıt veya giriş yapın. Sayfa yenilense de kaldığınız ekran korunur ve dilediğiniz an karşılama sayfasına geri dönebilirsiniz."
    },
    {
      step: 2,
      title: "2. Adım: Kamerayı Konumlandırma & 5 Sensörlü Akıllı Tespit",
      desc: "Kamerayı yüzünüze ve üst bedeninize hizalayın. Akıllı insan tanıma kilidi açıldığında sistem; Kamera Işıkları, Sensör Titreşimleri, Görüntü Gölgelenmeleri, Mikrofon Dalgaları ve Renk Analizi sensörlerini canlı kalibre eder.",
      voiceText: "İkinci Adım: Kamerayı yüzünüze hizalayın. İnsan algılandığı anda tarama kilidi açılır ve beş farklı optik, akustik ve titreşim sensörü kalibre edilir."
    },
    {
      step: 3,
      title: "3. Adım: 15 Saniyelik Ön Tarama & Paranormal Yüzdelik Ölçümü",
      desc: "'Biyo-Aura Taramasını Başlat' butonuna basın. 15 saniyelik canlı taramada 7 çakra, 7 letaif, 4 aurik katman, duygu dengesi ile birlikte 5 sensör ve Paranormal Varlık Enerjisi her zaman gerçekçi yüzdelik oranlarla tespit edilerek Ön Tarama raporu hazırlanır.",
      voiceText: "Üçüncü Adım: On beş saniyelik canlı tarama başlatıldığında yedi çakra, yedi letaif ve beş sensörden gelen paranormal enerji tespiti yüzdelik oranlarla ölçülerek ön tarama raporu oluşturulur."
    },
    {
      step: 4,
      title: "4. Adım: Dualar, Paranormal & Sınırsız Yükleme → 'Taramayı Bitir'",
      desc: "Menüdeki Rapor Bölümleri, Şifa Ansiklopedisi, Dualar (114 Kur'an Suresi) ve Paranormal (Yıldız Yükseltme) modüllerinden 1, 3, 5, 10, 20 veya 30 dk süreyle sınırsız çoklu frekans yükleyin. Rapor otomatik açılmaz; frekanslar tamamlanınca 'Taramayı Bitir' butonuna tıklayın ve tüm 5 sensör ile paranormal tespitin %0 arındırıldığını gösteren 12 bölümlü PDF raporunu indirin.",
      voiceText: "Dördüncü Adım: Dualar, Paranormal, Şifa Ansiklopedisi veya Rapor Bölümlerinden birden otuz dakikaya kadar sınırsız çoklu frekans yükleyin. İşlem bitince Taramayı Bitir butonuna tıklayarak yüzde sıfır arınma kanıtlı on iki bölümlü PDF raporunuzu açın ve indirin."
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-slate-950/85 backdrop-blur-xl animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-4xl max-h-[92vh] bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Modal Top Header */}
        <div className="p-4 sm:p-6 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500/20 via-teal-500/20 to-indigo-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-inner">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-xl font-black text-slate-100">Kullanım Kılavuzu & Sesli Rehber</h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold uppercase tracking-wider">
                  akngroupfrekans.com Güncel Sürüm
                </span>
              </div>
              <p className="text-xs text-slate-400">
                AKN Global Group • Dualar (114 Sure), Paranormal %0 Arınma, 5 Sensör Analizi, Sınırsız Çoklu Frekans & 12 Bölümlü PDF
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleClose}
              className="p-2.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors cursor-pointer"
              title="Kapat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Global Voice Assistant Control Banner */}
        <div className="px-4 sm:px-6 py-3 bg-gradient-to-r from-emerald-950/70 via-slate-900 to-indigo-950/70 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center border transition-all ${
              isSpeaking 
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-400 shadow-md shadow-emerald-500/30 animate-pulse' 
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}>
              <Volume2 className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <span>Türkçe Sesli Rehber Asistanı</span>
                {isSpeaking && (
                  <span className="flex items-center gap-0.5 text-[10px] text-emerald-400 font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    Seslendiriliyor...
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-400">
                Tüm kılavuzu veya seçeceğiniz modülü sesli olarak dinleyebilirsiniz.
              </p>
            </div>
          </div>

          {/* Voice Action Controls */}
          <div className="flex items-center gap-2">
            {isSpeaking ? (
              <button
                onClick={stopVoice}
                className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-rose-950 transition-all cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Seslendirmeyi Durdur</span>
              </button>
            ) : (
              <button
                onClick={playFullGuide}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-black flex items-center gap-1.5 shadow-md shadow-emerald-950 transition-all hover:scale-105 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Tüm Kılavuzu Dinle</span>
              </button>
            )}

            {/* Voice Speed Selector */}
            <div className="flex items-center bg-slate-950 rounded-xl p-0.5 border border-slate-800">
              {[1.0, 1.25, 1.5].map((rate) => (
                <button
                  key={rate}
                  onClick={() => handleRateChange(rate)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold font-mono transition-all cursor-pointer ${
                    speechRate === rate 
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>

            {/* Mute / Unmute */}
            <button
              onClick={toggleVoiceMute}
              className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                isVoiceMuted 
                  ? 'bg-rose-950/60 text-rose-300 border-rose-500/40' 
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
              }`}
              title={isVoiceMuted ? 'Sesli Asistanı Aç' : 'Sesli Asistanı Sessize Al'}
            >
              {isVoiceMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row flex-1 min-h-0">
        {/* Tab Navigation Bar */}
        <div className="flex flex-col md:w-60 shrink-0 gap-1 p-2.5 max-h-60 md:max-h-none overflow-y-auto bg-slate-950/50 border-b md:border-b-0 md:border-r border-slate-800">
          <button
            onClick={() => setActiveSection('steps')}
            className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 border-l-4 transition-all w-full text-left cursor-pointer ${
              activeSection === 'steps'
                ? 'bg-slate-900 text-emerald-400 border-emerald-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>4 Adımda Kullanım</span>
          </button>

          <button
            onClick={() => setActiveSection('wearables')}
            className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 border-l-4 transition-all w-full text-left cursor-pointer ${
              activeSection === 'wearables'
                ? 'bg-slate-900 text-emerald-400 border-emerald-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <Watch className="w-4 h-4 text-emerald-400" />
            <span>⌚ Akıllı Saat Köprüsü</span>
          </button>

          <button
            onClick={() => setActiveSection('mindspace')}
            className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 border-l-4 transition-all w-full text-left cursor-pointer ${
              activeSection === 'mindspace'
                ? 'bg-slate-900 text-indigo-400 border-indigo-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <Brain className="w-4 h-4 text-indigo-400" />
            <span>🧠 MindSpace Studio (5 Modül)</span>
          </button>

          <button
            onClick={() => setActiveSection('mandala_ecosystem')}
            className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 border-l-4 transition-all w-full text-left cursor-pointer ${
              activeSection === 'mandala_ecosystem'
                ? 'bg-slate-900 text-purple-400 border-purple-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <Layers className="w-4 h-4 text-purple-400" />
            <span>🌌 AI Mandala & Küresel Harita</span>
          </button>

          <button
            onClick={() => setActiveSection('encyclopedia')}
            className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 border-l-4 transition-all w-full text-left cursor-pointer ${
              activeSection === 'encyclopedia'
                ? 'bg-slate-900 text-teal-400 border-teal-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <BookOpen className="w-4 h-4 text-emerald-400" />
            <span>🌿 Şifa Ansiklopedisi (50+)</span>
          </button>

          <button
            onClick={() => setActiveSection('acoustic')}
            className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 border-l-4 transition-all w-full text-left cursor-pointer ${
              activeSection === 'acoustic'
                ? 'bg-slate-900 text-cyan-400 border-cyan-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <Mic className="w-4 h-4 text-cyan-400" />
            <span>🎙️ 10s Biyo-Akustik Tarama</span>
          </button>

          <button
            onClick={() => setActiveSection('schools')}
            className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 border-l-4 transition-all w-full text-left cursor-pointer ${
              activeSection === 'schools'
                ? 'bg-slate-900 text-purple-400 border-purple-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>6 Kadim Ekol ({TOTAL_HEALING_COUNT}+)</span>
          </button>

          <button
            onClick={() => setActiveSection('reports_comparison')}
            className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 border-l-4 transition-all w-full text-left cursor-pointer ${
              activeSection === 'reports_comparison'
                ? 'bg-slate-900 text-emerald-400 border-emerald-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <Repeat className="w-4 h-4 text-emerald-400" />
            <span>📊 10 Bölümlü Rapor & Karşılaştırma</span>
          </button>

          <button
            onClick={() => setActiveSection('mobile_tools')}
            className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 border-l-4 transition-all w-full text-left cursor-pointer ${
              activeSection === 'mobile_tools'
                ? 'bg-slate-900 text-amber-400 border-amber-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>📱 Mobil & Acil Araçlar</span>
          </button>

          <button
            onClick={() => setActiveSection('theory')}
            className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 border-l-4 transition-all w-full text-left cursor-pointer ${
              activeSection === 'theory'
                ? 'bg-slate-900 text-blue-400 border-blue-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Kuantum Teori</span>
          </button>

          <button
            onClick={() => setActiveSection('tips')}
            className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 border-l-4 transition-all w-full text-left cursor-pointer ${
              activeSection === 'tips'
                ? 'bg-slate-900 text-amber-400 border-amber-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <Sun className="w-4 h-4" />
            <span>İpuçları</span>
          </button>

          <button
            onClick={() => setActiveSection('faq')}
            className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 border-l-4 transition-all w-full text-left cursor-pointer ${
              activeSection === 'faq'
                ? 'bg-slate-900 text-indigo-400 border-indigo-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>SSS</span>
          </button>
        </div>

        {/* Scrollable Body Content */}
        <div className="flex-1 min-w-0 p-4 sm:p-6 overflow-y-auto space-y-6">

          {/* TAB 1: 4 ADIMDA KULLANIM */}
          {activeSection === 'steps' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 flex items-start gap-3">
                <Info className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <p className="text-xs text-emerald-200/90 leading-relaxed">
                  <strong>akngroupfrekans.com</strong> Biyo-Rezonans sistemini en yüksek hassasiyetle kullanmak için aşağıdaki 4 adımı sırasıyla takip ediniz. Her adımın yanındaki hoparlör simgesine basarak ilgili adımı sesli olarak dinleyebilirsiniz.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {stepTexts.map((item) => (
                  <div
                    key={item.step}
                    className={`p-5 rounded-3xl border transition-all flex flex-col justify-between space-y-3 ${
                      activeSpeechStep === item.step
                        ? 'bg-emerald-950/40 border-emerald-400 shadow-xl shadow-emerald-950/80 ring-2 ring-emerald-400/40'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-mono font-black text-sm flex items-center justify-center">
                          {item.step}
                        </span>

                        <button
                          onClick={() => playSection(item.step, item.voiceText)}
                          className={`p-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                            activeSpeechStep === item.step
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-md animate-pulse'
                              : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
                          }`}
                          title="Bu Adımı Sesli Dinle"
                        >
                          <Volume2 className="w-4 h-4" />
                          <span>{activeSpeechStep === item.step ? 'Dinleniyor' : 'Sesli Dinle'}</span>
                        </button>
                      </div>

                      <h3 className="text-base font-bold text-slate-100">{item.title}</h3>
                      <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
                    </div>

                    {item.step === 2 && (
                      <div className="p-3 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-[11px] text-amber-200 flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                        <span><strong>Akıllı Güvenlik:</strong> Cansız nesnelerin taranması engellenmiştir.</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: AURA-SYNC AKILLI SAAT KÖPRÜSÜ (WEARABLES) */}
          {activeSection === 'wearables' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                    <Watch className="w-5 h-5 text-emerald-400" />
                    Aura-Sync Akıllı Saat & Biyometrik Canlı Köprü (Web BLE)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Standart Bluetooth Kalp Atış Hızı Profili (GATT 0x180D) ile seans sırasında canlı nabız ve HRV takibi
                  </p>
                </div>

                <button
                  onClick={() => playSection(201, `Aura-Sync Akıllı Saat Köprüsü; Web Bluetooth API protokolü üzerinden Apple Watch, Samsung Galaxy Watch, Huawei, Xiaomi, Garmin ve standart nabız bantlarıyla kablosuz eşleşir. Seans esnasında nabzınızı ve kalp hız değişkenliğinizi anlık olarak okur. Nabzınız yükseldiğinde sistem otomatik olarak sakinleştirici 432 Hertz veya 528 Hertz rezonansına geçerek biyo-geribildirim sağlar.`)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                  <span>Bu Bölümü Dinle</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center justify-center font-bold">1</div>
                  <h4 className="text-sm font-bold text-slate-100">Bluetooth Cihazı Eşleştirin</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Üst menüdeki veya kamera ekranındaki <strong>"Akıllı Saat Eşleştir"</strong> butonuna tıklayın. Tarayıcınızın Bluetooth iznini onaylayarak saatinizi seçin.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-500/40 text-teal-300 flex items-center justify-center font-bold">2</div>
                  <h4 className="text-sm font-bold text-slate-100">Canlı Biyometrik Telemetri</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Nabız (BPM) ve Kalp Hızı Değişkenliği (HRV) verileri her saniye Web BLE GATT bildirimleriyle okunur ve ekrandaki canlı kardiyo grafiğinde akar.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 flex items-center justify-center font-bold">3</div>
                  <h4 className="text-sm font-bold text-slate-100">Dinamik Frekans Adaptasyonu</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Stres veya taşikardi algılandığında (nabız aniden yükseldiğinde) ses motoru otomatik olarak 432 Hz veya 528 Hz rahatlatıcı tonlara yumuşak geçiş yapar.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-3xl bg-gradient-to-r from-slate-900 to-emerald-950/40 border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">Desteklenen Cihaz Ekosistemi</span>
                  <p className="text-xs text-slate-300">
                    Apple Watch (BLE Companion), Samsung Galaxy Watch 4/5/6/7, Huawei Watch GT serisi, Xiaomi Smart Band, Garmin Forerunner / Fenix, Polar H10 ve standart göğüs bantları.
                  </p>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold whitespace-nowrap">
                  GATT Service: 0x180D
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: MINDSPACE STUDIO (5 MODÜL) */}
          {activeSection === 'mindspace' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                    <Brain className="w-5 h-5 text-indigo-400" />
                    MindSpace Studio — AI Zihin & Bilinçaltı Araştırma Laboratuvarı
                  </h3>
                  <p className="text-xs text-slate-400">
                    Bütüncül biyo-rezonans ve terapötik metodolojiyle geliştirilen 5 entegre yapay zekâ ve biyo-frekans modülü
                  </p>
                </div>

                <button
                  onClick={() => playSection(301, `MindSpace Stüdyosu; beş temel zihinsel ve enerjetik modülden oluşur. Bir: Aura-Journal, yapay zekâ yaşam koçu ve günlük frekans günlüğüdür. İki: Circadian Senkronizatörü, 24 saatlik biyo-ritim organ saatlerini ve hormon fazlarını düzenler. Üç: Sesli Niyet Labirenti, niyetinizi ses spektrumunuzla birleştirip 7.83 Hertz Schumann rezonansıyla mühürler. Dört: AI Rüya Çözümleyicisi, rüyalarınızdaki arketipleri çözüp gece frekans protokolü sunar. Beş: Kurumsal ve Aile Çemberi, çoklu cihazların sesle eşleştiği ortak bir frekans ağı oluşturur.`)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-indigo-400" />
                  <span>Bu Bölümü Dinle</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
                    <Brain className="w-4 h-4" />
                    <span>1. Aura-Journal (AI Yaşam Koçu & Günlük)</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Duygularınızı yazılı veya mikrofonla sesli olarak kaydedin. Yapay zekâ; duygu spektrumunuzu (huzur, kaygı, coşku, öfke), kadim arketiplerinizi (Esma, Çakra, Element) analiz eder ve size özel 7 günlük dönüşüm frekansı reçetesi hazırlar.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                    <Clock className="w-4 h-4" />
                    <span>2. Biyo-Ritim & Circadian Synchronizer</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Geleneksel Çin Tıbbı (TCM) 24 saatlik organ enerjisi meridyenlerini (Karaciğer, Kalp, Akciğer vb.), biyolojik kortizol ve melatonin döngülerini canlı takip eder. O anki organ saatine en uygun şifa frekansını otomatik seçer.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-teal-400 font-bold text-sm">
                    <Mic className="w-4 h-4" />
                    <span>3. Sesli & Niyetli Frekans Labirenti (Forge)</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Mikrofona niyetinizi okuyun. Web Audio API çoklu osilatör mimarisi sesinizin harmoniklerini ayrıştırır, 7.83 Hz Schumann yerküre rezonansıyla eşleştirir ve niyetinizi interaktif labirent üzerinde akustik olarak mühürler.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-purple-400 font-bold text-sm">
                    <Moon className="w-4 h-4" />
                    <span>4. AI Rüya & Bilinçaltı Çözümleyicisi</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Gördüğünüz rüyayı aktarın. Jungiyen arketipler ve tasavvufi remizler süzgecinde rüyanızın bilinçaltı mesajını, bloke olan çakranızı çözer ve gece uyurken dinlemeniz için özel Delta/Teta frekansı üretir.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 flex items-start gap-3">
                <Users className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-indigo-200">5. Kurumsal & Aile Çemberi (Group Aura Sync)</h4>
                  <p className="text-xs text-indigo-300/80 leading-relaxed mt-0.5">
                    Birden fazla kullanıcının cihazlarını ses dalgası veya QR kodla eşleyerek aynı frekans rezonansında buluşmasını sağlar. Ortak Kalp Hızı Tutarlılığı (Group Coherence) ve kolektif aura dengesini canlı olarak hesaplar.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: AI MANDALA, 7 GÜNLÜK KAMP & KÜRESEL HARİTA */}
          {activeSection === 'mandala_ecosystem' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                    <Layers className="w-5 h-5 text-purple-400" />
                    AI Kutsal Geometri Mandala, 7 Günlük Kamp & Küresel Isı Haritası
                  </h3>
                  <p className="text-xs text-slate-400">
                    Görsel ve kolektif frekans sentezi ile global biyo-rezonans ekosistemi
                  </p>
                </div>

                <button
                  onClick={() => playSection(401, `AI Kutsal Geometri Mandala Üreticisi; seçtiğiniz çakra ve solfejyo frekansına göre dinamik Yaşam Çiçeği, Torus ve Metatron Küpü geometrileri çizer. 7 Günlük Kamp; Sabah, Öğle ve Gece adımlarıyla çakralarınızı dengeler. Küresel Harita ise dünya genelindeki canlı frekans seanslarını ve kolektif niyet yayılımını görselleştirir.`)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-purple-400" />
                  <span>Bu Bölümü Dinle</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="text-purple-400 font-bold text-sm flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    <span>AI Kutsal Geometri Mandala</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    HTML5 Canvas ile frekans dalga boyuna göre canlı çizilen Yaşam Çiçeği, Torus, Sri Yantra ve Metatron Küpü. Meditasyon sırasında görsel odaklanma sağlar, yüksek çözünürlüklü PNG ve PDF olarak indirilebilir.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="text-teal-400 font-bold text-sm flex items-center gap-1.5">
                    <Compass className="w-4 h-4" />
                    <span>7 Günlük AI Bütünsel Kamplar</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Kök Çakradan Taç Çakraya 7 gün boyunca Sabah (Uyanış & Enerji), Öğle (Hizalanma & Odak) ve Gece (Hücresel Detoks & Uyku) mikro seanslarıyla yapılandırılmış tam arınma protokolü.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="text-cyan-400 font-bold text-sm flex items-center gap-1.5">
                    <Globe className="w-4 h-4" />
                    <span>Anonim Küresel Isı Haritası</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Dünya genelinde o anda frekans dinleyen kullanıcıların anonim rezonans düğümlerini gösterir. Kolektif niyet yayınına katılarak küresel barış ve şifa alanını güçlendirebilirsiniz.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-emerald-500/30 space-y-2 sm:col-span-2">
                  <div className="text-emerald-400 font-bold text-sm flex items-center gap-1.5">
                    <Crown className="w-4 h-4" />
                    <span>Kapsamlı Üye Paneli (Member Dashboard) & Kalan Süre Takibi</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Tüm üyelerimiz sağ üstteki profil simgesinden veya menüden <strong>Üye Paneli</strong>'ne ulaşabilir. Panel üzerinden:
                    (1) Aktif paket ve canlı gün/saat/dakika/saniye kalan süre sayacı, (2) Tek tıkla paket yenileme ve süre uzatma mağazası, (3) Güvenli profil, e-posta, telefon ve şifre güncelleme, (4) Geçmiş fatura, sipariş ve dekont bildirimleri, (5) Bulutta saklanan tüm aura tarama ve biyo-akustik seans kayıtları eksiksiz yönetilebilir.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: ŞİFA ANSİKLOPEDİSİ (50+ DENGE ALANI) */}
          {activeSection === 'encyclopedia' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-emerald-400" />
                    🌿 Kadim Şifa Ansiklopedisi & 50+ Biyo-Denge Frekans Matrisi
                  </h3>
                  <p className="text-xs text-slate-400">
                    6 ana kategoride 50'den fazla biyo-alan dengesizliği için bilimsel ve kadim temelli frekans protokolleri
                  </p>
                </div>

                <button
                  onClick={() => playSection(501, `Şifa Ansiklopedisi; Nörolojik, Dolaşım, Metabolik, Duygusal-Ruhsal, İskelet-Kas ve Canlılık alanlarında 50'den fazla dengesizlik için frekans protokolünü içerir. Her alanın Solfejyo, Rife ve Kadim makam frekansları, seans süreleri ve 3 aşamalı dengeleme takvimi sistemde mevcuttur.`)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                  <span>Bu Bölümü Dinle</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1.5">
                  <div className="text-xs font-bold text-emerald-300">1. Zihinsel & Nöral Denge (8 Alan)</div>
                  <p className="text-[11px] text-slate-400">Baş Basıncı, Gerilim, Zihinsel Yorgunluk, Uyku Düzensizliği, Huzursuz Bacak Hissi, Denge Kaybı vb.</p>
                  <div className="text-[10px] text-emerald-400 font-mono">174 Hz, 432 Hz, 528 Hz • Rast Makamı</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1.5">
                  <div className="text-xs font-bold text-teal-300">2. Dolaşım & Kalp Tutarlılığı (7 Alan)</div>
                  <p className="text-[11px] text-slate-400">Damar Esnekliği, Nabız Hızı Dengesi, Ekstremite Isınması, Ritim Uyumu vb.</p>
                  <div className="text-[10px] text-teal-400 font-mono">528 Hz, 432 Hz, 639 Hz • Rehavi Makamı</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1.5">
                  <div className="text-xs font-bold text-cyan-300">3. Metabolik & Sindirim Arınması (8 Alan)</div>
                  <p className="text-[11px] text-slate-400">Hassas Sindirim, Enerji Metabolizması, Karaciğer Arınması, Mide Rahatlaması vb.</p>
                  <div className="text-[10px] text-cyan-400 font-mono">417 Hz, 528 Hz, 317.8 Hz • Hicaz Makamı</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1.5">
                  <div className="text-xs font-bold text-purple-300">4. Duygusal & Ruhsal Bütünlük (8 Alan)</div>
                  <p className="text-[11px] text-slate-400">Ani Yoğun Kaygı, Yaygın Gerilim, Düşük Yaşam Sevinci, Kronik Zihinsel Tükenmişlik vb.</p>
                  <div className="text-[10px] text-purple-400 font-mono">528 Hz, 432 Hz, Schumann 7.83 Hz • Uşşak Makamı</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1.5">
                  <div className="text-xs font-bold text-amber-300">5. Beden & Kas Rahatlaması (8 Alan)</div>
                  <p className="text-[11px] text-slate-400">Kas Tutulması, Sırt & Boyun Gerginliği, Eklem Esnekliği, Dokusal Denge vb.</p>
                  <div className="text-[10px] text-amber-400 font-mono">174 Hz, 285 Hz, 528 Hz • Hüseyni Makamı</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1.5">
                  <div className="text-xs font-bold text-rose-300">6. Biyo-Kalkan & Canlılık (11 Alan)</div>
                  <p className="text-[11px] text-slate-400">Düşük Canlılık, Mevsimsel Hassasiyet, Negatif Enerji Yükü, Ruhsal Blokaj Arınması vb.</p>
                  <div className="text-[10px] text-rose-400 font-mono">741 Hz, 852 Hz, 963 Hz • Şamanik Teta</div>
                </div>
              </div>

              {/* Dualar & Paranormal Alt Menü Modülleri */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2">
                <div className="p-4 rounded-2xl bg-emerald-950/35 border border-emerald-500/35 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-black text-emerald-300 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-emerald-400" />
                      <span>🕌 Dualar Modülü — 114 Kur'an-ı Kerim Suresi</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                      1•3•5•10•20•30 dk
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Şifa Ansiklopedisi butonunun hemen altındaki ikili menüde yer alır. 114 surenin tam listesi, ayet sayısı, Türkçe meal/açıklama ve özel Ebced şifa frekanslarını içerir. Seçilen terapi süresiyle doğrudan çoklu frekans kuyruğuna yüklenebilir.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-violet-950/35 border border-violet-500/35 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-black text-violet-300 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-violet-400" />
                      <span>🛡️ Paranormal Temizlik & Yıldız Yükseltme</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 text-[10px] font-bold">
                      1•3•5•10•20•30 dk
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Paranormal enerji varlıklarının temizlenmesi, aura kalkanı arındırma, nazar/negatif alan çözümü ve yıldız yükseltme frekanslarını sunar. İstenilen dakika seçilerek bedenden, alandan ve auradan arındırma seansı başlatılır.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: 10S BİYO-AKUSTİK TARAMA */}
          {activeSection === 'acoustic' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                    <Mic className="w-5 h-5 text-cyan-400" />
                    🎙️ 10 Saniyelik Ön / Son Biyo-Akustik Tarama Motoru
                  </h3>
                  <p className="text-xs text-slate-400">
                    Vokal spektrometre ve frekans rezonans analizi ile hücresel titreşim ölçümü
                  </p>
                </div>

                <button
                  onClick={() => playSection(601, `On saniyelik biyo-akustik tarama; mikrofonunuz aracılığıyla ses tonunuzdaki harmonikleri, formantları ve temel titreşim frekansınızı analiz eder. Seans öncesinde Pre-Scan kaydı, seans sonrasında Post-Scan kaydı alarak hücresel rezonans gelişimini somut grafiklerle karşılaştırır.`)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-cyan-400" />
                  <span>Bu Bölümü Dinle</span>
                </button>
              </div>

              <div className="p-4 rounded-3xl bg-slate-950/60 border border-slate-800 space-y-3">
                <h4 className="text-sm font-bold text-slate-100">Nasıl Kullanılır?</h4>
                <ol className="space-y-2 text-xs text-slate-300 list-decimal list-inside leading-relaxed">
                  <li><strong>Mikrofon İzni:</strong> Tarayıcınızın mikrofon erişimine izin verin.</li>
                  <li><strong>Ön Tarama (Pre-Scan):</strong> Seansa başlamadan önce mikrofona 10 saniye boyunca sabit bir sesli harf (örn: "Aaaa" veya "Oooom") çıkarın ya da niyetinizi okuyun.</li>
                  <li><strong>Frekans Seansı:</strong> Önerilen frekansı dinleyin ve meditasyon yapın.</li>
                  <li><strong>Son Tarama (Post-Scan):</strong> Seans bitiminde tekrar 10 saniyelik ses kaydı vererek ses harmoniklerinizin nasıl dengelendiğini ekrandaki karşılaştırma raporundan görün.</li>
                </ol>
              </div>
            </div>
          )}

          {/* TAB 7: 6 KADİM ŞİFA EKOLÜ */}
          {activeSection === 'schools' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-purple-400" />
                    Evrensel 6'lı Kadim Şifa Kütüphanesi ({TOTAL_HEALING_COUNT}+ Frekans)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Dünya medeniyetlerinin şifa mirası matematiksel frekanslarla tek kütüphanede
                  </p>
                </div>

                <button
                  onClick={() => playSection(701, `Sistemimizde 302'den fazla frekans barındıran altı kadim şifa ekolü bulunmaktadır. Bir: İslami Esma ve Şifa Sureleri. İki: Uzak Doğu Yedi Çakra ve Solfejyo frekansları. Üç: Beş Element ve Schumann Rezonansı. Dört: Anadolu Sufi Mûsikîsi yirmi beş makam terapisi. Beş: Şamanik Davul Teta Transı. Altı: Keltik ve İskandinav Rün akustiği.`)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-purple-400" />
                  <span>Bu Bölümü Dinle</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
                  <div className="font-bold text-emerald-300 text-xs">1. İslami Kadim Şifa (52 Frekans)</div>
                  <p className="text-xs text-slate-400">Ebced hesaplı 99 Esma-ül Hüsna (Ya Şafi 391 Hz, Ya Vedud 432 Hz), Şifa Sureleri, 4-7-8 zikir nefesi.</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
                  <div className="font-bold text-teal-300 text-xs">2. Uzak Doğu 7 Çakra & Solfejyo (50 Frekans)</div>
                  <p className="text-xs text-slate-400">174 Hz'den 963 Hz'e Solfejyo oktavları, 7 temel çakra Bija mantraları, Tibet çanakları.</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
                  <div className="font-bold text-cyan-300 text-xs">3. 5 Kadim Element & Doğa (50 Frekans)</div>
                  <p className="text-xs text-slate-400">Toprak (194 Hz), Su (417 Hz), Ateş (528 Hz), Hava (639 Hz), Eter (741 Hz) ve 7.83 Hz Schumann rezonansı.</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
                  <div className="font-bold text-amber-300 text-xs">4. Anadolu Sufi Mûsikîsi (50 Frekans)</div>
                  <p className="text-xs text-slate-400">Selçuklu ve Osmanlı darüşşifalarında uygulanan 25 makam terapisi (Rast, Hicaz, Nihavend, Buselik vb.) ve Ney tınıları.</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
                  <div className="font-bold text-rose-300 text-xs">5. Şamanik Davul Transı (50 Frekans)</div>
                  <p className="text-xs text-slate-400">Beyni 4.5 Hz derin Teta bandına çeken 120-135 BPM monoritmik davul vuruşları ve Altay ateş akustiği.</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
                  <div className="font-bold text-purple-300 text-xs">6. Kelt & İskandinav Akustiği (50 Frekans)</div>
                  <p className="text-xs text-slate-400">13 Kutsal Kelt ağacı (Ogham), gümüş telli Keltik arp, Tagelharpa yaylısı ve Futhark rün koruması.</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: 10 BÖLÜMLÜ RAPOR MENÜSÜ & KARŞILAŞTIRMA */}
          {activeSection === 'reports_comparison' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                    <Repeat className="w-5 h-5 text-emerald-400" />
                    10 Bölümlü Rapor Menüsü & 12 Bölümlü Çakışmasız PDF Analizi
                  </h3>
                  <p className="text-xs text-slate-400">
                    Sayfa dışına taşmayan açılır rapor menü listesi, 5 sensör & paranormal yüzdelik tespiti, 'Taramayı Bitir' onayı ve %0 arınma raporu
                  </p>
                </div>

                <button
                  onClick={() => playSection(801, `Raporlama motorumuz artık sayfa dışına taşmayan on bölümlü açılır menü listesiyle çalışır. İlim Kapı, Genel Bakış, Detaylı Renk Analizi, Duygu Analizi, Dört Aurik Katman, Yedi Çakra Rehberi, Letaif Nurları, Doksan Dokuz Esma ve Frekans Yükle, Yaşam Koçu Matrisi ve Üç Boyutlu Canlı Aura simülasyonundan oluşur. Frekans yükleme sonrası bayi Taramayı Bitir butonuna bastığında beş sensör ve paranormal tespitin yüzde sıfıra arındırıldığı on iki bölümlü çakışmasız PDF raporu hazırlanır.`)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                  <span>Bu Bölümü Dinle</span>
                </button>
              </div>

              <div className="p-4 rounded-3xl bg-slate-950/60 border border-slate-800 space-y-3">
                <h4 className="text-sm font-bold text-slate-100">Rapor Bölümleri Menü Listesi (10 Bölüm):</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800"><strong>1. İlim Kapı:</strong> Manevi kökenler ve frekans bilgelik özeti</div>
                  <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800"><strong>2. Genel Bakış:</strong> Biyo-enerji, 5 sensör tespiti, paranormal % ve arınma özeti</div>
                  <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800"><strong>3. Detaylı Renk Analizi:</strong> Aura renk spektrumu ve frekans karşılıkları</div>
                  <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800"><strong>4. Duygu Analizi:</strong> Stres, huzur, kaygı ve zihinsel berraklık</div>
                  <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800"><strong>5. 4 Aurik Katman:</strong> Fiziksel, eterik, astral ve zihinsel kalkan</div>
                  <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800"><strong>6. 7 Çakra Rehberi:</strong> 7 çakranın enerji yüzdeleri ve hedefli frekans</div>
                  <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800"><strong>7. Letaif Nurları:</strong> 7 nur merkezinin (Kalp, Ruh, Sır, Hafi, Ahfa, Nefs, Külliye) analizi</div>
                  <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800"><strong>8. 99 Esma & Frekans Yükle:</strong> Esma, Dualar, Paranormal ve sınırsız seçim</div>
                  <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800"><strong>9. Yaşam Koçu Matrisi:</strong> Bütünsel şifa modülleri ve günlük protokoller</div>
                  <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800"><strong>10. 3D Canlı Aura & Letaif (Öncesi/Sonrası):</strong> 3 boyutlu canlı biyo-alan karşılaştırması</div>
                </div>
              </div>

              <div className="p-4 rounded-3xl bg-emerald-950/40 border border-emerald-500/40 space-y-2.5 text-xs">
                <div className="font-bold text-emerald-300 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>5 Sensörlü Paranormal Tespit, Manuel 'Taramayı Bitir' & %0 Arınma Standardı</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Tarama sırasında <strong>Kamera Işıkları, Sensör Titreşimleri, Görüntü Gölgelenmeleri, Mikrofon Dalgaları ve Renk Analizi</strong> üzerinden paranormal enerji oranları her zaman yüzdelik olarak hesaplanır. Menüden veya rapordan sınırsız sayıda çoklu frekans yüklendikten sonra otomatik rapor açılmaz; kullanıcı/bayi <strong>'Taramayı Bitir'</strong> butonuna tıkladığında 12 bölümlü çakışmasız PDF ve Word raporu açılır:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-emerald-500/30 text-emerald-200 font-semibold">
                    ✓ Paranormal enerjiler ve 5 sensör yükü vücuttan, alandan ve auradan tamamen temizlendi • Yıldız yükseltildi (Tespit: %0)
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-teal-500/30 text-teal-200 font-semibold">
                    ✓ Yüklenen tüm frekansların Hz değerleri, süreleri (1–30 dk) ve detaylı faydaları üst üste binmeden sıralı PDF olarak indirilir.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: MOBİL & ACİL ARAÇLAR */}
          {activeSection === 'mobile_tools' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                    <Smartphone className="w-5 h-5 text-amber-400" />
                    Mobil Ergonomi, SOS Sakinleştirici & Uyku Tüneli
                  </h3>
                  <p className="text-xs text-slate-400">
                    Akıllı telefonlar için optimize edilmiş başparmak alt navigasyonu ve acil durum araçları
                  </p>
                </div>

                <button
                  onClick={() => playSection(901, `Mobil ergonomi özellikleri; telefonlarda tek elle rahat kullanım için tasarlanmış başparmak alt navigasyon çubuğu, anlık taşikardi ve panik durumunda altmış saniyede sakinleştiren dört yüz otuz iki Hertz SOS modu ve gece uykusuzluğu için Delta beyin dalgası uyku tünelini içerir.`)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-amber-400" />
                  <span>Bu Bölümü Dinle</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="text-amber-400 font-bold text-sm flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4" />
                    <span>Başparmak Alt Navigasyonu</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Mobil cihazlarda ekranın alt kısmına sabitlenen hızlı erişim çubuğu ile Kamera, Letaif, Doğu Tıbbı, Şifa Matrisi ve MindSpace arasında tek dokunuşla geçiş yapabilirsiniz.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="text-rose-400 font-bold text-sm flex items-center gap-1.5">
                    <LifeBuoy className="w-4 h-4" />
                    <span>🚨 SOS Acil Durum (432 Hz)</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Ani panik, taşikardi veya nefes darlığında tek tıkla 60 saniyelik 432 Hz kalp rezonansı ve ritmik diyafram nefes animasyonu başlatır.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="text-indigo-400 font-bold text-sm flex items-center gap-1.5">
                    <Moon className="w-4 h-4" />
                    <span>🌙 Derin Uyku Tüneli (Delta)</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Gece uykusuzluğu çekenler için 0.5-3.5 Hz Delta beyin dalgası biyo-senkronizasyonu, yağmur ve ney katmanları eşliğinde otomatik kapanma zamanlayıcısı sunar.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 10: KUANTUM TEORİ */}
          {activeSection === 'theory' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-blue-950/30 rounded-2xl border border-blue-900/40">
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-blue-400" />
                  Optik Foton Spektrometresi ve Biyo-Plazma Fiziği
                </h3>
                <button
                  type="button"
                  onClick={() => playSection(10, `Kuantum Biyo-Plazma Teorisi. Canlı hücreler ultra zayıf biyofoton ışığı yayar. Fritz-Albert Popp ve Kirlian araştırmaları hücrelerin yaydığı ışığın biyo-enerjiyi yansıttığını kanıtlamıştır. akngroupfrekans.com sistemi RGB ve HSV renk dalga boylarını 5 sensörle tarayarak 7 çakra ve 7 letaif nur merkeziyle eşleştirir ve eksik frekansları Solfejyo harmonikleriyle dengeler.`)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    activeSpeechStep === 10 && isSpeaking
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'bg-blue-600 hover:bg-blue-500 text-white'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{activeSpeechStep === 10 && isSpeaking ? 'Durdur' : 'Bu Bölümü Seslendir'}</span>
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                İnsan vücudu biyolojik olarak ultra zayıf foton emisyonu (Biophotons) yayar. Fritz-Albert Popp ve Semyon Kirlian'ın araştırmaları, canlı hücrelerin ışık yaydığını ve bu ışığın organizmanın sağlık ve enerji durumunu yansıttığını kanıtlamıştır.
              </p>
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2 text-xs text-slate-400">
                <div className="text-emerald-400 font-bold">akngroupfrekans.com Matematiksel Modeli:</div>
                <p>1. <strong>RGB / HSV Renk Spektrumu Dönüşümü:</strong> Cilt ve baş çevresindeki mikroskobik renk dalga boyu değişimleri ile kamera ışıkları taranır.</p>
                <p>2. <strong>Foton Akı Yoğunluğu:</strong> Işık saçılma ve gölgelenme katsayıları hesaplanarak 7 çakra ve 7 letaif noktasıyla eşleştirilir.</p>
                <p>3. <strong>Rezonans Harmonikleri:</strong> Eksik dalga boyları tespit edilerek Solfejyo, Esma, Dualar (114 Sure) veya Sufi makam frekanslarıyla tamamlanır.</p>
              </div>
            </div>
          )}

          {/* TAB 11: İPUÇLARI */}
          {activeSection === 'tips' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-amber-950/30 rounded-2xl border border-amber-900/40">
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Sun className="w-5 h-5 text-amber-400" />
                  En Yüksek Doğruluk İçin Uygulama İpuçları
                </h3>
                <button
                  type="button"
                  onClick={() => playSection(11, `En yüksek doğruluk için ipuçları. Bir: Doğal ve dengeli ışık kullanın. İki: On beş saniyelik sensör ve kamera taraması süresince sabit kalın ve burnunuzdan derin nefes alın. Üç: Binaural vuruşların beyninizde rezonans oluşturması için stereo kulaklık takın. Dört: Seans öncesinde hücresel iletkenliği artırmak için bir bardak su için.`)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    activeSpeechStep === 11 && isSpeaking
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'bg-amber-600 hover:bg-amber-500 text-white'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{activeSpeechStep === 11 && isSpeaking ? 'Durdur' : 'Bu Bölümü Seslendir'}</span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
                  <div className="font-bold text-emerald-300 text-xs">☀️ Doğal ve Dengeli Işık</div>
                  <p className="text-xs text-slate-400">Karanlık veya aşırı parlak ortamlar yerine yüzünüzü eşit aydınlatan doğal gün ışığı tercih edin.</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
                  <div className="font-bold text-teal-300 text-xs">🧘 15 Saniye Sabit Duruş & Derin Nefes</div>
                  <p className="text-xs text-slate-400">15 saniyelik 5 sensörlü canlı tarama boyunca sabit kalın ve burnunuzdan derin nefes alarak rahatlayın.</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
                  <div className="font-bold text-cyan-300 text-xs">🎧 Stereo Kulaklık Kullanımı</div>
                  <p className="text-xs text-slate-400">Binaural vuruşların (iki kulak arasındaki Hertz farkı) beyinde tam rezonans oluşturması için kulaklık önerilir.</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
                  <div className="font-bold text-purple-300 text-xs">💧 Seans Öncesi Su Tüketimi</div>
                  <p className="text-xs text-slate-400">Vücut sıvılarının hücresel iletkenliği artırması için frekans seansından önce 1 bardak ılık su için.</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 12: SSS */}
          {activeSection === 'faq' && (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-indigo-950/30 rounded-2xl border border-indigo-900/40">
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-indigo-400" />
                  Sıkça Sorulan Sorular (SSS)
                </h3>
                <button
                  type="button"
                  onClick={() => playSection(12, `Sıkça Sorulan Sorular. Birinci soru: akngroupfrekans.com tıbbi bir teşhis cihazı mıdır? Cevap: Hayır, tıbbi teşhis ve tedavi cihazı olmayıp biyo-rezonans ve enerji dengeleme yazılımıdır. İkinci soru: Frekanslar bitince rapor neden otomatik açılmaz? Cevap: Bayi ve kullanıcıların çoklu yüklemeyi tamamladıktan sonra kontrollü biçimde Taramayı Bitir butonuna tıklayarak raporu ve yüzde sıfır arınma belgesini açması için tasarlanmıştır. Üçüncü soru: Bayi kaydında T.C. Kimlik Numarası istenir mi? Cevap: Hayır, T.C. Kimlik Numarası alanı tamamen kaldırılmıştır.`)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    activeSpeechStep === 12 && isSpeaking
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{activeSpeechStep === 12 && isSpeaking ? 'Durdur' : 'Bu Bölümü Seslendir'}</span>
                </button>
              </div>
              
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
                <div className="font-bold text-slate-200 text-xs">Soru: akngroupfrekans.com tıbbi bir teşhis cihazı mıdır?</div>
                <p className="text-xs text-slate-400">Cevap: Hayır, AKN Global Group — akngroupfrekans.com tıbbi bir teşhis veya tedavi cihazı değil; bireysel farkındalık, yaşam kalitesi ve enerji dengeleme amaçlı dijital analiz yazılımıdır.</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
                <div className="font-bold text-slate-200 text-xs">Soru: Frekans yüklemesi bittiğinde rapor neden otomatik açılmaz?</div>
                <p className="text-xs text-slate-400">Cevap: Menüden, Dualar (114 Sure), Paranormal veya Rapor Bölümleri'nden sınırsız çoklu frekans yüklemenizi tamamladıktan sonra kontrolün tamamen sizde olması için rapor otomatik açılmaz. Bayi veya kullanıcı <strong>"Taramayı Bitir"</strong> butonuna tıkladığında tüm faydalar ve %0 paranormal arınma verileriyle 12 bölümlü PDF raporu açılır.</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
                <div className="font-bold text-slate-200 text-xs">Soru: Paranormal tarama sonuçları ve %0 temizlik nasıl hesaplanır?</div>
                <p className="text-xs text-slate-400">Cevap: 15 saniyelik ön taramada Kamera Işıkları, Sensör Titreşimleri, Görüntü Gölgelenmeleri, Mikrofon Dalgaları ve Renk Analizi sensörleri üzerinden tespit edilen varlık ve paranormal yük yüzdelik olarak gösterilir. Frekans yükleme tamamlandığında tüm sensörler ve paranormal enerji seviyesi <strong>%0 tamamen arındırılmış</strong> olarak raporlanır.</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
                <div className="font-bold text-slate-200 text-xs">Soru: Bayi kayıt olduğunda T.C. Kimlik No istenir mi ve krediler nasıl yüklenir?</div>
                <p className="text-xs text-slate-400">Cevap: Kayıt ve fatura ekranlarında T.C. Kimlik Numarası alanı bulunmaz. Yeni bayiler Yönetici Paneli'nde (Üye & Ödeme Onayları) anında görünür; yönetici onayladığında seçilen paketteki seans kredisi (1,00 $ / Seans) hesabına tek seferde otomatik olarak tanımlanır.</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
                <div className="font-bold text-slate-200 text-xs">Soru: Sayfayı yenilersem kaldığım yer kaybolur mu ve Karşılama Sayfasına nasıl dönerim?</div>
                <p className="text-xs text-slate-400">Cevap: Sayfa yenilense dahi uygulama en son açık kaldığınız sayfayı ve aktif rapor/seans durumunu korur. Dilediğiniz zaman üst menüdeki <strong>Karşılama Sayfası</strong> butonuna tıklayarak ana vitrine geri dönebilirsiniz.</p>
              </div>
            </div>
          )}

        </div>
        </div>

        {/* Modal Bottom Footer */}
        <div className="p-4 sm:p-5 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>AKN GLOBAL GROUP • akngroupfrekans.com Biyo-Rezonans Sistemi</span>
          </div>

          <button
            onClick={handleClose}
            className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
          >
            Anladım, Kapat
          </button>
        </div>

      </div>
    </div>
  );
};
