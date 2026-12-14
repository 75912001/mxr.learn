import type { AccentPreference } from '../types/learning';

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

function pickVoice(langPrefix: string): SpeechSynthesisVoice | undefined {
  if (!isSpeechSupported()) return undefined;
  const voices = window.speechSynthesis.getVoices();
  const exact = voices.find((v) => v.lang.toLowerCase() === langPrefix.toLowerCase());
  if (exact) return exact;
  const base = langPrefix.split('-')[0].toLowerCase();
  return voices.find((v) => v.lang.toLowerCase().startsWith(base));
}

export interface SpeakEnglishOptions {
  accent?: AccentPreference;
  slow?: boolean;
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
}

export function speakEnglish(text: string, options: SpeakEnglishOptions = {}) {
  if (!isSpeechSupported() || !text.trim()) {
    options.onEnd?.();
    return;
  }
  const { accent = 'en-US', slow = false, pitch = 1.03, onStart, onEnd } = options;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = accent;
    utterance.rate = slow ? 0.68 : 0.92;
    utterance.pitch = pitch;
    const voice = pickVoice(accent);
    if (voice) utterance.voice = voice;
    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
  }
}

export function speakChinese(text: string) {
  if (!isSpeechSupported() || !text.trim()) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.96;
    utterance.pitch = 1.04;
    const voice = pickVoice('zh-CN');
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  } catch {
    // ignore speech errors
  }
}

export function stopSpeaking() {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export interface SpeechCheckResult {
  transcript: string;
  score: number; // 0..100
  matched: boolean;
}

function normalizeForCompare(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function computePronunciationSimilarity(target: string, spoken: string): number {
  const a = normalizeForCompare(target);
  const b = normalizeForCompare(spoken);
  if (!a || !b) return 0;
  if (a === b) return 100;
  const wordsA = a.split(' ');
  const wordsB = b.split(' ');
  const setB = new Set(wordsB);
  const hits = wordsA.filter((w) => setB.has(w)).length;
  return Math.round((hits / Math.max(wordsA.length, 1)) * 100);
}

/** Optional microphone follow-along check using browser Web Speech Recognition */
export function startEnglishListening(
  targetText: string,
  accent: AccentPreference,
  onResult: (res: SpeechCheckResult) => void,
  onError: (msg: string) => void
): () => void {
  if (!isSpeechRecognitionSupported()) {
    onError('当前浏览器不支持离线语音识别，请直接跟读并点击“我读完了”。');
    return () => {};
  }
  const w = window as unknown as Record<string, new () => {
    lang: string;
    interimResults: boolean;
    maxAlternatives: number;
    onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
    onerror: ((ev: { error: string }) => void) | null;
    start: () => void;
    stop: () => void;
  }>;
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  try {
    const rec = new Ctor();
    rec.lang = accent;
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    rec.onresult = (ev) => {
      const first = ev.results?.[0];
      let bestTranscript = '';
      let bestScore = 0;
      if (first) {
        for (let i = 0; i < first.length; i++) {
          const t = first[i].transcript || '';
          const s = computePronunciationSimilarity(targetText, t);
          if (s >= bestScore) {
            bestScore = s;
            bestTranscript = t;
          }
        }
      }
      onResult({
        transcript: bestTranscript,
        score: bestScore,
        matched: bestScore >= 60,
      });
    };
    rec.onerror = (ev) => {
      onError(
        ev.error === 'not-allowed'
          ? '未获得麦克风权限，请在浏览器地址栏允许麦克风后再试。'
          : '没有听清楚哦，请靠近麦克风再试一次！'
      );
    };
    rec.start();
    return () => {
      try {
        rec.stop();
      } catch {
        // ignore
      }
    };
  } catch {
    onError('启动麦克风失败，请直接使用听读模式。');
    return () => {};
  }
}

/** Gentle synthesized Web Audio tones (zero external audio files needed) */
export function playFeedbackTone(kind: 'success' | 'try-again' | 'celebrate' | 'pop') {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const playNote = (freq: number, start: number, duration: number, gainPeak = 0.08) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    };

    if (kind === 'pop') {
      playNote(587.33, now, 0.07, 0.05);
    } else if (kind === 'success') {
      playNote(523.25, now, 0.13);
      playNote(659.25, now + 0.09, 0.17);
    } else if (kind === 'try-again') {
      playNote(330, now, 0.14, 0.055);
      playNote(293.66, now + 0.11, 0.18, 0.055);
    } else {
      playNote(523.25, now, 0.13);
      playNote(659.25, now + 0.1, 0.13);
      playNote(783.99, now + 0.2, 0.15);
      playNote(1046.5, now + 0.32, 0.26);
    }
  } catch {
    // ignore autoplay restriction
  }
}
