// Haptics service — вибро на всех платформах + audio haptic fallback для Safari iOS
'use client';

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function resumeAudioOnGesture() {
  getCtx();
}

function playAudioHaptic(intensity: 'soft' | 'medium' | 'strong' = 'soft') {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const freq = intensity === 'strong' ? 45 : intensity === 'medium' ? 60 : 80;
  const dur = intensity === 'strong' ? 0.22 : 0.15;

  // Low sine "thump"
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.5, now + dur);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(intensity === 'strong' ? 0.6 : 0.35, now + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur);

  // Filtered noise burst for tactile feel
  try {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq * 4;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = intensity === 'strong' ? 0.18 : 0.1;
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + dur);
  } catch {
    /* ignore */
  }
}

function tgHaptic(style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') {
  try {
    const tg = (window as unknown as { Telegram?: { WebApp?: { HapticFeedback?: { impactOccurred: (s: string) => void } } } }).Telegram?.WebApp;
    tg?.HapticFeedback?.impactOccurred?.(style);
  } catch {
    /* ignore */
  }
}

class HapticsService {
  private enabled = true;
  setEnabled(v: boolean) {
    this.enabled = v;
  }
  click(intensity: 'soft' | 'medium' | 'strong' = 'soft') {
    if (!this.enabled) return;
    resumeAudioOnGesture();
    // Telegram
    const styleMap = { soft: 'soft', medium: 'medium', strong: 'heavy' } as const;
    tgHaptic(styleMap[intensity]);
    // navigator.vibrate (Chrome Android)
    try {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(intensity === 'strong' ? 30 : intensity === 'medium' ? 20 : 10);
      }
    } catch {
      /* ignore */
    }
    // Audio fallback for Safari iOS / others
    playAudioHaptic(intensity);
  }
  success() {
    if (!this.enabled) return;
    resumeAudioOnGesture();
    try {
      const tg = (window as unknown as { Telegram?: { WebApp?: { HapticFeedback?: { notificationOccurred: (t: string) => void } } } }).Telegram?.WebApp;
      tg?.HapticFeedback?.notificationOccurred?.('success');
    } catch {
      /* ignore */
    }
    try {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate([10, 30, 10]);
    } catch {
      /* ignore */
    }
    playAudioHaptic('medium');
  }
}

export const haptics = new HapticsService();
