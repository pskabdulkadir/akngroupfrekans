import { LoadedFrequencyDetail } from '../types';

export function buildDetailedBenefitText(raw: {
  name?: string;
  frequencyHz?: number;
  category?: string;
  details?: any;
  benefits?: string;
  description?: string;
}): string {
  const d = raw.details || {};
  const parts: string[] = [];

  if (raw.benefits && typeof raw.benefits === 'string') {
    parts.push(raw.benefits);
  }
  if (d.benefit && typeof d.benefit === 'string' && !parts.includes(d.benefit)) {
    parts.push(d.benefit);
  }
  if (d.benefits && typeof d.benefits === 'string' && !parts.includes(d.benefits)) {
    parts.push(d.benefits);
  }
  if (d.healingBenefits && typeof d.healingBenefits === 'string' && !parts.includes(d.healingBenefits)) {
    parts.push(d.healingBenefits);
  }
  if (d.spiritualSecret && typeof d.spiritualSecret === 'string') {
    parts.push(`Manevi Hikmet: ${d.spiritualSecret}`);
  }
  if (d.spiritualMeaning && typeof d.spiritualMeaning === 'string') {
    parts.push(`Ruhsal Tesir: ${d.spiritualMeaning}`);
  }
  if (d.meaning && typeof d.meaning === 'string' && !parts.some((p) => p.includes(d.meaning))) {
    parts.push(`Anlam & İçerik: ${d.meaning}`);
  }
  if (d.turkishTranslation && typeof d.turkishTranslation === 'string') {
    parts.push(`Meal: "${d.turkishTranslation}"`);
  }
  if (d.healingTarget && typeof d.healingTarget === 'string') {
    parts.push(`Şifa Hedefi: ${d.healingTarget}`);
  }
  if (d.targetChakra && typeof d.targetChakra === 'string') {
    parts.push(`Hedef Merkez: ${d.targetChakra}`);
  }
  if (d.chakraCorrelation && typeof d.chakraCorrelation === 'string') {
    parts.push(`Çakra & Merkez Uyumu: ${d.chakraCorrelation}`);
  }
  if (d.affirmation && typeof d.affirmation === 'string') {
    parts.push(`Olumlama: ${d.affirmation}`);
  }
  if (d.description && typeof d.description === 'string' && !parts.some((p) => p.includes(d.description))) {
    parts.push(d.description);
  }
  if (raw.description && typeof raw.description === 'string' && !parts.some((p) => p.includes(raw.description))) {
    parts.push(raw.description);
  }
  if (d.effectOnBody && typeof d.effectOnBody === 'string') {
    parts.push(`Fiziksel & Biyo-Alan Etkisi: ${d.effectOnBody}`);
  }
  if (d.mealSummary && typeof d.mealSummary === 'string') {
    parts.push(`Meal & İçerik: ${d.mealSummary}`);
  }
  if (d.cleansingTarget && typeof d.cleansingTarget === 'string') {
    parts.push(`Temizleme Alanı: ${d.cleansingTarget}`);
  }
  if (d.ebjed) {
    parts.push(`Önerilen Ebced / Zikir Adedi: ${d.recommendedCount || d.ebjed}`);
  }
  if (d.makamOrScale) {
    parts.push(`Makam / Ölçek: ${d.makamOrScale}`);
  }

  if (parts.length === 0) {
    const hz = raw.frequencyHz || 528;
    return `${raw.name || `${hz} Hz Frekansı`} titreşimi hücresel biyo-rezonansı dengeler, aurik kalkanı genişletir, stres ve enerji blokajlarını çözerek içsel huzur ve yüksek farkındalık sağlar.`;
  }

  return parts.join(' • ');
}

export function normalizeLoadedFrequencies(
  selection?: {
    name?: string;
    type?: string;
    frequencyHz?: number;
    details?: any;
    benefits?: string;
    description?: string;
    loadedFrequencies?: LoadedFrequencyDetail[];
  } | null
): LoadedFrequencyDetail[] {
  if (!selection) return [];
  if (selection.loadedFrequencies && selection.loadedFrequencies.length > 0) {
    return selection.loadedFrequencies.map((item) => ({
      ...item,
      detailedBenefits:
        item.detailedBenefits ||
        buildDetailedBenefitText({
          name: item.name,
          frequencyHz: item.frequencyHz,
          category: item.category,
          description: item.description,
        }),
    }));
  }

  return [
    {
      name: selection.name || `${selection.frequencyHz || 528} Hz Frekansı`,
      frequencyHz: selection.frequencyHz || 528,
      type: selection.type || 'frequency',
      category:
        selection.type === 'esma'
          ? 'Esma-i Hüsna'
          : selection.type === 'ayet'
          ? 'Şifa Ayeti'
          : selection.type === 'surah' || selection.type === 'dualar'
          ? 'Kur’an-ı Kerim Suresi & Dua Frekansı'
          : selection.type === 'paranormal'
          ? 'Paranormal & Enerji Temizliği'
          : selection.type === 'letaif'
          ? 'Letaif Nurları'
          : selection.type === 'mantra'
          ? 'Çakra & Doğu Mantrası'
          : 'Biyo-Rezonans Frekansı',
      detailedBenefits: buildDetailedBenefitText(selection),
      description: selection.description || selection.details?.description || selection.details?.mealSummary,
      targetCenter:
        selection.details?.cleansingTarget ||
        selection.details?.targetChakra ||
        selection.details?.chakraCorrelation ||
        selection.details?.healingTarget ||
        selection.details?.location,
    },
  ];
}
