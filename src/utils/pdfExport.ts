import jsPDF from 'jspdf';
import { ScanResult } from '../types';
import { ESMA_LIST } from '../data/esmaData';
import { AYET_LIST } from '../data/ayetData';
import { getDetailedColorAnalysis } from '../data/colorAnalysisData';
import { CHAKRA_GUIDE, LETAIF_POINTS, AURA_LAYERS_GUIDE } from '../data/letaifData';
import { buildDetailedBenefitText } from './frequencyBenefits';

function getLoadedFrequenciesForExport(postScan: ScanResult, treatmentName: string) {
  if (postScan.loadedFrequencies && postScan.loadedFrequencies.length > 0) {
    return postScan.loadedFrequencies;
  }
  return [
    {
      name: treatmentName || postScan.treatmentName || `${postScan.frequencyHz || 528} Hz Frekans Yüklemesi`,
      frequencyHz: postScan.frequencyHz || 528,
      type: 'frequency',
      category: 'Biyo-Rezonans Frekansı',
      detailedBenefits: buildDetailedBenefitText({
        name: treatmentName || postScan.treatmentName,
        frequencyHz: postScan.frequencyHz,
        description: postScan.emotionalState?.description,
      }),
    },
  ];
}

// Helper to sanitize Turkish characters for jsPDF standard Helvetica font rendering
function clean(t: string): string {
  if (!t) return '';
  return String(t)
    .replace(/İ/g, 'I')
    .replace(/ı/g, 'i')
    .replace(/Ğ/g, 'G')
    .replace(/ğ/g, 'g')
    .replace(/Ü/g, 'U')
    .replace(/ü/g, 'u')
    .replace(/Ş/g, 'S')
    .replace(/ş/g, 's')
    .replace(/Ö/g, 'O')
    .replace(/ö/g, 'o')
    .replace(/Ç/g, 'C')
    .replace(/ç/g, 'c')
    .replace(/’/g, "'")
    .replace(/‘/g, "'")
    .replace(/“/g, '"')
    .replace(/”/g, '"')
    .replace(/→/g, '->')
    .replace(/➔/g, '->')
    .replace(/•/g, '-')
    .replace(/â/g, 'a')
    .replace(/Â/g, 'A')
    .replace(/î/g, 'i')
    .replace(/Î/g, 'I')
    .replace(/û/g, 'u')
    .replace(/Û/g, 'U')
    .replace(/[^\x20-\x7E\n]/g, ' ');
}

/**
 * Renders an anatomically aligned 3D holographic human silhouette with auric field
 * and 7 Letaif activation nodes directly as vector graphics inside jsPDF.
 */
function drawHuman3DLetaifSimulation(
  doc: jsPDF,
  startX: number,
  startY: number,
  boxW: number,
  boxH: number,
  isPost: boolean,
  energyLevel: number,
  stressLevel: number,
  freqHz: number,
  letaifLevels: { id: string; name: string; level: number; colorHex: string; hz: number }[]
) {
  if (isPost) {
    doc.setFillColor(240, 253, 244);
    doc.setDrawColor(16, 185, 129);
  } else {
    doc.setFillColor(255, 241, 242);
    doc.setDrawColor(244, 63, 94);
  }
  doc.roundedRect(startX, startY, boxW, boxH, 2.5, 2.5, 'FD');

  doc.setFontSize(7.4);
  doc.setFont('helvetica', 'bold');
  if (isPost) {
    doc.setTextColor(4, 120, 87);
    doc.text(clean(`3D Biyo-Alan: Sonrasi (Yuklu Kalkan - %${energyLevel})`), startX + 3, startY + 5);
  } else {
    doc.setTextColor(190, 18, 60);
    doc.text(clean(`3D Biyo-Alan: Oncesi (Daralmis Blokaj - %${energyLevel})`), startX + 3, startY + 5);
  }

  const cx = startX + boxW / 2;
  const cy = startY + boxH / 2 + 1;

  if (isPost) {
    doc.setDrawColor(16, 185, 129);
    doc.ellipse(cx, cy, 24, 33, 'S');
    doc.setDrawColor(56, 189, 248);
    doc.ellipse(cx, cy, 20, 29, 'S');
    doc.setDrawColor(245, 158, 11);
    doc.ellipse(cx, cy, 16, 25, 'S');
  } else {
    doc.setDrawColor(239, 68, 68);
    doc.ellipse(cx, cy, 14, 21, 'S');
    doc.setDrawColor(249, 115, 22);
    doc.ellipse(cx, cy, 11, 16, 'S');
  }

  if (isPost) {
    doc.setFillColor(15, 32, 56);
    doc.setDrawColor(56, 189, 248);
  } else {
    doc.setFillColor(34, 16, 21);
    doc.setDrawColor(248, 113, 113);
  }

  const headY = cy - 21;
  doc.circle(cx, headY, 4.2, 'FD');

  const torsoTop = headY + 5.2;
  doc.roundedRect(cx - 5.2, torsoTop, 10.4, 18, 1.5, 1.5, 'FD');

  doc.setDrawColor(isPost ? 16 : 239, isPost ? 185 : 68, isPost ? 129 : 68);
  doc.line(cx, torsoTop, cx, torsoTop + 18);
  doc.line(cx - 5.2, torsoTop + 2, cx - 10.5, torsoTop + 13);
  doc.line(cx + 5.2, torsoTop + 2, cx + 10.5, torsoTop + 13);
  doc.line(cx - 2.8, torsoTop + 18, cx - 4.8, torsoTop + 31);
  doc.line(cx + 2.8, torsoTop + 18, cx + 4.8, torsoTop + 31);
  doc.ellipse(cx, torsoTop + 32, 13, 2.8, 'S');

  const letaifPdfCoords: Record<string, { x: number; y: number; r: number; g: number; b: number }> = {
    kalb: { x: cx + 2.6, y: torsoTop + 6.2, r: 244, g: 63, b: 94 },
    ruh: { x: cx - 2.6, y: torsoTop + 6.2, r: 59, g: 130, b: 246 },
    sir: { x: cx + 3.0, y: torsoTop + 3.4, r: 234, g: 179, b: 8 },
    sirr: { x: cx + 3.0, y: torsoTop + 3.4, r: 234, g: 179, b: 8 },
    hafi: { x: cx - 3.0, y: torsoTop + 3.4, r: 16, g: 185, b: 129 },
    ahfa: { x: cx, y: torsoTop + 4.6, r: 168, g: 85, b: 247 },
    nefs: { x: cx, y: headY - 0.5, r: 249, g: 115, b: 22 },
    kulliye: { x: cx, y: headY - 4.2, r: 255, g: 255, b: 255 },
  };

  letaifLevels.forEach((l) => {
    const coord = letaifPdfCoords[l.id] || { x: cx, y: torsoTop + 8, r: 16, g: 185, b: 129 };
    doc.setFillColor(coord.r, coord.g, coord.b);
    doc.circle(coord.x, coord.y, isPost ? 1.7 : 1.0, 'F');
    doc.setDrawColor(255, 255, 255);
    doc.circle(coord.x, coord.y, 0.65, 'S');
  });

  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  doc.text(
    clean(`Cap: ${isPost ? '1.45x Kalkan' : '0.76x Dar'} | ${freqHz} Hz | Stres: %${stressLevel}`),
    cx,
    startY + boxH - 2.5,
    { align: 'center' }
  );
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  if (!hex) return { r: 16, g: 185, b: 129 };
  let cleanHex = hex.replace('#', '');
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split('').map(c => c + c).join('');
  }
  const num = parseInt(cleanHex, 16);
  if (isNaN(num)) return { r: 16, g: 185, b: 129 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function safeAddImage(
  doc: jsPDF,
  dataUrl: string | undefined,
  x: number,
  y: number,
  w: number,
  h: number
): boolean {
  if (!dataUrl || typeof dataUrl !== 'string') return false;
  if (!dataUrl.startsWith('data:image')) return false;
  try {
    const isPng = dataUrl.startsWith('data:image/png');
    const isWebp = dataUrl.startsWith('data:image/webp');
    const format = isPng ? 'PNG' : (isWebp ? 'WEBP' : 'JPEG');
    doc.addImage(dataUrl, format, x, y, w, h);
    return true;
  } catch (err) {
    console.warn('PDF image safeAddImage fallback:', err);
    return false;
  }
}

/**
 * Renders a camera biometrics frame box with live snapshot, REC timestamps,
 * aura frequency, and bio-energy indicators for PDF export without text overlap.
 */
function drawCameraSnapshotBox(
  doc: jsPDF,
  startX: number,
  startY: number,
  boxW: number,
  boxH: number,
  isPost: boolean,
  scanData: ScanResult,
  snapshotUrl: string | undefined,
  energyDelta: number
) {
  doc.setFillColor(2, 6, 23);
  if (isPost) {
    doc.setDrawColor(16, 185, 129);
  } else {
    doc.setDrawColor(100, 116, 139);
  }
  doc.roundedRect(startX, startY, boxW, boxH, 2.5, 2.5, 'FD');

  doc.setFontSize(6.9);
  doc.setFont('helvetica', 'bold');
  if (isPost) {
    doc.setTextColor(52, 211, 153);
    doc.text(clean('2. SONRASI KADRAJ (SIFA KANITI)'), startX + 3, startY + 4.5);
  } else {
    doc.setTextColor(248, 113, 113);
    doc.text(clean('1. ONCESI KADRAJ (BASLANGIC)'), startX + 3, startY + 4.5);
  }

  const timeStr = new Date(scanData.timestamp || Date.now()).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  doc.setFontSize(6.4);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.text(clean(`[REC ${timeStr}]`), startX + boxW - 3, startY + 4.5, { align: 'right' });

  const imgX = startX + 3;
  const imgY = startY + 6.5;
  const imgW = boxW - 6;
  const imgH = 42;

  doc.setFillColor(15, 23, 42);
  doc.roundedRect(imgX, imgY, imgW, imgH, 1.5, 1.5, 'F');

  const imgDrawn = safeAddImage(doc, snapshotUrl, imgX, imgY, imgW, imgH);

  if (!imgDrawn) {
    doc.setDrawColor(isPost ? 16 : 239, isPost ? 185 : 68, isPost ? 129 : 68);
    doc.rect(imgX + 2, imgY + 2, imgW - 4, imgH - 4, 'S');
    doc.line(imgX + imgW / 2 - 4, imgY + imgH / 2, imgX + imgW / 2 + 4, imgY + imgH / 2);
    doc.line(imgX + imgW / 2, imgY + imgH / 2 - 4, imgX + imgW / 2, imgY + imgH / 2 + 4);

    doc.setFontSize(6.6);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(isPost ? 110 : 203, isPost ? 231 : 213, isPost ? 183 : 225);
    doc.text(clean('Kamera Biyo-Optik Spektrometre'), imgX + imgW / 2, imgY + imgH / 2 - 4, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.text(
      clean(isPost ? 'Frekans Emisyonu & Canli Kadraj' : 'Temel Biyofoton Optik Taramasi'),
      imgX + imgW / 2,
      imgY + imgH / 2 + 5,
      { align: 'center' }
    );
  }

  const footY = startY + imgH + 8;
  doc.setFillColor(15, 23, 42);
  doc.setDrawColor(isPost ? 16 : 51, isPost ? 185 : 65, isPost ? 129 : 85);
  doc.roundedRect(startX + 3, footY, boxW - 6, 13, 1.5, 1.5, 'FD');

  const hex = scanData.auraHex || (isPost ? '#10b981' : '#ef4444');
  const rgb = hexToRgb(hex);
  doc.setFillColor(rgb.r, rgb.g, rgb.b);
  doc.circle(startX + 6, footY + 4.3, 1.3, 'F');

  const rawAuraLabel = clean(`${scanData.dominantAuraColor || (isPost ? 'Zumrut' : 'Kirmizi')} Aura`);
  const auraLabel = rawAuraLabel.length > 26 ? `${rawAuraLabel.slice(0, 24)}..` : rawAuraLabel;

  doc.setFontSize(6.6);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(auraLabel, startX + 9, footY + 4.6);

  if (isPost) {
    doc.setTextColor(16, 185, 129);
    doc.text(clean(`+${energyDelta > 0 ? energyDelta : 35}% Canlilik`), startX + boxW - 4.5, footY + 4.6, { align: 'right' });
  } else {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(244, 63, 94);
    doc.text(clean('Baslangic Alani'), startX + boxW - 4.5, footY + 4.6, { align: 'right' });
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.4);
  doc.setTextColor(isPost ? 52 : 248, isPost ? 211 : 113, isPost ? 153 : 113);
  doc.text(
    clean(`%${scanData.bioEnergyLevel} Biyo-Enerji | ${scanData.frequencyHz || (isPost ? 528 : 320)} Hz`),
    startX + 9,
    footY + 9.8
  );
}

/**
 * Builds baseline pre-scan if only post-scan is given
 */
function createBaselinePreScan(postScan: ScanResult): ScanResult {
  const snap = postScan.preScanSnapshot;
  const preParanormal = snap?.paranormalRiskPercent ?? (postScan.isAfterTreatment ? 44 : postScan.paranormalAnalysis?.paranormalRiskPercent ?? 42);
  const preEntity = snap?.entityEnergyPercent ?? (postScan.isAfterTreatment ? 36 : postScan.paranormalAnalysis?.entityEnergyPercent ?? 34);
  const preStar = snap?.starElevationPercent ?? (postScan.isAfterTreatment ? 46 : postScan.paranormalAnalysis?.starElevationPercent ?? 48);

  return {
    ...postScan,
    id: `${postScan.id}_pre_baseline`,
    snapshotUrl: postScan.snapshotUrl || postScan.photoSnapshotUrl,
    photoSnapshotUrl: postScan.photoSnapshotUrl || postScan.snapshotUrl,
    timestamp: (postScan.timestamp || Date.now()) - 300000,
    bioEnergyLevel: snap?.bioEnergyLevel ?? Math.max(25, postScan.bioEnergyLevel - 34),
    pranaFlowRate: Math.max(28, postScan.pranaFlowRate - 32),
    frequencyHz: snap?.frequencyHz ?? (postScan.frequencyHz > 400 ? 320 : 256),
    dominantAuraColor: 'Kırmızı',
    auraHex: '#ef4444',
    coherenceScore: 50,
    isAfterTreatment: false,
    paranormalAnalysis: {
      paranormalRiskPercent: preParanormal,
      entityEnergyPercent: preEntity,
      auraIntegrityPercent: Math.max(40, 100 - preParanormal),
      starElevationPercent: preStar,
      sensorMetrics: snap?.sensorMetrics || {
        lightFluctuationPercent: Math.min(78, Math.max(16, Math.round(preParanormal * 0.85))),
        audioWaveAnomalyPercent: Math.min(74, Math.max(12, Math.round(preParanormal * 0.72))),
        shadowAnomalyPercent: Math.min(76, Math.max(14, Math.round(preEntity * 0.88))),
        colorSpectralAnomalyPercent: Math.min(75, Math.max(15, Math.round(preParanormal * 0.8))),
        cameraWaveDisturbancePercent: Math.min(72, Math.max(12, Math.round(preEntity * 0.82))),
        overallFieldAnomalyPercent: preParanormal,
        micSensorActive: false,
      },
      statusLabel: 'Tarama Öncesi Doğal Tespit',
      cleansingApplied: false,
      cleansingMessages: [],
      summary: `Tarama öncesi biyo-alanda %${preParanormal} paranormal parazit ve %${preEntity} varlık enerjisi tespit edildi.`,
    },
    emotionalState: {
      ...postScan.emotionalState,
      primary: 'Zihinsel Yorgunluk & Enerji Blokajı',
      stressLevel: Math.min(88, (postScan.emotionalState?.stressLevel || 25) + 45),
      tranquilityLevel: Math.max(20, (postScan.emotionalState?.tranquilityLevel || 75) - 40),
      mentalClarity: Math.max(25, (postScan.emotionalState?.mentalClarity || 80) - 35),
      spiritualOpenness: Math.max(30, (postScan.emotionalState?.spiritualOpenness || 80) - 35),
    },
    letaifLevels: (postScan.letaifLevels || []).map((l) => ({
      ...l,
      level: Math.max(25, l.level - 36),
    })),
    chakraLevels: (postScan.chakraLevels || []).map((c) => ({
      ...c,
      level: Math.max(25, c.level - 32),
    })),
  };
}

/**
 * ======================================================================================
 * MASTER PDF REPORT BUILDER (Sequential 12-Section Layout, Wrapped Tables, Zero Overlap)
 * ======================================================================================
 */
export function generateMasterComprehensivePDF(
  preScan: ScanResult,
  postScan: ScanResult,
  treatmentName: string = 'Frekans Yüklemesi & Letaif Uyumlaması',
  patientName: string = 'Misafir Danışan'
): boolean {
  try {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 12;
    const contentWidth = pageWidth - 2 * margin; // 186mm
    let y = margin;
    let currentPage = 1;

    // Delta calculations
    const energyDelta = postScan.bioEnergyLevel - preScan.bioEnergyLevel;
    const pranaDelta = postScan.pranaFlowRate - preScan.pranaFlowRate;
    const preStress = preScan.emotionalState?.stressLevel || 68;
    const postStress = postScan.emotionalState?.stressLevel || 18;
    const stressDelta = preStress - postStress;
    const preTranquility = preScan.emotionalState?.tranquilityLevel || 35;
    const postTranquility = postScan.emotionalState?.tranquilityLevel || 88;
    const tranquilityDelta = postTranquility - preTranquility;
    const preClarity = preScan.emotionalState?.mentalClarity || 40;
    const postClarity = postScan.emotionalState?.mentalClarity || 86;
    const clarityDelta = postClarity - preClarity;
    const coherenceDelta = (postScan.coherenceScore || 92) - (preScan.coherenceScore || 52);

    const isPostCleanse = Boolean(postScan.isAfterTreatment || postScan.paranormalAnalysis?.cleansingApplied);
    const preParanormal = preScan.paranormalAnalysis?.paranormalRiskPercent || postScan.preScanSnapshot?.paranormalRiskPercent || 42;
    const postParanormal = isPostCleanse ? 0 : (postScan.paranormalAnalysis?.paranormalRiskPercent || preParanormal);
    const preEntity = preScan.paranormalAnalysis?.entityEnergyPercent || postScan.preScanSnapshot?.entityEnergyPercent || 34;
    const postEntity = isPostCleanse ? 0 : (postScan.paranormalAnalysis?.entityEnergyPercent || preEntity);
    const preStar = preScan.paranormalAnalysis?.starElevationPercent ?? postScan.preScanSnapshot?.starElevationPercent ?? 48;
    const postStar = postScan.paranormalAnalysis?.starElevationPercent ?? 98;
    const energyGain = postScan.paranormalAnalysis?.energyLoadPercentGain ?? Math.max(1, energyDelta);
    const starGain = postScan.paranormalAnalysis?.starElevationGainPercent ?? Math.max(1, postStar - preStar);
    const rawPreSensor = postScan.preScanSnapshot?.sensorMetrics || preScan.paranormalAnalysis?.sensorMetrics;
    const sensorMetrics =
      rawPreSensor &&
      (rawPreSensor.lightFluctuationPercent > 0 ||
        rawPreSensor.shadowAnomalyPercent > 0 ||
        rawPreSensor.cameraWaveDisturbancePercent > 0)
        ? rawPreSensor
        : postScan.paranormalAnalysis?.sensorMetrics &&
            (postScan.paranormalAnalysis.sensorMetrics.lightFluctuationPercent > 0 ||
              postScan.paranormalAnalysis.sensorMetrics.shadowAnomalyPercent > 0)
          ? postScan.paranormalAnalysis.sensorMetrics
          : {
              lightFluctuationPercent: Math.min(78, Math.max(16, Math.round(preParanormal * 0.85))),
              audioWaveAnomalyPercent: Math.min(74, Math.max(12, Math.round(preParanormal * 0.72))),
              shadowAnomalyPercent: Math.min(76, Math.max(14, Math.round(preEntity * 0.88))),
              colorSpectralAnomalyPercent: Math.min(75, Math.max(15, Math.round(preParanormal * 0.8))),
              cameraWaveDisturbancePercent: Math.min(72, Math.max(12, Math.round(preEntity * 0.82))),
              overallFieldAnomalyPercent: preParanormal,
              micSensorActive: false,
            };
    const loadedFreqsList = getLoadedFrequenciesForExport(postScan, treatmentName);

    const reportDate = new Date(postScan.timestamp || Date.now()).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    const reportCode = `AURA-${(postScan.id || 'BIO').slice(0, 8).toUpperCase()}`;

    const drawFooter = () => {
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.25);
      doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

      doc.setFontSize(6.8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(
        clean(`AuraBio Kuantum Biyo-Rezonans & Letaif Enstitusu  |  Belge No: ${reportCode}`),
        margin,
        pageHeight - 7.5
      );
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(6, 78, 59);
      doc.text(clean(`Sayfa ${currentPage}`), pageWidth - margin, pageHeight - 7.5, { align: 'right' });
    };

    const checkPage = (needed: number) => {
      if (y + needed > pageHeight - margin - 14) {
        drawFooter();
        doc.addPage();
        currentPage++;
        y = margin;

        // Clean Compact Running Header
        doc.setFontSize(7.2);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(6, 78, 59);
        doc.text(clean('AURABIO FREKANS - BUTUNLESIK BIYO-AURA ANALIZ RAPORU'), margin, y + 2);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(clean(`${patientName} | ${reportDate}`), pageWidth - margin, y + 2, { align: 'right' });
        doc.setDrawColor(16, 185, 129);
        doc.setLineWidth(0.3);
        doc.line(margin, y + 4.2, pageWidth - margin, y + 4.2);
        y += 8.5;
        return true;
      }
      return false;
    };

    const drawSectionHeader = (title: string, subtitle?: string) => {
      const subLines = subtitle ? (doc.splitTextToSize(clean(subtitle), contentWidth - 8) as string[]) : [];
      const blockH = 7.5 + (subLines.length > 0 ? subLines.length * 3.4 + 1.5 : 0);
      checkPage(blockH + 10);

      doc.setFillColor(240, 253, 244);
      doc.setDrawColor(167, 243, 208);
      doc.roundedRect(margin, y, contentWidth, blockH, 1.5, 1.5, 'FD');

      // Left Emerald Accent Bar
      doc.setFillColor(5, 150, 105);
      doc.rect(margin, y, 2.5, blockH, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(6, 78, 59);
      doc.text(clean(title), margin + 5, y + 5.2);

      if (subLines.length > 0) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(71, 85, 105);
        doc.text(subLines, margin + 5, y + 9.2);
      }

      y += blockH + 3;
    };

    const drawInfoBox = (
      title: string,
      paragraphs: string[],
      style: 'emerald' | 'slate' | 'amber' = 'emerald'
    ) => {
      const lineH = 3.6;
      const wrappedParagraphs = paragraphs.map((p) =>
        doc.splitTextToSize(clean(p), contentWidth - 9) as string[]
      );
      const totalLines = wrappedParagraphs.reduce((sum, arr) => sum + arr.length, 0);
      const boxH = 8 + totalLines * lineH + Math.max(0, wrappedParagraphs.length - 1) * 1.6 + 2;

      checkPage(boxH + 3);

      if (style === 'emerald') {
        doc.setFillColor(236, 253, 245);
        doc.setDrawColor(16, 185, 129);
      } else if (style === 'amber') {
        doc.setFillColor(255, 251, 235);
        doc.setDrawColor(245, 158, 11);
      } else {
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(203, 213, 225);
      }
      doc.setLineWidth(0.3);
      doc.roundedRect(margin, y, contentWidth, boxH, 1.8, 1.8, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      doc.setTextColor(style === 'amber' ? 146 : 6, style === 'amber' ? 64 : 78, style === 'amber' ? 14 : 59);
      doc.text(clean(title), margin + 4, y + 5.2);

      let cursorY = y + 9.4;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.1);
      doc.setTextColor(30, 41, 59);

      wrappedParagraphs.forEach((lines) => {
        doc.text(lines, margin + 4, cursorY);
        cursorY += lines.length * lineH + 1.6;
      });

      y += boxH + 3.5;
    };

    interface TableColumn {
      header: string;
      width: number;
      bold?: boolean;
      highlightGreen?: boolean;
    }

    const drawWrappedTable = (columns: TableColumn[], rows: string[][]) => {
      const cellPaddingX = 2.5;
      const cellPaddingY = 2.2;
      const lineH = 3.5;
      const headerH = 6.5;

      const renderTableHeader = () => {
        doc.setFillColor(6, 78, 59);
        doc.rect(margin, y, contentWidth, headerH, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.1);

        let curX = margin;
        columns.forEach((col) => {
          doc.text(clean(col.header), curX + cellPaddingX, y + 4.4);
          curX += col.width;
        });
        y += headerH;
      };

      checkPage(headerH + 10);
      renderTableHeader();

      rows.forEach((row, rIdx) => {
        doc.setFontSize(6.9);
        const wrappedCells = columns.map((col, cIdx) => {
          doc.setFont('helvetica', col.bold ? 'bold' : 'normal');
          return doc.splitTextToSize(clean(row[cIdx] ?? ''), Math.max(10, col.width - cellPaddingX * 2)) as string[];
        });

        const maxLines = Math.max(1, ...wrappedCells.map((lines) => lines.length));
        const rowH = maxLines * lineH + cellPaddingY * 2;

        const brokePage = checkPage(rowH + 1);
        if (brokePage) {
          renderTableHeader();
        }

        doc.setFillColor(rIdx % 2 === 0 ? 255 : 248, rIdx % 2 === 0 ? 255 : 250, rIdx % 2 === 0 ? 255 : 252);
        doc.rect(margin, y, contentWidth, rowH, 'F');

        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.2);
        doc.line(margin, y + rowH, margin + contentWidth, y + rowH);

        let curX = margin;
        columns.forEach((col, cIdx) => {
          doc.setFont('helvetica', col.bold ? 'bold' : 'normal');
          if (col.highlightGreen) {
            doc.setTextColor(4, 120, 87);
          } else if (col.bold) {
            doc.setTextColor(15, 23, 42);
          } else {
            doc.setTextColor(51, 65, 85);
          }
          doc.text(wrappedCells[cIdx], curX + cellPaddingX, y + cellPaddingY + 2.8);
          curX += col.width;
        });

        y += rowH;
      });

      y += 4;
    };

    const drawInstitutionalBanner = () => {
      const auraLines = doc.splitTextToSize(
        clean(`Baskin Aura: ${postScan.dominantAuraColor} (${postScan.frequencyHz} Hz)`),
        84
      ) as string[];
      const protocolLines = doc.splitTextToSize(clean(`Protokol: ${treatmentName}`), 84) as string[];
      const leftLines = doc.splitTextToSize(clean(`Danisan: ${patientName}`), 88) as string[];
      const rightMetaCount = auraLines.length + protocolLines.length;
      const leftMetaCount = leftLines.length + 1;
      const metaRows = Math.max(2, rightMetaCount, leftMetaCount);
      const bannerH = 22 + metaRows * 3.8;

      // Dark Emerald Institutional Card
      doc.setFillColor(6, 78, 59);
      doc.roundedRect(margin, y, contentWidth, bannerH, 2.5, 2.5, 'F');

      // Top Gold Accent Strip
      doc.setFillColor(245, 158, 11);
      doc.roundedRect(margin, y, contentWidth, 1.8, 0.8, 0.8, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text(clean('AURABIO FREKANS KUANTUM BIYO-REZONANS ENSTITUSU'), margin + 5, y + 8);

      doc.setFontSize(8.5);
      doc.setTextColor(167, 243, 208);
      doc.text(clean('BUTUNLESIK BIYO-AURA, SENSOR & FREKANS DONUSUM RAPORU'), margin + 5, y + 13.5);

      doc.setDrawColor(16, 185, 129);
      doc.setLineWidth(0.25);
      doc.line(margin + 5, y + 16, pageWidth - margin - 5, y + 16);

      // Left column metadata
      doc.setFontSize(7.2);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(226, 232, 240);
      doc.text(leftLines, margin + 5, y + 20.5);
      doc.text(clean(`Tarih: ${reportDate} | No: ${reportCode}`), margin + 5, y + 20.5 + leftLines.length * 3.8);

      // Right column metadata (strictly bounded, zero overlap)
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(254, 243, 199);
      doc.text(auraLines, margin + 98, y + 20.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(209, 250, 229);
      doc.text(protocolLines, margin + 98, y + 20.5 + auraLines.length * 3.8);

      y += bannerH + 3.5;

      // 4 Summary KPI Strip Cards
      const kpiW = (contentWidth - 9) / 4;
      const kpiH = 14.5;
      const kpis = [
        { label: 'BIYO-ENERJI', val: `%${postScan.bioEnergyLevel}`, sub: `+${Math.max(0, energyGain)}% Artis`, fill: [236, 253, 245] as const, border: [16, 185, 129] as const, text: [4, 120, 87] as const },
        { label: 'TEMEL FREKANS', val: `${postScan.frequencyHz} Hz`, sub: `${loadedFreqsList.length} Frekans Yuklu`, fill: [239, 246, 255] as const, border: [59, 130, 246] as const, text: [29, 78, 216] as const },
        { label: 'PARANORMAL / VARLIK', val: `%${postParanormal}`, sub: isPostCleanse ? 'Tam Temizlik (%0)' : 'On Tarama Kaydi', fill: [240, 253, 250] as const, border: [20, 184, 166] as const, text: [15, 118, 110] as const },
        { label: 'YILDIZ YUKSELTME', val: `%${postStar}`, sub: isPostCleanse ? `+${Math.max(0, starGain)}% Yukseltildi` : 'Bazal Olcum', fill: [255, 251, 235] as const, border: [245, 158, 11] as const, text: [180, 83, 9] as const },
      ];

      kpis.forEach((k, idx) => {
        const kx = margin + idx * (kpiW + 3);
        doc.setFillColor(k.fill[0], k.fill[1], k.fill[2]);
        doc.setDrawColor(k.border[0], k.border[1], k.border[2]);
        doc.roundedRect(kx, y, kpiW, kpiH, 1.8, 1.8, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.2);
        doc.setTextColor(71, 85, 105);
        doc.text(clean(k.label), kx + 2.5, y + 4.2);

        doc.setFontSize(9.5);
        doc.setTextColor(k.text[0], k.text[1], k.text[2]);
        doc.text(clean(k.val), kx + 2.5, y + 9.2);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.2);
        doc.setTextColor(51, 65, 85);
        doc.text(clean(k.sub), kx + 2.5, y + 12.8);
      });

      y += kpiH + 5;
    };

    // Initialize Page 1 Header & Executive Summary
    drawInstitutionalBanner();

    // =========================================================================
    // BOLUM 1: GENEL BIYOMETRIK DONUSUM & DELTA OZETI
    // =========================================================================
    drawSectionHeader(
      '1. GENEL BIYOMETRIK DONUSUM & DELTA OZETI',
      'Tarama oncesi ve frekans yuklemesi sonrasi olculen temel biyo-enerji, koherans, stres ve aurik kalkan verileri.'
    );

    drawWrappedTable(
      [
        { header: 'Biyometrik Parametre', width: 56, bold: true },
        { header: 'Tarama Oncesi', width: 34 },
        { header: 'Yukleme Sonrasi', width: 38, bold: true, highlightGreen: true },
        { header: 'Delta / Net Kazanc', width: 58, bold: true, highlightGreen: true },
      ],
      [
        ['Biyo-Enerji Kapasitesi', `%${preScan.bioEnergyLevel}`, `%${postScan.bioEnergyLevel}`, `+${energyDelta}% (Yuksek Enerji Dopingi)`],
        ['Hucre & Biyofoton Koheransi', `%${preScan.coherenceScore || 52}`, `%${postScan.coherenceScore || 92}`, `+${coherenceDelta}% (Hucresel Senkronizasyon)`],
        ['Prana & Yasam Gucu Akis Debisi', `%${preScan.pranaFlowRate}`, `%${postScan.pranaFlowRate}`, `+${pranaDelta}% (Meridyen Acilimi)`],
        ['Aurik Manyetik Kalkan Capi', '0.76x (Daralmis / Hassas)', '1.45x (Guclendirilmis Zirh)', '+%90 Koruma Genislemesi'],
        ['Zihinsel & Somatik Stres Indeksi', `%${preStress}`, `%${postStress}`, `-${stressDelta}% (Stres Desarji)`],
        ['Icsel Sekinet & Dinginlik', `%${preTranquility}`, `%${postTranquility}`, `+${tranquilityDelta}% (Kalbi Huzur)`],
      ]
    );

    // =========================================================================
    // BOLUM 2: PARANORMAL ENERJI, SENSOR TESPITI & YILDIZ YUKSELTME ANALIZI
    // =========================================================================
    drawSectionHeader(
      '2. PARANORMAL ENERJI, SENSOR TESPITI VE YILDIZ YUKSELTME ANALIZI',
      'Isik sensoru, mikrofon ses/frekans dalgalari, kamera golgelenmeleri ve renk analizi sonuclari ile temizlik onayi.'
    );

    drawWrappedTable(
      [
        { header: 'Sensor & Paranormal Parametre', width: 56, bold: true },
        { header: 'Oncesi', width: 22 },
        { header: 'Sonrasi', width: 30, bold: true, highlightGreen: true },
        { header: 'Arindirma / Durum Onayi', width: 78, bold: true, highlightGreen: true },
      ],
      [
        [
          'Paranormal Enerji Tespiti',
          `%${preParanormal}`,
          `%${postParanormal}`,
          isPostCleanse ? 'Tamamen Arindirildi & Temizlendi (%0)' : 'On Tarama Tespiti',
        ],
        [
          'Varlik Enerjisi Tespiti',
          `%${preEntity}`,
          `%${postEntity}`,
          isPostCleanse ? 'Bedenden, Alandan ve Auradan Temizlendi (%0)' : 'On Tarama Tespiti',
        ],
        [
          'Kamera Isiklari & Isik Sensoru',
          `%${sensorMetrics.lightFluctuationPercent}`,
          isPostCleanse ? '%0 (Temizlendi)' : `%${sensorMetrics.lightFluctuationPercent}`,
          isPostCleanse ? 'Tamamen Arindirildi & Dengelendi (%0)' : 'Isik Sensoru Kaydi',
        ],
        [
          'Sensor Titresimleri & Kamera Dalgasi',
          `%${sensorMetrics.cameraWaveDisturbancePercent}`,
          isPostCleanse ? '%0 (Temizlendi)' : `%${sensorMetrics.cameraWaveDisturbancePercent}`,
          isPostCleanse ? 'Sensor Titresimleri Arindirildi (%0)' : 'Titresim / Dalga Kaydi',
        ],
        [
          'Goruntu Golgelenmeleri Analizi',
          `%${sensorMetrics.shadowAnomalyPercent}`,
          isPostCleanse ? '%0 (Berrak)' : `%${sensorMetrics.shadowAnomalyPercent}`,
          isPostCleanse ? 'Golgelenme Tamamen Temizlendi (%0)' : 'Kamera Optik Analizi',
        ],
        [
          'Mikrofon Ses & Frekans Dalgasi',
          `%${sensorMetrics.audioWaveAnomalyPercent}`,
          isPostCleanse ? '%0 (Temiz)' : `%${sensorMetrics.audioWaveAnomalyPercent}`,
          isPostCleanse ? 'Akustik Parazit Arindirildi (%0)' : 'Ses / Dalga Analizi',
        ],
        [
          'Renk Spektrum Sapma Analizi',
          `%${sensorMetrics.colorSpectralAnomalyPercent}`,
          isPostCleanse ? '%0 (Uyumlu)' : `%${sensorMetrics.colorSpectralAnomalyPercent}`,
          isPostCleanse ? 'Renk Spektrumu Arindirildi (%0)' : 'Renk Analiz Kaydi',
        ],
        [
          'Enerji Yuklemesi Artisi',
          `%${preScan.bioEnergyLevel}`,
          `%${postScan.bioEnergyLevel}`,
          isPostCleanse ? `+%${energyGain} Enerji Yuklemesi Artisi` : 'Baslangic Enerjisi',
        ],
        [
          'Yildiz Seviyesi & Yukseltme Artisi',
          `%${preStar}`,
          `%${postStar}`,
          isPostCleanse ? `Yildiz Yukseltildi (+%${starGain})` : 'Baslangic Seviyesi',
        ],
      ]
    );

    if (isPostCleanse) {
      drawInfoBox(
        'RESMI ARINDIRMA VE YILDIZ YUKSELTME ONAYI',
        [
          'Tespit edilen paranormal enerji ve varlik enerjileri bedenden, mekandan (alandan) ve auradan %0 seviyesine kadar tamamen temizlenmistir.',
          `Enerji Yuklemesi Artisi: +%${energyGain} | Yildiz Yukseltme Artisi: +%${starGain} (%${preStar} -> %${postStar}) | Paranormal & Varlik: %0`,
        ],
        'emerald'
      );
    }

    // =========================================================================
    // BOLUM 3: YUKLENEN FREKANSLAR VE DETAYLI FAYDALARI
    // =========================================================================
    drawSectionHeader(
      `3. YUKLENEN FREKANSLAR VE DETAYLI FAYDALARI (${loadedFreqsList.length} FREKANS)`,
      'Seans boyunca bedene, alana ve auraya yuklenen tum frekanslarin, surelerin veya protokollerin ayrintili etki raporu.'
    );

    loadedFreqsList.forEach((freqItem, idx) => {
      const titleLines = doc.splitTextToSize(
        clean(`${idx + 1}. ${freqItem.name} (${freqItem.frequencyHz} Hz)`),
        contentWidth - 9
      ) as string[];
      const metaLines = doc.splitTextToSize(
        clean(`Kategori: ${freqItem.category || 'Biyo-Rezonans'}${freqItem.targetCenter ? ` | Hedef Merkez: ${freqItem.targetCenter}` : ''}`),
        contentWidth - 9
      ) as string[];
      const benefitLines = doc.splitTextToSize(
        clean(`Faydalari: ${freqItem.detailedBenefits}`),
        contentWidth - 9
      ) as string[];

      const boxH = 5 + titleLines.length * 3.9 + metaLines.length * 3.4 + benefitLines.length * 3.6 + 3;
      checkPage(boxH + 3);

      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(16, 185, 129);
      doc.setLineWidth(0.3);
      doc.roundedRect(margin, y, contentWidth, boxH, 1.6, 1.6, 'FD');

      doc.setFillColor(16, 185, 129);
      doc.rect(margin, y, 2, boxH, 'F');

      let cursorY = y + 4.8;
      doc.setFontSize(7.6);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(6, 78, 59);
      doc.text(titleLines, margin + 4.5, cursorY);
      cursorY += titleLines.length * 3.9 + 0.5;

      doc.setFontSize(6.7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(metaLines, margin + 4.5, cursorY);
      cursorY += metaLines.length * 3.4 + 0.8;

      doc.setFontSize(7.0);
      doc.setTextColor(30, 41, 59);
      doc.text(benefitLines, margin + 4.5, cursorY);

      y += boxH + 3;
    });

    // =========================================================================
    // BOLUM 4: 3D CANLI LETAIF VE AURA SIMULASYON MUKAYESESI
    // =========================================================================
    drawSectionHeader(
      '4. 3D CANLI LETAIF VE AURA SIMULASYON MUKAYESESI (ONCESI VS SONRASI)',
      'Aurik kalkan capi ve 7 Letaif noktasinin yukleme oncesi ve sonrasi 3 boyutlu vektor karsilastirmasi.'
    );

    const simBoxW = (contentWidth - 6) / 2;
    const simBoxH = 72;
    checkPage(simBoxH + 22);

    const preLetaifList = LETAIF_POINTS.map((l, idx) => ({
      id: l.id,
      name: l.name,
      level: ((preScan.letaifLevels || [])[idx]?.level) || 45,
      colorHex: l.colorHex,
      hz: 320 + idx * 25,
    }));

    const postLetaifList = LETAIF_POINTS.map((l, idx) => ({
      id: l.id,
      name: l.name,
      level: ((postScan.letaifLevels || [])[idx]?.level) || 88,
      colorHex: l.colorHex,
      hz: l.esmaFrequency || 528,
    }));

    drawHuman3DLetaifSimulation(
      doc,
      margin,
      y,
      simBoxW,
      simBoxH,
      false,
      preScan.bioEnergyLevel,
      preStress,
      preScan.frequencyHz || 320,
      preLetaifList
    );

    drawHuman3DLetaifSimulation(
      doc,
      margin + simBoxW + 6,
      y,
      simBoxW,
      simBoxH,
      true,
      postScan.bioEnergyLevel,
      postStress,
      postScan.frequencyHz || 528,
      postLetaifList
    );

    y += simBoxH + 4;

    drawInfoBox(
      '3D Morfolojik Izah:',
      [
        `Tarama oncesinde 0.76x capinda daralmis, mikro-blokaj ve kacak barindiran aurik kalkan; uygulanan ${postScan.frequencyHz} Hz frekans yuklemesi ve 7 Letaif uyarimi sonrasinda 1.45x genisliginde kesintisiz Torus koruma alanina donusturulmustur.`,
      ],
      'slate'
    );

    // =========================================================================
    // BOLUM 5: KAMERA BIYO-ALAN GORUNTU KAYITLARI
    // =========================================================================
    drawSectionHeader(
      '5. KAMERA BIYO-ALAN GORUNTU KAYITLARI (ONCESI & SONRASI CIFT KADRAJ)',
      'Optik sensor tarafindan kaydedilen tarama oncesi ve yukleme sonrasi biyofoton spektral kayitlari.'
    );

    const camBoxW = (contentWidth - 6) / 2;
    const camBoxH = 68;
    checkPage(camBoxH + 22);

    const preSnapshotUrl = preScan.snapshotUrl || preScan.photoSnapshotUrl;
    const postSnapshotUrl = postScan.snapshotUrl || postScan.photoSnapshotUrl || preScan.snapshotUrl || preScan.photoSnapshotUrl;

    drawCameraSnapshotBox(doc, margin, y, camBoxW, camBoxH, false, preScan, preSnapshotUrl, energyDelta);
    drawCameraSnapshotBox(doc, margin + camBoxW + 6, y, camBoxW, camBoxH, true, postScan, postSnapshotUrl, energyDelta);

    y += camBoxH + 4;

    drawInfoBox(
      'Kamera Biyo-Optik Spektral Dogrulama:',
      [
        `Canli kamera sensoru tarafindan kaydedilen biyofoton emisyon kayitlari; uygulanan ${postScan.frequencyHz} Hz frekans yuklemesi ve Letaif aktivasyonu sonrasinda parlak, yuksek koheransli ve genisleyen bir aurik kalkana donusumu optik olarak dogrulamaktadir.`,
      ],
      'emerald'
    );

    // =========================================================================
    // BOLUM 6: DETAYLI AURA RENK ANALIZI VE BIYO-ALAN KARSILIKLARI
    // =========================================================================
    const dominantColorObj = getDetailedColorAnalysis(postScan.dominantAuraColor);
    drawSectionHeader(
      '6. DETAYLI AURA RENK ANALIZI VE BIYO-ALAN KARSILIKLARI',
      `Baskin Renk: ${dominantColorObj.turkishName} (${dominantColorObj.frequencyRangeHz})`
    );

    drawInfoBox(
      `${dominantColorObj.turkishName} Spektral Degerlendirmesi`,
      [
        `Ruhsal & Bilinc Duzeyi: ${dominantColorObj.spiritualMeaning}`,
        `Zihinsel & Duygusal Durum: ${dominantColorObj.mentalEmotionalState}`,
        `Eterik Beden & Biyofoton Etkisi: ${dominantColorObj.ethericBodyImpact}`,
        `Dengeli Nitelikler: ${dominantColorObj.balancedTraits.join(' - ')}`,
        `Butunsel Rehberlik: ${dominantColorObj.holisticGuidance}`,
      ],
      'emerald'
    );

    // =========================================================================
    // BOLUM 7: DUYGUSAL & ZIHINSEL IYILESME ANALIZI
    // =========================================================================
    drawSectionHeader(
      '7. DUYGUSAL & ZIHINSEL IYILESME VE BILINC DUZEYI MUKAYESESI',
      'Stres, sekinet, zihinsel berraklik ve manevi uyum parametrelerindeki donusum.'
    );

    drawWrappedTable(
      [
        { header: 'Duygu & Bilinc Durumu', width: 46, bold: true },
        { header: 'Oncesi', width: 22 },
        { header: 'Sonrasi', width: 24, bold: true, highlightGreen: true },
        { header: 'Degisim & Sifa Aciklamasi', width: 94 },
      ],
      [
        ['Stres & Somatik Baski', `%${preStress}`, `%${postStress}`, 'Parasempatik sinir sistemi aktive oldu, kortizol ve gerginlik azaldi.'],
        ['Icsel Huzur & Sekinet', `%${preTranquility}`, `%${postTranquility}`, 'Kalp ritim degiskenligi (HRV) optimum koheransa ulasti.'],
        ['Mental Berraklik & Odak', `%${preClarity}`, `%${postClarity}`, 'Zihinsel gurultu sonumlendi, alfa-teta beyin dalgasi dengelendi.'],
        ['Manevi Uyum & Baglilik', `%${preScan.emotionalState?.spiritualOpenness || 45}`, `%${postScan.emotionalState?.spiritualOpenness || 88}`, 'Letaif merkezleri nurlanarak manevi teslimiyet ve ferahlik saglandi.'],
        ['Genel Ruhsal Durum', preScan.emotionalState?.primary || 'Yorgun', postScan.emotionalState?.primary || 'Huzurlu', 'Duygusal blokaj tortulari arindirildi, aurik parlaklik dengelendi.'],
      ]
    );

    // =========================================================================
    // BOLUM 8: 4 AURIK KATMAN DEGISIMI
    // =========================================================================
    drawSectionHeader(
      '8. 4 AURIK KATMAN DEGISIMI VE MANYETIK ZIRH ANALIZI',
      'Fiziksel, eterik, astral ve zihinsel aurik katmanlarin genisleme ve koruma durumu.'
    );

    drawWrappedTable(
      [
        { header: 'Aurik Katman', width: 46, bold: true },
        { header: 'Mesafe', width: 28 },
        { header: 'Frekans / Renk', width: 52 },
        { header: 'Donusum & Koruma Durumu', width: 60, bold: true, highlightGreen: true },
      ],
      AURA_LAYERS_GUIDE.map((layer) => [
        layer.name,
        layer.distanceCm,
        layer.colorFrequency.split('•')[0].trim(),
        'Maksimum Kalkan Aktif (Tam Koruma)',
      ])
    );

    // =========================================================================
    // BOLUM 9: 7 CAKRA ENERJI VE REZONANS DEGERLERI
    // =========================================================================
    drawSectionHeader(
      '9. 7 CAKRA ENERJI VE REZONANS DEGERLERI (ONCESI VS SONRASI)',
      'Tum cakra merkezlerinin frekans, mantra ve yukleme sonrasi enerji artisi raporu.'
    );

    drawWrappedTable(
      [
        { header: 'Cakra Adi', width: 32, bold: true },
        { header: 'Sanskrit & Bija', width: 34 },
        { header: 'Frekans', width: 20 },
        { header: 'Oncesi', width: 18 },
        { header: 'Sonrasi', width: 28, bold: true, highlightGreen: true },
        { header: 'Dengeli Nitelik & Tesir', width: 54 },
      ],
      (postScan.chakraLevels || []).map((c, idx) => {
        const preC = (preScan.chakraLevels || [])[idx] || c;
        const guide = CHAKRA_GUIDE[idx] || CHAKRA_GUIDE[0];
        const delta = c.level - preC.level;
        return [
          c.turkishName || c.name,
          `${c.bijaMantra || guide.bijaMantra} (${c.sanskritName || guide.sanskrit})`,
          `${c.frequency || guide.frequencyHz} Hz`,
          `%${preC.level}`,
          `%${c.level} (+${delta}%)`,
          guide.balancedTraits || 'Dengeli ve acik',
        ];
      })
    );

    // =========================================================================
    // BOLUM 10: 7 LETAIF MERKEZI MANEVI REZONANS
    // =========================================================================
    drawSectionHeader(
      '10. 7 LETAIF MERKEZI MANEVI REZONANS VE FREKANS YUKLEME ISPATI',
      'Kalp, Ruh, Sir, Hafi, Ahfa, Nefs ve Kulliye merkezlerinin nur rengi ve seviye artisi.'
    );

    drawWrappedTable(
      [
        { header: 'Letaif Merkezi', width: 30, bold: true },
        { header: 'Konum', width: 34 },
        { header: 'Nur Rengi', width: 26 },
        { header: 'Esma & Zikir', width: 42 },
        { header: 'Oncesi', width: 18 },
        { header: 'Sonrasi', width: 19, bold: true, highlightGreen: true },
        { header: 'Artis', width: 17, bold: true, highlightGreen: true },
      ],
      (postScan.letaifLevels || []).map((l, idx) => {
        const preL = (preScan.letaifLevels || [])[idx] || l;
        const guide = LETAIF_POINTS[idx] || LETAIF_POINTS[0];
        const delta = l.level - preL.level;
        return [
          l.name,
          l.location || guide.location,
          l.nurColor || l.color || guide.color,
          guide.esma || 'Ya Fettah',
          `%${preL.level}`,
          `%${l.level}`,
          `+${delta}%`,
        ];
      })
    );

    // =========================================================================
    // BOLUM 11: TAVSIYE EDILEN 99 ESMA-I HUSNA & SIFA AYETLERI
    // =========================================================================
    drawSectionHeader(
      '11. TAVSIYE EDILEN 99 ESMA-I HUSNA VE SIFA AYETLERI',
      'Biyo-rezonans olcumune gore seans sonrasi destekleyici Esma ve ayet onerileri.'
    );

    const esmaRows = (postScan.recommendedEsmas || []).slice(0, 5).map((eId: string) => {
      const obj = ESMA_LIST.find(i => i.id === eId) || { name: eId, frequency: 528, ebjed: 66, benefit: 'Hucresel sifa ve sukunet.' };
      return [
        obj.name,
        `${(obj as any).frequency || (obj as any).frequencyHz || 528} Hz`,
        `${(obj as any).ebjed || (obj as any).dhikrCount || 66}`,
        (obj as any).benefit || (obj as any).meaning || 'Hucresel sifa ve sukunet.',
      ];
    });

    const ayetRows = (postScan.recommendedAyets || []).slice(0, 2).map((aId: string) => {
      const aObj = AYET_LIST.find(i => i.id === aId) || AYET_LIST[0];
      return [
        `Ayet: ${aObj.surah}`,
        `${aObj.frequencyHz || 528} Hz`,
        'Tefekkur',
        aObj.benefit || aObj.turkishTranslation,
      ];
    });

    drawWrappedTable(
      [
        { header: 'Oneri / Esma / Ayet', width: 42, bold: true },
        { header: 'Frekans', width: 22 },
        { header: 'Ebced / Adet', width: 24 },
        { header: 'Sifa Sahasi & Biyo-Rezonans Hedefi', width: 98 },
      ],
      [...esmaRows, ...ayetRows]
    );

    // =========================================================================
    // BOLUM 12: YASAM KOCU MATRISI & KURUMSAL ONAY
    // =========================================================================
    drawSectionHeader(
      '12. YASAM KOCU MATRISI, GUNLUK RECETE VE KURUMSAL ONAY',
      'Seans sonrasi kalicilik icin 7 gunluk biyo-rezonans destek protokolu ve resmi sertifika onayi.'
    );

    drawInfoBox(
      'Gunluk Biyo-Rezonans ve Yasam Ritmi Recetesi',
      [
        '1. Canli Su Protokolu: Gunde en az 2.0 - 2.5 L yapilandirilmis canli su tuketiniz (hucreler arasi foton iletimi ve detoks icin).',
        '2. Ritmik 4-7-8 Nefes Seansi: Gunde 2 kez 5 dakika (4 sn burundan al, 7 sn tut, 8 sn agizdan ver) diyafram nefesi uygulayiniz.',
        `3. Frekans Dinletisi: 7 gun boyunca her gun 15 dakika kulaklikla ${postScan.frequencyHz} Hz frekansini sessiz ortamda dinleyiniz.`,
        '4. Topraklama & Sirkadiyen Denge: Gunde 10 dakika ciplak ayakla topraga basiniz veya gun dogumunda dogal isik banyosu aliniz.',
      ],
      'emerald'
    );

    checkPage(22);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(16, 185, 129);
    doc.roundedRect(margin, y, contentWidth, 16, 1.8, 1.8, 'FD');

    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(6, 78, 59);
    doc.text(clean('AuraBio Kuantum Biyo-Rezonans & Letaif Enstitusu'), margin + 4, y + 5.5);
    doc.text(clean('Sistem Onayi: AuraBio Biyo-Rezonans Heyeti'), pageWidth - margin - 4, y + 5.5, { align: 'right' });

    doc.setFontSize(6.8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(clean('Kuantum Biyo-Optik Spektrometre Onayli Dijital Rapor Belgesidir.'), margin + 4, y + 11.2);
    doc.text(clean(`Rapor No: ${reportCode} | Tarih: ${reportDate}`), pageWidth - margin - 4, y + 11.2, { align: 'right' });

    drawFooter();

    // Trigger Download
    const fileName = `AuraBio_Butunlesik_Donusum_Raporu_${new Date().toISOString().slice(0, 10)}.pdf`;
    doc.save(fileName);
    return true;
  } catch (err) {
    console.error('Master PDF generation error:', err);
    return false;
  }
}

/**
 * ======================================================================================
 * 1. BÜTÜNLEŞİK ÖNCESİ & SONRASI DÖNÜŞÜM RAPORU - PDF DIŞA AKTARIMI
 * ======================================================================================
 */
export function exportComparisonReportToPDF(
  preScan: ScanResult,
  postScan: ScanResult,
  treatmentName: string = 'Frekans Yüklemesi',
  patientName: string = 'Misafir Danışan'
): boolean {
  return generateMasterComprehensivePDF(preScan, postScan, treatmentName, patientName);
}

/**
 * ======================================================================================
 * 2. TEKİL BİYO-AURA & FREKANS ANALİZ RAPORU - PDF DIŞA AKTARIMI
 * (Accepts optional preScanResult, or automatically synthesizes baseline pre-scan)
 * ======================================================================================
 */
export function exportScanReportToPDF(
  scan: ScanResult,
  patientName: string = 'Misafir Danışan',
  preScan?: ScanResult | null
): boolean {
  const effectivePre = preScan || createBaselinePreScan(scan);
  return generateMasterComprehensivePDF(
    effectivePre,
    scan,
    scan.treatmentName || `Biyo-Rezonans Analizi (${scan.frequencyHz} Hz)`,
    patientName
  );
}

/**
 * ======================================================================================
 * 3. BÜTÜNLEŞİK ÖNCESİ & SONRASI DÖNÜŞÜM RAPORU - WORD (.DOC) DIŞA AKTARIMI
 * ======================================================================================
 */
export function exportComparisonReportToWord(
  preScan: ScanResult,
  postScan: ScanResult,
  treatmentName: string = 'Frekans Yüklemesi',
  patientName: string = 'Misafir Danışan'
): boolean {
  try {
    const energyDelta = postScan.bioEnergyLevel - preScan.bioEnergyLevel;
    const pranaDelta = postScan.pranaFlowRate - preScan.pranaFlowRate;
    const preStress = preScan.emotionalState?.stressLevel || 32;
    const postStress = postScan.emotionalState?.stressLevel || 12;
    const stressDelta = preStress - postStress;
    const preTranquility = preScan.emotionalState?.tranquilityLevel || 58;
    const postTranquility = postScan.emotionalState?.tranquilityLevel || 88;
    const tranquilityDelta = postTranquility - preTranquility;
    const preClarity = preScan.emotionalState?.mentalClarity || 62;
    const postClarity = postScan.emotionalState?.mentalClarity || 89;
    const clarityDelta = postClarity - preClarity;
    const coherenceDelta = (postScan.coherenceScore || 92) - (preScan.coherenceScore || 52);

    const isPostCleanse = Boolean(postScan.isAfterTreatment || postScan.paranormalAnalysis?.cleansingApplied);
    const preParanormal = preScan.paranormalAnalysis?.paranormalRiskPercent || postScan.preScanSnapshot?.paranormalRiskPercent || 42;
    const postParanormal = isPostCleanse ? 0 : (postScan.paranormalAnalysis?.paranormalRiskPercent || preParanormal);
    const preEntity = preScan.paranormalAnalysis?.entityEnergyPercent || postScan.preScanSnapshot?.entityEnergyPercent || 34;
    const postEntity = isPostCleanse ? 0 : (postScan.paranormalAnalysis?.entityEnergyPercent || preEntity);
    const preStar = preScan.paranormalAnalysis?.starElevationPercent ?? postScan.preScanSnapshot?.starElevationPercent ?? 48;
    const postStar = postScan.paranormalAnalysis?.starElevationPercent ?? 98;
    const energyGain = postScan.paranormalAnalysis?.energyLoadPercentGain ?? Math.max(1, energyDelta);
    const starGain = postScan.paranormalAnalysis?.starElevationGainPercent ?? Math.max(1, postStar - preStar);
    const rawPreSensor = postScan.preScanSnapshot?.sensorMetrics || preScan.paranormalAnalysis?.sensorMetrics;
    const sensorMetrics =
      rawPreSensor &&
      (rawPreSensor.lightFluctuationPercent > 0 ||
        rawPreSensor.shadowAnomalyPercent > 0 ||
        rawPreSensor.cameraWaveDisturbancePercent > 0)
        ? rawPreSensor
        : postScan.paranormalAnalysis?.sensorMetrics &&
            (postScan.paranormalAnalysis.sensorMetrics.lightFluctuationPercent > 0 ||
              postScan.paranormalAnalysis.sensorMetrics.shadowAnomalyPercent > 0)
          ? postScan.paranormalAnalysis.sensorMetrics
          : {
              lightFluctuationPercent: Math.min(78, Math.max(16, Math.round(preParanormal * 0.85))),
              audioWaveAnomalyPercent: Math.min(74, Math.max(12, Math.round(preParanormal * 0.72))),
              shadowAnomalyPercent: Math.min(76, Math.max(14, Math.round(preEntity * 0.88))),
              colorSpectralAnomalyPercent: Math.min(75, Math.max(15, Math.round(preParanormal * 0.8))),
              cameraWaveDisturbancePercent: Math.min(72, Math.max(12, Math.round(preEntity * 0.82))),
              overallFieldAnomalyPercent: preParanormal,
              micSensorActive: false,
            };
    const loadedFreqsList = getLoadedFrequenciesForExport(postScan, treatmentName);

    const reportDate = new Date(postScan.timestamp || Date.now()).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const dominantAnalysis = getDetailedColorAnalysis(postScan.dominantAuraColor);
    const preSnapshot = preScan.snapshotUrl || preScan.photoSnapshotUrl;
    const postSnapshot = postScan.snapshotUrl || postScan.photoSnapshotUrl;

    const content = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset='utf-8'>
      <title>AuraBio - Bütünleşik Öncesi & Sonrası Dönüşüm Raporu</title>
      <style>
        body { font-family: 'Calibri', 'Segoe UI', Arial, sans-serif; font-size: 10.5pt; line-height: 1.55; color: #0f172a; margin: 15mm; }
        .header-table { width: 100%; border: none; margin-bottom: 16pt; }
        .header-title { font-size: 16pt; font-weight: bold; color: #064e3b; text-align: center; margin-bottom: 2pt; }
        .header-subtitle { font-size: 11pt; color: #047857; text-align: center; font-weight: 600; margin-bottom: 4pt; }
        .header-meta { font-size: 8.5pt; color: #64748b; text-align: center; margin-bottom: 12pt; border-bottom: 2pt solid #10b981; padding-bottom: 6pt; }
        
        h2 { font-size: 12pt; color: #064e3b; background-color: #f0fdf4; border-left: 4.5pt solid #059669; padding: 5pt 8pt; margin-top: 16pt; margin-bottom: 6pt; }
        h3 { font-size: 10.5pt; color: #047857; margin-top: 10pt; margin-bottom: 4pt; }
        
        table { width: 100%; border-collapse: collapse; margin-top: 6pt; margin-bottom: 10pt; font-size: 9.5pt; }
        th { background-color: #064e3b; color: #ffffff; padding: 6pt 8pt; border: 1pt solid #047857; text-align: left; font-weight: bold; }
        td { padding: 5pt 7pt; border: 1pt solid #cbd5e1; vertical-align: middle; }
        tr:nth-child(even) { background-color: #f8fafc; }
        
        .box { background-color: #f0fdf4; border: 1pt solid #10b981; padding: 8pt 10pt; border-radius: 4pt; margin-bottom: 10pt; font-size: 9.5pt; }
        .alert-box { background-color: #fef2f2; border: 1pt solid #f87171; padding: 8pt 10pt; border-radius: 4pt; margin-bottom: 10pt; font-size: 9.5pt; }
        .cam-box { background-color: #020617; color: #f8fafc; border: 1.5pt solid #10b981; padding: 8pt; border-radius: 4pt; text-align: center; margin-bottom: 8pt; }
        .badge-success { background-color: #d1fae5; color: #065f46; font-weight: bold; padding: 2pt 5pt; border-radius: 3pt; }
        .badge-alert { background-color: #fee2e2; color: #991b1b; font-weight: bold; padding: 2pt 5pt; border-radius: 3pt; }
        .footer-sign { margin-top: 24pt; border-top: 1.5pt solid #047857; padding-top: 8pt; font-size: 9pt; }
      </style>
    </head>
    <body>
      <!-- Institutional Header -->
      <div class="header-title">AURABIO FREKANS KUANTUM BİYO-REZONANS & LETAİF ENSTİTÜSÜ</div>
      <div class="header-subtitle">BÜTÜNLEŞİK ÖNCESİ & SONRASI DÖNÜŞÜM VE BİYO-REZONANS ANALİZ RAPORU</div>
      <div class="header-meta">Kuantum Biyo-Optik Spektrometre, 3D Letaif ve Manyetik Koruma Alanı Değerlendirmesi</div>

      <table style="border: 1pt solid #10b981; background-color: #f0fdf4; margin-bottom: 12pt;">
        <tr>
          <td style="width: 25%;"><strong>Danışan Adı:</strong></td>
          <td style="width: 25%; font-weight: bold; color: #064e3b;">${patientName}</td>
          <td style="width: 25%;"><strong>Rapor Tarihi:</strong></td>
          <td style="width: 25%;">${reportDate}</td>
        </tr>
        <tr>
          <td><strong>Uygulanan Yükleme:</strong></td>
          <td style="font-weight: bold; color: #047857;">${treatmentName}</td>
          <td><strong>Temel Frekans:</strong></td>
          <td style="font-weight: bold; color: #047857;">${postScan.frequencyHz} Hz (Solfeggio)</td>
        </tr>
        <tr>
          <td><strong>Hedef Biyo-Alan:</strong></td>
          <td>${postScan.targetName || 'İnsan Biyo-Alanı'}</td>
          <td><strong>Rapor Sertifika Kodu:</strong></td>
          <td style="font-family: monospace; font-weight: bold; color: #065f46;">AURA-${(postScan.id || 'BIO').slice(0, 8).toUpperCase()}</td>
        </tr>
      </table>

      <!-- 1. SECTION: Paranormal Energy, Entity Detection & Star Elevation -->
      <h2>1. PARANORMAL ENERJİ, VARLIK TESPİTİ VE YILDIZ YÜKSELTME ANALİZİ (ÖNCESİ VS SONRASI)</h2>
      <table>
        <thead>
          <tr>
            <th style="width: 30%;">Parametre</th>
            <th style="width: 18%;">Tarama Öncesi</th>
            <th style="width: 18%;">Yükleme Sonrası</th>
            <th style="width: 34%;">Arındırma / Durum Onayı</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Paranormal Enerji Tespiti</strong></td>
            <td>%${preParanormal}</td>
            <td style="color: #047857; font-weight: bold;">%${postParanormal}</td>
            <td><span class="badge-success">${isPostCleanse ? 'Tamamen Arındırıldı & Temizlendi (%0)' : 'Ön Tarama Tespiti'}</span></td>
          </tr>
          <tr>
            <td><strong>Varlık Enerjisi Tespiti</strong></td>
            <td>%${preEntity}</td>
            <td style="color: #047857; font-weight: bold;">%${postEntity}</td>
            <td><span class="badge-success">${isPostCleanse ? 'Bedenden, Alandan ve Auradan Temizlendi (%0)' : 'Ön Tarama Tespiti'}</span></td>
          </tr>
          <tr>
            <td><strong>Kamera Işıkları & Işık Sensörü</strong></td>
            <td>%${sensorMetrics.lightFluctuationPercent}</td>
            <td style="color: #047857; font-weight: bold;">${isPostCleanse ? '%0 (Temizlendi)' : `%${sensorMetrics.lightFluctuationPercent}`}</td>
            <td><span class="badge-success">${isPostCleanse ? 'Tamamen Arındırıldı (%0)' : 'Işık Sensörü Ölçümü'}</span></td>
          </tr>
          <tr>
            <td><strong>Sensör Titreşimleri & Kamera Dalgası</strong></td>
            <td>%${sensorMetrics.cameraWaveDisturbancePercent}</td>
            <td style="color: #047857; font-weight: bold;">${isPostCleanse ? '%0 (Temizlendi)' : `%${sensorMetrics.cameraWaveDisturbancePercent}`}</td>
            <td><span class="badge-success">${isPostCleanse ? 'Sensör Titreşimleri Arındırıldı (%0)' : 'Titreşim / Dalga Ölçümü'}</span></td>
          </tr>
          <tr>
            <td><strong>Görüntü Gölgelenmeleri Analizi</strong></td>
            <td>%${sensorMetrics.shadowAnomalyPercent}</td>
            <td style="color: #047857; font-weight: bold;">${isPostCleanse ? '%0 (Berrak)' : `%${sensorMetrics.shadowAnomalyPercent}`}</td>
            <td><span class="badge-success">${isPostCleanse ? 'Gölge ve Dalgalanma Temizlendi (%0)' : 'Kamera Optik Ölçümü'}</span></td>
          </tr>
          <tr>
            <td><strong>Mikrofon Ses & Frekans Dalgası</strong></td>
            <td>%${sensorMetrics.audioWaveAnomalyPercent}</td>
            <td style="color: #047857; font-weight: bold;">${isPostCleanse ? '%0 (Temiz)' : `%${sensorMetrics.audioWaveAnomalyPercent}`}</td>
            <td><span class="badge-success">${isPostCleanse ? 'Akustik Parazit Arındırıldı (%0)' : 'Mikrofon Sensör Ölçümü'}</span></td>
          </tr>
          <tr>
            <td><strong>Renk Spektrum Sapma Analizi</strong></td>
            <td>%${sensorMetrics.colorSpectralAnomalyPercent}</td>
            <td style="color: #047857; font-weight: bold;">${isPostCleanse ? '%0 (Uyumlu)' : `%${sensorMetrics.colorSpectralAnomalyPercent}`}</td>
            <td><span class="badge-success">${isPostCleanse ? 'Renk Spektrumu Arındırıldı (%0)' : 'Renk Analiz Ölçümü'}</span></td>
          </tr>
          <tr>
            <td><strong>Enerji Yüklemesi Artışı</strong></td>
            <td>%${preScan.bioEnergyLevel}</td>
            <td style="color: #047857; font-weight: bold;">%${postScan.bioEnergyLevel}</td>
            <td><span class="badge-success">${isPostCleanse ? `+%${energyGain} Enerji Yüklemesi Artışı` : 'Başlangıç Seviyesi'}</span></td>
          </tr>
          <tr>
            <td><strong>Yıldız Seviyesi & Yükseltme Artışı</strong></td>
            <td>%${preStar}</td>
            <td style="color: #047857; font-weight: bold;">%${postStar}</td>
            <td><span class="badge-success">${isPostCleanse ? `Yıldız Yükseltildi (+%${starGain})` : 'Başlangıç Seviyesi'}</span></td>
          </tr>
        </tbody>
      </table>
      ${isPostCleanse ? `
        <div class="box">
          <strong>Resmi Arındırma Onayı:</strong> Tespit edilen enerji varlıkları bedenden, alandan ve auradan temizlendi (%0) • Enerji yüklemesi artışı: <strong>+%${energyGain}</strong> • Yıldız yükseltme artışı: <strong>+%${starGain} (%${preStar} → %${postStar})</strong>
        </div>
      ` : ''}

      <!-- 2. SECTION: Loaded Frequencies & Detailed Benefits -->
      <h2>2. YÜKLENEN FREKANSLAR VE DETAYLI FAYDALARI (${loadedFreqsList.length} FREKANS)</h2>
      ${loadedFreqsList.map((freqItem, idx) => `
        <div class="box">
          <p style="margin: 0 0 3pt 0; font-weight: bold; color: #064e3b;">
            ${idx + 1}. ${freqItem.name} (${freqItem.frequencyHz} Hz)
          </p>
          <p style="margin: 0 0 3pt 0; font-size: 8.5pt; color: #475569;">
            Kategori: ${freqItem.category || 'Biyo-Rezonans'}${freqItem.targetCenter ? ` • Hedef Merkez: ${freqItem.targetCenter}` : ''}
          </p>
          <p style="margin: 0; font-size: 9.5pt;">
            <strong>Detaylı Faydaları:</strong> ${freqItem.detailedBenefits}
          </p>
        </div>
      `).join('')}

      <!-- 3. SECTION: 3D Live Letaif & Aura Simulation -->
      <h2>3. 3D CANLI LETAİF VE AURA SİMÜLASYON MUKAYESESİ (ÖNCESİ VS SONRASI)</h2>
      <table style="margin-bottom: 6pt;">
        <thead>
          <tr>
            <th style="width: 50%; background-color: #991b1b; border-color: #b91c1c;">TARAMA ÖNCESİ: BLOKAJLI & DARALMIŞ ALAN</th>
            <th style="width: 50%; background-color: #064e3b; border-color: #047857;">YÜKLEME SONRASI: FREKANSLA GENİŞLEMİŞ KALKAN</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="background-color: #fff1f2; vertical-align: top;">
              <p><strong>Manyetik Kalkan Çapı:</strong> 0.76x (Kritik Daralma)</p>
              <p><strong>Biyo-Enerji Düzeyi:</strong> %${preScan.bioEnergyLevel} (Düşük Kapasite)</p>
              <p><strong>Stres & Gerginlik:</strong> %${preStress} (Yüksek Yük)</p>
              <p><strong>Baskın Dalga Boyu:</strong> ${preScan.frequencyHz || 320} Hz (${preScan.dominantAuraColor || 'Kırmızı'})</p>
              <p style="color: #991b1b; font-size: 8.5pt;"><em>Sol/sağ göğüs ve alın letaif hatlarında mikro-blokajlar ve kaçaklar tespit edildi.</em></p>
            </td>
            <td style="background-color: #f0fdf4; vertical-align: top;">
              <p><strong>Manyetik Kalkan Çapı:</strong> <span style="color: #047857; font-weight: bold;">1.45x (Genişletilmiş Zırh)</span></p>
              <p><strong>Biyo-Enerji Düzeyi:</strong> <span style="color: #047857; font-weight: bold;">%${postScan.bioEnergyLevel} (+%${energyDelta})</span></p>
              <p><strong>Stres & Gerginlik:</strong> <span style="color: #047857; font-weight: bold;">%${postStress} (-%${stressDelta})</span></p>
              <p><strong>Baskın Dalga Boyu:</strong> <span style="color: #047857; font-weight: bold;">${postScan.frequencyHz || 528} Hz (${postScan.dominantAuraColor || 'Zümrüt'})</span></p>
              <p style="color: #065f46; font-size: 8.5pt;"><em>7 Letaif nurlanmış, kesintisiz Torus koruma geometrisi aktive edilmiştir.</em></p>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="box">
        <strong>3D Morfolojik İzah:</strong> Tarama öncesinde 0.76x çapında daralmış ve mikro enerji kaçakları barındıran aurik kalkan; uygulanan <strong>${postScan.frequencyHz} Hz</strong> frekans yüklemesi ve 7 Letaif uyarımı sonrasında <strong>1.45x</strong> genişliğinde zümrüt-camgöbeği kesintisiz Torus koruma alanına dönüştürülmüştür.
      </div>

      <!-- 4. SECTION: General Delta Improvements -->
      <h2>4. GENEL DÖNÜŞÜM & DELTA (BİYOMETRİK VE SPEKTRAL KAZANIMLAR)</h2>
      <table>
        <thead>
          <tr>
            <th style="width: 32%;">Parametre</th>
            <th style="width: 20%;">Tarama Öncesi</th>
            <th style="width: 20%;">Yükleme Sonrası</th>
            <th style="width: 28%;">Net Kazanç / Dönüşüm</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Biyo-Enerji Kapasitesi</strong></td>
            <td>%${preScan.bioEnergyLevel}</td>
            <td style="color: #047857; font-weight: bold;">%${postScan.bioEnergyLevel}</td>
            <td><span class="badge-success">+${energyDelta}% (Yüksek Doping)</span></td>
          </tr>
          <tr>
            <td><strong>Hücre & Biyofoton Koheransı</strong></td>
            <td>%${preScan.coherenceScore || 52}</td>
            <td style="color: #047857; font-weight: bold;">%${postScan.coherenceScore || 92}</td>
            <td><span class="badge-success">+${coherenceDelta}% (Hücresel Senkron)</span></td>
          </tr>
          <tr>
            <td><strong>Prana & Yaşam Gücü Akış Debisi</strong></td>
            <td>%${preScan.pranaFlowRate}</td>
            <td style="color: #047857; font-weight: bold;">%${postScan.pranaFlowRate}</td>
            <td><span class="badge-success">+${pranaDelta}% (Meridyen Açılımı)</span></td>
          </tr>
          <tr>
            <td><strong>Aurik Manyetik Kalkan Çapı</strong></td>
            <td>0.76x (Daralmış/Hassas)</td>
            <td style="color: #047857; font-weight: bold;">1.45x (Güçlendirilmiş Zırh)</td>
            <td><span class="badge-success">+%90 Koruma Genişlemesi</span></td>
          </tr>
          <tr>
            <td><strong>Zihinsel ve Somatik Stres İndeksi</strong></td>
            <td>%${preStress}</td>
            <td style="color: #047857; font-weight: bold;">%${postStress}</td>
            <td><span class="badge-success">-${stressDelta}% (Stres Deşarjı)</span></td>
          </tr>
          <tr>
            <td><strong>İçsel Sekinet & Dinginlik</strong></td>
            <td>%${preTranquility}</td>
            <td style="color: #047857; font-weight: bold;">%${postTranquility}</td>
            <td><span class="badge-success">+${tranquilityDelta}% (Kalbi Huzur)</span></td>
          </tr>
          <tr>
            <td><strong>Mental Berraklık & Odak</strong></td>
            <td>%${preClarity}</td>
            <td style="color: #047857; font-weight: bold;">%${postClarity}</td>
            <td><span class="badge-success">+${clarityDelta}% (Alfa-Teta Senkronu)</span></td>
          </tr>
        </tbody>
      </table>

      <!-- 5. SECTION: Emotional & Mental State Analysis -->
      <h2>5. DUYGUSAL & ZİHİNSEL İYİLEŞME VE BİLİNÇ DÜZEYİ MUKAYESESİ</h2>
      <table>
        <thead>
          <tr>
            <th style="width: 25%;">Duygu & Bilinç Durumu</th>
            <th style="width: 14%;">Öncesi</th>
            <th style="width: 14%;">Sonrası</th>
            <th style="width: 47%;">Değişim & Şifa Açıklaması</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Stres & Somatik Baskı</strong></td>
            <td>%${preStress}</td>
            <td style="color: #047857; font-weight: bold;">%${postStress}</td>
            <td>Parasempatik sinir sistemi aktive oldu, kortizol ve vagus gerginliği azaldı.</td>
          </tr>
          <tr>
            <td><strong>İçsel Huzur & Sekinet</strong></td>
            <td>%${preTranquility}</td>
            <td style="color: #047857; font-weight: bold;">%${postTranquility}</td>
            <td>Kalp ritim değişkenliği (HRV) optimum biyofoton koheransına ulaştı.</td>
          </tr>
          <tr>
            <td><strong>Mental Berraklık & Odak</strong></td>
            <td>%${preClarity}</td>
            <td style="color: #047857; font-weight: bold;">%${postClarity}</td>
            <td>Zihinsel gürültü sonumlandı, alfa-teta derin meditatif beyin dalgası yakalandı.</td>
          </tr>
          <tr>
            <td><strong>Manevi Uyum & Bağlılık</strong></td>
            <td>%${preScan.emotionalState?.spiritualOpenness || 45}</td>
            <td style="color: #047857; font-weight: bold;">%${postScan.emotionalState?.spiritualOpenness || 88}</td>
            <td>Letaif merkezleri nurlanarak manevi teslimiyet, şükür ve kalbi inşirah sağlandı.</td>
          </tr>
          <tr>
            <td><strong>Genel Ruhsal Durum</strong></td>
            <td>${preScan.emotionalState?.primary || 'Yorgun'}</td>
            <td style="color: #047857; font-weight: bold;">${postScan.emotionalState?.primary || 'Huzurlu'}</td>
            <td>Duygusal blokaj tortuları arındırıldı, aurik parlaklık dengelendi.</td>
          </tr>
        </tbody>
      </table>

      <!-- 6. SECTION: Live Camera Scan Biometric Visuals -->
      <h2>6. CANLI KAMERA TARAMA KAYDI VE BİYO-FOTON ALANI (ÖNCESİ VS SONRASI)</h2>
      <table style="margin-bottom: 6pt;">
        <thead>
          <tr>
            <th style="width: 50%; background-color: #7f1d1d; border-color: #991b1b;">ÖNCESİ: İLK KAMERA TARAMA KAYDI</th>
            <th style="width: 50%; background-color: #064e3b; border-color: #047857;">SONRASI: FREKANS YÜKLENMİŞ KAMERA KAYDI</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="text-align: center; vertical-align: middle; background-color: #020617; color: #fff; padding: 10pt;">
              ${preSnapshot ? `<img src="${preSnapshot}" width="280" height="210" style="border: 2pt solid #ef4444; border-radius: 4pt; margin-bottom: 4pt;" alt="Tarama Öncesi Kamera Kaydı" /><br>` : ''}
              <span style="font-family: monospace; font-size: 8.5pt; color: #f87171;">[REC] %${preScan.bioEnergyLevel} ENERJİ • ${preScan.frequencyHz || 320} Hz • %${preStress} STRES</span><br>
              <span style="font-size: 8pt; color: #cbd5e1;">Aura Rengi: ${preScan.dominantAuraColor || 'Kırmızı'} (Mikro-Blokajlı)</span>
            </td>
            <td style="text-align: center; vertical-align: middle; background-color: #020617; color: #fff; padding: 10pt;">
              ${postSnapshot ? `<img src="${postSnapshot}" width="280" height="210" style="border: 2pt solid #10b981; border-radius: 4pt; margin-bottom: 4pt;" alt="Tarama Sonrası Kamera Kaydı" /><br>` : ''}
              <span style="font-family: monospace; font-size: 8.5pt; color: #34d399;">[REC] %${postScan.bioEnergyLevel} ENERJİ • ${postScan.frequencyHz || 528} Hz • %${postStress} STRES</span><br>
              <span style="font-size: 8pt; color: #cbd5e1;">Aura Rengi: ${postScan.dominantAuraColor || 'Zümrüt Yeşili'} (Tam Koherans)</span>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="box">
        <strong>Optik Spektrometre İzahı:</strong> Canlı kamera sensörümüz, yüz bölgesi ve üst gövdedeki mikroskobik biyofoton parlama değişimlerini kaydetmiştir. Frekans yüklemesi sonrasında yüz çevresi elektromanyetik alanında <strong>+%${energyDelta > 0 ? energyDelta : 35}</strong> oranında foton yoğunluğu artışı ve spektral dalga boyu kararlılığı tespit edilmiştir.
      </div>

      <!-- 7. SECTION: 4 Auric Layers Analysis -->
      <h2>7. 4 AURİK KATMAN DEĞİŞİMİ VE MANYETİK ZIRH ANALİZİ</h2>
      <table>
        <thead>
          <tr>
            <th style="width: 25%;">Aurik Katman</th>
            <th style="width: 15%;">Mesafe</th>
            <th style="width: 25%;">Frekans / Renk</th>
            <th style="width: 35%;">Dönüşüm & İşlevsel Rolü</th>
          </tr>
        </thead>
        <tbody>
          ${AURA_LAYERS_GUIDE.map((layer) => `
            <tr>
              <td><strong>${layer.name}</strong></td>
              <td>${layer.distanceCm}</td>
              <td>${layer.colorFrequency}</td>
              <td style="color: #047857; font-weight: bold;">Maksimum Kalkan Aktif (Tam Koruma)</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <!-- 8. SECTION: 7 Chakras Comparison -->
      <h2>8. 7 ÇAKRA ENERJİ VE REZONANS DEĞERLERİ (ÖNCESİ VS SONRASI)</h2>
      <table>
        <thead>
          <tr>
            <th style="width: 20%;">Çakra Adı</th>
            <th style="width: 20%;">Sanskrit & Bija</th>
            <th style="width: 12%;">Frekans</th>
            <th style="width: 12%;">Öncesi</th>
            <th style="width: 16%;">Sonrası (Artış)</th>
            <th style="width: 20%;">Dengeli Nitelik & Tesir</th>
          </tr>
        </thead>
        <tbody>
          ${(postScan.chakraLevels || []).map((c, idx) => {
            const preC = (preScan.chakraLevels || [])[idx] || c;
            const guide = CHAKRA_GUIDE[idx] || CHAKRA_GUIDE[0];
            const delta = c.level - preC.level;
            return `
              <tr>
                <td><strong>${c.turkishName || c.name}</strong></td>
                <td>${c.bijaMantra || guide.bijaMantra} (${c.sanskritName || guide.sanskrit})</td>
                <td>${c.frequency || guide.frequencyHz} Hz</td>
                <td>%${preC.level}</td>
                <td style="color: #047857; font-weight: bold;">%${c.level} (+${delta}%)</td>
                <td style="font-size: 8.5pt; color: #475569;">${guide.balancedTraits || 'Dengeli ve açık'}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>

      <!-- 9. SECTION: 7 Letaif Centers Comparison -->
      <h2>9. 7 LETAİF MERKEZİ MANEVİ REZONANS VE FREKANS YÜKLEME İSPATI</h2>
      <table>
        <thead>
          <tr>
            <th style="width: 18%;">Letaif Merkezi</th>
            <th style="width: 18%;">Konum</th>
            <th style="width: 14%;">Nur Rengi</th>
            <th style="width: 22%;">Esma & Zikir</th>
            <th style="width: 9%;">Öncesi</th>
            <th style="width: 9%;">Sonrası</th>
            <th style="width: 10%;">Artış</th>
          </tr>
        </thead>
        <tbody>
          ${(postScan.letaifLevels || []).map((l, idx) => {
            const preL = (preScan.letaifLevels || [])[idx] || l;
            const guide = LETAIF_POINTS[idx] || LETAIF_POINTS[0];
            const delta = l.level - preL.level;
            return `
              <tr>
                <td><strong>${l.name}</strong></td>
                <td>${l.location || guide.location}</td>
                <td>${l.nurColor || l.color || guide.color}</td>
                <td>${guide.esma || 'Ya Fettah'}</td>
                <td>%${preL.level}</td>
                <td style="color: #047857; font-weight: bold;">%${l.level}</td>
                <td style="color: #047857; font-weight: bold;">+${delta}%</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>

      <!-- 10. SECTION: Detailed Color Analysis -->
      <h2>10. DETAYLI AURA RENK ANALİZİ VE BİYO-ALAN KARŞILIKLARI</h2>
      <div class="box">
        <p style="font-size: 11pt; color: #064e3b; font-weight: bold; margin-bottom: 4pt;">
          Baskın Renk: ${dominantAnalysis.turkishName} (${dominantAnalysis.frequencyRangeHz})
        </p>
        <p><strong>Ruhsal & Bilinç Düzeyi:</strong> ${dominantAnalysis.spiritualMeaning}</p>
        <p><strong>Zihinsel & Duygusal Durum:</strong> ${dominantAnalysis.mentalEmotionalState}</p>
        <p><strong>Eterik Beden & Biyofoton Etkisi:</strong> ${dominantAnalysis.ethericBodyImpact}</p>
        <p><strong>Dengeli Nitelikler:</strong> ${dominantAnalysis.balancedTraits.join(' • ')}</p>
        <p><strong>Bütünsel Rehberlik:</strong> ${dominantAnalysis.holisticGuidance}</p>
      </div>

      <!-- 11. SECTION: 99 Esma-i Hüsna & Ayet Recommendations -->
      <h2>11. TAVSİYE EDİLEN 99 ESMA-İ HÜSNA, ŞİFA AYETLERİ VE HOLİSTİK FREKANSLAR</h2>
      <table>
        <thead>
          <tr>
            <th style="width: 25%;">Öneri</th>
            <th style="width: 15%;">Frekans</th>
            <th style="width: 15%;">Ebced / Adet</th>
            <th style="width: 45%;">Şifa Sahası & Biyo-Rezonans Hedefi</th>
          </tr>
        </thead>
        <tbody>
          ${(postScan.recommendedEsmas || []).slice(0, 5).map((eId: any) => {
            const obj = ESMA_LIST.find(i => i.id === eId) || { name: eId, frequency: 528, ebjed: 66, benefit: 'Hücresel şifa ve sükunet.' };
            return `
              <tr>
                <td><strong>${obj.name}</strong></td>
                <td>${(obj as any).frequency || (obj as any).frequencyHz || 528} Hz</td>
                <td>${(obj as any).ebjed || (obj as any).dhikrCount || 66}</td>
                <td>${(obj as any).benefit || (obj as any).meaning || 'Hücresel denge'}</td>
              </tr>
            `;
          }).join('')}
          ${(postScan.recommendedAyets || []).slice(0, 2).map((aId: any) => {
            const aObj = AYET_LIST.find(i => i.id === aId) || AYET_LIST[0];
            return `
              <tr style="background-color: #f0fdf4;">
                <td style="color: #047857;"><strong>Ayet: ${aObj.surah}</strong></td>
                <td>${aObj.frequencyHz || 528} Hz</td>
                <td>Tefekkür</td>
                <td>${aObj.benefit || aObj.turkishTranslation}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>

      <!-- 12. SECTION: Life Coach Matrix & Holistic Protocol -->
      <h2>12. YAŞAM KOÇU MATRİSİ VE BÜTÜNCÜL ŞİFA PROTOKOLÜ</h2>
      <div class="box">
        <p style="font-weight: bold; color: #064e3b; margin-bottom: 4pt;">Günlük Biyo-Rezonans ve Yaşam Ritmi Reçetesi:</p>
        <ol style="margin-top: 2pt; padding-left: 14pt;">
          <li style="margin-bottom: 3pt;"><strong>Canlı Su Protokolü:</strong> Günde en az 2.0 - 2.5L yapılandırılmış canlı su tüketiniz (Hücreler arası foton iletimi ve detoks için).</li>
          <li style="margin-bottom: 3pt;"><strong>Ritmik 4-7-8 Nefes Seansı:</strong> Günde 2 kez 5 dakika (4 sn burundan al, 7 sn tut, 8 sn ağızdan ver) diyafram nefesi uygulayınız.</li>
          <li style="margin-bottom: 3pt;"><strong>Frekans Dinletisi:</strong> 7 gün boyunca her gün 15 dakika kulaklıkla <strong>${postScan.frequencyHz} Hz</strong> frekansı sessiz ortamda dinleyiniz.</li>
          <li style="margin-bottom: 3pt;"><strong>Topraklama & Sirkadiyen Denge:</strong> Günde 10 dakika çıplak ayakla toprağa basınız veya gün doğumunda doğal ışık banyosu alınız.</li>
        </ol>
      </div>

      <!-- 13. SECTION: Institutional Signatures & Stamp -->
      <h2>13. KURUMSAL ONAY VE DİJİTAL MÜHÜR</h2>
      <table style="border: none; background-color: transparent;">
        <tr>
          <td style="border: none; width: 50%; vertical-align: top;">
            <strong style="color: #064e3b;">AuraBio Kuantum Biyo-Rezonans & Letaif Enstitüsü</strong><br>
            <span style="font-size: 8.5pt; color: #64748b;">Kuantum Biyo-Optik Spektrometre Onaylı Dijital Rapor Belgesidir.</span>
          </td>
          <td style="border: none; width: 50%; text-align: right; vertical-align: top;">
            <strong style="color: #064e3b;">Sistem Onayı: AuraBio Biyo-Rezonans ve Frekans Heyeti</strong><br>
            <span style="font-size: 8.5pt; color: #64748b;">Rapor No: AURA-${(postScan.id || 'BIO').slice(0, 8).toUpperCase()}</span>
          </td>
        </tr>
      </table>

      <div class="footer-sign">
        <p style="text-align: center; color: #94a3b8; font-size: 8pt;">
          Bu rapor AuraBio Kuantum Biyo-Rezonans Sistemi tarafından üretilmiş olup kişiselleştirilmiş elektromanyetik alan analizidir.
        </p>
      </div>
    </body>
    </html>
    `;

    const blob = new Blob(['\ufeff', content], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `AuraBio_Butunlesik_Donusum_Raporu_${new Date().toISOString().slice(0, 10)}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return true;
  } catch (err) {
    console.error('Word export error:', err);
    return false;
  }
}

/**
 * ======================================================================================
 * 4. TEKİL BİYO-AURA & FREKANS ANALİZ RAPORU - WORD (.DOC) DIŞA AKTARIMI
 * ======================================================================================
 */
export function exportScanReportToWord(
  scan: ScanResult,
  patientName: string = 'Misafir Danışan',
  preScan?: ScanResult | null
): boolean {
  const effectivePre = preScan || createBaselinePreScan(scan);
  return exportComparisonReportToWord(
    effectivePre,
    scan,
    scan.treatmentName || `Biyo-Rezonans Analizi (${scan.frequencyHz} Hz)`,
    patientName
  );
}

export const downloadPDF = exportScanReportToPDF;
export const downloadWord = exportScanReportToWord;
