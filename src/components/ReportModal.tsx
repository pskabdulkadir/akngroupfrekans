import React, { useState, useMemo } from 'react';
import { 
  X, 
  Sparkles, 
  Radio, 
  Activity, 
  Play, 
  BookOpen, 
  Flame, 
  Compass, 
  ShieldCheck, 
  Layers, 
  Heart, 
  ArrowRight, 
  Zap, 
  Download, 
  Check, 
  Lock, 
  Leaf, 
  Gem, 
  Box, 
  UserCheck, 
  Brain, 
  Smile, 
  ShieldAlert, 
  Sun, 
  Eye, 
  Info, 
  Mic, 
  Grid, 
  TrendingUp, 
  CheckCircle2, 
  Palette, 
  Search, 
  ArrowLeft,
  Trash2,
  Rotate3d,
  Plus,
  ListChecks,
  Clock,
  FileText,
  Waves,
  Menu,
  ChevronDown,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { ScanResult, ChakraEnergy, LetaifEnergy, LoadedFrequencyDetail } from '../types';
import { ESMA_LIST } from '../data/esmaData';
import { AYET_LIST } from '../data/ayetData';
import { EASTERN_MANTRAS, MYTHOLOGICAL_ELEMENTS } from '../data/easternData';
import { QURAN_SURAHS_114 } from '../data/quranSurahsData';
import { PARANORMAL_PROTOCOLS } from '../data/paranormalData';
import { TreatmentSelection } from './FrequencyLoadingModal';
import { exportScanReportToPDF } from '../utils/pdfExport';
import { voiceAssistant } from '../utils/voiceAssistant';
import { getActiveMemberSession } from '../utils/authManager';
import { deleteScanResult } from '../utils/storage';
import { soundEngine } from '../utils/soundEngine';
import { FrequencyMenuPickerModal, MenuCategory } from './FrequencyMenuPickerModal';
import { BioAura3DSimulator } from './BioAura3DSimulator';
import { getDetailedColorAnalysis, DETAILED_COLOR_ANALYSIS_LIST } from '../data/colorAnalysisData';
import { CHAKRA_GUIDE, LETAIF_POINTS, AURA_LAYERS_GUIDE } from '../data/letaifData';
import { buildDetailedBenefitText } from '../utils/frequencyBenefits';

interface ReportModalProps {
  scanResult: ScanResult;
  preScanResult?: ScanResult | null;
  onClose: () => void;
  onGoBack?: () => void;
  onDeleteReport?: (id: string) => void;
  onSelectFrequencyForTreatment: (selection: TreatmentSelection) => void;
  onOpenGuide: () => void;
  onNavigateTab?: (tab: string) => void;
  onOpenComparison?: () => void;
  comparisonPairAvailable?: boolean;
}

export type ReportTab = 
  | 'ilimKapi' 
  | 'overview' 
  | 'colorAnalysis'
  | 'emotions' 
  | 'auraLayers' 
  | 'chakras' 
  | 'letaif' 
  | 'recommendations' 
  | 'allInnovations'
  | 'simulation3d';

export const ReportModal: React.FC<ReportModalProps> = ({
  scanResult,
  preScanResult,
  onClose,
  onGoBack,
  onDeleteReport,
  onSelectFrequencyForTreatment,
  onOpenGuide,
  onNavigateTab,
  onOpenComparison,
  comparisonPairAvailable = false,
}) => {
  const [activeTab, setActiveTab] = useState<ReportTab>(scanResult.isAfterTreatment ? 'overview' : 'ilimKapi');
  const [isSectionMenuOpen, setIsSectionMenuOpen] = useState<boolean>(false);
  const [isExportingPDF, setIsExportingPDF] = useState<boolean>(false);
  const [pdfSuccess, setPdfSuccess] = useState<boolean>(false);
  const [isMenuPickerOpen, setIsMenuPickerOpen] = useState<boolean>(false);
  const [menuPickerCategory, setMenuPickerCategory] = useState<MenuCategory>('all');
  const [selectedReportQueue, setSelectedReportQueue] = useState<LoadedFrequencyDetail[]>([]);
  const [queueDurationMinutes, setQueueDurationMinutes] = useState<number>(1);
  const [esmaSearchQuery, setEsmaSearchQuery] = useState<string>('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const reportSections: {
    id: ReportTab;
    label: string;
    subtitle: string;
    icon: React.ReactNode;
  }[] = [
    { id: 'ilimKapi', label: '1. İlim Kapı', subtitle: 'Manevi ve frekans bilgelik özeti', icon: <BookOpen className="w-4 h-4 text-amber-400 shrink-0" /> },
    { id: 'overview', label: '2. Genel Bakış', subtitle: 'Biyo-enerji, sensör tespiti ve frekans özeti', icon: <Activity className="w-4 h-4 text-emerald-400 shrink-0" /> },
    { id: 'colorAnalysis', label: '3. Detaylı Renk Analizi', subtitle: 'Aura renk spektrumu ve frekans karşılığı', icon: <Palette className="w-4 h-4 text-cyan-400 shrink-0" /> },
    { id: 'emotions', label: '4. Duygu Analizi', subtitle: 'Stres, huzur ve duygusal denge metrikleri', icon: <Brain className="w-4 h-4 text-rose-400 shrink-0" /> },
    { id: 'auraLayers', label: '5. 4 Aurik Katman', subtitle: 'Fiziksel, eterik, astral ve zihinsel katmanlar', icon: <Layers className="w-4 h-4 text-teal-400 shrink-0" /> },
    { id: 'chakras', label: '6. 7 Çakra Rehberi', subtitle: 'Çakra dengesi ve hedefli frekans yükleme', icon: <Flame className="w-4 h-4 text-orange-400 shrink-0" /> },
    { id: 'letaif', label: '7. Letaif Nurları', subtitle: 'Kalp, Ruh, Sır, Hafi ve Ahfa merkezleri', icon: <Compass className="w-4 h-4 text-indigo-400 shrink-0" /> },
    { id: 'recommendations', label: '8. 99 Esma & Frekans Yükle', subtitle: 'Esma, Dualar, Paranormal ve sınırsız seçim', icon: <Radio className="w-4 h-4 text-emerald-400 shrink-0" /> },
    { id: 'allInnovations', label: '9. Yaşam Koçu Matrisi', subtitle: 'Bütünsel şifa modülleri ve günlük rehber', icon: <Sparkles className="w-4 h-4 text-purple-400 shrink-0" /> },
    { id: 'simulation3d', label: '10. 3D Canlı Aura & Letaif (Öncesi/Sonrası)', subtitle: '3 boyutlu canlı biyo-alan karşılaştırması', icon: <Rotate3d className="w-4 h-4 text-cyan-300 shrink-0" /> },
  ];

  const activeSectionIndex = Math.max(0, reportSections.findIndex((s) => s.id === activeTab));
  const activeSection = reportSections[activeSectionIndex] || reportSections[0];

  const openMenuCategory = (cat: MenuCategory) => {
    setMenuPickerCategory(cat);
    setIsMenuPickerOpen(true);
  };

  const isQueuedInReport = (id: string) => selectedReportQueue.some((x) => x.id === id);

  const toggleReportQueueItem = (item: LoadedFrequencyDetail) => {
    setSelectedReportQueue((prev) => {
      const exists = prev.some((x) => x.id === item.id);
      if (exists) return prev.filter((x) => x.id !== item.id);
      return [...prev, item];
    });
  };

  const handleLoadReportQueue = () => {
    if (selectedReportQueue.length === 0) return;
    const mins = queueDurationMinutes || 1;
    const primaryHz = selectedReportQueue[0].frequencyHz || 528;
    const combinedNames =
      selectedReportQueue.length <= 2
        ? selectedReportQueue.map((i) => i.name).join(' + ')
        : `${selectedReportQueue[0].name} + ${selectedReportQueue.length - 1} Frekans (Çoklu Rezonans)`;
    const combinedBenefits = selectedReportQueue
      .map((item, idx) => `${idx + 1}. ${item.name} (${item.frequencyHz} Hz): ${item.detailedBenefits}`)
      .join(' | ');

    onSelectFrequencyForTreatment({
      name: combinedNames,
      type: 'frequency',
      frequencyHz: primaryHz,
      durationMinutes: mins,
      durationSeconds: Math.round(mins * 60),
      autoStart: true,
      benefits: combinedBenefits,
      description: `${selectedReportQueue.length} adet seçili frekans sırayla biyo-alana yüklenir.`,
      loadedFrequencies: selectedReportQueue,
    });
    setSelectedReportQueue([]);
  };

  const activeMember = getActiveMemberSession();
  const patientName = activeMember?.fullName || 'Misafir Danışan';

  const isHuman = scanResult.targetType === 'human' || !scanResult.targetType;
  const emo = scanResult.emotionalState;

  // Synthesize or use provided pre-scan baseline for 3D comparison simulation & pre/post reports
  const effectivePreScan = useMemo<ScanResult>(() => {
    if (preScanResult) return preScanResult;
    const snap = scanResult.preScanSnapshot;
    const preParanormal = snap?.paranormalRiskPercent ?? (scanResult.isAfterTreatment ? 44 : scanResult.paranormalAnalysis?.paranormalRiskPercent ?? 38);
    const preEntity = snap?.entityEnergyPercent ?? (scanResult.isAfterTreatment ? 36 : scanResult.paranormalAnalysis?.entityEnergyPercent ?? 30);
    const preStar = snap?.starElevationPercent ?? (scanResult.isAfterTreatment ? 46 : scanResult.paranormalAnalysis?.starElevationPercent ?? 52);

    return {
      ...scanResult,
      id: `${scanResult.id}_pre_sim`,
      timestamp: (scanResult.timestamp || Date.now()) - 300000,
      bioEnergyLevel: snap?.bioEnergyLevel ?? Math.max(25, scanResult.bioEnergyLevel - 32),
      pranaFlowRate: Math.max(30, scanResult.pranaFlowRate - 30),
      frequencyHz: snap?.frequencyHz ?? (scanResult.frequencyHz > 400 ? 320 : 256),
      dominantAuraColor: 'Kırmızı',
      auraHex: '#ef4444',
      coherenceScore: 50,
      isAfterTreatment: false,
      paranormalAnalysis: {
        paranormalRiskPercent: preParanormal,
        entityEnergyPercent: preEntity,
        auraIntegrityPercent: Math.max(42, 100 - preParanormal),
        starElevationPercent: preStar,
        statusLabel: 'Tarama Öncesi Doğal Tespit',
        cleansingApplied: false,
        cleansingMessages: [],
        summary: `Frekans yüklemesi öncesi biyo-alanda %${preParanormal} paranormal parazit ve %${preEntity} varlık enerjisi dalgalanması tespit edildi.`,
      },
      emotionalState: {
        ...scanResult.emotionalState,
        primary: 'Zihinsel Yorgunluk & Düşük Enerji',
        stressLevel: Math.min(85, (scanResult.emotionalState?.stressLevel || 30) + 40),
        tranquilityLevel: Math.max(20, (scanResult.emotionalState?.tranquilityLevel || 75) - 35),
      },
      letaifLevels: (scanResult.letaifLevels || []).map((l) => ({
        ...l,
        level: Math.max(20, l.level - 35),
      })),
      chakraLevels: (scanResult.chakraLevels || []).map((c) => ({
        ...c,
        level: Math.max(25, c.level - 30),
      })),
    };
  }, [preScanResult, scanResult]);

  const loadedFreqsList = useMemo(() => {
    if (scanResult.loadedFrequencies && scanResult.loadedFrequencies.length > 0) {
      return scanResult.loadedFrequencies;
    }
    if (scanResult.isAfterTreatment || scanResult.treatmentName) {
      return [
        {
          name: scanResult.treatmentName || `${scanResult.frequencyHz} Hz Frekans Yüklemesi`,
          frequencyHz: scanResult.frequencyHz || 528,
          type: 'frequency',
          category: 'Biyo-Rezonans Frekansı',
          detailedBenefits: buildDetailedBenefitText({
            name: scanResult.treatmentName,
            frequencyHz: scanResult.frequencyHz,
            description: scanResult.emotionalState?.description,
          }),
        },
      ];
    }
    return [];
  }, [scanResult]);

  const isPostCleanse = Boolean(scanResult.isAfterTreatment || scanResult.paranormalAnalysis?.cleansingApplied);
  const preParanormalPercent = effectivePreScan.paranormalAnalysis?.paranormalRiskPercent || scanResult.preScanSnapshot?.paranormalRiskPercent || 42;
  const preEntityPercent = effectivePreScan.paranormalAnalysis?.entityEnergyPercent || scanResult.preScanSnapshot?.entityEnergyPercent || 34;
  const preStarPercent = effectivePreScan.paranormalAnalysis?.starElevationPercent ?? scanResult.preScanSnapshot?.starElevationPercent ?? 48;
  const currentParanormalPercent = isPostCleanse
    ? 0
    : (scanResult.paranormalAnalysis?.paranormalRiskPercent || preParanormalPercent);
  const currentEntityPercent = isPostCleanse
    ? 0
    : (scanResult.paranormalAnalysis?.entityEnergyPercent || preEntityPercent);
  const currentStarPercent = scanResult.paranormalAnalysis?.starElevationPercent ?? (isPostCleanse ? 98 : preStarPercent);

  const rawPreSensor =
    scanResult.preScanSnapshot?.sensorMetrics ||
    effectivePreScan.paranormalAnalysis?.sensorMetrics ||
    scanResult.paranormalAnalysis?.sensorMetrics;

  const preSensorMetrics =
    rawPreSensor &&
    (rawPreSensor.lightFluctuationPercent > 0 ||
      rawPreSensor.shadowAnomalyPercent > 0 ||
      rawPreSensor.cameraWaveDisturbancePercent > 0)
      ? rawPreSensor
      : {
          lightFluctuationPercent: Math.min(78, Math.max(16, Math.round(preParanormalPercent * 0.85))),
          audioWaveAnomalyPercent: Math.min(74, Math.max(12, Math.round(preParanormalPercent * 0.72))),
          shadowAnomalyPercent: Math.min(76, Math.max(14, Math.round(preEntityPercent * 0.88))),
          colorSpectralAnomalyPercent: Math.min(75, Math.max(15, Math.round(preParanormalPercent * 0.8))),
          cameraWaveDisturbancePercent: Math.min(72, Math.max(12, Math.round(preEntityPercent * 0.82))),
          overallFieldAnomalyPercent: preParanormalPercent,
          micSensorActive: false,
        };

  const displaySensorMetrics = isPostCleanse
    ? {
        lightFluctuationPercent: 0,
        audioWaveAnomalyPercent: 0,
        shadowAnomalyPercent: 0,
        colorSpectralAnomalyPercent: 0,
        cameraWaveDisturbancePercent: 0,
        overallFieldAnomalyPercent: 0,
        micSensorActive: preSensorMetrics.micSensorActive,
      }
    : preSensorMetrics;

  const energyLoadGain =
    scanResult.paranormalAnalysis?.energyLoadPercentGain ??
    Math.max(1, scanResult.bioEnergyLevel - (effectivePreScan.bioEnergyLevel || 45));
  const starElevationGain =
    scanResult.paranormalAnalysis?.starElevationGainPercent ??
    Math.max(1, currentStarPercent - preStarPercent);

  // Matched recommendations
  const matchedEsmas = ESMA_LIST.filter((e) => (scanResult.recommendedEsmas || []).includes(e.id));
  const matchedAyets = AYET_LIST.filter((a) => (scanResult.recommendedAyets || []).includes(a.id));
  const matchedMantras = EASTERN_MANTRAS.filter((m) => (scanResult.recommendedMantras || []).includes(m.id));
  const matchedElements = MYTHOLOGICAL_ELEMENTS.filter((el) => (scanResult.recommendedElements || []).includes(el.id));

  // Find primary corrective frequency for fast one-click action
  const topEsma = matchedEsmas[0] || ESMA_LIST[0] || { name: 'Eş-Şâfî', frequency: 528 };
  const topMantra = matchedMantras[0] || EASTERN_MANTRAS[0] || { name: 'Om Mane Padme Hum', frequencyHz: 528 };

  // Detailed analysis of dominant color
  const dominantColorInfo = useMemo(() => {
    return getDetailedColorAnalysis(scanResult.dominantAuraColor);
  }, [scanResult.dominantAuraColor]);

  // Filtered 99 Esma list for in-report browser
  const filteredEsmaList = useMemo(() => {
    const q = esmaSearchQuery.toLowerCase().trim();
    if (!q) return ESMA_LIST;
    return ESMA_LIST.filter(e => 
      e.name.toLowerCase().includes(q) ||
      e.meaning.toLowerCase().includes(q) ||
      e.arabic.includes(q) ||
      e.frequency.toString().includes(q) ||
      (e.ebjed && e.ebjed.toString().includes(q))
    );
  }, [esmaSearchQuery]);

  // Helper to trigger frequency loading directly from a chakra
  const handleLoadChakraFrequency = (chakra: ChakraEnergy) => {
    if (!isHuman) return;
    const bija = chakra.bijaMantra || chakra.mantra || 'OM';
    const sName = chakra.sanskritName || chakra.sanskrit || '';
    const tName = chakra.turkishName || chakra.name;
    const freq = chakra.frequency || 528;
    const matchingMantra = EASTERN_MANTRAS.find((m) => m && m.frequencyHz === freq) || {
      id: `chakra-${chakra.id}`,
      name: `${tName} (${bija})`,
      sanskrit: sName,
      chakra: chakra.name,
      frequencyHz: freq,
      colorHex: chakra.color || '#10b981',
      affirmation: `${tName} enerji merkezini dengeleme ve arındırma frekansı.`,
      benefit: `${bija} kök titreşimiyle omurga hizasında tefekkür edin.`
    };

    onSelectFrequencyForTreatment({
      name: `${tName} Frekansı (${bija})`,
      type: 'mantra',
      frequencyHz: freq,
      details: matchingMantra,
    });
  };

  // Helper to trigger frequency loading directly from a Letaif
  const handleLoadLetaifFrequency = (letaif: LetaifEnergy) => {
    if (!isHuman) return;
    const dhikrStr = letaif.dhikr || letaif.esma || '';
    const matchingEsma = ESMA_LIST.find((e) => dhikrStr && dhikrStr.includes(e.name)) || ESMA_LIST[0];
    onSelectFrequencyForTreatment({
      name: `${letaif.name} Nuru (${dhikrStr.split(',')[0] || letaif.name})`,
      type: 'esma',
      frequencyHz: scanResult.frequencyHz || 528,
      details: matchingEsma,
    });
  };

  // PDF Export Trigger
  const handleDownloadPDF = async () => {
    setIsExportingPDF(true);
    setPdfSuccess(false);
    try {
      const res = exportScanReportToPDF(scanResult, patientName, effectivePreScan);
      if (res) {
        setPdfSuccess(true);
        voiceAssistant.speakPdfDownloaded();
        setTimeout(() => setPdfSuccess(false), 3500);
      }
    } catch (err) {
      console.error('PDF export error:', err);
    } finally {
      setIsExportingPDF(false);
    }
  };

  const handleDeleteCurrentReport = () => {
    setIsDeleting(true);
    try {
      soundEngine.playFrequency(432, 0.1);
      deleteScanResult(scanResult.id, activeMember?.uid);
      if (onDeleteReport) {
        onDeleteReport(scanResult.id);
      }
      onClose();
    } catch (err) {
      console.error('Delete report error:', err);
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const renderTargetIcon = () => {
    switch (scanResult.targetType) {
      case 'plant':
        return <Leaf className="w-4 h-4 text-emerald-400" />;
      case 'crystal':
        return <Gem className="w-4 h-4 text-purple-400" />;
      case 'object':
        return <Box className="w-4 h-4 text-cyan-400" />;
      default:
        return <UserCheck className="w-4 h-4 text-emerald-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-slate-950/85 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div 
        id="printable-scan-report-container"
        className="relative w-full max-w-5xl bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl shadow-2xl shadow-emerald-950/40 overflow-hidden flex flex-col max-h-[92dvh] overflow-x-hidden"
      >
        
        {/* Header */}
        <div className="px-3 sm:px-6 py-3 sm:py-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button
              onClick={() => {
                onClose();
                if (onGoBack) onGoBack();
              }}
              className="flex items-center gap-1 p-2 sm:px-2.5 sm:py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-semibold transition cursor-pointer shadow-sm active:scale-95 shrink-0"
              title="Geri Dön"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Geri</span>
            </button>

            <div 
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center shadow-inner shrink-0"
              style={{ backgroundColor: `${scanResult.auraHex}22`, borderColor: scanResult.auraHex }}
            >
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: scanResult.auraHex }} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <h2 className="text-sm sm:text-lg font-bold text-slate-100 line-clamp-1">Biyo-Aura & Frekans Analiz Raporu</h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-semibold flex items-center gap-1">
                  {renderTargetIcon()}
                  <span>{scanResult.targetName || 'İnsan Biyo-Alanı'}</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-semibold font-mono">
                  {scanResult.frequencyHz} Hz
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                Danışan: <strong className="text-slate-200">{patientName}</strong> • {new Date(scanResult.timestamp || Date.now()).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => setShowDeleteConfirm(true)}
              title="Bu raporu hesabımdan kalıcı olarak sil"
              className="p-2 rounded-xl bg-slate-850 hover:bg-rose-950/80 text-slate-400 hover:text-rose-300 border border-slate-700 hover:border-rose-500/50 transition-colors text-xs font-semibold flex items-center gap-1 cursor-pointer shadow-sm active:scale-95"
            >
              <Trash2 className="w-4 h-4 text-rose-400" />
              <span className="hidden sm:inline">Raporu Sil</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              title="Kapat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Navigation Bar & Collapsible Menu List (Rapor Bölümleri) */}
        <div className="relative px-3 sm:px-6 py-2.5 bg-slate-950/60 border-b border-slate-800 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => setIsSectionMenuOpen((prev) => !prev)}
                className={`flex items-center justify-between gap-2.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer min-w-0 max-w-full sm:min-w-[290px] ${
                  isSectionMenuOpen
                    ? 'bg-emerald-600/25 border-emerald-400 text-emerald-200 shadow-lg shadow-emerald-950/40'
                    : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-100'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Menu className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 shrink-0 hidden sm:inline">Bölüm:</span>
                  {activeSection.icon}
                  <span className="truncate">{activeSection.label}</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${isSectionMenuOpen ? 'rotate-180 text-emerald-300' : ''}`} />
              </button>

              <div className="hidden md:flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={activeSectionIndex <= 0}
                  onClick={() => {
                    if (activeSectionIndex > 0) {
                      setActiveTab(reportSections[activeSectionIndex - 1].id);
                      setIsSectionMenuOpen(false);
                    }
                  }}
                  className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-700 text-slate-300 cursor-pointer"
                  title="Önceki Rapor Bölümü"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={activeSectionIndex >= reportSections.length - 1}
                  onClick={() => {
                    if (activeSectionIndex < reportSections.length - 1) {
                      setActiveTab(reportSections[activeSectionIndex + 1].id);
                      setIsSectionMenuOpen(false);
                    }
                  }}
                  className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-700 text-slate-300 cursor-pointer"
                  title="Sonraki Rapor Bölümü"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsSectionMenuOpen(false);
                openMenuCategory('reportSections');
              }}
              className="px-3 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer bg-indigo-600/25 hover:bg-indigo-600/40 text-indigo-200 border border-indigo-400/50 shrink-0"
              title="Frekans Menüsünden Çoklu Seçim Yap"
            >
              <FileText className="w-3.5 h-3.5 text-indigo-300" />
              <span>Frekans Seçim Menüsü</span>
            </button>
          </div>

          {isSectionMenuOpen && (
            <div className="mt-2.5 p-2 rounded-2xl bg-slate-900 border border-slate-700/90 shadow-2xl max-h-[55vh] overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {reportSections.map((sec) => {
                const isActive = activeTab === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(sec.id);
                      setIsSectionMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border transition-all flex items-center justify-between gap-2.5 cursor-pointer ${
                      isActive
                        ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200 shadow-sm'
                        : 'bg-slate-950/60 hover:bg-slate-800/80 border-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {sec.icon}
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{sec.label}</div>
                        <div className="text-[10px] text-slate-400 truncate">{sec.subtitle}</div>
                      </div>
                    </div>
                    {isActive && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* PRE-TREATMENT PARANORMAL & SENSOR DETECTION SUMMARY (Always visible immediately after scan) */}
          {!(scanResult.isAfterTreatment || scanResult.treatmentName) && (
            <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-amber-950/50 via-slate-900 to-rose-950/35 border border-amber-500/45 shadow-xl space-y-3 animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 block">
                      CANLI SENSÖR & PARANORMAL VARLIK TESPİT SONUCU
                    </span>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-100">
                      Kamera Işıkları, Sensör Titreşimleri & Görüntü Gölgelenmeleri Yüzdelik Analizi
                    </h4>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[11px] font-black font-mono">
                    Paranormal: %{currentParanormalPercent}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/50 text-rose-200 text-[11px] font-black font-mono">
                    Varlık Enerjisi: %{currentEntityPercent}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-indigo-200 text-[11px] font-bold font-mono">
                    Yıldız: %{currentStarPercent}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                <div className="px-2.5 py-2 rounded-xl bg-slate-950/85 border border-slate-800 flex items-center justify-between text-[11px]">
                  <span className="text-slate-300">Kamera Işıkları</span>
                  <span className="font-mono font-black text-amber-300">%{displaySensorMetrics.lightFluctuationPercent}</span>
                </div>
                <div className="px-2.5 py-2 rounded-xl bg-slate-950/85 border border-slate-800 flex items-center justify-between text-[11px]">
                  <span className="text-slate-300">Sensör Titreşimleri</span>
                  <span className="font-mono font-black text-orange-300">%{displaySensorMetrics.cameraWaveDisturbancePercent}</span>
                </div>
                <div className="px-2.5 py-2 rounded-xl bg-slate-950/85 border border-slate-800 flex items-center justify-between text-[11px]">
                  <span className="text-slate-300">Görüntü Gölgelenmeleri</span>
                  <span className="font-mono font-black text-rose-300">%{displaySensorMetrics.shadowAnomalyPercent}</span>
                </div>
                <div className="px-2.5 py-2 rounded-xl bg-slate-950/85 border border-slate-800 flex items-center justify-between text-[11px]">
                  <span className="text-slate-300">Mikrofon Dalga</span>
                  <span className="font-mono font-black text-cyan-300">%{displaySensorMetrics.audioWaveAnomalyPercent}</span>
                </div>
                <div className="px-2.5 py-2 rounded-xl bg-slate-950/85 border border-slate-800 flex items-center justify-between text-[11px] col-span-2 sm:col-span-1">
                  <span className="text-slate-300">Renk Analizi</span>
                  <span className="font-mono font-black text-purple-300">%{displaySensorMetrics.colorSpectralAnomalyPercent}</span>
                </div>
              </div>

              <p className="text-[11px] text-amber-200/85">
                Frekans yüklemesi tamamlandığında tespit edilen paranormal varlık enerjileri, ışık/titreşim dalgalanmaları ve gölgelenmeler <strong>tamamen arındırılır ve temizlenir (%0)</strong>.
              </p>
            </div>
          )}

          {/* POST-TREATMENT INTEGRATED FREQUENCY BANNER */}
          {(scanResult.isAfterTreatment || scanResult.treatmentName) && (
            <div className="p-5 rounded-3xl bg-gradient-to-r from-emerald-950/90 via-slate-900 to-teal-950/90 border-2 border-emerald-500/60 shadow-xl shadow-emerald-950/50 space-y-4 animate-fade-in">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-300 shrink-0">
                    <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
                      UYGULANAN BİYO-FREKANS & ŞİFA SEANSI RAPORA ENTEGRE EDİLDİ
                    </span>
                    <h4 className="text-base font-bold text-slate-100 flex items-center gap-2 flex-wrap">
                      <span>{scanResult.treatmentName || 'Frekans Yüklemesi'}</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono">
                        {scanResult.frequencyHz} Hz
                      </span>
                    </h4>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  {onOpenComparison && comparisonPairAvailable && (
                    <button
                      onClick={onOpenComparison}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <TrendingUp className="w-4 h-4" />
                      <span>Öncesi & Sonrası Raporu</span>
                    </button>
                  )}

                  <button
                    onClick={handleDownloadPDF}
                    disabled={isExportingPDF}
                    className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-lg shadow-teal-600/25 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>{isExportingPDF ? 'Hazırlanıyor...' : 'Öncesi / Sonrası PDF İndir'}</span>
                  </button>
                </div>
              </div>

              {/* Paranormal Energy & Entity Cleansing Confirmation */}
              <div className="p-3.5 rounded-2xl bg-slate-950/75 border border-emerald-500/40 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold text-emerald-300">
                      Paranormal Enerji & Varlık Tespiti Arındırma Onayı
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-[11px] font-mono line-through">
                      Öncesi: %{preParanormalPercent}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 text-[11px] font-black font-mono">
                      Tamamen Arındırıldı & Temizlendi: %0
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[11px] font-bold font-mono">
                      Yıldız: %{preStarPercent} → %{currentStarPercent}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {[
                    'Tespit edilen enerji varlıkları bedenden, alandan ve auradan tamamen temizlendi (%0)',
                    'Kamera ışıkları, sensör titreşimleri ve gölgelenmeler arındırıldı (%0)',
                    `Enerji yüklemesi artışı: +%${energyLoadGain}`,
                    `Yıldız yükseltme artışı: +%${starElevationGain} (%${preStarPercent} → %${currentStarPercent})`,
                  ].map((msg) => (
                    <div
                      key={msg}
                      className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-semibold text-emerald-200 flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{msg}</span>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 pt-1">
                  <div className="px-2.5 py-1.5 rounded-xl bg-slate-900/80 border border-emerald-500/30 flex items-center justify-between gap-1 text-[10px]">
                    <span className="text-slate-400">Kamera Işıkları</span>
                    <span className="font-mono font-black text-emerald-400">
                      <span className="text-slate-500 line-through mr-1">%{preSensorMetrics.lightFluctuationPercent}</span>
                      %0
                    </span>
                  </div>
                  <div className="px-2.5 py-1.5 rounded-xl bg-slate-900/80 border border-emerald-500/30 flex items-center justify-between gap-1 text-[10px]">
                    <span className="text-slate-400">Sensör Titreşimi</span>
                    <span className="font-mono font-black text-emerald-400">
                      <span className="text-slate-500 line-through mr-1">%{preSensorMetrics.cameraWaveDisturbancePercent}</span>
                      %0
                    </span>
                  </div>
                  <div className="px-2.5 py-1.5 rounded-xl bg-slate-900/80 border border-emerald-500/30 flex items-center justify-between gap-1 text-[10px]">
                    <span className="text-slate-400">Gölgelenme</span>
                    <span className="font-mono font-black text-emerald-400">
                      <span className="text-slate-500 line-through mr-1">%{preSensorMetrics.shadowAnomalyPercent}</span>
                      %0
                    </span>
                  </div>
                  <div className="px-2.5 py-1.5 rounded-xl bg-slate-900/80 border border-emerald-500/30 flex items-center justify-between gap-1 text-[10px]">
                    <span className="text-slate-400">Mikrofon Dalga</span>
                    <span className="font-mono font-black text-emerald-400">
                      <span className="text-slate-500 line-through mr-1">%{preSensorMetrics.audioWaveAnomalyPercent}</span>
                      %0
                    </span>
                  </div>
                  <div className="px-2.5 py-1.5 rounded-xl bg-slate-900/80 border border-emerald-500/30 flex items-center justify-between gap-1 text-[10px] col-span-2 sm:col-span-1">
                    <span className="text-slate-400">Renk Analizi</span>
                    <span className="font-mono font-black text-emerald-400">
                      <span className="text-slate-500 line-through mr-1">%{preSensorMetrics.colorSpectralAnomalyPercent}</span>
                      %0
                    </span>
                  </div>
                </div>
              </div>

              {/* Loaded Frequencies & Detailed Benefits */}
              {loadedFreqsList.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>Yüklenen Frekanslar ve Detaylı Faydaları ({loadedFreqsList.length} Frekans)</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {loadedFreqsList.map((freqItem, idx) => (
                      <div
                        key={`${freqItem.name}_${idx}`}
                        className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-emerald-300">
                            {idx + 1}. {freqItem.name}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-[10px] font-mono shrink-0">
                            {freqItem.frequencyHz} Hz
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-medium">
                          Kategori: {freqItem.category}
                          {freqItem.targetCenter ? ` • Hedef: ${freqItem.targetCenter}` : ''}
                        </div>
                        <p className="text-[11px] text-slate-300 leading-relaxed">
                          <strong className="text-emerald-400">Faydaları:</strong> {freqItem.detailedBenefits}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-xs text-slate-300 leading-relaxed">
                Bu analiz raporu, uygulanan <strong>{scanResult.treatmentName || 'Frekans Yüklemesi'}</strong> ({scanResult.frequencyHz} Hz) seansı sonrası biyo-alanınıza, aurik kalkanınıza ve hücresel canlılığınıza işlenen harmonik rezonans değerlerini yansıtmaktadır.
              </p>
            </div>
          )}
          
          {/* TAB 10: 3D CANLI AURA & LETAİF SİMÜLASYONU */}
          {activeTab === 'simulation3d' && (
            <div className="space-y-6 animate-fade-in">
              <BioAura3DSimulator
                scanResult={scanResult}
                preScanResult={effectivePreScan}
                onSelectFrequencyForTreatment={onSelectFrequencyForTreatment}
                heightClassName="h-[520px] sm:h-[580px]"
                showControlPanel={true}
                initialComparisonMode="morph"
              />

              {/* Deep Analysis & Spiritual Guidance Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-3xl bg-slate-950/80 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-indigo-400">
                    <Sparkles className="w-4 h-4" />
                    <h4 className="text-xs font-bold uppercase tracking-wider">Letaif & Nur Katmanları</h4>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    3D model üzerindeki 7 Letaif küresi (Kalp, Ruh, Sır, Hafi, Ahfa, Nefs, Külliye); canlı optik biyofoton taramanızdan beslenen dinamik parlaklık ve nabız hızına sahiptir.
                  </p>
                </div>

                <div className="p-5 rounded-3xl bg-slate-950/80 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-cyan-400">
                    <Layers className="w-4 h-4" />
                    <h4 className="text-xs font-bold uppercase tracking-wider">Aurik Torus & Koruma Kalkanı</h4>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    İnsan silüetini çevreleyen 2800 dinamik parçacık, biyo-enerji seviyenize (%{scanResult.bioEnergyLevel}) ve rezonans frekansınıza ({scanResult.frequencyHz} Hz) göre genişleyip dalgalanmaktadır.
                  </p>
                </div>

                <div className="p-5 rounded-3xl bg-slate-950/80 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-400">
                    <Activity className="w-4 h-4" />
                    <h4 className="text-xs font-bold uppercase tracking-wider">İnteraktif Kontroller</h4>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Fare veya parmağınızla modeli 360° döndürebilir, yakınlaştırabilir, Letaif/Çakra kürelerine tıklayarak zikir ve frekans reçetesini dinleyebilirsiniz.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: İLİM KAPI */}
          {activeTab === 'ilimKapi' && (
            <div className="space-y-6 animate-fade-in">
              <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-indigo-950/40 border border-amber-500/40 space-y-3 shadow-xl">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/50 text-amber-300 flex items-center justify-center shrink-0">
                    <BookOpen className="w-6 h-6 text-amber-400" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-400">KADİM BİLGELİK & MANEVİ İLİMLER</span>
                    <h3 className="text-xl font-black text-slate-100">İlim Kapısı • Biyo-Aura, Çakra ve Letaif Hakikati</h3>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  İnsan, mikro-kozmos (Zübde-i Âlem) olarak yaratılmıştır. Maddi bedeni kuşatan biyomanyetik enerji alanı (Aura), içsel enerji girdapları (7 Çakra) ve ruhi merkezler (7 Letaif), esma ve nurların insandaki tecelligâhıdır. Canlı optik sensör taramamız, bu nurlu alanların frekansını ve rezonans dengesini tespit eder.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300">1. Biyo-Aura ve Fotonik Kalkan</h4>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Aura; hücrelerin yaydığı ultra-zayıf biyofoton ışımasıdır. Eterik, Astral, Zihinsel ve Kausal olmak üzere 4 temel katmandan oluşur. Kalbin huzuru ve teslimiyet, aura kalkanını zümrüt yeşili ve saf beyaz nur ile güçlendirerek negatif rezonanslara karşı korur.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-orange-400" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-orange-300">2. 7 Çakra & Prana Akışı</h4>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Omurga boyunca sıralanan 7 ana çakra, evrensel yaşam enerjisini (Prana / Hayat Enerjisi) bedene aktaran biyomanyetik girdaplardır. Bija sesleri ve harmonik frekanslar bu merkezleri akort ederek fiziksel ve duygusal denge sağlar.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <Radio className="w-4 h-4 text-indigo-400" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-300">3. 7 Letaif Nurları & Zikir Rezonansı</h4>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Kalp, Ruh, Sır, Hafi, Ahfa, Nefs ve Külli Letaif; Âlem-i Emr'den insana lütfedilen ilahi şuur kapılarıdır. Belirli esma zikirleri ve ses frekansları bu merkezleri uyandırarak içsel aydınlanmayı başlatır.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-amber-400" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300">4. 99 Esma-i Hüsna & Biyo-Rezonans</h4>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Evrendeki her atom ve biyolojik doku bir titreşim frekansına sahiptir. 99 Esma-i Hüsna isimleri, ebced hesapları ve kadim solfeggio rezonansları ile hücrelerin bozulan frekansını fabrika ayarlarına döndürür.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Top Key Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
                  <span className="text-[11px] text-slate-400 flex items-center justify-between">
                    <span>Biyo-Rezonans</span>
                    <Radio className="w-3.5 h-3.5 text-emerald-400" />
                  </span>
                  <div className="mt-2 text-xl font-bold font-mono text-emerald-300">
                    {scanResult.frequencyHz} Hz
                  </div>
                  <span className="text-[10px] text-slate-500">Solfeggio Skalası</span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
                  <span className="text-[11px] text-slate-400 flex items-center justify-between">
                    <span>Biyo-Enerji</span>
                    <Activity className="w-3.5 h-3.5 text-teal-400" />
                  </span>
                  <div className="mt-2 text-xl font-bold font-mono text-teal-300">
                    %{scanResult.bioEnergyLevel}
                  </div>
                  <span className="text-[10px] text-slate-500">Hücresel Canlılık</span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
                  <span className="text-[11px] text-slate-400 flex items-center justify-between">
                    <span>Duygu Durumu</span>
                    <Brain className="w-3.5 h-3.5 text-rose-400" />
                  </span>
                  <div className="mt-2 text-sm font-bold text-rose-300 truncate" title={emo.primary}>
                    {emo.primary}
                  </div>
                  <span className="text-[10px] text-slate-400">Huzur: %{emo.tranquilityLevel} • Stres: %{emo.stressLevel}</span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
                  <span className="text-[11px] text-slate-400 flex items-center justify-between">
                    <span>Prana & Nadi Akışı</span>
                    <Compass className="w-3.5 h-3.5 text-orange-400" />
                  </span>
                  <div className="mt-2 text-xl font-bold font-mono text-orange-300">
                    %{scanResult.pranaFlowRate}
                  </div>
                  <span className="text-[10px] text-slate-500">Yaşam Gücü Debisi</span>
                </div>
              </div>

              {/* Paranormal Energy & Entity Detection Status Card */}
              <div
                className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${
                  isPostCleanse
                    ? 'bg-emerald-950/25 border-emerald-500/45'
                    : 'bg-amber-950/20 border-amber-500/40'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    {isPostCleanse ? (
                      <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                      <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />
                    )}
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-100">
                        Paranormal Enerji, Varlık Tespiti & Yıldız Seviyesi Analizi
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        {isPostCleanse
                          ? 'Frekans yüklemesi sonrası tüm parazit, negatif etki ve varlık enerjileri arındırılmıştır.'
                          : scanResult.paranormalAnalysis?.summary ||
                            'Canlı optik ve biyomanyetik sensörlerle ön tarama paranormal parazit ve yıldız seviyesi tespiti yapılmıştır.'}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-black font-mono shrink-0 ${
                      isPostCleanse
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    }`}
                  >
                    Paranormal / Varlık Tespiti: %{currentParanormalPercent}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="p-3 rounded-xl bg-slate-950/75 border border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-400">Paranormal Enerji Tespiti</span>
                    <span
                      className={`text-sm font-black font-mono ${
                        isPostCleanse ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      %{currentParanormalPercent}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/75 border border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-400">Varlık Enerjisi Tespiti</span>
                    <span
                      className={`text-sm font-black font-mono ${
                        isPostCleanse ? 'text-emerald-400' : 'text-rose-300'
                      }`}
                    >
                      %{currentEntityPercent}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/75 border border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-400">Yıldız Seviyesi</span>
                    <span className="text-sm font-black font-mono text-amber-300">
                      %{currentStarPercent}
                      {isPostCleanse && <span className="text-emerald-400 ml-1">(+%{starElevationGain})</span>}
                    </span>
                  </div>
                </div>

                {/* Live Sensor Breakdown (Camera Lights, Sensor Vibrations, Shadows, Mic Sound/Wave, Color Spectrum) */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
                  <div className="p-2.5 rounded-xl bg-slate-950/85 border border-slate-800 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-300 flex items-center gap-1.5">
                      <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Kamera Işıkları</span>
                    </span>
                    <span className={`text-xs font-black font-mono ${isPostCleanse ? 'text-emerald-400' : 'text-amber-300'}`}>
                      {isPostCleanse && (
                        <span className="text-[10px] text-slate-500 line-through mr-1">%{preSensorMetrics.lightFluctuationPercent}</span>
                      )}
                      %{displaySensorMetrics.lightFluctuationPercent}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950/85 border border-slate-800 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-300 flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                      <span>Sensör Titreşimi</span>
                    </span>
                    <span className={`text-xs font-black font-mono ${isPostCleanse ? 'text-emerald-400' : 'text-orange-300'}`}>
                      {isPostCleanse && (
                        <span className="text-[10px] text-slate-500 line-through mr-1">%{preSensorMetrics.cameraWaveDisturbancePercent}</span>
                      )}
                      %{displaySensorMetrics.cameraWaveDisturbancePercent}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950/85 border border-slate-800 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-300 flex items-center gap-1.5">
                      <Waves className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>Görüntü Gölgelenme</span>
                    </span>
                    <span className={`text-xs font-black font-mono ${isPostCleanse ? 'text-emerald-400' : 'text-rose-300'}`}>
                      {isPostCleanse && (
                        <span className="text-[10px] text-slate-500 line-through mr-1">%{preSensorMetrics.shadowAnomalyPercent}</span>
                      )}
                      %{displaySensorMetrics.shadowAnomalyPercent}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950/85 border border-slate-800 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-300 flex items-center gap-1.5">
                      <Mic className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span>Mikrofon Dalga</span>
                    </span>
                    <span className={`text-xs font-black font-mono ${isPostCleanse ? 'text-emerald-400' : 'text-cyan-300'}`}>
                      {isPostCleanse && (
                        <span className="text-[10px] text-slate-500 line-through mr-1">%{preSensorMetrics.audioWaveAnomalyPercent}</span>
                      )}
                      %{displaySensorMetrics.audioWaveAnomalyPercent}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950/85 border border-slate-800 flex items-center justify-between gap-2 col-span-2 lg:col-span-1">
                    <span className="text-[11px] text-slate-300 flex items-center gap-1.5">
                      <Palette className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                      <span>Renk Analizi</span>
                    </span>
                    <span className={`text-xs font-black font-mono ${isPostCleanse ? 'text-emerald-400' : 'text-purple-300'}`}>
                      {isPostCleanse && (
                        <span className="text-[10px] text-slate-500 line-through mr-1">%{preSensorMetrics.colorSpectralAnomalyPercent}</span>
                      )}
                      %{displaySensorMetrics.colorSpectralAnomalyPercent}
                    </span>
                  </div>
                </div>

                {isPostCleanse ? (
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-[11px] font-bold text-emerald-300">
                      ✓ Tespit edilen enerji varlıkları bedenden, alandan ve auradan tamamen temizlendi (%0)
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-[11px] font-bold text-emerald-300">
                      ✓ Kamera ışıkları, sensör titreşimleri ve gölgelenmeler arındırıldı (%0)
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-[11px] font-bold text-emerald-300">
                      ✓ Enerji yüklemesi artışı: +%{energyLoadGain}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-[11px] font-bold text-emerald-300">
                      ✓ Yıldız yükseltme artışı: +%{starElevationGain} (%{preStarPercent} → %{currentStarPercent})
                    </span>
                  </div>
                ) : (
                  <p className="text-[11px] text-amber-200/80">
                    Not: Aşağıdaki <strong>Tüm Menü (Sınırsız Çoklu Frekans)</strong> veya Dualar / Paranormal menülerinden dilediğiniz kadar frekans seçip yükledikten sonra taramayı bitirdiğinizde enerji varlıkları ve sensör parazitleri <strong>tamamen arındırılır ve temizlenir (%0)</strong>, yıldızınız yükselir.
                  </p>
                )}
              </div>

              {/* DIRECT ACTION: FAST FREQUENCY LOADING BANNER */}
              {isHuman ? (
                <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-slate-900 to-indigo-950/80 border border-emerald-500/40 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl shadow-emerald-950/40">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 flex items-center justify-center shrink-0">
                      <Zap className="w-6 h-6 text-emerald-400 animate-pulse" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-100">Düzeltici & Dengeleyici Frekansları Yükle (Sınırsız Seçim)</h4>
                      <p className="text-xs text-slate-300">
                        Önerilen: <strong className="text-amber-300">{topEsma.name}</strong> ({(topEsma as any).frequency || (topEsma as any).frequencyHz || 528} Hz) veya menüden Rapor Bölümleri, Dualar ve Paranormal frekanslarından sınırsız seçim yapın.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full md:w-auto shrink-0 flex-wrap">
                    <button
                      onClick={() => onSelectFrequencyForTreatment({
                        name: topEsma.name,
                        type: 'esma',
                        frequencyHz: (topEsma as any).frequency || (topEsma as any).frequencyHz || 528,
                        details: topEsma,
                      })}
                      className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/25 transition-all cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-slate-950" />
                      <span>Esma Yükle</span>
                    </button>

                    <button
                      onClick={() => openMenuCategory('dualar')}
                      className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600/85 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>Dualar</span>
                    </button>

                    <button
                      onClick={() => openMenuCategory('paranormal')}
                      className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-purple-600/85 hover:bg-purple-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Paranormal</span>
                    </button>

                    <button
                      onClick={() => openMenuCategory('all')}
                      className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600/90 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/25 transition-all cursor-pointer"
                      title="Menüdeki Tüm Frekansları Aç ve Sınırsız Çoklu Seçim Yap"
                    >
                      <Grid className="w-4 h-4" />
                      <span>Tüm Menü (Sınırsız Seçim)</span>
                    </button>
                  </div>
                </div>
              ) : null}

              {/* 3D Dynamic Live Energy & Letaif Simulation Engine */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-2">
                    <Rotate3d className="w-4 h-4 text-indigo-400" />
                    <span>3D Canlı Enerji ve Letaif Haritası (İnteraktif Simülasyon)</span>
                  </h4>
                  <button
                    onClick={() => setActiveTab('simulation3d')}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <span>Tam Ekran İncele</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <BioAura3DSimulator
                  scanResult={scanResult}
                  preScanResult={effectivePreScan}
                  onSelectFrequencyForTreatment={onSelectFrequencyForTreatment}
                  heightClassName="h-[440px] sm:h-[500px]"
                  showControlPanel={true}
                  initialComparisonMode="morph"
                />
              </div>

              {/* Scanned Camera Snapshot Comparison Card (Öncesi & Sonrası Çift Kadraj) */}
              {(scanResult.snapshotUrl || effectivePreScan?.snapshotUrl) && (
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                      <Eye className="w-4 h-4 text-emerald-400" />
                      <span>Kamera Biyo-Alan Görüntü Kayıtları (Öncesi & Sonrası)</span>
                    </h4>
                    <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950/70 border border-emerald-500/40 px-2.5 py-1 rounded-full font-bold">
                      📸 Çift Kadraj Dönüşüm Doğrulaması
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Tarama Öncesi Frame */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-400 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-slate-400" />
                          1. Tarama Öncesi Kadraj
                        </span>
                        <span className="text-[11px] font-mono text-slate-500">
                          {effectivePreScan ? new Date(effectivePreScan.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : 'Başlangıç'}
                        </span>
                      </div>
                      <div className="relative rounded-2xl overflow-hidden border border-slate-700/80 aspect-video max-h-56 bg-slate-950 flex items-center justify-center shadow-lg group">
                        {(effectivePreScan?.snapshotUrl || scanResult.snapshotUrl) ? (
                          <img
                            src={effectivePreScan?.snapshotUrl || scanResult.snapshotUrl}
                            alt="Tarama Öncesi Biyo-Alan"
                            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="text-xs text-slate-500 flex flex-col items-center gap-1">
                            <Eye className="w-6 h-6 text-slate-600" />
                            <span>Ön Tarama Görseli Alınmadı</span>
                          </div>
                        )}
                        <div className="absolute bottom-2 left-2 right-2 px-2.5 py-1.5 rounded-xl bg-slate-950/85 backdrop-blur-md border border-slate-800 text-[10px] font-medium text-slate-300 flex items-center justify-between shadow-md">
                          <span className="flex items-center gap-1.5 truncate">
                            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: effectivePreScan?.auraHex || '#ef4444' }} />
                            <span className="truncate">{effectivePreScan?.dominantAuraColor || 'Kırmızı'} Aura</span>
                          </span>
                          <span className="font-mono text-slate-400 font-bold shrink-0">%{effectivePreScan?.bioEnergyLevel || 45} Biyo-Enerji</span>
                        </div>
                      </div>
                    </div>

                    {/* Frekans Yükleme Sonrası Frame */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                          2. Frekans Yükleme Sonrası Kadraj
                        </span>
                        <span className="text-[11px] font-mono text-emerald-400/80">
                          {new Date(scanResult.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <div className="relative rounded-2xl overflow-hidden border border-emerald-500/50 aspect-video max-h-56 bg-slate-950 flex items-center justify-center shadow-lg shadow-emerald-950/30 group">
                        <img
                          src={scanResult.snapshotUrl || effectivePreScan?.snapshotUrl}
                          alt="Frekans Yükleme Sonrası Biyo-Alan"
                          className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute top-2 right-2 px-2 py-0.5 rounded-lg bg-emerald-950/90 border border-emerald-500/50 text-[10px] font-bold text-emerald-300 shadow-md">
                          +{Math.max(1, scanResult.bioEnergyLevel - (effectivePreScan?.bioEnergyLevel || 45))}% Canlılık
                        </div>
                        <div className="absolute bottom-2 left-2 right-2 px-2.5 py-1.5 rounded-xl bg-slate-950/85 backdrop-blur-md border border-emerald-500/40 text-[10px] font-medium text-slate-200 flex items-center justify-between shadow-md">
                          <span className="flex items-center gap-1.5 truncate">
                            <span className="w-2 h-2 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: scanResult.auraHex }} />
                            <span className="truncate text-emerald-300 font-bold">{scanResult.dominantAuraColor} Aura</span>
                          </span>
                          <span className="font-mono text-emerald-400 font-bold shrink-0">%{scanResult.bioEnergyLevel} Biyo-Enerji</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Dominant Aura Card with Quick Analysis */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-slate-800 flex flex-col md:flex-row items-center gap-6">
                <div 
                  className="w-24 h-24 rounded-full border-4 flex items-center justify-center shrink-0 shadow-2xl transition-all"
                  style={{ borderColor: scanResult.auraHex, backgroundColor: `${scanResult.auraHex}33`, boxShadow: `0 0 35px ${scanResult.auraHex}44` }}
                >
                  <Sparkles className="w-10 h-10" style={{ color: scanResult.auraHex }} />
                </div>

                <div className="space-y-2 text-center md:text-left flex-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">BASKIN AURA RENK SPEKTRUMU</span>
                  <h3 className="text-xl font-bold text-slate-100">{dominantColorInfo.turkishName}</h3>
                  <div className="flex flex-wrap items-center gap-2 justify-center md:justify-start">
                    <span className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold">
                      Duygu: {emo.primary}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-mono">
                      Frekans: {dominantColorInfo.frequencyRangeHz}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {dominantColorInfo.spiritualMeaning}
                  </p>
                </div>
              </div>

              {/* Aura Color Breakdown */}
              <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">Aura Spektrum Dağılımı</h4>
                <div className="space-y-2">
                  {scanResult.auraDistribution.map((item, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300 font-medium flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.hex }} />
                          {item.colorName}
                        </span>
                        <span className="font-mono text-slate-400">%{item.percentage}</span>
                      </div>
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all" style={{ width: `${item.percentage}%`, backgroundColor: item.hex }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: DETAYLI RENK ANALİZİ VE ENERJİ KARŞILIKLARI */}
          {activeTab === 'colorAnalysis' && (
            <div className="space-y-6 animate-fade-in">
              
              {/* Dominant Detected Color Hero Banner */}
              <div 
                className="p-6 rounded-3xl border space-y-4 shadow-xl"
                style={{ 
                  backgroundColor: `${dominantColorInfo.hex}15`, 
                  borderColor: `${dominantColorInfo.hex}55` 
                }}
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border-2 shadow-lg"
                      style={{ backgroundColor: `${dominantColorInfo.hex}33`, borderColor: dominantColorInfo.hex }}
                    >
                      <Sparkles className="w-7 h-7" style={{ color: dominantColorInfo.hex }} />
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        CANLI TARAMADA TESPİT EDİLEN BASKIN RENK
                      </span>
                      <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                        <span>{dominantColorInfo.turkishName}</span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-900/80 border border-slate-700 text-slate-300 font-mono">
                          {dominantColorInfo.frequencyRangeHz}
                        </span>
                      </h3>
                    </div>
                  </div>

                  {isHuman && (
                    <button
                      onClick={() => onSelectFrequencyForTreatment({
                        name: `${dominantColorInfo.turkishName} Frekansı`,
                        type: 'esma',
                        frequencyHz: dominantColorInfo.recommendedFrequencies[0]?.hz || 528,
                        details: dominantColorInfo
                      })}
                      className="px-4 py-2 rounded-xl text-slate-950 font-bold text-xs shadow-lg transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
                      style={{ backgroundColor: dominantColorInfo.hex }}
                    >
                      <Play className="w-4 h-4 fill-slate-950" />
                      <span>Rengin Frekansını Yükle</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
                    <h5 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Ruhsal & Bilinç Anlamı</h5>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {dominantColorInfo.spiritualMeaning}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
                    <h5 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Zihinsel & Duygusal Durum</h5>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {dominantColorInfo.mentalEmotionalState}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
                    <h5 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Eterik Beden & Biyofoton</h5>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {dominantColorInfo.ethericBodyImpact}
                    </p>
                  </div>
                </div>

                {/* Affirmation & Balanced traits */}
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-[11px] font-bold text-slate-400 uppercase">Tefekkür ve Olumlama Rezonansı</span>
                    <div className="flex gap-1.5 flex-wrap">
                      {dominantColorInfo.balancedTraits.map((trait, tIdx) => (
                        <span key={tIdx} className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-[10px] text-slate-300">
                          {trait}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-200 italic leading-relaxed">
                    "{dominantColorInfo.affirmation}"
                  </p>
                  <p className="text-xs text-emerald-400">
                    <strong>Bütünsel Rehberlik:</strong> {dominantColorInfo.holisticGuidance}
                  </p>
                </div>
              </div>

              {/* Detected Colors Breakdown with In-Depth Cards */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Palette className="w-4 h-4 text-cyan-400" />
                  <span>Taranan Kadrajda Tespit Edilen Diğer Aura Renkleri ve Etkileri</span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {scanResult.auraDistribution.map((dist, dIdx) => {
                    const info = getDetailedColorAnalysis(dist.colorName);
                    return (
                      <div 
                        key={dIdx} 
                        className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3 transition-all hover:border-slate-700"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <span className="w-4 h-4 rounded-full border" style={{ backgroundColor: dist.hex, borderColor: dist.hex }} />
                            <div>
                              <h5 className="text-xs font-bold text-slate-100">{info.turkishName}</h5>
                              <span className="text-[10px] text-slate-400 font-mono">Kadraj Dağılımı: %{dist.percentage}</span>
                            </div>
                          </div>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300 font-mono">
                            {info.frequencyRangeHz}
                          </span>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed">
                          {info.spiritualMeaning}
                        </p>

                        <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-800/80 flex items-center justify-between">
                          <span>Rezonans: <strong className="text-slate-300">{info.recommendedFrequencies.map(f => f.name).join(', ')}</strong></span>
                          {isHuman && (
                            <button
                              onClick={() => onSelectFrequencyForTreatment({
                                name: `${info.turkishName} Frekansı`,
                                type: 'esma',
                                frequencyHz: info.recommendedFrequencies[0]?.hz || 528,
                                details: info
                              })}
                              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[10px] transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <Play className="w-3 h-3 text-cyan-400" />
                              <span>Frekans Yükle</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Complete Reference of All 10 Sacred Colors */}
              <div className="p-5 rounded-3xl bg-slate-950/80 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>Aura Renk Spektrumu Kütüphanesi (10 Temel Biyo-Alan Nuru)</span>
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Tüm biyo-alan renklerinin metafiziksel ve frekans karşılıkları
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {DETAILED_COLOR_ANALYSIS_LIST.map((colorItem) => (
                    <div 
                      key={colorItem.id} 
                      className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-2 hover:border-slate-700 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: colorItem.hex }} />
                          <h6 className="text-xs font-bold text-slate-100">{colorItem.turkishName}</h6>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">{colorItem.frequencyRangeHz}</span>
                      </div>
                      <p className="text-[11px] text-slate-300 line-clamp-2">
                        {colorItem.spiritualMeaning}
                      </p>
                      <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-800">
                        <span className="text-slate-400 truncate max-w-[140px]">{colorItem.recommendedFrequencies[0]?.name}</span>
                        {isHuman && (
                          <button
                            onClick={() => onSelectFrequencyForTreatment({
                              name: `${colorItem.turkishName} Frekansı`,
                              type: 'esma',
                              frequencyHz: colorItem.recommendedFrequencies[0]?.hz || 528,
                              details: colorItem
                            })}
                            className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Play className="w-3 h-3 fill-emerald-400" />
                            <span>Yükle</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: EMOTIONS */}
          {activeTab === 'emotions' && (
            <div className="space-y-6">
              {/* Primary Emotion Banner */}
              <div className="p-6 rounded-3xl bg-gradient-to-r from-rose-950/40 via-slate-900 to-indigo-950/40 border border-rose-500/30 space-y-4 shadow-xl">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl bg-rose-500/20 text-rose-300 border border-rose-500/40">
                      <Brain className="w-6 h-6 text-rose-400" />
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-rose-400 uppercase tracking-wider">ÖLÇÜLEN ANA DUYGU DURUMU</span>
                      <h3 className="text-xl font-bold text-slate-100">{emo.primary}</h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-slate-950/80 border border-slate-800 text-xs font-mono text-emerald-400">
                      Rezonans: {scanResult.frequencyHz} Hz
                    </span>
                    <span className="px-3 py-1 rounded-full bg-slate-950/80 border border-slate-800 text-xs font-mono text-cyan-400">
                      Aura: {(scanResult.dominantAuraColor || 'Aura').split(' ')[0]}
                    </span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  {emo.description}
                </p>
              </div>

              {/* Indicators */}
              <div className="p-5 rounded-3xl bg-slate-950/70 border border-slate-800 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <span>Duygusal ve Zihinsel Enerji Parametreleri</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-emerald-300 flex items-center gap-1.5">
                        <Smile className="w-4 h-4 text-emerald-400" />
                        <span>Huzur & Sekinet (İçsel Dinginlik)</span>
                      </span>
                      <span className="font-mono font-bold text-emerald-300">%{emo.tranquilityLevel}</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-emerald-600 to-teal-400 rounded-full" style={{ width: `${emo.tranquilityLevel}%` }} />
                    </div>
                    <span className="text-[10px] text-slate-400">Kalp ve zihin dinginliğinin dengeli olma oranı.</span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-rose-300 flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-rose-400" />
                        <span>Stres & Zihinsel Baskı Seviyesi</span>
                      </span>
                      <span className="font-mono font-bold text-rose-300">%{emo.stressLevel}</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-amber-500 to-rose-500 rounded-full" style={{ width: `${emo.stressLevel}%` }} />
                    </div>
                    <span className="text-[10px] text-slate-400">
                      {emo.stressLevel > 50 ? 'Yüksek sempatik uyarılma, köklenme ihtiyacı.' : 'Düşük gerilim, rahat sinir sistemi.'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: AURA LAYERS */}
          {activeTab === 'auraLayers' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-teal-950/20 border border-teal-500/30 text-xs text-slate-300">
                Kadim ve modern biyofotonik ilme göre biyo-alan 4 temel kuantum aurik katmandan oluşur.
              </div>

              <div className="grid grid-cols-1 gap-4">
                {AURA_LAYERS_GUIDE.map((layer, idx) => (
                  <div key={idx} className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="w-4 h-4 rounded-full" style={{ backgroundColor: layer.colorFrequency.includes('Kırmızı') ? '#ef4444' : layer.colorFrequency.includes('Gökkuşağı') ? '#f59e0b' : layer.colorFrequency.includes('Sarı') ? '#06b6d4' : '#a855f7' }} />
                        <div>
                          <h4 className="text-sm font-bold text-slate-100">{layer.name}</h4>
                          <span className="text-[11px] text-slate-400">{layer.distanceCm} • {layer.colorFrequency}</span>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-xs text-teal-300 font-mono">
                        {layer.role}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300">{layer.description}</p>
                    <p className="text-xs text-teal-400/90 font-medium"><strong>Koruma ve Rol:</strong> {layer.role}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: 7 CHAKRAS & PRANA */}
          {activeTab === 'chakras' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-orange-950/20 border border-orange-500/30 flex items-center justify-between text-xs flex-wrap gap-2">
                <span className="text-orange-200">
                  Prana Akış Hızı: <strong>%{scanResult.pranaFlowRate}</strong> • Kundalini Omurga Rezonansı: <strong>%{scanResult.kundaliniResonance}</strong>
                </span>
                <span className="font-mono text-slate-400">7 Çakra Sanskrit & Bija Mantraları</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {scanResult.chakraLevels.map((chakra, idx) => {
                  const guide = CHAKRA_GUIDE[idx] || CHAKRA_GUIDE[0];
                  return (
                    <div key={chakra.id} className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span className="w-4 h-4 rounded-full" style={{ backgroundColor: chakra.color }} />
                          <div>
                            <h4 className="text-xs font-bold text-slate-100">{chakra.turkishName} ({guide.sanskrit})</h4>
                            <span className="text-[10px] text-orange-400 font-mono">Bija: {guide.bijaMantra} • {guide.element} • {chakra.frequency || guide.frequencyHz} Hz</span>
                          </div>
                        </div>
                        <span className="text-xs font-mono font-bold text-slate-200">%{chakra.level}</span>
                      </div>

                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${chakra.level}%`, backgroundColor: chakra.color }} />
                      </div>

                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        {guide.spiritualMeaning}
                      </p>

                        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800/60">
                          <span className="text-[10px] text-slate-400">Fiziksel Etki: {guide.effectOnBody}</span>
                          {isHuman && (
                            <div className="flex items-center gap-1.5 shrink-0 ml-2">
                              <button
                                onClick={() => {
                                  const qId = `rep-chakra-${chakra.id}`;
                                  toggleReportQueueItem({
                                    id: qId,
                                    name: `${chakra.turkishName} (${guide.bijaMantra})`,
                                    frequencyHz: chakra.frequency || guide.frequencyHz,
                                    type: 'mantra',
                                    category: '7 Çakra Rehberi',
                                    detailedBenefits: guide.spiritualMeaning,
                                    targetCenter: chakra.turkishName,
                                  });
                                }}
                                className={`px-2 py-1 rounded-lg font-bold text-[10px] border transition-all flex items-center gap-1 cursor-pointer ${
                                  isQueuedInReport(`rep-chakra-${chakra.id}`)
                                    ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                                }`}
                              >
                                {isQueuedInReport(`rep-chakra-${chakra.id}`) ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                                <span>{isQueuedInReport(`rep-chakra-${chakra.id}`) ? 'Seçildi' : 'Seç'}</span>
                              </button>
                              <button
                                onClick={() => handleLoadChakraFrequency(chakra)}
                                className="px-2.5 py-1 rounded-lg bg-orange-600/90 hover:bg-orange-500 text-white font-bold text-[10px] transition-all flex items-center gap-1 cursor-pointer"
                              >
                                <Play className="w-3 h-3 fill-white" />
                                <span>Frekans Yükle</span>
                              </button>
                            </div>
                          )}
                        </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 7: 7 LETAIF */}
          {activeTab === 'letaif' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/30 text-xs text-indigo-200">
                Tasavvufta Âlem-i Emr'den insana lütfedilen 7 Letaif merkezinin anlık nur ve zikir aktivasyon oranları.
              </div>

              <div className="space-y-3">
                {LETAIF_POINTS.map((letaif, idx) => {
                  const scannedLevel = scanResult.letaifLevels[idx]?.level || 75;
                  return (
                    <div key={letaif.id} className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: letaif.colorHex }} />
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-xs font-bold text-slate-100">{letaif.name}</h4>
                              <span className="text-xs font-arabic text-amber-300">{letaif.arabicName}</span>
                            </div>
                            <span className="text-[10px] text-slate-400">{letaif.location} • Nur: {letaif.color} • Peygamber Meşrebi: {letaif.prophetConnection}</span>
                          </div>
                        </div>
                        <span className="text-xs font-mono font-bold text-indigo-300">%{scannedLevel}</span>
                      </div>

                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${scannedLevel}%`, backgroundColor: letaif.colorHex }} />
                      </div>

                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        {letaif.spiritualMeaning}
                      </p>

                      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800/60">
                        <span>Tavsiye Zikir: <strong className="text-slate-300">{letaif.esma}</strong></span>
                        {isHuman && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={() => {
                                const qId = `rep-letaif-${letaif.id}`;
                                toggleReportQueueItem({
                                  id: qId,
                                  name: `${letaif.name} (${letaif.esma})`,
                                  frequencyHz: letaif.esmaFrequency || 528,
                                  type: 'letaif',
                                  category: '7 Letaif Nurları',
                                  detailedBenefits: letaif.spiritualMeaning,
                                  targetCenter: letaif.location,
                                });
                              }}
                              className={`px-2 py-1 rounded-lg font-bold text-[10px] border transition-all flex items-center gap-1 cursor-pointer ${
                                isQueuedInReport(`rep-letaif-${letaif.id}`)
                                  ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                              }`}
                            >
                              {isQueuedInReport(`rep-letaif-${letaif.id}`) ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                              <span>{isQueuedInReport(`rep-letaif-${letaif.id}`) ? 'Seçildi' : 'Seç'}</span>
                            </button>
                            <button
                              onClick={() => {
                                const matchingEsma = ESMA_LIST.find((e) => letaif.esma && letaif.esma.includes(e.name)) || ESMA_LIST[0];
                                onSelectFrequencyForTreatment({
                                  name: `${letaif.name} Nuru (${(letaif.esma || letaif.name).split('/')[0] || letaif.name})`,
                                  type: 'esma',
                                  frequencyHz: scanResult.frequencyHz || 528,
                                  details: matchingEsma,
                                });
                              }}
                              className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <Play className="w-3 h-3 fill-white" />
                              <span>Nur Yükle</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 8: 99 ESMA-İ HÜSNA, DUALAR, PARANORMAL & SINIRSIZ FREKANS YÜKLE */}
          {activeTab === 'recommendations' && (
            <div className="space-y-6">
              
              {/* Esma 99 Browser & Search Header */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-emerald-950/40 border border-amber-500/40 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2.5">
                    <Radio className="w-5 h-5 text-amber-400" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-100">99 Esma, Dualar, Paranormal & Sınırsız Çoklu Seçim</h4>
                      <p className="text-xs text-slate-300">İstediğiniz kadar frekans seçin; alt çubuktan çoklu yüklemeyi başlatın.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => openMenuCategory('dualar')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Dualar (114 Sure)</span>
                    </button>
                    <button
                      onClick={() => openMenuCategory('paranormal')}
                      className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Paranormal</span>
                    </button>
                    <button
                      onClick={() => openMenuCategory('all')}
                      className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Grid className="w-4 h-4" />
                      <span>Tüm Frekans Menüsü</span>
                    </button>
                  </div>
                </div>

                {/* In-Report Search Bar */}
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={esmaSearchQuery}
                    onChange={(e) => setEsmaSearchQuery(e.target.value)}
                    placeholder="99 Esma içinde ara (örn: Şâfî, Nûr, Vedûd, 528, 66)..."
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-950/80 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                  />
                  {esmaSearchQuery && (
                    <button 
                      onClick={() => setEsmaSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 hover:text-slate-200 cursor-pointer"
                    >
                      Temizle
                    </button>
                  )}
                </div>
              </div>

              {/* 99 Esma Grid (Unlimited Multi-Select + Single Load) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[380px] overflow-y-auto pr-1">
                {filteredEsmaList.map((esma) => {
                  const qId = `rep-esma-${esma.id}`;
                  const checked = isQueuedInReport(qId);
                  const freqObj: LoadedFrequencyDetail = {
                    id: qId,
                    name: `${esma.name} (${esma.arabic})`,
                    frequencyHz: esma.frequency,
                    type: 'esma',
                    category: '99 Esma-i Hüsna',
                    detailedBenefits: buildDetailedBenefitText({ name: esma.name, frequencyHz: esma.frequency, details: esma }),
                    description: esma.meaning,
                    targetCenter: esma.chakraCorrelation || esma.healingTarget,
                  };
                  return (
                    <div 
                      key={esma.id} 
                      className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between gap-2.5 ${
                        checked ? 'bg-amber-950/25 border-amber-400/70' : 'bg-slate-950/80 border-slate-800 hover:border-amber-500/50'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <h5 className="text-xs font-bold text-slate-100">{esma.name}</h5>
                          <span className="text-xs font-arabic text-amber-400">{esma.arabic}</span>
                        </div>
                        <p className="text-[11px] text-slate-300 mt-1 line-clamp-2">{esma.meaning}</p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[10px]">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-emerald-400 font-bold">{esma.frequency} Hz</span>
                          {esma.ebjed && (
                            <span className="text-slate-500">Ebced: {esma.ebjed}</span>
                          )}
                        </div>
                        {isHuman && (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => toggleReportQueueItem(freqObj)}
                              className={`px-2 py-1 rounded-lg font-bold text-[10px] border transition-all flex items-center gap-1 cursor-pointer ${
                                checked
                                  ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                              }`}
                            >
                              {checked ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                              <span>{checked ? 'Seçildi' : 'Seç'}</span>
                            </button>
                            <button
                              onClick={() => onSelectFrequencyForTreatment({
                                name: esma.name,
                                type: 'esma',
                                frequencyHz: esma.frequency,
                                details: esma,
                                loadedFrequencies: [freqObj],
                              })}
                              className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-bold text-[10px] transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <Play className="w-3 h-3 fill-amber-300" />
                              <span>Yükle</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Dualar (Seçili Sureler) & Paranormal Hızlı Çoklu Seçim Kartları */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-emerald-400" />
                      <span>Dualar & Sureler (Hızlı Çoklu Seçim)</span>
                    </h5>
                    <button
                      onClick={() => openMenuCategory('dualar')}
                      className="text-[11px] font-bold text-emerald-300 hover:text-emerald-200 cursor-pointer"
                    >
                      114 Surenin Tümü →
                    </button>
                  </div>
                  <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                    {QURAN_SURAHS_114.slice(0, 12).map((surah) => {
                      const qId = `rep-surah-${surah.number}`;
                      const checked = isQueuedInReport(qId);
                      const freqObj: LoadedFrequencyDetail = {
                        id: qId,
                        name: `${surah.number}. ${surah.name} Suresi (${surah.arabicName})`,
                        frequencyHz: surah.frequencyHz,
                        type: 'surah',
                        category: `Dualar & Sureler (${surah.healingCategory})`,
                        detailedBenefits: `${surah.benefits} Meal: ${surah.mealSummary}`,
                        description: surah.mealSummary,
                      };
                      return (
                        <div key={surah.number} className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold text-slate-100 truncate">
                              {surah.number}. {surah.name} ({surah.arabicName}) • {surah.frequencyHz} Hz
                            </div>
                            <div className="text-[10px] text-slate-400 truncate">{surah.benefits}</div>
                          </div>
                          {isHuman && (
                            <button
                              onClick={() => toggleReportQueueItem(freqObj)}
                              className={`px-2 py-1 rounded-lg font-bold text-[10px] border shrink-0 cursor-pointer ${
                                checked
                                  ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                                  : 'bg-slate-800 text-slate-200 border-slate-700'
                              }`}
                            >
                              {checked ? 'Seçildi' : '+ Seç'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-purple-950/20 border border-purple-500/30 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-purple-400" />
                      <span>Paranormal Temizlik & Yıldız Yükseltme</span>
                    </h5>
                    <button
                      onClick={() => openMenuCategory('paranormal')}
                      className="text-[11px] font-bold text-purple-300 hover:text-purple-200 cursor-pointer"
                    >
                      Tüm Protokoller →
                    </button>
                  </div>
                  <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                    {PARANORMAL_PROTOCOLS.map((prot) => {
                      const qId = `rep-para-${prot.id}`;
                      const checked = isQueuedInReport(qId);
                      const freqObj: LoadedFrequencyDetail = {
                        id: qId,
                        name: prot.title,
                        frequencyHz: prot.frequencyHz,
                        type: 'paranormal',
                        category: `Paranormal (${prot.categoryLabel})`,
                        detailedBenefits: prot.benefits,
                        description: prot.description,
                        targetCenter: prot.cleansingTarget,
                      };
                      return (
                        <div key={prot.id} className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold text-slate-100 truncate">
                              {prot.title} • {prot.frequencyHz} Hz
                            </div>
                            <div className="text-[10px] text-slate-400 truncate">{prot.benefits}</div>
                          </div>
                          {isHuman && (
                            <button
                              onClick={() => toggleReportQueueItem(freqObj)}
                              className={`px-2 py-1 rounded-lg font-bold text-[10px] border shrink-0 cursor-pointer ${
                                checked
                                  ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                                  : 'bg-slate-800 text-slate-200 border-slate-700'
                              }`}
                            >
                              {checked ? 'Seçildi' : '+ Seç'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 9: ALL INNOVATIONS & LIFE COACH MATRIX */}
          {activeTab === 'allInnovations' && (
            <div className="space-y-6 animate-fade-in">
              <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-950/40 via-slate-900 to-indigo-950/40 border border-purple-500/40 space-y-3 shadow-xl">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-500/50 text-purple-300 flex items-center justify-center shrink-0">
                    <Brain className="w-6 h-6 text-purple-400" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-purple-400">
                      BÜTÜNSEL İÇSEL REHBERLİK & YAŞAM KOÇU MATRİSİ
                    </span>
                    <h3 className="text-xl font-black text-slate-100">
                      Bütünsel Biyo-Rezonans & Yaşam Koçu Matrisi
                    </h3>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Bu tarama, kameradan alınan kuantum biyofoton verilerini Bütüncül Terapötik Rehberlik, 24 Saatlik Çin Tıbbı Organ Saati (Circadian) ve Kolektif Aura Rezonansı ile eşleştirerek bütüncül bir içsel harita sunar.
                </p>
              </div>

              {/* AI Life Coach Card */}
              <div className="p-5 rounded-2xl bg-slate-950/80 border border-purple-500/40 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <Brain className="w-4 h-4 text-purple-400" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300">
                      1. Bütüncül Terapötik İçgörü
                    </h4>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[10px] font-bold">
                    Duygusal Biyo-Alan Regülasyonu
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-purple-950/20 border border-purple-500/20 text-xs sm:text-sm text-slate-200 leading-relaxed italic">
                  "{emo?.stressLevel && emo.stressLevel > 50 
                    ? `[Biyo-Alan Tespiti]: Mevcut biyo-alanında stres ve sempatik uyarılma eşiği (%${emo.stressLevel}) yüksek seyrediyor. Sinir sistemin bir savunma veya aşırı yüklenme hali deneyimliyor. Bu anı yargılamadan karşıla; zihnin dağıldığında bedenin köklenmeye ihtiyaç duyar. 396 Hz veya 528 Hz frekansları ile 4-7-8 ritminde nefes alarak güven hissini yeniden inşa et.`
                    : `[Biyo-Alan Tespiti]: Biyo-alanında huzur ve sekinet oranı (%${emo?.tranquilityLevel || 75}) dengeli bir rezonansta. Kalp tutarlılığın (HRV Coherence) açık bir bilinç durumuna işaret ediyor. Bu dinginliği hücrelerine mühürle ve 639 Hz kalp frekansıyla içsel genişliğini koru.`}"
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-amber-400">Günün Terapötik Olumlaması</span>
                    <p className="text-xs text-slate-300 font-medium">
                      "Bedenimin ve ruhumun bilgeliğine güveniyorum. Anın akışında huzurla kökleniyor, esenliğe açılıyorum."
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-teal-400">Önerilen Nefes & Rezonans</span>
                    <p className="text-xs text-slate-300 font-medium">
                      4-7-8 Köklenme & Vagus Siniri Sakinleştirme Nefesi ({scanResult.frequencyHz} Hz eşliğinde)
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Selected Unlimited Multi-Frequency Queue Bar */}
        {selectedReportQueue.length > 0 && (
          <div className="px-4 sm:px-6 py-3 bg-emerald-950/85 border-t border-emerald-500/50 space-y-2 shrink-0">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-200">
                <ListChecks className="w-4 h-4 text-emerald-400" />
                <span>Sınırsız Frekans Kuyruğu ({selectedReportQueue.length} frekans seçildi)</span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-bold text-slate-300 flex items-center gap-1 mr-1">
                  <Clock className="w-3 h-3 text-emerald-400" />
                  Süre:
                </span>
                {[0.5, 1, 3, 5, 10, 20, 30].map((minVal) => (
                  <button
                    key={minVal}
                    onClick={() => setQueueDurationMinutes(minVal)}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold cursor-pointer ${
                      queueDurationMinutes === minVal
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {minVal === 0.5 ? '30sn' : `${minVal} dk`}
                  </button>
                ))}
                <button
                  onClick={() => setSelectedReportQueue([])}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-300 hover:text-rose-300 text-[11px] font-bold cursor-pointer"
                >
                  Temizle
                </button>
                <button
                  onClick={handleLoadReportQueue}
                  className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-xs shadow-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-slate-950" />
                  <span>Seçilen Frekansları Yükle ({selectedReportQueue.length})</span>
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-16 overflow-y-auto">
              {selectedReportQueue.map((item) => (
                <span
                  key={item.id}
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-slate-900 border border-emerald-500/40 text-[10px] text-slate-200"
                >
                  <span className="font-semibold truncate max-w-[150px]">{item.name}</span>
                  <span className="font-mono text-emerald-300">{item.frequencyHz} Hz</span>
                  <button
                    onClick={() => toggleReportQueueItem(item)}
                    className="text-slate-400 hover:text-rose-400 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="px-3.5 sm:px-6 py-3 sm:py-4 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-3 shrink-0">
          <p className="text-[11px] sm:text-xs text-slate-400 text-center sm:text-left">
            {isHuman 
              ? 'Sınırsız çoklu frekans seçimi yapıp yükleyebilir, ardından Taramayı Bitir ile raporu PDF indirebilirsiniz.'
              : 'Nesne / Cisim analizi tamamlandı. Frekans yüklemesi için kamerada insan algılanmalıdır.'}
          </p>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={handleDownloadPDF}
              disabled={isExportingPDF}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-bold shadow transition-all cursor-pointer ${
                pdfSuccess
                  ? 'bg-emerald-600 ring-2 ring-emerald-400/50'
                  : 'bg-emerald-600 hover:bg-emerald-500'
              }`}
              title="Raporu ve Frekans Reçetesini PDF Olarak İndir"
            >
              {pdfSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5 text-white" />
                  <span>PDF İndirildi</span>
                </>
              ) : (
                <>
                  <Download className={`w-3.5 h-3.5 ${isExportingPDF ? 'animate-bounce' : ''}`} />
                  <span>{isExportingPDF ? 'PDF Hazırlanıyor...' : 'PDF İndir'}</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
            >
              Kapat
            </button>
          </div>
        </div>

      </div>

      {/* DELETE SCAN REPORT CONFIRMATION MODAL */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md p-6 rounded-3xl bg-slate-900 border border-rose-500/40 shadow-2xl shadow-rose-950/50 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 border border-rose-500/30">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Bu Raporu Sil</h3>
                <p className="text-xs text-slate-400">Bu işlem geri alınamaz.</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Rapor Tarihi:</span>
                <span className="text-slate-200 font-semibold">{new Date(scanResult.timestamp).toLocaleString('tr-TR')}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Aura / Frekans:</span>
                <span className="text-emerald-400 font-semibold">
                  {scanResult.dominantAuraColor || 'Aura'} ({scanResult.frequencyHz || 528} Hz)
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>ID:</span>
                <span>#{scanResult.id.slice(-8).toUpperCase()}</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Bu aura tarama kaydı hesabınızdan ve cihazınızdan kalıcı olarak silinecektir.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={handleDeleteCurrentReport}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-lg shadow-rose-950/50 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Activity className="w-3.5 h-3.5 animate-spin" />
                    <span>Siliniyor...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Evet, Raporu Sil</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global In-Modal Frequency & Healing Menu Picker */}
      <FrequencyMenuPickerModal
        isOpen={isMenuPickerOpen}
        onClose={() => setIsMenuPickerOpen(false)}
        onSelectFrequency={onSelectFrequencyForTreatment}
        onNavigateTab={onNavigateTab}
        initialCategory={menuPickerCategory}
      />
    </div>
  );
};
