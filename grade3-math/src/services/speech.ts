/** Offline browser speech synthesis for reading Chinese math prompts aloud */

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function normalizeMathForSpeech(text: string): string {
  return text
    .replace(/(\d+)\s*\/\s*(\d+)/g, '$2分之$1')
    .replace(/\+/g, '加')
    .replace(/-/g, '减')
    .replace(/×/g, '乘')
    .replace(/÷/g, '除以')
    .replace(/=/g, '等于')
    .replace(/>/g, '大于')
    .replace(/</g, '小于');
}

export function speakChinese(text: string) {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(normalizeMathForSpeech(text));
    utterance.lang = 'zh-CN';
    utterance.rate = 0.92;
    utterance.pitch = 1.05;
    const voices = window.speechSynthesis.getVoices();
    const zhVoice = voices.find((v) => v.lang.toLowerCase().startsWith('zh'));
    if (zhVoice) utterance.voice = zhVoice;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully ignore speech errors on restricted devices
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

/** Gentle synthesized Web Audio feedback (zero external audio files needed) */
export function playFeedbackTone(kind: 'success' | 'try-again' | 'celebrate') {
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
      gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    };

    if (kind === 'success') {
      playNote(523.25, now, 0.14);
      playNote(659.25, now + 0.1, 0.18);
    } else if (kind === 'try-again') {
      playNote(330, now, 0.16, 0.06);
      playNote(293.66, now + 0.12, 0.2, 0.06);
    } else {
      playNote(523.25, now, 0.14);
      playNote(659.25, now + 0.1, 0.14);
      playNote(783.99, now + 0.2, 0.16);
      playNote(1046.5, now + 0.32, 0.28);
    }
  } catch {
    // ignore autoplay restriction
  }
}
