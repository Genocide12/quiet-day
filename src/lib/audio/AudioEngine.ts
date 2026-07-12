// Web Audio API engine — процедурный звук без файлов
'use client';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientNodes: { osc: OscillatorNode; gain: GainNode }[] = [];
  private ambientTimer: ReturnType<typeof setTimeout> | null = null;
  private ambientPlaying = false;

  ensureCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.5;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  setMasterVolume(v: number) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, v)), this.ctx.currentTime);
    }
  }

  // Bell — soft, with harmonics (for session end)
  bell(freq = 220, durationSec = 4.5) {
    const ctx = this.ensureCtx();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    // Bell-like partials (inharmonic)
    const partials = [
      { ratio: 1.0, gain: 0.35, decay: durationSec },
      { ratio: 2.76, gain: 0.22, decay: durationSec * 0.7 },
      { ratio: 5.4, gain: 0.14, decay: durationSec * 0.5 },
      { ratio: 8.93, gain: 0.08, decay: durationSec * 0.35 },
    ];
    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq * p.ratio;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(p.gain, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + p.decay + 0.05);
    });
  }

  // Soft tone for breath cues — gentle inhale/exhale
  breathCue(direction: 'in' | 'out') {
    const ctx = this.ensureCtx();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const startFreq = direction === 'in' ? 220 : 440;
    const endFreq = direction === 'in' ? 440 : 220;
    const dur = 0.6;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.18, now + 0.1);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  }

  // Click for water increment
  drop() {
    const ctx = this.ensureCtx();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.15);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.25, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  // Generative ambient — low drone + LFO + pentatonic sparks
  startAmbient() {
    const ctx = this.ensureCtx();
    if (!ctx || !this.masterGain || this.ambientPlaying) return;
    this.ambientPlaying = true;

    // Drone (110 Hz) with slight detune layers
    const droneFreqs = [110, 110.5, 220];
    droneFreqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 2 ? 'triangle' : 'sine';
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = i === 2 ? 0.04 : 0.07;
      // LFO for breathing modulation
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.08 + i * 0.02;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.03;
      lfo.connect(lfoGain);
      lfoGain.connect(g.gain);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start();
      lfo.start();
      this.ambientNodes.push({ osc, gain: g });
      this.ambientNodes.push({ osc: lfo, gain: lfoGain });
    });

    // Random pentatonic sparks
    const pentatonic = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33]; // C D E G A C D
    const scheduleSpark = () => {
      if (!this.ambientPlaying || !this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const freq = pentatonic[Math.floor(Math.random() * pentatonic.length)];
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.05, now + 0.4);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.5);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 4);
      const nextDelay = 3000 + Math.random() * 5000;
      this.ambientTimer = setTimeout(scheduleSpark, nextDelay);
    };
    this.ambientTimer = setTimeout(scheduleSpark, 1500);
  }

  stopAmbient() {
    this.ambientPlaying = false;
    if (this.ambientTimer) {
      clearTimeout(this.ambientTimer);
      this.ambientTimer = null;
    }
    this.ambientNodes.forEach(({ osc, gain }) => {
      try {
        if (this.ctx) {
          gain.gain.cancelScheduledValues(this.ctx.currentTime);
          gain.gain.setValueAtTime(gain.gain.value, this.ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.5);
        }
        osc.stop(this.ctx ? this.ctx.currentTime + 0.6 : 0);
      } catch {
        /* ignore */
      }
    });
    this.ambientNodes = [];
  }

  isAmbientPlaying() {
    return this.ambientPlaying;
  }
}

export const audioEngine = new AudioEngine();
