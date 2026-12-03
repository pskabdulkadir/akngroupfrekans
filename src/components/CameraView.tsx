import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  Camera, 
  RefreshCw, 
  Sparkles, 
  ShieldAlert, 
  CheckCircle2, 
  Sliders, 
  Eye, 
  EyeOff, 
  Radio,
  Activity,
  Compass,
  Palette,
  Layers,
  Zap,
  ArrowRight,
  Lock,
  Leaf,
  Gem,
  Box,
  UserCheck,
  Smartphone,
  BookOpen,
  Disc,
  AlertCircle,
  Scan,
  Sun,
  SunMedium,
  Volume2,
  VolumeX,
  StopCircle,
  Play,
  Pause,
  Clock,
  SwitchCamera,
  ChevronDown,
  Video,
  HelpCircle,
  Mic,
  MicOff,
  Droplets,
  Target,
  ShieldCheck,
  FileText,
  Waves
} from 'lucide-react';
import { ScanResult, TargetClassification, LoadedFrequencyDetail } from '../types';
import { analyzeVideoFrame, generateDeepBioScan, DetectionStatus, OpticalAudioTelemetry } from '../utils/bioEngine';
import { soundEngine } from '../utils/soundEngine';
import { voiceAssistant, VoiceCommandEvent } from '../utils/voiceAssistant';
import { TreatmentSelection } from './FrequencyLoadingModal';
import { normalizeLoadedFrequencies } from '../utils/frequencyBenefits';

interface CameraViewProps {
  onScanComplete: (result: ScanResult) => void;
  onOpenFrequencySelector: () => void;
  onOpenUserGuide?: () => void;
  preScanData?: ScanResult;
  isTransmitting?: boolean;
  activeFrequency?: number;
  autoStartScan?: boolean;
  activeTreatment?: TreatmentSelection | null;
  onCompleteTreatment?: (treatment?: TreatmentSelection) => void;
  onCancelTreatment?: () => void;
}

export const CameraView: React.FC<CameraViewProps> = ({
  onScanComplete,
  onOpenFrequencySelector,
  onOpenUserGuide,
  preScanData,
  isTransmitting = false,
  activeFrequency,
  autoStartScan = false,
  activeTreatment = null,
  onCompleteTreatment,
  onCancelTreatment,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const analysisCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraRequestRef = useRef(0);
  const lastAnalysisTimeRef = useRef<number>(0);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [cameraRetry, setCameraRetry] = useState(0);
  const [isDeviceMenuOpen, setIsDeviceMenuOpen] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCameraInitializing, setIsCameraInitializing] = useState<boolean>(true);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanProgress, setScanProgress] = useState<number>(0);
  const [scanSecondsLeft, setScanSecondsLeft] = useState<number>(15);
  const [scanPhaseText, setScanPhaseText] = useState<string>('Optik Foton & Biyo-Alan Sensörleri Okunuyor...');
  const [humanWarningMessage, setHumanWarningMessage] = useState<string | null>(null);
  const [isVoiceSpeaking, setIsVoiceSpeaking] = useState<boolean>(false);
  const [isVoiceMuted, setIsVoiceMuted] = useState<boolean>(false);

  // Frequency Loading on Camera View State
  const [treatmentTimeLeft, setTreatmentTimeLeft] = useState<number>(30);
  const [treatmentDuration, setTreatmentDuration] = useState<number>(30);
  const [isTreatmentRunning, setIsTreatmentRunning] = useState<boolean>(false);
  const [isTreatmentCompleted, setIsTreatmentCompleted] = useState<boolean>(false);
  const [isTreatmentMuted, setIsTreatmentMuted] = useState<boolean>(false);
  const [activeFreqIndex, setActiveFreqIndex] = useState<number>(0);
  const treatmentTimerRef = useRef<any>(null);
  const treatmentEndTimeRef = useRef<number>(Date.now() + 30000);
  const treatmentRemainingMsRef = useRef<number>(30000);
  const activeFreqIndexRef = useRef<number>(0);
  const isTreatmentRunningRef = useRef<boolean>(false);
  const isScanningRef = useRef<boolean>(false);
  const scanIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastAutoStartSignatureRef = useRef<string>('');
  const micTelemetryCleanupRef = useRef<(() => void) | null>(null);

  const [liveSensorTelemetry, setLiveSensorTelemetry] = useState<OpticalAudioTelemetry>({
    lightFluctuationPercent: 0,
    audioWaveAnomalyPercent: 0,
    shadowAnomalyPercent: 0,
    colorSpectralAnomalyPercent: 0,
    cameraWaveDisturbancePercent: 0,
    micSensorActive: false,
  });

  const normalizedTreatmentQueue: LoadedFrequencyDetail[] = React.useMemo(
    () => normalizeLoadedFrequencies(activeTreatment),
    [activeTreatment]
  );

  const formatTimerDisplay = (secs: number): string => {
    if (secs >= 60) {
      const m = Math.floor(secs / 60);
      const s = secs % 60;
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${secs}s`;
  };

  // Handle Cancel/Stop Scan
  const handleCancelScan = useCallback(() => {
    if (scanIntervalRef.current !== null) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
    if (micTelemetryCleanupRef.current) {
      micTelemetryCleanupRef.current();
      micTelemetryCleanupRef.current = null;
    }
    setIsScanning(false);
    setScanProgress(0);
    voiceAssistant.speak('Tarama durduruldu.');
  }, []);

  useEffect(() => {
    return () => {
      if (scanIntervalRef.current !== null) {
        clearInterval(scanIntervalRef.current);
        scanIntervalRef.current = null;
      }
      if (micTelemetryCleanupRef.current) {
        micTelemetryCleanupRef.current();
        micTelemetryCleanupRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    isTreatmentRunningRef.current = isTreatmentRunning;
  }, [isTreatmentRunning]);

  useEffect(() => {
    isScanningRef.current = isScanning;
  }, [isScanning]);

  const [detectionStatus, setDetectionStatus] = useState<DetectionStatus>({
    isTargetDetected: false,
    isHumanDetected: false,
    canLoadFrequency: true,
    targetType: 'human',
    targetName: 'Hedef Aranıyor',
    objectCategory: 'Bekleniyor',
    confidence: 0,
    targetBounds: null,
    luminanceAverage: 0,
    chromaVariation: 0,
    spectralPurity: 0,
    reflectanceIndex: 0,
    opticalSignature: 'Kamera başlatılıyor',
    humanPromptMessage: 'Kamerayı hedefe çevirin',
    isLowLight: false,
    isOverexposed: false,
    lightingQuality: 'optimal',
    lightingAdvice: 'Işık seviyesi uygun',
    detectedEnergies: [],
    message: 'Kamerayı hedefe çevirin...',
    colorTemperatureK: 5500,
    quantumCoherence: 75,
    dominantAuraHex: '#10b981',
    dominantAuraName: 'Zümrüt Yeşili (Kalp Şifası)',
    secondaryAuraHex: '#06b6d4',
    auraFrequencyHz: 528
  });

  const [showSunIndicator, setShowSunIndicator] = useState<boolean>(true);
  const [isVoiceListening, setIsVoiceListening] = useState<boolean>(() => voiceAssistant.isListening());

  // Subscribe to voice assistant
  useEffect(() => {
    setIsVoiceMuted(voiceAssistant.isMute());
    const unsubSpeaking = voiceAssistant.subscribeSpeaking((speaking) => {
      setIsVoiceSpeaking(speaking);
    });
    const unsubListening = voiceAssistant.subscribeListening((listening) => {
      setIsVoiceListening(listening);
    });
    const unsubCommand = voiceAssistant.subscribeCommand((cmd: VoiceCommandEvent) => {
      if (cmd.type === 'START_SCAN') {
        handleStartScan();
      } else if (cmd.type === 'CANCEL_SCAN') {
        handleCancelScan();
      } else if (cmd.type === 'TOGGLE_CAMERA') {
        toggleFacingMode();
      } else if (cmd.type === 'MUTE_VOICE') {
        setIsVoiceMuted(true);
      } else if (cmd.type === 'UNMUTE_VOICE') {
        setIsVoiceMuted(false);
      }
    });

    return () => {
      unsubSpeaking();
      unsubListening();
      unsubCommand();
    };
  }, []);

  const toggleVoiceMute = () => {
    const next = voiceAssistant.toggleMute();
    setIsVoiceMuted(next);
  };

  const toggleVoiceListening = async () => {
    voiceAssistant.unlockMobileSpeech();
    const next = await voiceAssistant.toggleListening();
    setIsVoiceListening(next);
  };

  // Each effect owns one camera request and any stream it obtains.
  useEffect(() => {
    const requestId = ++cameraRequestRef.current;
    const video = videoRef.current;
    let ownedStream: MediaStream | null = null;
    const isCurrentRequest = () => cameraRequestRef.current === requestId;

    setCameraError(null);
    setIsCameraInitializing(true);
    setStream(null);

    const startCamera = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('CameraUnavailable');
        }

        const videoConstraints: MediaTrackConstraints = selectedDeviceId
          ? { deviceId: { exact: selectedDeviceId } }
          : {
              facingMode,
              width: { ideal: 1280 },
              height: { ideal: 720 },
            };
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false,
        });

        if (!isCurrentRequest()) {
          mediaStream.getTracks().forEach((track) => track.stop());
          return;
        }

        ownedStream = mediaStream;
        streamRef.current = mediaStream;
        setStream(mediaStream);

        if (video) {
          const onCanPlay = () => {
            if (!isCurrentRequest() || video.srcObject !== mediaStream) return;
            video.play().catch((playErr: any) => {
              if (playErr?.name !== 'AbortError' && isCurrentRequest()) {
                console.warn('Video playback notice:', playErr);
                setIsCameraInitializing(false);
                setCameraError('Kamera görüntüsü oynatılamadı. Tarayıcı izinlerini kontrol edip tekrar deneyin.');
              }
            });
            let canvas = analysisCanvasRef.current;
            if (!canvas && typeof document !== 'undefined') {
              canvas = document.createElement('canvas');
              canvas.width = 160;
              canvas.height = 120;
              analysisCanvasRef.current = canvas;
            }
            if (canvas && video.videoWidth > 0) {
              setDetectionStatus(analyzeVideoFrame(video, canvas));
              setIsCameraInitializing(false);
            }
          };
          video.onloadedmetadata = onCanPlay;
          video.oncanplay = onCanPlay;
          video.srcObject = mediaStream;
        }

        try {
          if (navigator.mediaDevices.enumerateDevices) {
            const devices = await navigator.mediaDevices.enumerateDevices();
            if (isCurrentRequest()) {
              setVideoDevices(devices.filter((device) => device.kind === 'videoinput'));
            }
          }
        } catch (e) {
          console.warn('Enumerate devices warning:', e);
        }
      } catch (err: any) {
        if (!isCurrentRequest()) return;
        setIsCameraInitializing(false);
        if (err?.message === 'CameraUnavailable') {
          setCameraError('Kamera bu tarayıcıda kullanılamıyor. Desteklenen bir tarayıcı ve güvenli bir bağlantı (HTTPS) kullanın.');
        } else if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError' || String(err?.message || '').toLowerCase().includes('permission')) {
          setCameraError('Kamera erişim izni verilmedi. Lütfen tarayıcı ayarlarından kamera iznini onaylayın.');
        } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError' || err?.name === 'OverconstrainedError') {
          setCameraError('İstenen kamera bulunamadı. Kamera bağlantısını kontrol edin veya başka bir kamera seçin.');
        } else if (err?.name === 'NotReadableError' || err?.name === 'TrackStartError') {
          setCameraError('Kamera kullanılamıyor. Kamerayı kullanan diğer uygulamaları kapatıp tekrar deneyin.');
        } else {
          setCameraError('Kamera başlatılamadı. Kamera bağlantısını ve izinlerini kontrol edip tekrar deneyin.');
        }
      }
    };

    void startCamera();
    return () => {
      if (isCurrentRequest()) cameraRequestRef.current++;
      if (video) {
        video.onloadedmetadata = null;
        video.oncanplay = null;
        if (video.srcObject === ownedStream) video.srcObject = null;
      }
      if (ownedStream) {
        ownedStream.getTracks().forEach((track) => track.stop());
        if (streamRef.current === ownedStream) streamRef.current = null;
      }
    };
  }, [facingMode, selectedDeviceId, cameraRetry]);

  const toggleFacingMode = () => {
    setFacingMode((current) => current === 'user' ? 'environment' : 'user');
    setSelectedDeviceId('');
  };

  const handleSelectDevice = (devId: string) => {
    setSelectedDeviceId(devId);
    setIsDeviceMenuOpen(false);
  };

  // Optical Analysis Loop - Real-time human biometric detection
  useEffect(() => {
    let animFrameId: number;

    const processFrame = (timestamp: number) => {
      if (
        !isScanningRef.current &&
        !isTreatmentRunningRef.current &&
        timestamp - lastAnalysisTimeRef.current >= 150
      ) {
        lastAnalysisTimeRef.current = timestamp;

        const video = videoRef.current;
        let canvas = analysisCanvasRef.current;
        if (!canvas && typeof document !== 'undefined') {
          canvas = document.createElement('canvas');
          canvas.width = 160;
          canvas.height = 120;
          analysisCanvasRef.current = canvas;
        }

        if (
          video &&
          canvas &&
          (video.readyState >= 2 || (video.currentTime > 0 && !video.paused)) &&
          video.videoWidth > 0 &&
          video.videoHeight > 0
        ) {
          const detection = analyzeVideoFrame(video, canvas);
          setDetectionStatus(detection);
          setIsCameraInitializing(false);
        }
      }

      animFrameId = requestAnimationFrame(processFrame);
    };

    animFrameId = requestAnimationFrame(processFrame);
    return () => cancelAnimationFrame(animFrameId);
  }, []);

  // Sync frequency queue, duration & optional autoStart when activeTreatment changes
  useEffect(() => {
    setActiveFreqIndex(0);
    activeFreqIndexRef.current = 0;

    if (!activeTreatment) {
      setIsTreatmentRunning(false);
      setIsTreatmentCompleted(false);
      lastAutoStartSignatureRef.current = '';
      return;
    }

    const initialSecs =
      activeTreatment.durationSeconds && activeTreatment.durationSeconds > 0
        ? activeTreatment.durationSeconds
        : activeTreatment.durationMinutes && activeTreatment.durationMinutes > 0
        ? activeTreatment.durationMinutes * 60
        : 30;

    setTreatmentDuration(initialSecs);
    setTreatmentTimeLeft(initialSecs);
    treatmentRemainingMsRef.current = initialSecs * 1000;
    treatmentEndTimeRef.current = Date.now() + initialSecs * 1000;
    setIsTreatmentCompleted(false);

    const sig = `${activeTreatment.name}_${activeTreatment.frequencyHz}_${initialSecs}_${normalizedTreatmentQueue.length}_${Boolean(activeTreatment.autoStart)}`;
    if (activeTreatment.autoStart && lastAutoStartSignatureRef.current !== sig) {
      lastAutoStartSignatureRef.current = sig;
      setIsTreatmentRunning(true);
      const firstFreq = normalizedTreatmentQueue[0]?.frequencyHz || activeTreatment.frequencyHz || 528;
      const firstName = normalizedTreatmentQueue[0]?.name || activeTreatment.name || 'Frekans Yükleme';
      if (!isTreatmentMuted) {
        soundEngine.playFrequency(firstFreq, 0.45);
      }
      voiceAssistant.speakFrequencyStart(firstName, firstFreq);
    } else {
      setIsTreatmentRunning(false);
    }
  }, [activeTreatment, normalizedTreatmentQueue]);

  // Handle User Clicking "Start Frequency Loading" Button
  const handleStartTreatmentSession = () => {
    if (!activeTreatment) return;
    setIsTreatmentCompleted(false);
    treatmentRemainingMsRef.current = treatmentDuration * 1000;
    treatmentEndTimeRef.current = Date.now() + treatmentRemainingMsRef.current;
    setActiveFreqIndex(0);
    activeFreqIndexRef.current = 0;
    setIsTreatmentRunning(true);

    const firstFreq = normalizedTreatmentQueue[0]?.frequencyHz || activeTreatment.frequencyHz || 528;
    const firstName = normalizedTreatmentQueue[0]?.name || activeTreatment.name || 'Frekans Yükleme';

    if (!isTreatmentMuted && activeTreatment) {
      soundEngine.playFrequency(firstFreq, 0.45);
    }

    if (activeTreatment) {
      voiceAssistant.speakFrequencyStart(firstName, firstFreq);
    }
  };

  // Handle Duration Preset Selection
  const handleSelectTreatmentDuration = (seconds: number) => {
    setTreatmentDuration(seconds);
    setTreatmentTimeLeft(seconds);
    setIsTreatmentCompleted(false);
    treatmentRemainingMsRef.current = seconds * 1000;
    treatmentEndTimeRef.current = Date.now() + treatmentRemainingMsRef.current;

    if (isTreatmentRunning) {
      const currentItem = normalizedTreatmentQueue[activeFreqIndexRef.current] || normalizedTreatmentQueue[0];
      if (!isTreatmentMuted && activeTreatment) {
        soundEngine.playFrequency(currentItem?.frequencyHz || activeTreatment.frequencyHz || 528, 0.45);
      }
    }
  };

  // Manual completion triggered ONLY when user clicks "Taramayı Bitir"
  const handleFinishAndOpenReport = () => {
    if (treatmentTimerRef.current) clearInterval(treatmentTimerRef.current);
    soundEngine.stop();
    setIsTreatmentRunning(false);
    if (onCompleteTreatment) {
      onCompleteTreatment(
        activeTreatment
          ? {
              ...activeTreatment,
              durationSeconds: treatmentDuration,
              durationMinutes: Math.max(1, Math.round(treatmentDuration / 60)),
              loadedFrequencies: normalizedTreatmentQueue,
            }
          : undefined
      );
    }
  };

  // Handle treatment timer: Ultra-precise wall-clock countdown + Multi-frequency sequential switcher
  // IMPORTANT: Never auto-open report when finished — wait for dealer/user to click "Taramayı Bitir"
  useEffect(() => {
    if (activeTreatment && isTreatmentRunning) {
      treatmentEndTimeRef.current = Date.now() + treatmentRemainingMsRef.current;

      treatmentTimerRef.current = setInterval(() => {
        const now = Date.now();
        const remMs = Math.max(0, treatmentEndTimeRef.current - now);
        treatmentRemainingMsRef.current = remMs;
        const curSec = Math.max(0, Math.ceil(remMs / 1000));

        setTreatmentTimeLeft(curSec);

        // Step sequentially through multiple selected frequencies if queue > 1
        if (normalizedTreatmentQueue.length > 1 && treatmentDuration > 0) {
          const totalMs = treatmentDuration * 1000;
          const elapsedMs = Math.max(0, totalMs - remMs);
          const nextIdx = Math.min(
            normalizedTreatmentQueue.length - 1,
            Math.floor((elapsedMs / totalMs) * normalizedTreatmentQueue.length)
          );
          if (nextIdx !== activeFreqIndexRef.current && remMs > 0) {
            activeFreqIndexRef.current = nextIdx;
            setActiveFreqIndex(nextIdx);
            const nextFreqItem = normalizedTreatmentQueue[nextIdx];
            if (!isTreatmentMuted && nextFreqItem) {
              soundEngine.playFrequency(nextFreqItem.frequencyHz || 528, 0.45);
            }
          }
        }

        if (remMs <= 0) {
          clearInterval(treatmentTimerRef.current);
          soundEngine.stop();
          setIsTreatmentRunning(false);
          setIsTreatmentCompleted(true);

          if (activeTreatment) {
            voiceAssistant.speakFrequencyComplete(activeTreatment.name || 'Frekans');
          }
        }
      }, 100);
    } else {
      if (treatmentTimerRef.current) clearInterval(treatmentTimerRef.current);
    }

    return () => {
      if (treatmentTimerRef.current) clearInterval(treatmentTimerRef.current);
    };
  }, [activeTreatment, isTreatmentRunning, normalizedTreatmentQueue, treatmentDuration, isTreatmentMuted]);

  // Toggle treatment mute
  const handleToggleTreatmentMute = () => {
    if (isTreatmentMuted) {
      if (activeTreatment && isTreatmentRunning && treatmentRemainingMsRef.current > 0) {
        const curItem = normalizedTreatmentQueue[activeFreqIndexRef.current] || normalizedTreatmentQueue[0];
        soundEngine.playFrequency(curItem?.frequencyHz || activeTreatment.frequencyHz || 528, 0.45);
      }
      setIsTreatmentMuted(false);
    } else {
      soundEngine.stop();
      setIsTreatmentMuted(true);
    }
  };

  // Toggle treatment pause/play
  const handleToggleTreatmentPause = () => {
    if (isTreatmentRunning) {
      soundEngine.stop();
      treatmentRemainingMsRef.current = Math.max(0, treatmentEndTimeRef.current - Date.now());
      setIsTreatmentRunning(false);
      if (treatmentTimerRef.current) clearInterval(treatmentTimerRef.current);
    } else {
      if (activeTreatment && treatmentRemainingMsRef.current > 0) {
        treatmentEndTimeRef.current = Date.now() + treatmentRemainingMsRef.current;
        if (!isTreatmentMuted) {
          const curItem = normalizedTreatmentQueue[activeFreqIndexRef.current] || normalizedTreatmentQueue[0];
          soundEngine.playFrequency(curItem?.frequencyHz || activeTreatment.frequencyHz || 528, 0.45);
        }
        setIsTreatmentRunning(true);
      }
    }
  };

  // Handle Stop/Cancel Treatment
  const handleStopTreatment = () => {
    soundEngine.stop();
    setIsTreatmentRunning(false);
    if (treatmentTimerRef.current) clearInterval(treatmentTimerRef.current);
    if (onCancelTreatment) onCancelTreatment();
  };

  // Start Real 15-Second Live Scanning Sequence with Optical + Mic Audio + Wave/Shadow/Color Sensor Sampling
  const handleStartScan = () => {
    if (scanIntervalRef.current !== null) return;
    const video = videoRef.current;

    setHumanWarningMessage(null);
    setIsScanning(true);
    setScanProgress(0);
    setScanSecondsLeft(15);
    setScanPhaseText('1/5: Işık Sensörü & İnsan Biyo-Aura Foton Alanı Ölçülüyor...');

    voiceAssistant.speakScanStart();

    // Sensor telemetry accumulators across the 15s scan
    const lumSamples: number[] = [];
    const shadowSamples: number[] = [];
    const colorAnomalySamples: number[] = [];
    const waveDiffSamples: number[] = [];
    const audioWaveSamples: number[] = [];
    let micActive = false;
    let prevFrameLums: number[] | null = null;
    let lastSampleTime = 0;

    // Optional ambient microphone acoustic wave reader (non-blocking)
    let micStream: MediaStream | null = null;
    let micCtx: AudioContext | null = null;
    let micAnalyser: AnalyserNode | null = null;
    let micDataBuf: Uint8Array<ArrayBuffer> | null = null;

    const cleanupMic = () => {
      try {
        if (micStream) {
          micStream.getTracks().forEach((t) => t.stop());
          micStream = null;
        }
        if (micCtx && micCtx.state !== 'closed') {
          void micCtx.close();
          micCtx = null;
        }
      } catch {
        // ignore audio cleanup error
      }
      micAnalyser = null;
      micDataBuf = null;
    };
    micTelemetryCleanupRef.current = cleanupMic;

    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((aStream) => {
          if (!isScanningRef.current) {
            aStream.getTracks().forEach((t) => t.stop());
            return;
          }
          micStream = aStream;
          const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
          if (AudioCtx) {
            micCtx = new AudioCtx();
            const source = micCtx.createMediaStreamSource(aStream);
            micAnalyser = micCtx.createAnalyser();
            micAnalyser.fftSize = 256;
            source.connect(micAnalyser);
            micDataBuf = new Uint8Array(micAnalyser.frequencyBinCount);
            micActive = true;
          }
        })
        .catch(() => {
          micActive = false;
        });
    }

    const sensorCanvas = document.createElement('canvas');
    sensorCanvas.width = 96;
    sensorCanvas.height = 72;
    const sensorCtx = sensorCanvas.getContext('2d', { willReadFrequently: true });

    const totalDurationMs = 15000;
    const startTime = Date.now();
    const endTime = startTime + totalDurationMs;
    let spokenMilestone30 = false;
    let spokenMilestone70 = false;

    scanIntervalRef.current = setInterval(() => {
      const now = Date.now();
      const elapsedMs = Math.min(totalDurationMs, now - startTime);
      const curProgress = Math.min(100, Math.round((elapsedMs / totalDurationMs) * 100));
      const curSecondsLeft = Math.max(0, Math.ceil((endTime - now) / 1000));

      setScanProgress(curProgress);
      setScanSecondsLeft(curSecondsLeft);

      if (elapsedMs < 3000) {
        setScanPhaseText('1/5: Işık Sensörü & İnsan Biyo-Aura Foton Alanı Ölçülüyor...');
      } else if (elapsedMs < 6000) {
        setScanPhaseText('2/5: Mikrofon Ses Dalgaları & Parazit Frekansları Analiz Ediliyor...');
      } else if (elapsedMs < 9000) {
        setScanPhaseText('3/5: Kamera Dalgalanma, Gölgelenme & Varlık İzi Taranıyor...');
      } else if (elapsedMs < 12000) {
        setScanPhaseText('4/5: Renk Spektrum Sapmaları & Çakra/Letaif Haritası Çıkarılıyor...');
      } else {
        setScanPhaseText('5/5: Paranormal Enerji & Biyo-Rezonans Raporu Derleniyor...');
      }

      // Sample sensor metrics every ~350ms
      if (now - lastSampleTime >= 350) {
        lastSampleTime = now;
        if (sensorCtx && video && video.videoWidth > 0 && video.readyState >= 2) {
          try {
            sensorCtx.drawImage(video, 0, 0, 96, 72);
            const px = sensorCtx.getImageData(0, 0, 96, 72).data;
            let lumSum = 0;
            let darkCount = 0;
            let chromaDistSum = 0;
            const curFrameLums: number[] = [];
            const totalSamples = px.length / 16;
            for (let i = 0; i < px.length; i += 16) {
              const r = px[i];
              const g = px[i + 1];
              const b = px[i + 2];
              const lum = 0.299 * r + 0.587 * g + 0.114 * b;
              curFrameLums.push(lum);
              lumSum += lum;
              if (lum < 62) darkCount++;
              const maxC = Math.max(r, g, b);
              const minC = Math.min(r, g, b);
              const sat = maxC > 0 ? (maxC - minC) / maxC : 0;
              chromaDistSum += (1 - sat) * 35 + Math.max(0, r - b) * 0.22;
            }
            const avgLum = lumSum / Math.max(1, curFrameLums.length);
            lumSamples.push(avgLum);
            shadowSamples.push(Math.min(88, Math.max(8, (darkCount / Math.max(1, curFrameLums.length)) * 100)));
            colorAnomalySamples.push(Math.min(85, Math.max(12, chromaDistSum / Math.max(1, totalSamples))));

            if (prevFrameLums && prevFrameLums.length === curFrameLums.length) {
              let diffSum = 0;
              for (let j = 0; j < curFrameLums.length; j++) {
                diffSum += Math.abs(curFrameLums[j] - prevFrameLums[j]);
              }
              const avgDiff = diffSum / curFrameLums.length;
              waveDiffSamples.push(Math.min(85, Math.max(10, avgDiff * 4.5 + 12)));
            }
            prevFrameLums = curFrameLums;
          } catch {
            // ignore optical sample glitch
          }
        }

        if (micAnalyser && micDataBuf) {
          micAnalyser.getByteFrequencyData(micDataBuf);
          let energySum = 0;
          for (let k = 0; k < micDataBuf.length; k++) {
            energySum += micDataBuf[k];
          }
          const avgSpec = energySum / micDataBuf.length;
          audioWaveSamples.push(Math.min(86, Math.max(10, Math.round((avgSpec / 128) * 75 + 10))));
        }

        // Compute running sensor snapshot for live overlay
        const avgFn = (arr: number[], fb: number) =>
          arr.length > 0 ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : fb;
        let lumStd = 18;
        if (lumSamples.length > 1) {
          const meanL = lumSamples.reduce((a, b) => a + b, 0) / lumSamples.length;
          const vSum = lumSamples.reduce((a, l) => a + Math.pow(l - meanL, 2), 0);
          lumStd = Math.sqrt(vSum / lumSamples.length);
        }
        const liveLightPct = Math.min(85, Math.max(12, Math.round(lumStd * 2.4 + 14)));
        const liveShadowPct = avgFn(shadowSamples, 28);
        const liveWavePct = avgFn(waveDiffSamples, Math.round((liveLightPct + liveShadowPct) / 2));
        const liveColorPct = avgFn(colorAnomalySamples, 26);
        const liveAudioPct = avgFn(audioWaveSamples, Math.min(72, Math.max(14, Math.round(liveWavePct * 0.85))));

        setLiveSensorTelemetry({
          lightFluctuationPercent: liveLightPct,
          audioWaveAnomalyPercent: liveAudioPct,
          shadowAnomalyPercent: liveShadowPct,
          colorSpectralAnomalyPercent: liveColorPct,
          cameraWaveDisturbancePercent: liveWavePct,
          micSensorActive: micActive,
        });
      }

      if (elapsedMs >= 4500 && !spokenMilestone30) {
        spokenMilestone30 = true;
        voiceAssistant.speakScanProgress(30);
      } else if (elapsedMs >= 10500 && !spokenMilestone70) {
        spokenMilestone70 = true;
        voiceAssistant.speakScanProgress(70);
      }

      if (now >= endTime) {
        if (scanIntervalRef.current !== null) {
          clearInterval(scanIntervalRef.current);
          scanIntervalRef.current = null;
        }
        cleanupMic();
        micTelemetryCleanupRef.current = null;
        setIsScanning(false);

        const avgFinal = (arr: number[], fb: number) =>
          arr.length > 0 ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : fb;
        let finalLumStd = 20;
        if (lumSamples.length > 1) {
          const meanL = lumSamples.reduce((a, b) => a + b, 0) / lumSamples.length;
          const vSum = lumSamples.reduce((a, l) => a + Math.pow(l - meanL, 2), 0);
          finalLumStd = Math.sqrt(vSum / lumSamples.length);
        }
        const finalLight = Math.min(86, Math.max(14, Math.round(finalLumStd * 2.5 + 15)));
        const finalShadow = avgFinal(shadowSamples, 29);
        const finalWave = avgFinal(waveDiffSamples, Math.round((finalLight + finalShadow) / 2));
        const finalColor = avgFinal(colorAnomalySamples, 28);
        const finalAudio = avgFinal(audioWaveSamples, Math.min(74, Math.max(14, Math.round(finalWave * 0.88))));

        const finalTelemetry: OpticalAudioTelemetry = {
          lightFluctuationPercent: finalLight,
          audioWaveAnomalyPercent: finalAudio,
          shadowAnomalyPercent: finalShadow,
          colorSpectralAnomalyPercent: finalColor,
          cameraWaveDisturbancePercent: finalWave,
          micSensorActive: micActive,
        };

        let snapshotDataUrl = '';
        try {
          const snapCanvas = document.createElement('canvas');
          snapCanvas.width = 320;
          snapCanvas.height = 240;
          const sCtx = snapCanvas.getContext('2d');
          if (sCtx) {
            if (video && video.videoWidth > 0 && video.readyState >= 2) {
              if (facingMode === 'user') {
                sCtx.translate(snapCanvas.width, 0);
                sCtx.scale(-1, 1);
              }
              sCtx.drawImage(video, 0, 0, snapCanvas.width, snapCanvas.height);
            } else {
              // Simulated quantum bio-field representation if webcam is not accessible
              const gradient = sCtx.createRadialGradient(160, 120, 20, 160, 120, 140);
              gradient.addColorStop(0, '#10b981');
              gradient.addColorStop(0.5, '#06b6d4');
              gradient.addColorStop(1, '#0f172a');
              sCtx.fillStyle = gradient;
              sCtx.fillRect(0, 0, 320, 240);
            }
            snapshotDataUrl = snapCanvas.toDataURL('image/jpeg', 0.65);
          }
        } catch (snapErr) {
          console.warn('Snapshot capture warning:', snapErr);
        }

        const scanResult = generateDeepBioScan(video, preScanData, snapshotDataUrl, 'human', finalTelemetry);
        scanResult.snapshotUrl = snapshotDataUrl;

        voiceAssistant.speakScanComplete(scanResult);
        onScanComplete(scanResult);
      }
    }, 50);
  };

  const activeAuraColor = detectionStatus.dominantAuraHex || '#10b981';
  const activeSecondaryColor = detectionStatus.secondaryAuraHex || '#06b6d4';

  return (
    <div className="relative w-full max-w-full h-[calc(100dvh-3.5rem)] sm:h-[calc(100dvh-4rem)] bg-slate-950 flex flex-col items-center justify-center overflow-hidden">
      
      {/* Main Video Viewport & Overlays */}
      <div className="relative w-full h-full flex items-center justify-center bg-black overflow-hidden">
        
        {/* Video Element - Live Camera Mode */}
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={`absolute inset-0 w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
        />

        {/* Dynamic Holographic Human Bounding Box */}
        {detectionStatus.targetBounds && detectionStatus.isHumanDetected && !isScanning && (
          <div
            className="absolute z-10 pointer-events-none transition-all duration-300 rounded-2xl border-2 shadow-2xl flex flex-col justify-between p-2"
            style={{
              left: `${detectionStatus.targetBounds.x * 100}%`,
              top: `${detectionStatus.targetBounds.y * 100}%`,
              width: `${detectionStatus.targetBounds.width * 100}%`,
              height: `${detectionStatus.targetBounds.height * 100}%`,
              borderColor: activeAuraColor,
              boxShadow: `0 0 25px ${activeAuraColor}40, inset 0 0 15px ${activeAuraColor}20`
            }}
          >
            {/* Top Corner Reticles */}
            <div className="flex justify-between items-start">
              <span className="w-3 h-3 border-t-2 border-l-2" style={{ borderColor: activeAuraColor }} />
              <div className="px-2 py-0.5 rounded-md bg-slate-950/80 backdrop-blur-md text-[9px] font-black uppercase tracking-wider flex items-center gap-1" style={{ color: activeAuraColor }}>
                <span className="w-1.5 h-1.5 rounded-full animate-ping" style={{ backgroundColor: activeAuraColor }} />
                <span>İNSAN BİYO-ALANI</span>
              </div>
              <span className="w-3 h-3 border-t-2 border-r-2" style={{ borderColor: activeAuraColor }} />
            </div>

            {/* Bottom Corner Reticles */}
            <div className="flex justify-between items-end">
              <span className="w-3 h-3 border-b-2 border-l-2" style={{ borderColor: activeAuraColor }} />
              <span className="text-[9px] font-mono text-white/90 bg-slate-950/80 px-1.5 py-0.5 rounded">
                %{detectionStatus.confidence} Rezonans
              </span>
              <span className="w-3 h-3 border-b-2 border-r-2" style={{ borderColor: activeAuraColor }} />
            </div>
          </div>
        )}

        {/* Top-Left Camera Device Indicator */}
        <div className="absolute top-3 sm:top-4 left-3 sm:left-4 z-20 flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div className="px-2.5 sm:px-3 py-1.5 rounded-xl sm:rounded-2xl bg-slate-950/85 backdrop-blur-md border border-slate-750 text-[11px] sm:text-xs font-bold text-slate-200 flex items-center gap-1.5 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="hidden sm:inline">{facingMode === 'user' ? 'Ön Kamera (Selfie)' : 'Arka Kamera (Biyo-Alan)'}</span>
            <span className="sm:hidden">{facingMode === 'user' ? 'Ön Kamera' : 'Arka Kamera'}</span>
          </div>

          {videoDevices.length > 1 && (
            <div className="relative">
              <button
                onClick={() => setIsDeviceMenuOpen((prev) => !prev)}
                className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl sm:rounded-2xl bg-slate-900/90 backdrop-blur-md border border-slate-700 hover:border-emerald-500/50 text-slate-300 text-[11px] sm:text-xs font-semibold flex items-center gap-1 transition-all"
                title="Kamera Cihazını Seç"
              >
                <Video className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="hidden md:inline">Kamera Seçimi</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {isDeviceMenuOpen && (
                <div className="absolute top-full left-0 mt-1.5 w-56 sm:w-60 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-2 z-50 space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1 border-b border-slate-800">
                    Cihaz Kameraları
                  </div>
                  {videoDevices.map((dev, idx) => (
                    <button
                      key={dev.deviceId || idx}
                      onClick={() => handleSelectDevice(dev.deviceId)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition-colors ${
                        selectedDeviceId === dev.deviceId
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span className="truncate">{dev.label || `Kamera ${idx + 1}`}</span>
                      {selectedDeviceId === dev.deviceId && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Top-Right Voice Assistant & User Guide Quick Bar */}
        <div className="absolute top-3 sm:top-4 right-3 sm:right-4 z-20 flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={toggleVoiceListening}
            className={`p-1.5 sm:px-3 sm:py-1.5 rounded-xl sm:rounded-2xl backdrop-blur-md border text-[11px] sm:text-xs font-bold flex items-center gap-1.5 transition-all shadow-lg active:scale-95 ${
              isVoiceListening
                ? 'bg-emerald-600/90 border-emerald-400 text-white shadow-emerald-500/40 ring-2 ring-emerald-400/40 animate-pulse'
                : 'bg-slate-950/85 text-slate-300 border-slate-700 hover:text-white'
            }`}
            title={isVoiceListening ? 'Sesli Komut Dinlemeyi Kapat' : 'Sesli Komut Dinlemeyi Başlat (Mikrofon)'}
          >
            {isVoiceListening ? <Mic className="w-4 h-4 text-white animate-bounce" /> : <MicOff className="w-4 h-4 text-slate-400" />}
            <span className="hidden sm:inline">{isVoiceListening ? 'Dinliyor' : 'Sesli Komut'}</span>
          </button>

          <button
            onClick={toggleVoiceMute}
            className={`p-1.5 sm:px-3 sm:py-1.5 rounded-xl sm:rounded-2xl backdrop-blur-md border text-[11px] sm:text-xs font-bold flex items-center gap-1.5 transition-all shadow-lg ${
              isVoiceSpeaking
                ? 'bg-indigo-500/30 text-indigo-300 border-indigo-400 shadow-indigo-500/30 animate-pulse'
                : isVoiceMuted
                ? 'bg-rose-950/80 text-rose-300 border-rose-500/40'
                : 'bg-slate-950/85 text-slate-300 border-slate-700 hover:text-white'
            }`}
            title={isVoiceMuted ? 'Sesli Asistanı Aç' : 'Sesli Asistanı Sessize Al'}
          >
            {isVoiceMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            <span className="hidden sm:inline">{isVoiceMuted ? 'Ses Kapalı' : 'Asistan Sesi'}</span>
          </button>

          {onOpenUserGuide && (
            <button
              onClick={onOpenUserGuide}
              className="p-1.5 sm:px-3.5 sm:py-1.5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-indigo-950/90 to-slate-900/90 backdrop-blur-md border border-indigo-500/40 hover:border-indigo-400 text-indigo-200 text-[11px] sm:text-xs font-bold flex items-center gap-1.5 transition-all shadow-lg active:scale-95"
              title="Kullanım Kılavuzu & Sesli Rehber"
            >
              <BookOpen className="w-4 h-4 text-indigo-400" />
              <span className="hidden sm:inline">Kılavuz</span>
            </button>
          )}
        </div>

        {/* HUMAN DETECTION STATUS BANNER */}
        <div className="absolute top-16 sm:top-20 z-20 flex flex-col items-center pointer-events-none animate-fade-in px-2 max-w-[92vw]">
          {isCameraInitializing ? (
            <div className="px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-2xl bg-slate-900/90 backdrop-blur-xl border border-cyan-500/50 shadow-2xl flex items-center gap-2 text-cyan-300 text-[11px] sm:text-xs font-black text-center">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400 shrink-0" />
              <span>KAMERA BAŞLATILIYOR...</span>
            </div>
          ) : detectionStatus.isHumanDetected ? (
            <div 
              className="px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-2xl bg-slate-950/90 backdrop-blur-xl border shadow-2xl flex items-center gap-2 text-[11px] sm:text-xs font-black text-center border-emerald-500/60 text-emerald-300"
            >
              <span className="w-2 h-2 rounded-full animate-ping shrink-0 bg-emerald-400" />
              <UserCheck className="w-4 h-4 text-emerald-400" />
              <span>İNSAN TESPİT EDİLDİ — %{detectionStatus.confidence} REZONANS (TARAMA HAZIR)</span>
            </div>
          ) : (
            <div 
              className="px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-2xl bg-slate-950/90 backdrop-blur-xl border shadow-2xl flex items-center gap-2 text-[11px] sm:text-xs font-black text-center border-amber-500/50 text-amber-300"
            >
              <AlertCircle className="w-4 h-4 text-amber-400 animate-pulse" />
              <span>İNSAN BEKLENİYOR (Kadraja Giriniz)</span>
            </div>
          )}
        </div>

        {/* HUMAN WARNING PROMPT BANNER */}
        {humanWarningMessage && (
          <div className="absolute top-28 sm:top-32 z-30 flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-amber-950/95 border border-amber-500/70 shadow-2xl text-amber-200 text-xs font-bold max-w-md mx-4 animate-bounce">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
              <span>{humanWarningMessage}</span>
            </div>
            <button 
              onClick={() => setHumanWarningMessage(null)}
              className="p-1 rounded-lg bg-amber-900/60 hover:bg-amber-900 text-amber-300 font-black cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Camera Error Message Modal */}
        {cameraError && (
          <div className="absolute inset-0 z-40 bg-slate-950/95 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center space-y-5 animate-fade-in max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/40 shadow-xl shadow-amber-500/10 animate-pulse">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-xl font-black text-white">Kamera Erişimi Gerekli</h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-md leading-relaxed">{cameraError}</p>
            </div>

            <div className="w-full flex flex-col gap-2.5 pt-2">
              <button
                onClick={() => setCameraRetry((retry) => retry + 1)}
                className="w-full px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950 active:scale-95 transition-all"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Kamerayı Yeniden Dene</span>
              </button>
            </div>

            <p className="text-[11px] text-slate-400 border-t border-slate-800/80 pt-3">
              İpucu: Tarayıcınızın adres çubuğundaki kilit veya kamera simgesine tıklayarak kamera iznini onaylayabilirsiniz.
            </p>
          </div>
        )}

        {/* RADIANT SUN-LIKE GLOWING AURA ORB */}
        {showSunIndicator && (
          <div className="absolute bottom-24 right-2.5 sm:right-4 z-20 pointer-events-none animate-fade-in flex flex-col items-end gap-2.5 max-w-[85vw]">
            <div className="relative flex items-center justify-center p-2">
              <div 
                className="absolute w-36 h-36 rounded-full blur-2xl opacity-65 transition-all duration-700 animate-pulse"
                style={{ backgroundColor: activeAuraColor }}
              />

              <div 
                className="absolute w-24 h-24 rounded-full blur-lg opacity-80 transition-all duration-700"
                style={{ backgroundColor: activeSecondaryColor }}
              />

              <svg 
                className="w-28 h-28 animate-[spin_10s_linear_infinite] opacity-95 drop-shadow-[0_0_16px_rgba(255,255,255,0.5)]" 
                viewBox="0 0 100 100"
              >
                {[...Array(16)].map((_, i) => (
                  <line
                    key={i}
                    x1="50"
                    y1={i % 2 === 0 ? "13" : "18"}
                    x2="50"
                    y2={i % 2 === 0 ? "3" : "7"}
                    stroke={i % 2 === 0 ? activeAuraColor : activeSecondaryColor}
                    strokeWidth={i % 2 === 0 ? '4' : '2.5'}
                    strokeLinecap="round"
                    transform={`rotate(${i * 22.5} 50 50)`}
                  />
                ))}
              </svg>

              <div 
                className="absolute w-16 h-16 rounded-full border-2 border-white/90 shadow-2xl flex items-center justify-center transition-all duration-500 overflow-hidden"
                style={{
                  background: `radial-gradient(circle at 35% 35%, #ffffff 0%, ${activeAuraColor} 50%, ${activeSecondaryColor} 100%)`,
                  boxShadow: `0 0 35px ${activeAuraColor}, inset 0 0 15px rgba(255, 255, 255, 0.9)`
                }}
              >
                <div className="w-4 h-4 rounded-full bg-white/90 blur-[1px] -translate-x-1 -translate-y-1 animate-ping opacity-60" />
                <SunMedium className="w-8 h-8 text-white/95 drop-shadow-md" />
              </div>
            </div>

            <div className="px-3.5 py-2.5 rounded-2xl bg-slate-950/90 backdrop-blur-xl border border-white/20 shadow-2xl text-right max-w-[220px] space-y-1">
              <div className="flex items-center justify-end gap-1.5 border-b border-slate-800/80 pb-1">
                <span className="w-2.5 h-2.5 rounded-full animate-pulse" style={{ backgroundColor: activeAuraColor }} />
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-300 truncate">
                  {detectionStatus.targetName}
                </span>
                <UserCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              </div>

              <div className="text-xs sm:text-sm font-black leading-tight" style={{ color: activeAuraColor }}>
                {detectionStatus.dominantAuraName}
              </div>

              <div className="text-[9px] font-mono text-slate-400 flex items-center justify-end gap-1.5 pt-0.5">
                <span className="text-cyan-300 font-bold">{detectionStatus.auraFrequencyHz} Hz</span>
                <span>•</span>
                <span className="text-emerald-400 font-bold">%{detectionStatus.confidence} Rezonans</span>
              </div>
            </div>
          </div>
        )}

        {/* FREQUENCY LOADING OVERLAY */}
        {activeTreatment && (
          <div className="absolute inset-0 z-30 bg-slate-950/75 backdrop-blur-md flex flex-col items-center justify-center p-2.5 sm:p-4 overflow-y-auto animate-fade-in">
            <div className="w-full max-w-xl p-4 sm:p-7 rounded-2xl sm:rounded-3xl bg-slate-900/95 border-2 border-emerald-400/80 shadow-2xl shadow-emerald-950/90 space-y-4 text-center max-h-[88dvh] overflow-y-auto overflow-x-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                {isTreatmentCompleted ? (
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/25 text-emerald-200 border border-emerald-400/60 text-xs font-black">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>FREKANS YÜKLEMESİ TAMAMLANDI</span>
                  </div>
                ) : isTreatmentRunning ? (
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold">
                    <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
                    <span>
                      CANLI FREKANS YÜKLEMESİ AKTİF
                      {normalizedTreatmentQueue.length > 1 ? ` (${activeFreqIndex + 1}/${normalizedTreatmentQueue.length})` : ''}
                    </span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>SÜRE SEÇİN & BAŞLATIN</span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    onClick={onOpenFrequencySelector}
                    className="px-2.5 py-1.5 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/40 text-[11px] font-bold transition-colors cursor-pointer"
                    title="Menüden Farklı veya Çoklu Frekans Seç"
                  >
                    Menüyü Aç
                  </button>

                  <button
                    onClick={handleToggleTreatmentMute}
                    className={`p-2 rounded-xl border transition-colors ${
                      isTreatmentMuted 
                        ? 'bg-rose-950/60 text-rose-300 border-rose-500/40' 
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                    }`}
                    title={isTreatmentMuted ? 'Sesi Aç' : 'Sesi Kapat'}
                  >
                    {isTreatmentMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>

                  <button
                    onClick={handleStopTreatment}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-300 border border-slate-700 transition-colors"
                    title="Yüklemeyi Kapat"
                  >
                    <StopCircle className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <h3 className="text-xl sm:text-2xl font-black text-slate-100">
                  {normalizedTreatmentQueue[activeFreqIndex]?.name || activeTreatment.name}
                </h3>
                <div className="text-sm font-bold font-mono text-emerald-400">
                  {normalizedTreatmentQueue[activeFreqIndex]?.frequencyHz || activeTreatment.frequencyHz || 528} Hz Solfeggio Kuantum Dalgası
                </div>
                {normalizedTreatmentQueue[activeFreqIndex]?.detailedBenefits && (
                  <p className="text-[11px] text-slate-300 leading-relaxed bg-slate-950/70 border border-slate-800 rounded-xl px-3 py-2 mt-2">
                    <strong className="text-emerald-300">Fayda:</strong> {normalizedTreatmentQueue[activeFreqIndex].detailedBenefits}
                  </p>
                )}
              </div>

              {normalizedTreatmentQueue.length > 1 && (
                <div className="text-left bg-slate-950/75 border border-slate-800 rounded-2xl p-3 space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 flex items-center justify-between">
                    <span>Çoklu Frekans Kuyruğu ({normalizedTreatmentQueue.length} Frekans)</span>
                    <span className="text-slate-400">Sırayla Aktarılır</span>
                  </div>
                  <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
                    {normalizedTreatmentQueue.map((item, idx) => (
                      <button
                        key={item.id || `${item.name}-${idx}`}
                        type="button"
                        onClick={() => {
                          setActiveFreqIndex(idx);
                          activeFreqIndexRef.current = idx;
                          if (isTreatmentRunning && !isTreatmentMuted) {
                            soundEngine.playFrequency(item.frequencyHz || 528, 0.45);
                          }
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-xl text-[11px] flex items-center justify-between gap-2 border transition-all cursor-pointer ${
                          idx === activeFreqIndex
                            ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 font-bold'
                            : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <span className="truncate">{idx + 1}. {item.name}</span>
                        <span className="font-mono text-emerald-400 shrink-0">{item.frequencyHz} Hz</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="relative w-32 h-32 mx-auto flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 144 144">
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    stroke="#1e293b"
                    strokeWidth="8"
                    fill="none"
                  />
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    stroke={isTreatmentRunning ? '#10b981' : '#f59e0b'}
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={377}
                    strokeDashoffset={
                      isTreatmentRunning
                        ? 377 - (377 * (treatmentDuration - treatmentTimeLeft)) / treatmentDuration
                        : 0
                    }
                    strokeLinecap="round"
                    className="transition-all duration-1000"
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl sm:text-2xl font-black font-mono text-slate-100">
                    {isTreatmentCompleted
                      ? '00:00'
                      : isTreatmentRunning
                      ? formatTimerDisplay(treatmentTimeLeft)
                      : formatTimerDisplay(treatmentDuration)}
                  </span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">
                    {isTreatmentCompleted ? 'Tamamlandı' : isTreatmentRunning ? 'Kalan Süre' : 'Seçilen Süre'}
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Terapi Frekans Süresi (1 - 30 Dakika)</span>
                </div>
                <div className="flex items-center justify-center gap-1.5 flex-wrap">
                  {[
                    { secs: 15, label: '15 sn' },
                    { secs: 30, label: '30 sn' },
                    { secs: 60, label: '1 dk' },
                    { secs: 180, label: '3 dk' },
                    { secs: 300, label: '5 dk' },
                    { secs: 600, label: '10 dk' },
                    { secs: 1200, label: '20 dk' },
                    { secs: 1800, label: '30 dk' },
                  ].map((preset) => (
                    <button
                      key={preset.secs}
                      onClick={() => handleSelectTreatmentDuration(preset.secs)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        treatmentDuration === preset.secs
                          ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30 scale-105 font-black'
                          : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {isTreatmentCompleted && (
                <div className="p-3.5 rounded-2xl bg-emerald-950/75 border border-emerald-500/50 text-left space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Frekans Yüklemesi Tamamlandı — Bayi Onayı Bekleniyor</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Dilerseniz menüden ek frekans yükleyebilir ya da aşağıdaki <strong className="text-emerald-300">Taramayı Bitir</strong> butonuna tıklayarak tüm yüklenen frekansları, faydalarını ve paranormal/enerji arındırma raporunu açıp PDF olarak indirebilirsiniz.
                  </p>
                </div>
              )}

              <div className="pt-2">
                {isTreatmentCompleted ? (
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
                    <button
                      onClick={handleFinishAndOpenReport}
                      className="w-full sm:flex-1 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-sm sm:text-base shadow-xl shadow-emerald-950/80 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <FileText className="w-5 h-5 text-slate-950" />
                      <span>Taramayı Bitir (Sonuç Raporunu Aç)</span>
                    </button>

                    <button
                      onClick={onOpenFrequencySelector}
                      className="w-full sm:w-auto px-4 py-3.5 rounded-2xl bg-indigo-600/80 hover:bg-indigo-500 text-white border border-indigo-400/50 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Layers className="w-4 h-4" />
                      <span>Ek Frekans Ekle</span>
                    </button>

                    <button
                      onClick={handleStartTreatmentSession}
                      className="w-full sm:w-auto px-4 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Tekrar Yükle</span>
                    </button>
                  </div>
                ) : !isTreatmentRunning ? (
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 flex-wrap">
                    <button
                      onClick={handleStartTreatmentSession}
                      className="w-full sm:flex-1 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-sm sm:text-base shadow-xl shadow-emerald-950/80 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                    >
                      <Play className="w-5 h-5 fill-slate-950 text-slate-950" />
                      <span>FREKANS YÜKLEMESİNİ BAŞLAT ({treatmentDuration >= 60 ? `${treatmentDuration / 60} dk` : `${treatmentDuration} sn`})</span>
                    </button>

                    <button
                      onClick={handleFinishAndOpenReport}
                      className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-extrabold shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Taramayı Bitir</span>
                    </button>

                    <button
                      onClick={handleStopTreatment}
                      className="px-4 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Vazgeç</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                    <button
                      onClick={handleToggleTreatmentPause}
                      className="px-5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Pause className="w-4 h-4" />
                      <span>Duraklat</span>
                    </button>

                    <button
                      onClick={handleFinishAndOpenReport}
                      className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-extrabold shadow-lg shadow-emerald-950/60 flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Taramayı Bitir (Sonuç Raporunu Aç)</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 15-Second Real Live Sensor & Optical Scanning Overlay */}
        {isScanning && (
          <div className="absolute inset-0 z-30 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 space-y-5 animate-fade-in">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90">
                <circle
                  cx="72"
                  cy="72"
                  r="62"
                  stroke="#1e293b"
                  strokeWidth="8"
                  fill="none"
                />
                <circle
                  cx="72"
                  cy="72"
                  r="62"
                  stroke="#10b981"
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray={390}
                  strokeDashoffset={390 - (390 * scanProgress) / 100}
                  strokeLinecap="round"
                  className="transition-all duration-150"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-black font-mono text-emerald-300 drop-shadow-[0_0_12px_rgba(16,185,129,0.5)]">
                  {scanSecondsLeft}s
                </span>
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Kalan Süre
                </span>
              </div>
            </div>

            <div className="space-y-1.5 text-center max-w-sm">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>15 SN CANLI SENSÖR TARAMASI</span>
              </div>
              <h4 className="text-xl font-bold text-slate-100">{detectionStatus.targetName}</h4>
              <p className="text-xs font-semibold text-emerald-400 animate-pulse transition-all">
                {scanPhaseText}
              </p>
            </div>

            <div className="w-full max-w-xs sm:w-80 space-y-1.5">
              <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden border border-slate-700 p-0.5 shadow-inner">
                <div 
                  className="bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 h-full rounded-full transition-all duration-150 shadow-md shadow-emerald-500/50"
                  style={{ width: `${scanProgress}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[11px] font-mono font-bold text-slate-400 px-1">
                <span>0 sn</span>
                <span className="text-emerald-300 font-black text-xs">%{scanProgress} Tamamlandı</span>
                <span>15 sn</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5 text-[10px] font-mono text-slate-300 max-w-lg">
              <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-amber-300">
                Kamera Işıkları: %{liveSensorTelemetry.lightFluctuationPercent}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-orange-300">
                Sensör Titreşimi: %{liveSensorTelemetry.cameraWaveDisturbancePercent}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-rose-300">
                Gölgelenme: %{liveSensorTelemetry.shadowAnomalyPercent}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-cyan-300">
                Ses/Dalga: %{liveSensorTelemetry.audioWaveAnomalyPercent}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-purple-300">
                Renk Sapması: %{liveSensorTelemetry.colorSpectralAnomalyPercent}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-emerald-300">
                Rezonans: {detectionStatus.auraFrequencyHz} Hz
              </span>
            </div>
          </div>
        )}

      </div>

      {/* Bottom Control Bar */}
      <div className="w-full bg-slate-950/95 border-t border-slate-800 p-2.5 sm:p-4 flex items-center justify-between gap-2 sm:gap-3 z-20">
        
        {/* Front / Back Camera Switch Button */}
        <button
          onClick={toggleFacingMode}
          className="p-2.5 sm:px-3.5 sm:py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 flex items-center gap-2 transition-all hover:border-emerald-500/50 shadow-md cursor-pointer shrink-0"
          title="Ön / Arka Kamera Arasında Geçiş Yap"
        >
          <SwitchCamera className="w-5 h-5 text-emerald-400" />
          <span className="text-xs font-bold hidden sm:inline">
            {facingMode === 'user' ? 'Arka Kameraya Geç' : 'Ön Kameraya Geç'}
          </span>
        </button>

        {/* Primary Scan Button strictly for Human Bio-Aura */}
        <button
          onClick={handleStartScan}
          disabled={isScanning || isCameraInitializing}
          className={`flex-1 min-w-0 max-w-md py-3 sm:py-3.5 px-3 sm:px-6 rounded-2xl font-black text-xs sm:text-base flex items-center justify-center gap-1.5 sm:gap-2 shadow-xl transition-all leading-tight ${
            isCameraInitializing || isScanning
              ? 'bg-slate-900/90 text-slate-400 border border-slate-800 cursor-not-allowed opacity-80 shadow-lg'
              : detectionStatus.isHumanDetected
              ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 shadow-emerald-950/60 hover:scale-[1.02] active:scale-[0.98] cursor-pointer ring-2 ring-emerald-400/40'
              : 'bg-amber-950/70 hover:bg-amber-900/80 text-amber-200 border border-amber-500/50 shadow-amber-950/40 hover:scale-[1.01] cursor-pointer'
          }`}
        >
          {isCameraInitializing ? (
            <>
              <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5 animate-spin text-cyan-400 shrink-0" />
              <span className="truncate">KAMERA HAZIRLANIYOR...</span>
            </>
          ) : isScanning ? (
            <>
              <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5 animate-spin text-emerald-400 shrink-0" />
              <span className="truncate">TARANIYOR (%{scanProgress})</span>
            </>
          ) : detectionStatus.isHumanDetected ? (
            <>
              <UserCheck className="w-4 h-4 sm:w-5 sm:h-5 text-slate-950 shrink-0" />
              <span className="truncate">15 SN TARAMAYI BAŞLAT</span>
            </>
          ) : (
            <>
              <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 animate-pulse shrink-0" />
              <span className="truncate">İNSAN BEKLENİYOR</span>
            </>
          )}
        </button>

        {/* Sun Indicator Toggle Button */}
        <button
          onClick={() => setShowSunIndicator((prev) => !prev)}
          className={`p-2.5 sm:p-3 rounded-2xl border transition-colors cursor-pointer shrink-0 ${
            showSunIndicator 
              ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40' 
              : 'bg-slate-900 text-slate-500 border-slate-800'
          }`}
          title={showSunIndicator ? 'Aura Güneşini Gizle' : 'Aura Güneşini Göster'}
        >
          {showSunIndicator ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
        </button>

      </div>

    </div>
  );
};
