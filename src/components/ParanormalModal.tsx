import React, { useState, useMemo } from 'react';
import {
  X,
  Search,
  ShieldAlert,
  ShieldCheck,
  Play,
  Clock,
  Check,
  Plus,
  Trash2,
  ListChecks,
  CheckCircle2,
  Sparkles,
  ArrowLeft,
  Zap,
  Star,
} from 'lucide-react';
import {
  PARANORMAL_PROTOCOLS,
  PARANORMAL_CATEGORIES,
  PARANORMAL_DURATION_MINUTES,
  ParanormalProtocolItem,
} from '../data/paranormalData';
import { TreatmentSelection } from './FrequencyLoadingModal';
import { LoadedFrequencyDetail } from '../types';

interface ParanormalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGoBack?: () => void;
  onSelectFrequency: (selection: TreatmentSelection) => void;
}

export const ParanormalModal: React.FC<ParanormalModalProps> = ({
  isOpen,
  onClose,
  onGoBack,
  onSelectFrequency,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedQueue, setSelectedQueue] = useState<LoadedFrequencyDetail[]>([]);
  const [queueDurationMinutes, setQueueDurationMinutes] = useState<number>(5);

  const filteredProtocols = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return PARANORMAL_PROTOCOLS.filter((p) => {
      const catMatch = selectedCategory === 'all' || p.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.benefits.toLowerCase().includes(q) ||
        p.frequencyHz.toString().includes(q)
      );
    });
  }, [searchQuery, selectedCategory]);

  const toLoadedFreq = (item: ParanormalProtocolItem): LoadedFrequencyDetail => ({
    id: item.id,
    name: item.title,
    frequencyHz: item.frequencyHz,
    type: 'paranormal',
    category: `Paranormal Arınma • ${item.categoryLabel}`,
    detailedBenefits: `${item.benefits} (Hedef: ${item.cleansingTarget})`,
    description: item.description,
    targetCenter: item.cleansingTarget,
  });

  const isSelected = (id: string) => selectedQueue.some((i) => i.id === id);

  const toggleQueueItem = (item: ParanormalProtocolItem) => {
    const loaded = toLoadedFreq(item);
    setSelectedQueue((prev) =>
      prev.some((x) => x.id === loaded.id)
        ? prev.filter((x) => x.id !== loaded.id)
        : [...prev, loaded]
    );
  };

  const handleLaunchProtocolWithMinutes = (item: ParanormalProtocolItem, minutes: number) => {
    const loaded = toLoadedFreq(item);
    onSelectFrequency({
      name: `${item.title} (${minutes} dk)`,
      type: 'paranormal',
      frequencyHz: item.frequencyHz,
      binauralHz: item.binauralHz,
      durationMinutes: minutes,
      durationSeconds: minutes * 60,
      autoStart: true,
      details: item,
      benefits: loaded.detailedBenefits,
      description: item.description,
      loadedFrequencies: [loaded],
    });
    onClose();
  };

  const handleLoadSelectedQueue = () => {
    if (selectedQueue.length === 0) return;
    const minutes = queueDurationMinutes;
    const combinedNames =
      selectedQueue.length === 1
        ? `${selectedQueue[0].name} (${minutes} dk)`
        : `${selectedQueue[0].name} + ${selectedQueue.length - 1} Arındırma (${minutes} dk)`;
    const combinedBenefits = selectedQueue
      .map((item, idx) => `${idx + 1}. ${item.name} (${item.frequencyHz} Hz): ${item.detailedBenefits}`)
      .join(' | ');

    onSelectFrequency({
      name: combinedNames,
      type: 'paranormal',
      frequencyHz: selectedQueue[0].frequencyHz || 741,
      durationMinutes: minutes,
      durationSeconds: minutes * 60,
      autoStart: true,
      benefits: combinedBenefits,
      description: `${selectedQueue.length} adet paranormal temizlik, yıldız yükseltme ve aura arındırma frekansı (${minutes} dk) yüklenir.`,
      loadedFrequencies: selectedQueue,
    });
    setSelectedQueue([]);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-5xl bg-slate-900 border border-violet-500/40 rounded-3xl shadow-2xl shadow-violet-950/60 overflow-hidden flex flex-col max-h-[92dvh] overflow-x-hidden">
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
            <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/40 text-violet-300 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5 text-violet-400" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm sm:text-lg font-bold text-slate-100 truncate">
                  Paranormal Varlık Temizleme, Yıldız Yükseltme & Aura Arındırma
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 text-[10px] font-bold">
                  Beden • Alan • Aura %100 Arınma
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                Paranormal enerji varlıkları temizleme, yıldız yükseltme, enerji arttırma ve aura temizleme frekansları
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

        {/* Info Banner */}
        <div className="px-4 sm:px-6 pt-3 shrink-0">
          <div className="p-3 rounded-2xl bg-gradient-to-r from-violet-950/60 via-slate-900 to-amber-950/40 border border-violet-500/35 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-violet-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Frekans yüklemesi sonrası tarama bitirildiğinde tespit edilen enerji varlıklarının <strong>bedenden, alandan ve auradan temizlendiği (%0)</strong>, enerji artışı ve yıldız yükseltme yüzdeleri rapora işlenir.
              </span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/35 text-amber-300 text-[10px] font-bold flex items-center gap-1 shrink-0">
              <Star className="w-3 h-3" />
              <span>1-3-5-10-20-30 dk Hazır Terapi</span>
            </span>
          </div>
        </div>

        {/* Search & Category Tabs */}
        <div className="p-3 sm:p-4 bg-slate-950/60 border-b border-slate-800 space-y-3 shrink-0">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Varlık temizleme, yıldız yükseltme, enerji arttırma, aura temizleme veya Hz ara..."
              className="w-full pl-10 pr-16 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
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
            {PARANORMAL_CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setSelectedCategory(cat.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat.key
                    ? 'bg-violet-600 text-white shadow-md shadow-violet-600/30'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Protocol Cards */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-3">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {filteredProtocols.map((item) => {
              const checked = isSelected(item.id);
              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border transition-all space-y-3 ${
                    checked
                      ? 'bg-violet-950/35 border-violet-400/70'
                      : 'bg-slate-950/75 border-slate-800 hover:border-violet-500/45'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className="px-2 py-0.5 rounded-full text-[10px] font-bold border"
                          style={{
                            backgroundColor: `${item.colorHex}20`,
                            borderColor: `${item.colorHex}55`,
                            color: item.colorHex,
                          }}
                        >
                          {item.categoryLabel}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-emerald-300 text-[10px] font-mono font-bold">
                          {item.frequencyHz} Hz • Binaural {item.binauralHz} Hz
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-100">{item.title}</h4>
                      <span className="inline-flex items-center gap-1 text-[10px] text-cyan-300 font-semibold">
                        <Zap className="w-3 h-3" />
                        <span>Temizleme Hedefi: {item.cleansingTarget}</span>
                      </span>
                    </div>

                    <button
                      onClick={() => toggleQueueItem(item)}
                      className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] border transition-all flex items-center gap-1 cursor-pointer shrink-0 ${
                        checked
                          ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                      }`}
                    >
                      {checked ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                      <span>{checked ? 'Seçildi' : 'Ekle'}</span>
                    </button>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-1.5 text-[11px]">
                    <p className="text-slate-300 leading-relaxed">{item.description}</p>
                    <p className="text-emerald-300 leading-relaxed">
                      <strong className="text-emerald-400">Etki & Sonuç:</strong> {item.benefits}
                    </p>
                  </div>

                  {/* 1, 3, 5, 10, 20, 30 Dakikalık Terapi Frekans Süresi Butonları */}
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-violet-400" />
                      <span>Terapi Frekans Süresi Seç & Yükle</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {PARANORMAL_DURATION_MINUTES.map((mins) => (
                        <button
                          key={mins}
                          onClick={() => handleLaunchProtocolWithMinutes(item, mins)}
                          className="px-2.5 py-1.5 rounded-xl bg-violet-600/20 hover:bg-violet-500 text-violet-200 hover:text-white border border-violet-500/40 text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer"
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

        {/* Sticky Multi-Select Footer */}
        <div className="px-4 sm:px-5 py-3.5 bg-slate-950 border-t border-slate-800 space-y-3 shrink-0">
          {selectedQueue.length > 0 && (
            <div className="p-3 rounded-2xl bg-violet-950/40 border border-violet-500/40 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-xs font-bold text-violet-200">
                  <ListChecks className="w-4 h-4 text-violet-400" />
                  <span>Çoklu Paranormal Temizlik Kuyruğu ({selectedQueue.length} adet seçildi)</span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {PARANORMAL_DURATION_MINUTES.map((mins) => (
                    <button
                      key={mins}
                      onClick={() => setQueueDurationMinutes(mins)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                        queueDurationMinutes === mins
                          ? 'bg-violet-500 text-white'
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
                    className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-violet-500 to-emerald-500 hover:from-violet-400 hover:to-emerald-400 text-white font-black text-xs shadow-lg flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Seçilileri Yükle ({selectedQueue.length} • {queueDurationMinutes} dk)</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
                {selectedQueue.map((item) => (
                  <span
                    key={item.id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-violet-500/40 text-[11px] text-slate-200"
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                    <span className="font-semibold truncate max-w-[160px]">{item.name}</span>
                    <span className="font-mono text-violet-300 text-[10px]">{item.frequencyHz} Hz</span>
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
              <Sparkles className="w-3.5 h-3.5 text-violet-400 shrink-0" />
              <span>Çoklu paranormal temizlik frekansları yüklendikten sonra taramayı bitirdiğinizde sonuç raporu açılır.</span>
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
