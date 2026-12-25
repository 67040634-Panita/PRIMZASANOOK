let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function playTone(
  ctx: AudioContext,
  frequency: number,
  startOffset: number,
  duration: number,
  volume: number,
  type: OscillatorType = 'triangle'
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playCorrectSound(combo: number, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const semitoneBoost = Math.min(Math.max(combo - 1, 0), 6);
  const factor = Math.pow(2, semitoneBoost / 12);
  playTone(ctx, 523.25 * factor, 0, 0.14, 0.11, 'triangle');
  playTone(ctx, 659.25 * factor, 0.075, 0.22, 0.11, 'triangle');
}

export function playWrongSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 260, 0, 0.15, 0.09, 'sine');
  playTone(ctx, 196, 0.09, 0.22, 0.09, 'sine');
}

export function playTickSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 880, 0, 0.045, 0.035, 'sine');
}

export function playFinishSound(accuracy: number, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (accuracy >= 0.7) {
    playTone(ctx, 523.25, 0, 0.18, 0.09, 'triangle');
    playTone(ctx, 659.25, 0.1, 0.18, 0.09, 'triangle');
    playTone(ctx, 783.99, 0.2, 0.22, 0.09, 'triangle');
    playTone(ctx, 1046.5, 0.31, 0.42, 0.1, 'triangle');
  } else {
    playTone(ctx, 440, 0, 0.16, 0.08, 'triangle');
    playTone(ctx, 523.25, 0.11, 0.28, 0.08, 'triangle');
  }
}

export function canSpeakEnglish(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speakEnglishWord(word: string): void {
  if (!canSpeakEnglish()) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on restricted browsers
  }
}
