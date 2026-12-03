import React, { useState, useMemo } from 'react';
import {
  X,
  Search,
  BookOpen,
  Play,
  Clock,
  Check,
  Plus,
  Trash2,
  ListChecks,
  CheckCircle2,
  Sparkles,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  QURAN_SURAHS_114,
  QURAN_THERAPY_DURATION_MINUTES,
  QuranSurahItem,
} from '../data/quranSurahsData';
import { TreatmentSelection } from './FrequencyLoadingModal';
import { LoadedFrequencyDetail } from '../types';

interface DualarModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGoBack?: () => void;
  onSelectFrequency: (selection: TreatmentSelection) => void;
}

const SURAH_CATEGORIES = [
  'Tümü',
  'Şifa & Rahmet',
  'Koruma & Arınma',
  'Sekinet & Huzur',
  'Rızık & Bereket',
  'Basiret & Nûr',
  'Tevhid & Güç',
] as const;

export const DualarModal: React.FC<DualarModalProps> = ({
  isOpen,
  onClose,
  onGoBack,
  onSelectFrequency,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Tümü');
  const [expandedSurahId, setExpandedSurahId] = useState<string | null>('surah-1');
  const [selectedQueue, setSelectedQueue] = useState<LoadedFrequencyDetail[]>([]);
  const [queueDurationMinutes, setQueueDurationMinutes] = useState<number>(5);

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return QURAN_SURAHS_114.filter((s) => {
      const catMatch = selectedCategory === 'Tümü' || s.healingCategory === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        s.number.toString() === q ||
        s.name.toLowerCase().includes(q) ||
        s.arabicName.includes(q) ||
        s.mealSummary.toLowerCase().includes(q) ||
        s.benefits.toLowerCase().includes(q) ||
        s.healingCategory.toLowerCase().includes(q) ||
        s.frequencyHz.toString().includes(q)
      );
    });
  }, [searchQuery, selectedCategory]);

  const toLoadedFreq = (surah: QuranSurahItem): LoadedFrequencyDetail => ({
    id: surah.id,
    name: `${surah.number}. ${surah.name} (${surah.arabicName})`,
    frequencyHz: surah.frequencyHz,
    type: 'surah',
    category: `Kur’an Sureleri • ${surah.healingCategory}`,
    detailedBenefits: `Meal Açıklaması: ${surah.mealSummary} • Şifa Faydası: ${surah.benefits}`,
    description: `${surah.revelationType} • ${surah.verseCount} Ayet • ${surah.mealSummary}`,
    targetCenter: surah.healingCategory,
  });

  const isSelected = (id: string) => selectedQueue.some((i) => i.id === id);

  const toggleQueueItem = (surah: QuranSurahItem) => {
    const item = toLoadedFreq(surah);
    setSelectedQueue((prev) =>
      prev.some((x) => x.id === item.id)
        ? prev.filter((x) => x.id !== item.id)
        : [...prev, item]
    );
  };

  const handleLaunchSurahWithMinutes = (surah: QuranSurahItem, minutes: number) => {
    const loadedItem = toLoadedFreq(surah);
    onSelectFrequency({
      name: `${surah.number}. ${surah.name} (${minutes} dk Terapi)`,
      type: 'surah',
      frequencyHz: surah.frequencyHz,
      durationMinutes: minutes,
      durationSeconds: minutes * 60,
      autoStart: true,
      details: surah,
      benefits: loadedItem.detailedBenefits,
      description: loadedItem.description,
      loadedFrequencies: [loadedItem],
    });
    onClose();
  };

  const handleLoadSelectedQueue = () => {
    if (selectedQueue.length === 0) return;
    const minutes = queueDurationMinutes;
    const combinedNames =
      selectedQueue.length === 1
        ? `${selectedQueue[0].name} (${minutes} dk Terapi)`
        : `${selectedQueue[0].name} + ${selectedQueue.length - 1} Sure (${minutes} dk Çoklu Dua Terapisi)`;
    const combinedBenefits = selectedQueue
      .map((item, idx) => `${idx + 1}. ${item.name} (${item.frequencyHz} Hz): ${item.detailedBenefits}`)
      .join(' | ');

    onSelectFrequency({
      name: combinedNames,
      type: 'surah',
      frequencyHz: selectedQueue[0].frequencyHz || 528,
      durationMinutes: minutes,
      durationSeconds: minutes * 60,
      autoStart: true,
      benefits: combinedBenefits,
      description: `${selectedQueue.length} adet seçili sure (${minutes} dakika) biyo-alanınıza sırayla yüklenir.`,
      loadedFrequencies: selectedQueue,
    });
    setSelectedQueue([]);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-5xl bg-slate-900 border border-emerald-500/40 rounded-3xl shadow-2xl shadow-emerald-950/60 overflow-hidden flex flex-col max-h-[92dvh] overflow-x-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 bg-slate-950/95 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            {onGoBack && (
              <button
                onClick={() => {
                  onClose();
                  onGoBack();
                }}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition cursor-pointer shrink-0"
                title="Geri Dön"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm sm:text-lg font-bold text-slate-100 truncate">
                  Dualar & Kur&apos;ân-ı Kerîm 114 Sure Frekans Terapisi
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                  114 Sure • Sınırsız Seçim
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                Tüm surelerin detayları, meal açıklamaları ve 1-3-5-10-20-30 dakikalık anlık frekans yüklemeleri
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer shrink-0"
            title="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Category Filters */}
        <div className="p-3 sm:p-4 bg-slate-950/60 border-b border-slate-800 space-y-3 shrink-0">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Sure adı, numarası (1-114), meal konusu veya Hz ara (örn: Fatiha, Yasin, 36, 528)..."
              className="w-full pl-10 pr-16 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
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

          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
            {SURAH_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {cat === 'Tümü' ? `Tümü (114 Sure)` : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Surah Cards List */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-3">
          <div className="text-[11px] text-slate-400 flex items-center justify-between flex-wrap gap-2 px-1">
            <span>
              Gösterilen: <strong className="text-emerald-300">{filteredSurahs.length} Sure</strong>
            </span>
            <span className="text-slate-400">
              İstediğiniz süre (1, 3, 5, 10, 20, 30 dk) butonuna basarak anında terapiyi başlatabilirsiniz.
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {filteredSurahs.map((surah) => {
              const checked = isSelected(surah.id);
              const isExpanded = expandedSurahId === surah.id;
              return (
                <div
                  key={surah.id}
                  className={`p-4 rounded-2xl border transition-all space-y-3 ${
                    checked
                      ? 'bg-emerald-950/30 border-emerald-400/70'
                      : 'bg-slate-950/75 border-slate-800 hover:border-emerald-500/40'
                  }`}
                >
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div
                        className="w-9 h-9 rounded-xl border flex items-center justify-center font-mono text-xs font-black shrink-0"
                        style={{
                          backgroundColor: `${surah.colorHex}20`,
                          borderColor: `${surah.colorHex}55`,
                          color: surah.colorHex,
                        }}
                      >
                        {surah.number}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-slate-100">{surah.name}</h4>
                          <span className="text-sm font-arabic text-amber-300">{surah.arabicName}</span>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap text-[10px] text-slate-400 mt-0.5">
                          <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300">
                            {surah.revelationType} • {surah.verseCount} Ayet
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono font-bold">
                            {surah.frequencyHz} Hz
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-indigo-500/15 border border-indigo-500/30 text-indigo-300">
                            {surah.healingCategory}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => toggleQueueItem(surah)}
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
                        onClick={() => setExpandedSurahId(isExpanded ? null : surah.id)}
                        className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
                        title="Detaylar & Meal Açıklaması"
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Meal Explanation & Benefits */}
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-1.5 text-[11px]">
                    <p className={`text-slate-200 leading-relaxed ${isExpanded ? '' : 'line-clamp-2'}`}>
                      <strong className="text-amber-300">Meal Açıklaması:</strong> {surah.mealSummary}
                    </p>
                    <p className={`text-emerald-300/90 leading-relaxed ${isExpanded ? '' : 'line-clamp-2'}`}>
                      <strong className="text-emerald-400">Şifa & Frekans Faydası:</strong> {surah.benefits}
                    </p>
                  </div>

                  {/* Therapy Duration Quick Buttons (1, 3, 5, 10, 20, 30 dk) */}
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-emerald-400" />
                      <span>Terapi Frekans Süresi Seç & Yükle ({surah.frequencyHz} Hz)</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {QURAN_THERAPY_DURATION_MINUTES.map((mins) => (
                        <button
                          key={mins}
                          onClick={() => handleLaunchSurahWithMinutes(surah, mins)}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 border border-emerald-500/40 text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-2.5 h-2.5 fill-current" />
                          <span>{mins} dk</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Sticky Multi-Select Queue Bar */}
        <div className="px-4 sm:px-5 py-3.5 bg-slate-950 border-t border-slate-800 space-y-3 shrink-0">
          {selectedQueue.length > 0 && (
            <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                  <ListChecks className="w-4 h-4 text-emerald-400" />
                  <span>Çoklu Sure & Dua Kuyruğu ({selectedQueue.length} adet seçildi)</span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {QURAN_THERAPY_DURATION_MINUTES.map((mins) => (
                    <button
                      key={mins}
                      onClick={() => setQueueDurationMinutes(mins)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                        queueDurationMinutes === mins
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {mins} dk
                    </button>
                  ))}
                  <button
                    onClick={() => setSelectedQueue([])}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-rose-950/70 text-slate-300 hover:text-rose-300 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Temizle</span>
                  </button>
                  <button
                    onClick={handleLoadSelectedQueue}
                    className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs shadow-lg flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-slate-950" />
                    <span>Seçilileri Yükle ({selectedQueue.length} • {queueDurationMinutes} dk)</span>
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
                      onClick={() =>
                        setSelectedQueue((prev) => prev.filter((x) => x.id !== item.id))
                      }
                      className="text-slate-400 hover:text-rose-400 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] sm:text-xs text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Yüklenen tüm sure frekansları ve faydaları tarama bitirildiğinde raporda detaylı gösterilir.</span>
            </span>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
            >
              Kapat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
