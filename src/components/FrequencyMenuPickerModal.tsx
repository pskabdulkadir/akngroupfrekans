import React, { useState, useMemo, useEffect } from 'react';
import { 
  X, 
  Search, 
  Play, 
  Sparkles, 
  Radio, 
  Compass, 
  Activity, 
  BookOpen, 
  CheckCircle2,
  Zap,
  Flame,
  Layers,
  ArrowRight,
  Wind,
  Moon,
  Music,
  Brain,
  Plus,
  Check,
  Trash2,
  ListChecks,
  ShieldCheck,
  FileText,
  Clock
} from 'lucide-react';
import { ESMA_LIST } from '../data/esmaData';
import { AYET_LIST } from '../data/ayetData';
import { EASTERN_MANTRAS } from '../data/easternData';
import { DISEASE_HEALING_LIBRARY } from '../data/diseaseHealingLibrary';
import { LETAIF_POINTS } from '../data/letaifData';
import { 
  SUFI_HEALING_ITEMS, 
  SHAMANIC_HEALING_ITEMS, 
  ELEMENT_HEALING_ITEMS, 
  CELTIC_HEALING_ITEMS,
} from '../data/healingLibrary';
import { QURAN_SURAHS_114 } from '../data/quranSurahsData';
import { PARANORMAL_PROTOCOLS } from '../data/paranormalData';
import { TreatmentSelection } from './FrequencyLoadingModal';
import { LoadedFrequencyDetail } from '../types';
import { buildDetailedBenefitText } from '../utils/frequencyBenefits';

export type MenuCategory = 
  | 'all' 
  | 'reportSections'
  | 'dualar'
  | 'paranormal'
  | 'islamic' 
  | 'sufi' 
  | 'chakras' 
  | 'eastern' 
  | 'disease' 
  | 'solfeggio' 
  | 'shamanic' 
  | 'elements' 
  | 'celtic'
  | 'brainwaves';

interface FrequencyMenuPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectFrequency: (selection: TreatmentSelection) => void;
  onNavigateTab?: (tab: string) => void;
  initialCategory?: MenuCategory;
}

export const FrequencyMenuPickerModal: React.FC<FrequencyMenuPickerModalProps> = ({
  isOpen,
  onClose,
  onSelectFrequency,
  onNavigateTab,
  initialCategory = 'all',
}) => {
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedQueue, setSelectedQueue] = useState<LoadedFrequencyDetail[]>([]);
  const [selectedDurationMinutes, setSelectedDurationMinutes] = useState<number>(1);

  useEffect(() => {
    if (isOpen) {
      setSelectedCategory(initialCategory || 'all');
    }
  }, [isOpen, initialCategory]);

  // 7 Chakras standard Solfeggio / Bija mapping
  const CHAKRA_ITEMS = useMemo(() => [
    { id: 'c1', name: 'Muladhara (Kök Çakra)', sub: 'LAM • Köklenme & Hayati Güven', hz: 396, color: '#ef4444', benefits: 'Korku ve güvensizlik blokajlarını çözer, topraklanma sağlar, kök yaşamsal enerjiyi dengeler.' },
    { id: 'c2', name: 'Svadhisthana (Sakral Çakra)', sub: 'VAM • Duygusal Akış & Üretkenlik', hz: 417, color: '#f97316', benefits: 'Duygusal tıkanıklıkları ve geçmiş travma izlerini temizler, yaratıcı yaşam akışını güçlendirir.' },
    { id: 'c3', name: 'Manipura (Solar Pleksus)', sub: 'RAM • Özgüven & İrade Ateşi', hz: 528, color: '#eab308', benefits: 'İrade, özgüven ve metabolik enerjiyi dengeler; hücresel onarım ve DNA harmonisini destekler.' },
    { id: 'c4', name: 'Anahata (Kalp Çakrası)', sub: 'YAM • Şifa-i Tâmme & Merhamet', hz: 639, color: '#10b981', benefits: 'Kalp merkezini açar, affetme ve koşulsuz merhamet bilincini güçlendirerek kalp ritmi koheransını artırır.' },
    { id: 'c5', name: 'Vishuddha (Boğaz Çakrası)', sub: 'HAM • İfade & Hakikat Beyanı', hz: 741, color: '#06b6d4', benefits: 'Doğru iletişim ve ifade gücünü açar; zihinsel ve elektromanyetik toksinlerin arınmasını sağlar.' },
    { id: 'c6', name: 'Ajna (Üçüncü Göz)', sub: 'OM • Basiret & İçsel Sezgi', hz: 852, color: '#6366f1', benefits: 'Zihinsel sisi dağıtır, sezgi, basiret ve ruhsal idrak kapasitesini yüksek frekansta dengeler.' },
    { id: 'c7', name: 'Sahasrara (Taç Çakra)', sub: 'AUM • Tevhid & Kozmik Bütünlük', hz: 963, color: '#a855f7', benefits: 'Üst şuur bağlantısını ve aurik kalkan bütünlüğünü zirveye taşır, negatif parazit etkilerini sıfırlar.' },
  ], []);

  // Solfeggio items
  const SOLFEGGIO_ITEMS = useMemo(() => [
    { id: 's174', name: '174 Hz • Ağrı Giderme & Doğal Anestezi', hz: 174, category: 'Fiziksel Rahatlama', benefits: 'Bedensel gerginliği ve somatik ağrı hissini azaltır, organlara derin güvenlik hissi verir.' },
    { id: 's285', name: '285 Hz • Hücre Dokusu Onarımı & Kuantum Kalkan', hz: 285, category: 'Doku Yenilenmesi', benefits: 'Enerji alanındaki yırtık ve zayıflıkları onarır, dokuların orijinal frekansına dönmesine yardımcı olur.' },
    { id: 's396', name: '396 Hz • Korku & Suçluluktan Arınma (Kök Rezonans)', hz: 396, category: 'Köklenme', benefits: 'Bilinçaltındaki korku, kaygı ve suçluluk kalıplarını serbest bırakır; köklü sükûnet kazandırır.' },
    { id: 's417', name: '417 Hz • Travma Çözülümü & Negatif Blokaj Temizliği', hz: 417, category: 'Dönüşüm', benefits: 'Olumsuz enerji tortularını ve paranormal/psişik parazit etkilerini çözer, değişime güç verir.' },
    { id: 's432', name: '432 Hz • Evrensel Doğal Akort & Zihinsel Dinginlik', hz: 432, category: 'Doğal Harmoni', benefits: 'Kalp ve beyin dalgalarını doğanın temel ritmiyle senkronize eder, derin sekinet ve huzur sağlar.' },
    { id: 's528', name: '528 Hz • Mucize & DNA Hücresel Şifa (Aşk Frekansı)', hz: 528, category: 'Hücresel Şifa', benefits: 'Hücresel yenilenme, biyo-alan parlaklığı ve içsel şifa kapasitesini maksimum düzeye çıkarır.' },
    { id: 's639', name: '639 Hz • Kalp Genişliği, İlişkiler & Muhabbet', hz: 639, category: 'Kalp Rezonansı', benefits: 'Duygusal kalp dengesini iyileştirir, iletişimde uyum ve manevi muhabbet alanı oluşturur.' },
    { id: 's741', name: '741 Hz • Toksin & Hücre Arınması, Sezgi Açılımı', hz: 741, category: 'Arınma & Basiret', benefits: 'Hücreleri elektromanyetik ve enerjetik kirlilikten arındırır, aura kalkanını berraklaştırır.' },
    { id: 's852', name: '852 Hz • Ruhsal Farkındalık & Üçüncü Göz Aydınlanması', hz: 852, category: 'Sezgi', benefits: 'Kuruntu ve evhamı temizler, ruhsal uyanışı ve yüksek manevi sezgiyi aktive eder.' },
    { id: 's963', name: '963 Hz • Tevhid Nuru & Taç Çakra Zirve Rezonansı', hz: 963, category: 'Kozmik Birlik', benefits: 'Yıldız seviyesini ve koruyucu ışık kalkanını yükseltir, tam arınma ve manevi bütünlük sağlar.' },
  ], []);

  // Brainwave frequencies
  const BRAINWAVE_ITEMS = useMemo(() => [
    { id: 'bw-schumann', name: '7.83 Hz • Schumann Rezonansı (Dünya Kalp Atışı)', hz: 432, binaural: 7.83, category: 'Topraklanma & Küresel Uyum', benefits: 'Dünyanın doğal manyetik rezonansıyla bedeni topraklar, yorgunluğu ve aurik kaçağı giderir.' },
    { id: 'bw-delta', name: '2.5 Hz Delta • Derin Yenilenme & Büyüme Hormonu', hz: 174, binaural: 2.5, category: 'Derin Uyku & Hücresel Onarım', benefits: 'Derin dinlenme ve gece hücresel yenilenmesini uyarır, sinir sistemini onarır.' },
    { id: 'bw-theta', name: '4.5 Hz Teta • Şamanik Trans & Bilinçaltı Arınması', hz: 528, binaural: 4.5, category: 'Derin Meditasyon', benefits: 'Bilinçaltı blokajları temizler, derin tefekkür ve içsel ilham kapılarını açar.' },
    { id: 'bw-alpha', name: '10.0 Hz Alfa • Zihinsel Berraklık & Dingin Odak', hz: 639, binaural: 10.0, category: 'Sakin Odaklanma', benefits: 'Stresi yatıştırırken zihinsel berraklığı ve pozitif öğrenme/odak kapasitesini artırır.' },
    { id: 'bw-beta', name: '15.0 Hz Beta • Bilişsel Hız & Yüksek Analiz Gücü', hz: 741, binaural: 15.0, category: 'Konsantrasyon & Mantık', benefits: 'Zihinsel uyanıklık, analitik netlik ve zihinsel yorgunluğun dağıtılmasını destekler.' },
    { id: 'bw-gamma', name: '40.0 Hz Gama • Kuantum İçgörü & Epifani Rezonansı', hz: 963, binaural: 40.0, category: 'Üst Bilinç & Farkındalık', benefits: 'Beyin yarımkürelerini yüksek senkrona sokar, hafıza ve yüksek bilinç bütünleşmesi sağlar.' },
  ], []);

  // Filtered lists
  const filteredEsmas = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return ESMA_LIST.filter(e => {
      const item = e as any;
      return !q || 
        (item.name && item.name.toLowerCase().includes(q)) || 
        (item.meaning && item.meaning.toLowerCase().includes(q)) || 
        (item.arabic && item.arabic.includes(q)) ||
        (item.frequency && item.frequency.toString().includes(q)) || 
        (item.frequencyHz && item.frequencyHz.toString().includes(q)) || 
        (item.benefit && item.benefit.toLowerCase().includes(q)) ||
        (item.category && item.category.toLowerCase().includes(q));
    });
  }, [searchQuery]);

  const filteredAyets = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return AYET_LIST.filter(a => {
      const item = a as any;
      return !q || 
        (item.surah && item.surah.toLowerCase().includes(q)) ||
        (item.name && item.name.toLowerCase().includes(q)) || 
        (item.title && item.title.toLowerCase().includes(q)) ||
        (item.turkishTranslation && item.turkishTranslation.toLowerCase().includes(q)) || 
        (item.benefit && item.benefit.toLowerCase().includes(q)) ||
        (item.healingCategory && item.healingCategory.toLowerCase().includes(q)) ||
        (item.frequencyHz && item.frequencyHz.toString().includes(q));
    });
  }, [searchQuery]);

  const filteredMantras = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return EASTERN_MANTRAS.filter(m => {
      const item = m as any;
      return !q || 
        (item.name && item.name.toLowerCase().includes(q)) || 
        (item.benefit && item.benefit.toLowerCase().includes(q)) || 
        (item.meaning && item.meaning.toLowerCase().includes(q)) || 
        (item.bijaSound && item.bijaSound.toLowerCase().includes(q)) || 
        (item.frequencyHz && item.frequencyHz.toString().includes(q));
    });
  }, [searchQuery]);

  const filteredDiseases = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return DISEASE_HEALING_LIBRARY.filter(d => {
      const item = d as any;
      return !q || 
        (item.name && item.name.toLowerCase().includes(q)) || 
        (item.diseaseName && item.diseaseName.toLowerCase().includes(q)) ||
        (item.category && item.category.toLowerCase().includes(q)) || 
        (item.benefits && item.benefits.toLowerCase().includes(q)) || 
        (item.healingBenefits && item.healingBenefits.toLowerCase().includes(q)) || 
        (item.primaryFrequency && item.primaryFrequency.toString().includes(q)) ||
        (item.primaryFrequencyHz && item.primaryFrequencyHz.toString().includes(q));
    });
  }, [searchQuery]);

  const filteredSufi = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return SUFI_HEALING_ITEMS.filter(s => 
      !q || s.title.toLowerCase().includes(q) || s.description.toLowerCase().includes(q) || s.frequencyHz.toString().includes(q) || (s.makamOrScale && s.makamOrScale.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const filteredShamanic = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return SHAMANIC_HEALING_ITEMS.filter(s => 
      !q || s.title.toLowerCase().includes(q) || s.description.toLowerCase().includes(q) || s.frequencyHz.toString().includes(q)
    );
  }, [searchQuery]);

  const filteredElements = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return ELEMENT_HEALING_ITEMS.filter(e => 
      !q || e.title.toLowerCase().includes(q) || e.description.toLowerCase().includes(q) || e.frequencyHz.toString().includes(q)
    );
  }, [searchQuery]);

  const filteredCeltic = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return CELTIC_HEALING_ITEMS.filter(c => 
      !q || c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || c.frequencyHz.toString().includes(q) || (c.treeOrRune && c.treeOrRune.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const filteredLetaif = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return LETAIF_POINTS.filter(l => 
      !q || l.name.toLowerCase().includes(q) || l.esma.toLowerCase().includes(q) || l.esmaFrequency.toString().includes(q) || l.spiritualMeaning.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const filteredChakras = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return CHAKRA_ITEMS.filter(c => 
      !q || c.name.toLowerCase().includes(q) || c.sub.toLowerCase().includes(q) || c.hz.toString().includes(q)
    );
  }, [searchQuery, CHAKRA_ITEMS]);

  const filteredSolfeggio = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return SOLFEGGIO_ITEMS.filter(s => 
      !q || s.name.toLowerCase().includes(q) || s.hz.toString().includes(q) || s.category.toLowerCase().includes(q)
    );
  }, [searchQuery, SOLFEGGIO_ITEMS]);

  // Rapor Bölümleri (Doğrudan Menüden Seçilebilir ve Frekans Yüklenebilir)
  const REPORT_SECTION_ITEMS = useMemo(() => [
    { id: 'sec-ilim', sectionNo: '1. Bölüm', name: 'İlim Kapısı & Kadim Bilgelik Rezonansı', hz: 963, category: 'Rapor Bölümü • İlim Kapı', targetCenter: 'Taç Çakra & Nefs-i Küll', benefits: 'Hücresel frekansları esma ve nurlarla fabrika ayarlarına döndürür, üst şuur kapılarını uyandırır.' },
    { id: 'sec-overview', sectionNo: '2. Bölüm', name: 'Genel Biyo-Enerji & Prana Dengeleme', hz: 528, category: 'Rapor Bölümü • Genel Bakış', targetCenter: 'Tüm Biyo-Alan & Prana', benefits: 'Biyo-enerji kapasitesini, hücresel koheransı ve prana akış debisini hızlıca optimize eder.' },
    { id: 'sec-color', sectionNo: '3. Bölüm', name: 'Aura Renk Spektrumu & Zümrüt Şifa Yüklemesi', hz: 639, category: 'Rapor Bölümü • Renk Analizi', targetCenter: 'Kalp & Aurik Renk Alanı', benefits: 'Baskın aura rengindeki solukluğu giderir, zümrüt yeşili ve saf beyaz nur spektrumunu güçlendirir.' },
    { id: 'sec-emotion', sectionNo: '4. Bölüm', name: 'Duygusal & Zihinsel Sekinet Senkronizasyonu', hz: 432, category: 'Rapor Bölümü • Duygu Analizi', targetCenter: 'Limbik Sistem & Kalp Huzuru', benefits: 'Stres ve somatik kaygıyı yatıştırır, içsel sekinet ve zihinsel berraklığı %90+ seviyesine taşır.' },
    { id: 'sec-layers', sectionNo: '5. Bölüm', name: '4 Aurik Katman & Manyetik Kalkan Onarımı', hz: 285, category: 'Rapor Bölümü • 4 Aurik Katman', targetCenter: 'Eterik, Astral, Mental & Kausal', benefits: 'Aura katmanlarındaki enerji kaçaklarını mühürler ve 1.45x koruyucu Torus kalkanı oluşturur.' },
    { id: 'sec-chakras', sectionNo: '6. Bölüm', name: '7 Çakra & Bija Omurga Aktivasyonu', hz: 528, category: 'Rapor Bölümü • 7 Çakra Rehberi', targetCenter: '7 Ana Çakra Hattı', benefits: 'Kökten taca kadar tüm enerji girdaplarındaki tıkanıklıkları açar, Kundalini akışını dengeler.' },
    { id: 'sec-letaif', sectionNo: '7. Bölüm', name: '7 Letaif Nurları & Zikir Aktivasyonu', hz: 852, category: 'Rapor Bölümü • Letaif Nurları', targetCenter: 'Kalp, Ruh, Sır, Hafi, Ahfa, Nefs, Küll', benefits: 'Tasavvufi 7 letaif merkezini ilahi esma titreşimiyle nurlayarak manevi basireti güçlendirir.' },
    { id: 'sec-esma', sectionNo: '8. Bölüm', name: '99 Esma, Şifa Ayetleri & Dualar Rezonansı', hz: 741, category: 'Rapor Bölümü • Esma & Dualar', targetCenter: 'Kalp & Ruhsal Arınma', benefits: 'Esma-i Hüsna ve Kur’ân surelerinin şifa frekanslarını hücresel düzeyde biyo-alana işler.' },
    { id: 'sec-coach', sectionNo: '9. Bölüm', name: 'Yaşam Koçu & Vagus Sinir Regülasyonu', hz: 639, category: 'Rapor Bölümü • Yaşam Koçu Matrisi', targetCenter: 'Otonom Sinir Sistemi & Vagus', benefits: 'Duygusal dayanıklılığı, nefes ritmini ve günlük sirkadiyen uyumu bütünsel olarak dengeler.' },
    { id: 'sec-paranormal', sectionNo: '10. Bölüm', name: 'Paranormal Varlık Temizliği & Yıldız Yükseltme', hz: 963, category: 'Rapor Bölümü • Paranormal Arındırma', targetCenter: 'Beden, Alan & Dış Aura Zırhı', benefits: 'Sensörlerce saptanan enerji varlıklarını bedenden, alandan ve auradan %0 seviyesine temizler ve yıldızı yükseltir.' },
  ], []);

  const filteredReportSections = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return REPORT_SECTION_ITEMS.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.sectionNo.toLowerCase().includes(q) ||
        s.benefits.toLowerCase().includes(q) ||
        s.hz.toString().includes(q)
    );
  }, [searchQuery, REPORT_SECTION_ITEMS]);

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return QURAN_SURAHS_114.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.number.toString().includes(q) ||
        s.healingCategory.toLowerCase().includes(q) ||
        s.mealSummary.toLowerCase().includes(q) ||
        s.benefits.toLowerCase().includes(q) ||
        s.frequencyHz.toString().includes(q)
    );
  }, [searchQuery]);

  const filteredParanormal = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return PARANORMAL_PROTOCOLS.filter(
      (p) =>
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.benefits.toLowerCase().includes(q) ||
        p.frequencyHz.toString().includes(q)
    );
  }, [searchQuery]);

  const filteredBrainwaves = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return BRAINWAVE_ITEMS.filter(b => 
      !q || b.name.toLowerCase().includes(q) || b.category.toLowerCase().includes(q) || b.hz.toString().includes(q)
    );
  }, [searchQuery, BRAINWAVE_ITEMS]);

  const isSelected = (id: string) => selectedQueue.some((item) => item.id === id);

  const toggleQueueItem = (item: LoadedFrequencyDetail) => {
    setSelectedQueue((prev) => {
      const exists = prev.some((x) => x.id === item.id);
      if (exists) {
        return prev.filter((x) => x.id !== item.id);
      }
      return [...prev, item];
    });
  };

  const handleLoadSingle = (item: LoadedFrequencyDetail, rawDetails?: any, customMinutes?: number) => {
    const mins = customMinutes || selectedDurationMinutes || 1;
    onSelectFrequency({
      name: item.name,
      type: (item.type as TreatmentSelection['type']) || 'frequency',
      frequencyHz: item.frequencyHz,
      durationMinutes: mins,
      durationSeconds: Math.round(mins * 60),
      autoStart: Boolean(customMinutes),
      details: rawDetails || item,
      benefits: item.detailedBenefits,
      description: item.description,
      loadedFrequencies: [item],
    });
    onClose();
  };

  const handleLoadSelectedQueue = () => {
    if (selectedQueue.length === 0) return;
    if (selectedQueue.length === 1) {
      handleLoadSingle(selectedQueue[0], undefined, selectedDurationMinutes);
      setSelectedQueue([]);
      return;
    }

    const mins = selectedDurationMinutes || 1;
    const combinedNames =
      selectedQueue.length <= 2
        ? selectedQueue.map((i) => i.name).join(' + ')
        : `${selectedQueue[0].name} + ${selectedQueue.length - 1} Frekans (Çoklu Rezonans)`;
    const primaryHz = selectedQueue[0].frequencyHz || 528;
    const combinedBenefits = selectedQueue
      .map((item, idx) => `${idx + 1}. ${item.name} (${item.frequencyHz} Hz): ${item.detailedBenefits}`)
      .join(' | ');

    onSelectFrequency({
      name: combinedNames,
      type: 'frequency',
      frequencyHz: primaryHz,
      durationMinutes: mins,
      durationSeconds: Math.round(mins * 60),
      autoStart: true,
      benefits: combinedBenefits,
      description: `${selectedQueue.length} adet seçili frekans sırayla ve bütünleşik olarak biyo-alana yüklenir.`,
      loadedFrequencies: selectedQueue,
    });
    setSelectedQueue([]);
    onClose();
  };

  if (!isOpen) return null;

  const isSearching = searchQuery.trim().length > 0;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-950/90 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-5xl bg-slate-900 border border-indigo-500/40 rounded-3xl shadow-2xl shadow-indigo-950/60 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-5 py-4 bg-slate-950/95 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 flex items-center justify-center shadow-inner shrink-0">
              <Layers className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-bold text-slate-100">Evrensel Frekans & Şifa Menüsü</h3>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-bold">
                  Tüm Frekanslar & Çoklu Seçim Aktif
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Menüdeki tüm frekanslardan birini hemen yükleyin veya birden fazla frekansı işaretleyip birlikte yükleyin.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            title="Pencereyi Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="p-3 sm:p-4 bg-slate-950/60 border-b border-slate-800 space-y-3">
          {/* Search Box */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Frekans adı, Esma, Ayet, Hastalık, Çakra, Makam veya Hz (örn: 528, Er-Rahmân, Ayetel Kürsi, Migren)..."
              className="w-full pl-10 pr-16 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                Temizle
              </button>
            )}
          </div>

          {/* Categories Tab Pill Selector */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 text-xs">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              🌟 Tümü (Tüm Menü)
            </button>
            <button
              onClick={() => setSelectedCategory('reportSections')}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === 'reportSections'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'bg-slate-800/80 text-emerald-300 hover:bg-slate-800'
              }`}
            >
              📑 Rapor Bölümleri
            </button>
            <button
              onClick={() => setSelectedCategory('dualar')}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === 'dualar'
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30'
                  : 'bg-slate-800/80 text-emerald-200 hover:bg-slate-800'
              }`}
            >
              🤲 Dualar (114 Sure)
            </button>
            <button
              onClick={() => setSelectedCategory('paranormal')}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === 'paranormal'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                  : 'bg-slate-800/80 text-purple-300 hover:bg-slate-800'
              }`}
            >
              🛡️ Paranormal & Yıldız
            </button>
            <button
              onClick={() => setSelectedCategory('islamic')}
              className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === 'islamic'
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              🕌 99 Esma & Şifa Ayetleri
            </button>
            <button
              onClick={() => setSelectedCategory('sufi')}
              className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === 'sufi'
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              🎶 Sufi Makam & 7 Letaif
            </button>
            <button
              onClick={() => setSelectedCategory('chakras')}
              className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === 'chakras'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              🌈 7 Çakra & Bija
            </button>
            <button
              onClick={() => setSelectedCategory('eastern')}
              className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === 'eastern'
                  ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              🧘 Doğu Mantraları
            </button>
            <button
              onClick={() => setSelectedCategory('disease')}
              className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === 'disease'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              💊 50+ Biyo-Denge & Rife
            </button>
            <button
              onClick={() => setSelectedCategory('solfeggio')}
              className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === 'solfeggio'
                  ? 'bg-teal-600 text-white shadow-md shadow-teal-600/30'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              🔬 Solfeggio Skalası
            </button>
            <button
              onClick={() => setSelectedCategory('brainwaves')}
              className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === 'brainwaves'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              🧠 Beyin Dalgaları & Schumann
            </button>
            <button
              onClick={() => setSelectedCategory('shamanic')}
              className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === 'shamanic'
                  ? 'bg-amber-700 text-white shadow-md'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              🦅 Şamanik Ritim
            </button>
            <button
              onClick={() => setSelectedCategory('elements')}
              className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === 'elements'
                  ? 'bg-yellow-600 text-white shadow-md'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              🌋 5 Element
            </button>
            <button
              onClick={() => setSelectedCategory('celtic')}
              className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === 'celtic'
                  ? 'bg-emerald-700 text-white shadow-md'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              🌳 Kelt Ogham
            </button>
          </div>
        </div>

        {/* Content List Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-6">

          {/* 0A. RAPOR BÖLÜMLERİ (MENÜDEN FREKANS SEÇİMİ) */}
          {(selectedCategory === 'all' || selectedCategory === 'reportSections') && filteredReportSections.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-emerald-400" />
                  <span>Rapor Bölümleri & Bölüm Frekans Yüklemesi ({filteredReportSections.length})</span>
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredReportSections.map((sec) => {
                  const checked = isSelected(sec.id);
                  const freqObj: LoadedFrequencyDetail = {
                    id: sec.id,
                    name: `${sec.sectionNo}: ${sec.name}`,
                    frequencyHz: sec.hz,
                    type: 'frequency',
                    category: sec.category,
                    detailedBenefits: sec.benefits,
                    description: sec.benefits,
                    targetCenter: sec.targetCenter,
                  };
                  return (
                    <div
                      key={sec.id}
                      className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                        checked ? 'bg-emerald-950/35 border-emerald-400/70' : 'bg-slate-950/70 border-slate-800 hover:border-emerald-500/40'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[9px] font-bold shrink-0">
                            {sec.sectionNo}
                          </span>
                          <h5 className="text-xs font-bold text-slate-100 truncate">{sec.name}</h5>
                        </div>
                        <span className="text-[10px] text-slate-400 line-clamp-2 mt-0.5 block">
                          {sec.hz} Hz • {sec.benefits}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => toggleQueueItem(freqObj)}
                          className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] border transition-all flex items-center gap-1 cursor-pointer ${
                            checked
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                          }`}
                        >
                          {checked ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          <span>{checked ? 'Seçildi' : 'Ekle'}</span>
                        </button>
                        <button
                          onClick={() => handleLoadSingle(freqObj, sec, selectedDurationMinutes)}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] shadow transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-white" />
                          <span>Yükle</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 0B. DUALAR & KUR'ÂN-I KERÎM 114 SURE */}
          {(selectedCategory === 'all' || selectedCategory === 'dualar') && filteredSurahs.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-emerald-400" />
                  <span>Dualar & Kur&apos;ân-ı Kerîm 114 Sure Frekansları ({filteredSurahs.length})</span>
                </h4>
                {selectedCategory === 'all' && !isSearching && filteredSurahs.length > 8 && (
                  <button
                    onClick={() => setSelectedCategory('dualar')}
                    className="text-[11px] text-emerald-300 hover:text-emerald-200 font-semibold cursor-pointer"
                  >
                    114 Surenin Tümünü Gör ({filteredSurahs.length}) →
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredSurahs.slice(0, selectedCategory === 'dualar' || isSearching ? 114 : 8).map((surah) => {
                  const itemId = `surah-${surah.number}`;
                  const checked = isSelected(itemId);
                  const freqObj: LoadedFrequencyDetail = {
                    id: itemId,
                    name: `${surah.number}. ${surah.name} Suresi (${surah.arabicName})`,
                    frequencyHz: surah.frequencyHz,
                    type: 'surah',
                    category: `Dualar & Sureler (${surah.healingCategory})`,
                    detailedBenefits: `${surah.benefits} Meal Özeti: ${surah.mealSummary}`,
                    description: surah.mealSummary,
                    targetCenter: surah.revelationType,
                  };
                  return (
                    <div
                      key={surah.number}
                      className={`p-3.5 rounded-2xl border transition-all space-y-2 ${
                        checked ? 'bg-emerald-950/35 border-emerald-400/70' : 'bg-slate-950/70 border-slate-800 hover:border-emerald-500/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h5 className="text-xs font-bold text-slate-100 truncate">
                              {surah.number}. {surah.name} Suresi
                            </h5>
                            <span className="text-xs font-arabic text-amber-300 shrink-0">{surah.arabicName}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 line-clamp-2">
                            {surah.frequencyHz} Hz • {surah.verseCount} Ayet • {surah.benefits}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => toggleQueueItem(freqObj)}
                            className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] border transition-all flex items-center gap-1 cursor-pointer ${
                              checked
                                ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                            }`}
                          >
                            {checked ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                            <span>{checked ? 'Seçildi' : 'Ekle'}</span>
                          </button>
                          <button
                            onClick={() => handleLoadSingle(freqObj, surah, selectedDurationMinutes)}
                            className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] shadow transition-all flex items-center gap-1 cursor-pointer"
                          >
                            <Play className="w-3 h-3 fill-white" />
                            <span>Yükle</span>
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 flex-wrap pt-1 border-t border-slate-800/70">
                        {[1, 3, 5, 10, 20, 30].map((min) => (
                          <button
                            key={min}
                            onClick={() => handleLoadSingle(freqObj, surah, min)}
                            className="px-2 py-0.5 rounded-md bg-slate-900 hover:bg-emerald-500/20 border border-slate-700 hover:border-emerald-400 text-[10px] font-bold text-slate-300 hover:text-emerald-200 cursor-pointer"
                          >
                            {min} dk
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 0C. PARANORMAL VARLIK TEMİZLİĞİ & YILDIZ YÜKSELTME */}
          {(selectedCategory === 'all' || selectedCategory === 'paranormal') && filteredParanormal.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-purple-400" />
                  <span>Paranormal Enerji Temizleme, Aura & Yıldız Yükseltme ({filteredParanormal.length})</span>
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredParanormal.map((prot) => {
                  const itemId = `paranormal-${prot.id}`;
                  const checked = isSelected(itemId);
                  const freqObj: LoadedFrequencyDetail = {
                    id: itemId,
                    name: prot.title,
                    frequencyHz: prot.frequencyHz,
                    type: 'paranormal',
                    category: `Paranormal (${prot.categoryLabel})`,
                    detailedBenefits: prot.benefits,
                    description: prot.description,
                    targetCenter: prot.cleansingTarget,
                  };
                  return (
                    <div
                      key={prot.id}
                      className={`p-3.5 rounded-2xl border transition-all space-y-2 ${
                        checked ? 'bg-purple-950/35 border-purple-400/70' : 'bg-slate-950/70 border-slate-800 hover:border-purple-500/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h5 className="text-xs font-bold text-slate-100 truncate">{prot.title}</h5>
                            <span className="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[9px] font-bold shrink-0">
                              {prot.categoryLabel}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 line-clamp-2">
                            {prot.frequencyHz} Hz • {prot.benefits}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => toggleQueueItem(freqObj)}
                            className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] border transition-all flex items-center gap-1 cursor-pointer ${
                              checked
                                ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                            }`}
                          >
                            {checked ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                            <span>{checked ? 'Seçildi' : 'Ekle'}</span>
                          </button>
                          <button
                            onClick={() => handleLoadSingle(freqObj, prot, selectedDurationMinutes)}
                            className="px-2.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-[11px] shadow transition-all flex items-center gap-1 cursor-pointer"
                          >
                            <Play className="w-3 h-3 fill-white" />
                            <span>Yükle</span>
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 flex-wrap pt-1 border-t border-slate-800/70">
                        {[1, 3, 5, 10, 20, 30].map((min) => (
                          <button
                            key={min}
                            onClick={() => handleLoadSingle(freqObj, prot, min)}
                            className="px-2 py-0.5 rounded-md bg-slate-900 hover:bg-purple-500/20 border border-slate-700 hover:border-purple-400 text-[10px] font-bold text-slate-300 hover:text-purple-200 cursor-pointer"
                          >
                            {min} dk
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 1A. İSLAMİ 99 ESMA */}
          {(selectedCategory === 'all' || selectedCategory === 'islamic') && filteredEsmas.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-amber-400" />
                  <span>İslami Şifa & 99 Esma-i Hüsna ({filteredEsmas.length})</span>
                </h4>
                <div className="flex items-center gap-3">
                  {selectedCategory === 'all' && !isSearching && filteredEsmas.length > 12 && (
                    <button
                      onClick={() => setSelectedCategory('islamic')}
                      className="text-[11px] text-indigo-300 hover:text-indigo-200 font-semibold cursor-pointer"
                    >
                      99 Esma'nın Tümünü Gör ({filteredEsmas.length}) →
                    </button>
                  )}
                  {onNavigateTab && (
                    <button
                      onClick={() => {
                        onClose();
                        onNavigateTab('islamic');
                      }}
                      className="text-[11px] text-amber-400 hover:text-amber-300 flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      <span>İslami Panele Git</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredEsmas.slice(0, selectedCategory === 'islamic' || isSearching ? 99 : 12).map((esma) => {
                  const freq = (esma as any).frequencyHz || esma.frequency || 528;
                  const itemId = `esma-${esma.id}`;
                  const checked = isSelected(itemId);
                  const freqObj: LoadedFrequencyDetail = {
                    id: itemId,
                    name: `${esma.name} (${esma.arabic})`,
                    frequencyHz: freq,
                    type: 'esma',
                    category: '99 Esma-i Hüsna',
                    detailedBenefits: buildDetailedBenefitText({ name: esma.name, frequencyHz: freq, details: esma }),
                    description: esma.meaning,
                    targetCenter: esma.chakraCorrelation || esma.healingTarget,
                  };
                  return (
                    <div
                      key={esma.id}
                      className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                        checked ? 'bg-amber-950/25 border-amber-400/70' : 'bg-slate-950/70 border-slate-800 hover:border-amber-500/40'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h5 className="text-xs font-bold text-slate-100 truncate">{esma.name}</h5>
                          <span className="text-xs font-arabic text-amber-300">{esma.arabic}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 line-clamp-2">
                          {freq} Hz • {esma.benefit || esma.benefits || esma.meaning}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => toggleQueueItem(freqObj)}
                          className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] border transition-all flex items-center gap-1 cursor-pointer ${
                            checked
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                          }`}
                          title="Çoklu yükleme listesine ekle/çıkar"
                        >
                          {checked ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          <span>{checked ? 'Seçildi' : 'Ekle'}</span>
                        </button>
                        <button
                          onClick={() => handleLoadSingle(freqObj, esma)}
                          className="px-2.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] shadow transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-slate-950" />
                          <span>Yükle</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 1B. ŞİFA AYETLERİ */}
          {(selectedCategory === 'all' || selectedCategory === 'islamic') && filteredAyets.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>Şifa & Koruma Ayetleri ({filteredAyets.length})</span>
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredAyets.map((ayet) => {
                  const freq = ayet.frequencyHz || 528;
                  const itemId = `ayet-${ayet.id}`;
                  const checked = isSelected(itemId);
                  const freqObj: LoadedFrequencyDetail = {
                    id: itemId,
                    name: `${ayet.surah} (${ayet.verseNumber})`,
                    frequencyHz: freq,
                    type: 'ayet',
                    category: ayet.healingCategory || 'Şifa Ayeti',
                    detailedBenefits: buildDetailedBenefitText({ name: `${ayet.surah} ${ayet.verseNumber}`, frequencyHz: freq, details: ayet }),
                    description: ayet.turkishTranslation,
                    targetCenter: ayet.targetChakra,
                  };
                  return (
                    <div
                      key={ayet.id}
                      className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                        checked ? 'bg-emerald-950/30 border-emerald-400/70' : 'bg-slate-950/70 border-slate-800 hover:border-emerald-500/40'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h5 className="text-xs font-bold text-slate-100 truncate">{ayet.surah} Suresi ({ayet.verseNumber}. Ayet)</h5>
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[9px] font-bold">{ayet.healingCategory}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 line-clamp-2">{freq} Hz • {ayet.benefit}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => toggleQueueItem(freqObj)}
                          className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] border transition-all flex items-center gap-1 cursor-pointer ${
                            checked
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                          }`}
                        >
                          {checked ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          <span>{checked ? 'Seçildi' : 'Ekle'}</span>
                        </button>
                        <button
                          onClick={() => handleLoadSingle(freqObj, ayet)}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] shadow transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-white" />
                          <span>Yükle</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. SUFİ MAKAM TERAPİSİ & 7 LETAİF */}
          {(selectedCategory === 'all' || selectedCategory === 'sufi') && (filteredSufi.length > 0 || filteredLetaif.length > 0) && (
            <div className="space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                  <Music className="w-4 h-4 text-cyan-400" />
                  <span>Sufi Makam Terapisi & 7 Letaif Nurları ({filteredSufi.length + filteredLetaif.length})</span>
                </h4>
                {onNavigateTab && (
                  <button
                    onClick={() => {
                      onClose();
                      onNavigateTab('letaif');
                    }}
                    className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    <span>Letaif Paneline Git</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Letaif Points */}
                {filteredLetaif.map((letItem) => {
                  const freq = letItem.esmaFrequency || 528;
                  const itemId = `letaif-${letItem.id}`;
                  const checked = isSelected(itemId);
                  const freqObj: LoadedFrequencyDetail = {
                    id: itemId,
                    name: `${letItem.name} (${letItem.esma})`,
                    frequencyHz: freq,
                    type: 'letaif',
                    category: '7 Letaif Nurları',
                    detailedBenefits: buildDetailedBenefitText({ name: letItem.name, frequencyHz: freq, details: letItem }),
                    description: letItem.spiritualMeaning,
                    targetCenter: letItem.location,
                  };
                  return (
                    <div
                      key={letItem.id}
                      className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                        checked ? 'bg-cyan-950/30 border-cyan-400/70' : 'bg-slate-950/70 border-slate-800 hover:border-cyan-500/40'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: letItem.colorHex }} />
                        <div className="min-w-0">
                          <h5 className="text-xs font-bold text-slate-100 truncate">{letItem.name} ({letItem.arabicName})</h5>
                          <span className="text-[10px] text-slate-400 line-clamp-1">{freq} Hz • {letItem.esma} • {letItem.spiritualMeaning}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => toggleQueueItem(freqObj)}
                          className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] border transition-all flex items-center gap-1 cursor-pointer ${
                            checked
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                          }`}
                        >
                          {checked ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          <span>{checked ? 'Seçildi' : 'Ekle'}</span>
                        </button>
                        <button
                          onClick={() => handleLoadSingle(freqObj, letItem)}
                          className="px-2.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-[11px] shadow transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-white" />
                          <span>Yükle</span>
                        </button>
                      </div>
                    </div>
                  );
                })}

                {/* Sufi Makams */}
                {filteredSufi.slice(0, selectedCategory === 'sufi' || isSearching ? 60 : 8).map((sufi) => {
                  const itemId = `sufi-${sufi.id}`;
                  const checked = isSelected(itemId);
                  const freqObj: LoadedFrequencyDetail = {
                    id: itemId,
                    name: sufi.title,
                    frequencyHz: sufi.frequencyHz,
                    type: 'frequency',
                    category: 'Sufi Makam Terapisi',
                    detailedBenefits: buildDetailedBenefitText({ name: sufi.title, frequencyHz: sufi.frequencyHz, details: sufi }),
                    description: sufi.description,
                  };
                  return (
                    <div
                      key={sufi.id}
                      className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                        checked ? 'bg-cyan-950/30 border-cyan-400/70' : 'bg-slate-950/70 border-slate-800 hover:border-cyan-500/40'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <h5 className="text-xs font-bold text-slate-100 truncate">{sufi.title}</h5>
                        <span className="text-[10px] text-slate-400 line-clamp-2">{sufi.frequencyHz} Hz • {sufi.makamOrScale} • {sufi.description}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => toggleQueueItem(freqObj)}
                          className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] border transition-all flex items-center gap-1 cursor-pointer ${
                            checked
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                          }`}
                        >
                          {checked ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          <span>{checked ? 'Seçildi' : 'Ekle'}</span>
                        </button>
                        <button
                          onClick={() => handleLoadSingle(freqObj, sufi)}
                          className="px-2.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-[11px] shadow transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-white" />
                          <span>Yükle</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. 7 ÇAKRA & BİJA MANTRALARI */}
          {(selectedCategory === 'all' || selectedCategory === 'chakras') && filteredChakras.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-rose-400" />
                  <span>7 Çakra Bija & Solfeggio Frekansları</span>
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredChakras.map((chakra) => {
                  const itemId = `chakra-${chakra.id}`;
                  const checked = isSelected(itemId);
                  const freqObj: LoadedFrequencyDetail = {
                    id: itemId,
                    name: `${chakra.name} (${chakra.hz} Hz)`,
                    frequencyHz: chakra.hz,
                    type: 'mantra',
                    category: '7 Çakra & Bija',
                    detailedBenefits: `${chakra.sub} • ${chakra.benefits}`,
                    description: chakra.sub,
                    targetCenter: chakra.name,
                  };
                  return (
                    <div
                      key={chakra.id}
                      className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                        checked ? 'bg-rose-950/30 border-rose-400/70' : 'bg-slate-950/70 border-slate-800 hover:border-rose-500/40'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <span className="w-3.5 h-3.5 rounded-full shrink-0 shadow" style={{ backgroundColor: chakra.color }} />
                        <div className="min-w-0">
                          <h5 className="text-xs font-bold text-slate-100 truncate">{chakra.name}</h5>
                          <span className="text-[10px] text-slate-400 line-clamp-1">{chakra.hz} Hz • {chakra.benefits}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => toggleQueueItem(freqObj)}
                          className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] border transition-all flex items-center gap-1 cursor-pointer ${
                            checked
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                          }`}
                        >
                          {checked ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          <span>{checked ? 'Seçildi' : 'Ekle'}</span>
                        </button>
                        <button
                          onClick={() => handleLoadSingle(freqObj, chakra)}
                          className="px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] shadow transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-white" />
                          <span>Yükle</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. UZAK DOĞU & TİBET MANTRALARI */}
          {(selectedCategory === 'all' || selectedCategory === 'eastern') && filteredMantras.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-orange-300 flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-orange-400" />
                  <span>Uzak Doğu & Tibet Mantraları ({filteredMantras.length})</span>
                </h4>
                {onNavigateTab && (
                  <button
                    onClick={() => {
                      onClose();
                      onNavigateTab('eastern');
                    }}
                    className="text-[11px] text-orange-400 hover:text-orange-300 flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    <span>Doğu Paneline Git</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredMantras.slice(0, selectedCategory === 'eastern' || isSearching ? 60 : 8).map((mantra) => {
                  const itemId = `mantra-${mantra.id}`;
                  const checked = isSelected(itemId);
                  const freqObj: LoadedFrequencyDetail = {
                    id: itemId,
                    name: mantra.name,
                    frequencyHz: mantra.frequencyHz,
                    type: 'mantra',
                    category: 'Uzak Doğu & Tibet Mantrası',
                    detailedBenefits: buildDetailedBenefitText({ name: mantra.name, frequencyHz: mantra.frequencyHz, details: mantra }),
                    description: mantra.meaning || mantra.affirmation,
                    targetCenter: mantra.targetChakra || mantra.chakra,
                  };
                  return (
                    <div
                      key={mantra.id}
                      className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                        checked ? 'bg-orange-950/30 border-orange-400/70' : 'bg-slate-950/70 border-slate-800 hover:border-orange-500/40'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <h5 className="text-xs font-bold text-slate-100 truncate">{mantra.name}</h5>
                        <span className="text-[10px] text-slate-400 line-clamp-2">{mantra.frequencyHz} Hz • {mantra.benefit || mantra.meaning}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => toggleQueueItem(freqObj)}
                          className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] border transition-all flex items-center gap-1 cursor-pointer ${
                            checked
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                          }`}
                        >
                          {checked ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          <span>{checked ? 'Seçildi' : 'Ekle'}</span>
                        </button>
                        <button
                          onClick={() => handleLoadSingle(freqObj, mantra)}
                          className="px-2.5 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-bold text-[11px] shadow transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-slate-950" />
                          <span>Yükle</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. 50+ BİYO-DENGE & ŞİFA KÜTÜPHANESİ & RİFE */}
          {(selectedCategory === 'all' || selectedCategory === 'disease') && filteredDiseases.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <span>50+ Biyo-Denge & Rife Şifa Kütüphanesi ({filteredDiseases.length})</span>
                </h4>
                <div className="flex items-center gap-3">
                  {selectedCategory === 'all' && !isSearching && filteredDiseases.length > 10 && (
                    <button
                      onClick={() => setSelectedCategory('disease')}
                      className="text-[11px] text-indigo-300 hover:text-indigo-200 font-semibold cursor-pointer"
                    >
                      Tüm Protokolleri Gör ({filteredDiseases.length}) →
                    </button>
                  )}
                  {onNavigateTab && (
                    <button
                      onClick={() => {
                        onClose();
                        onNavigateTab('healing');
                      }}
                      className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      <span>Şifa Matrisine Git</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredDiseases.slice(0, selectedCategory === 'disease' || isSearching ? 120 : 10).map((disease) => {
                  const itemId = `disease-${disease.id}`;
                  const checked = isSelected(itemId);
                  const freqObj: LoadedFrequencyDetail = {
                    id: itemId,
                    name: `${disease.diseaseName} Şifa Protokolü`,
                    frequencyHz: disease.primaryFrequencyHz,
                    type: 'frequency',
                    category: `Rife & Biyo-Denge (${disease.category})`,
                    detailedBenefits: buildDetailedBenefitText({
                      name: disease.diseaseName,
                      frequencyHz: disease.primaryFrequencyHz,
                      details: disease,
                    }),
                    description: disease.healingBenefits,
                  };
                  return (
                    <div
                      key={disease.id}
                      className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                        checked ? 'bg-emerald-950/30 border-emerald-400/70' : 'bg-slate-950/70 border-slate-800 hover:border-emerald-500/40'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h5 className="text-xs font-bold text-slate-100 truncate">{disease.diseaseName}</h5>
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 text-[9px] shrink-0">{disease.category}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 line-clamp-2">{disease.primaryFrequencyHz} Hz • {disease.healingBenefits}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => toggleQueueItem(freqObj)}
                          className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] border transition-all flex items-center gap-1 cursor-pointer ${
                            checked
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                          }`}
                        >
                          {checked ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          <span>{checked ? 'Seçildi' : 'Ekle'}</span>
                        </button>
                        <button
                          onClick={() => handleLoadSingle(freqObj, disease)}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] shadow transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-white" />
                          <span>Yükle</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 6. SOLFEGGIO SKALASI */}
          {(selectedCategory === 'all' || selectedCategory === 'solfeggio') && filteredSolfeggio.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-teal-300 flex items-center gap-1.5">
                  <Radio className="w-4 h-4 text-teal-400" />
                  <span>Kadim Solfeggio & Kuantum Biyo-Rezonans Skalası</span>
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredSolfeggio.map((solf) => {
                  const itemId = `solf-${solf.id}`;
                  const checked = isSelected(itemId);
                  const freqObj: LoadedFrequencyDetail = {
                    id: itemId,
                    name: solf.name,
                    frequencyHz: solf.hz,
                    type: 'frequency',
                    category: `Solfeggio Skalası (${solf.category})`,
                    detailedBenefits: solf.benefits,
                    description: solf.category,
                  };
                  return (
                    <div
                      key={solf.id}
                      className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                        checked ? 'bg-teal-950/30 border-teal-400/70' : 'bg-slate-950/70 border-slate-800 hover:border-teal-500/40'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <h5 className="text-xs font-bold text-slate-100 truncate">{solf.name}</h5>
                        <span className="text-[10px] text-teal-300 line-clamp-2">{solf.category} • {solf.benefits}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => toggleQueueItem(freqObj)}
                          className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] border transition-all flex items-center gap-1 cursor-pointer ${
                            checked
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                          }`}
                        >
                          {checked ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          <span>{checked ? 'Seçildi' : 'Ekle'}</span>
                        </button>
                        <button
                          onClick={() => handleLoadSingle(freqObj, solf)}
                          className="px-2.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-[11px] shadow transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-white" />
                          <span>Yükle</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 7. BEYİN DALGALARI & SCHUMANN */}
          {(selectedCategory === 'all' || selectedCategory === 'brainwaves') && filteredBrainwaves.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                  <Brain className="w-4 h-4 text-purple-400" />
                  <span>Beyin Dalgaları & Schumann Rezonansı</span>
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredBrainwaves.map((bw) => {
                  const itemId = `bw-${bw.id}`;
                  const checked = isSelected(itemId);
                  const freqObj: LoadedFrequencyDetail = {
                    id: itemId,
                    name: bw.name,
                    frequencyHz: bw.hz,
                    type: 'frequency',
                    category: `Beyin Dalgaları (${bw.category})`,
                    detailedBenefits: `${bw.benefits} (Taşıyıcı: ${bw.hz} Hz • Binaural Vuruş: ${bw.binaural} Hz)`,
                    description: bw.category,
                  };
                  return (
                    <div
                      key={bw.id}
                      className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                        checked ? 'bg-purple-950/30 border-purple-400/70' : 'bg-slate-950/70 border-slate-800 hover:border-purple-500/40'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <h5 className="text-xs font-bold text-slate-100 truncate">{bw.name}</h5>
                        <span className="text-[10px] text-purple-300 line-clamp-2">{bw.category} • {bw.benefits}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => toggleQueueItem(freqObj)}
                          className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] border transition-all flex items-center gap-1 cursor-pointer ${
                            checked
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                          }`}
                        >
                          {checked ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          <span>{checked ? 'Seçildi' : 'Ekle'}</span>
                        </button>
                        <button
                          onClick={() => handleLoadSingle(freqObj, bw)}
                          className="px-2.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-[11px] shadow transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-white" />
                          <span>Yükle</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 8. ŞAMANİK RİTİM & DOĞA */}
          {(selectedCategory === 'all' || selectedCategory === 'shamanic') && filteredShamanic.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
                  <Wind className="w-4 h-4 text-amber-400" />
                  <span>Orta Asya & Şamanik Davul Transı ({filteredShamanic.length})</span>
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredShamanic.slice(0, selectedCategory === 'shamanic' || isSearching ? 50 : 6).map((item) => {
                  const itemId = `shaman-${item.id}`;
                  const checked = isSelected(itemId);
                  const freqObj: LoadedFrequencyDetail = {
                    id: itemId,
                    name: item.title,
                    frequencyHz: item.frequencyHz,
                    type: 'frequency',
                    category: 'Şamanik Ritim & Doğa',
                    detailedBenefits: buildDetailedBenefitText({ name: item.title, frequencyHz: item.frequencyHz, details: item }),
                    description: item.description,
                  };
                  return (
                    <div
                      key={item.id}
                      className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                        checked ? 'bg-amber-950/30 border-amber-500/70' : 'bg-slate-950/70 border-slate-800 hover:border-amber-600/40'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <h5 className="text-xs font-bold text-slate-100 truncate">{item.title}</h5>
                        <span className="text-[10px] text-slate-400 line-clamp-2">{item.frequencyHz} Hz • {item.description}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => toggleQueueItem(freqObj)}
                          className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] border transition-all flex items-center gap-1 cursor-pointer ${
                            checked
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                          }`}
                        >
                          {checked ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          <span>{checked ? 'Seçildi' : 'Ekle'}</span>
                        </button>
                        <button
                          onClick={() => handleLoadSingle(freqObj, item)}
                          className="px-2.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-[11px] shadow transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-white" />
                          <span>Yükle</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 9. 5 KADİM ELEMENT */}
          {(selectedCategory === 'all' || selectedCategory === 'elements') && filteredElements.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-yellow-400 flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  <span>5 Kadim Element & Hermetik Simya ({filteredElements.length})</span>
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredElements.slice(0, selectedCategory === 'elements' || isSearching ? 50 : 6).map((elem) => {
                  const itemId = `elem-${elem.id}`;
                  const checked = isSelected(itemId);
                  const freqObj: LoadedFrequencyDetail = {
                    id: itemId,
                    name: elem.title,
                    frequencyHz: elem.frequencyHz,
                    type: 'element',
                    category: '5 Kadim Element',
                    detailedBenefits: buildDetailedBenefitText({ name: elem.title, frequencyHz: elem.frequencyHz, details: elem }),
                    description: elem.description,
                  };
                  return (
                    <div
                      key={elem.id}
                      className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                        checked ? 'bg-yellow-950/30 border-yellow-400/70' : 'bg-slate-950/70 border-slate-800 hover:border-yellow-500/40'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <h5 className="text-xs font-bold text-slate-100 truncate">{elem.title}</h5>
                        <span className="text-[10px] text-slate-400 line-clamp-2">{elem.frequencyHz} Hz • {elem.description}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => toggleQueueItem(freqObj)}
                          className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] border transition-all flex items-center gap-1 cursor-pointer ${
                            checked
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                          }`}
                        >
                          {checked ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          <span>{checked ? 'Seçildi' : 'Ekle'}</span>
                        </button>
                        <button
                          onClick={() => handleLoadSingle(freqObj, elem)}
                          className="px-2.5 py-1.5 rounded-xl bg-yellow-600 hover:bg-yellow-500 text-slate-950 font-bold text-[11px] shadow transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-slate-950" />
                          <span>Yükle</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 10. KELT & DRUİD OGHAM */}
          {(selectedCategory === 'all' || selectedCategory === 'celtic') && filteredCeltic.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <Moon className="w-4 h-4 text-emerald-400" />
                  <span>Kelt Ogham Ağaçları & Kutsal Pınar Frekansları ({filteredCeltic.length})</span>
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredCeltic.slice(0, selectedCategory === 'celtic' || isSearching ? 50 : 6).map((celt) => {
                  const itemId = `celt-${celt.id}`;
                  const checked = isSelected(itemId);
                  const freqObj: LoadedFrequencyDetail = {
                    id: itemId,
                    name: celt.title,
                    frequencyHz: celt.frequencyHz,
                    type: 'frequency',
                    category: 'Kelt Ogham & Doğa',
                    detailedBenefits: buildDetailedBenefitText({ name: celt.title, frequencyHz: celt.frequencyHz, details: celt }),
                    description: celt.description,
                  };
                  return (
                    <div
                      key={celt.id}
                      className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                        checked ? 'bg-emerald-950/30 border-emerald-400/70' : 'bg-slate-950/70 border-slate-800 hover:border-emerald-600/40'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <h5 className="text-xs font-bold text-slate-100 truncate">{celt.title}</h5>
                        <span className="text-[10px] text-slate-400 line-clamp-2">{celt.frequencyHz} Hz • {celt.treeOrRune} • {celt.description}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => toggleQueueItem(freqObj)}
                          className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] border transition-all flex items-center gap-1 cursor-pointer ${
                            checked
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                          }`}
                        >
                          {checked ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          <span>{checked ? 'Seçildi' : 'Ekle'}</span>
                        </button>
                        <button
                          onClick={() => handleLoadSingle(freqObj, celt)}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] shadow transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-white" />
                          <span>Yükle</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>

        {/* Selected Multi-Frequency Queue Sticky Bar + Footer */}
        <div className="px-5 py-3.5 bg-slate-950 border-t border-slate-800 space-y-3">
          {selectedQueue.length > 0 && (
            <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                  <ListChecks className="w-4 h-4 text-emerald-400" />
                  <span>Sınırsız Çoklu Frekans Kuyruğu ({selectedQueue.length} frekans seçildi)</span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-bold text-slate-300 flex items-center gap-1 mr-1">
                    <Clock className="w-3 h-3 text-emerald-400" />
                    Süre:
                  </span>
                  {[0.5, 1, 3, 5, 10, 20, 30].map((minVal) => (
                    <button
                      key={minVal}
                      onClick={() => setSelectedDurationMinutes(minVal)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                        selectedDurationMinutes === minVal
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {minVal === 0.5 ? '30sn' : `${minVal} dk`}
                    </button>
                  ))}
                  <button
                    onClick={() => setSelectedQueue([])}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-rose-950/70 text-slate-300 hover:text-rose-300 text-[11px] font-semibold flex items-center gap-1 cursor-pointer ml-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Temizle</span>
                  </button>
                  <button
                    onClick={handleLoadSelectedQueue}
                    className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/30 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-slate-950" />
                    <span>Seçili Frekansları Yükle ({selectedQueue.length})</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
                {selectedQueue.map((item) => (
                  <span
                    key={item.id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-emerald-500/40 text-[11px] text-slate-200"
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                    <span className="font-semibold truncate max-w-[160px]">{item.name}</span>
                    <span className="font-mono text-emerald-300 text-[10px]">{item.frequencyHz} Hz</span>
                    <button
                      onClick={() => toggleQueueItem(item)}
                      className="text-slate-400 hover:text-rose-400 cursor-pointer"
                      title="Kaldır"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-slate-400">
              Seçtiğiniz tüm frekanslar biyo-alanınıza sırayla aktarılacak, yükleme sonrası Öncesi & Sonrası raporda detaylı faydalarıyla gösterilecektir.
            </span>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
            >
              Kapat
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
