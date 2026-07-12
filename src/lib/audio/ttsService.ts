// TTS service — очередь с кэшем для клиентской стороны
'use client';

import type { Lang } from '@/lib/wellness/types';

interface QueueItem {
  text: string;
  lang: Lang;
  gender: 'female' | 'male';
  onPlayed?: () => void;
  id: number;
}

class TTSService {
  private queue: QueueItem[] = [];
  private playing = false;
  private currentAudio: HTMLAudioElement | null = null;
  private cache = new Map<string, string>(); // key → blob URL
  private enabled = true;
  private counter = 0;

  setEnabled(v: boolean) {
    this.enabled = v;
    if (!v) this.stop();
  }

  private cacheKey(text: string, lang: Lang, gender: 'female' | 'male') {
    return `${lang}|${gender}|${text}`;
  }

  async speak(text: string, lang: Lang, gender: 'female' | 'male', onPlayed?: () => void) {
    if (!this.enabled || !text.trim()) {
      onPlayed?.();
      return;
    }
    const id = ++this.counter;
    this.queue.push({ text, lang, gender, onPlayed, id });
    if (!this.playing) this.processQueue();
  }

  private async processQueue() {
    if (this.queue.length === 0) {
      this.playing = false;
      return;
    }
    this.playing = true;
    const item = this.queue.shift()!;
    try {
      let url = this.cache.get(this.cacheKey(item.text, item.lang, item.gender));
      if (!url) {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: item.text, lang: item.lang, gender: item.gender }),
        });
        if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);
        const blob = await res.blob();
        url = URL.createObjectURL(blob);
        this.cache.set(this.cacheKey(item.text, item.lang, item.gender), url);
      }
      await this.playURL(url);
      item.onPlayed?.();
    } catch (e) {
      console.warn('TTS failed:', e);
      item.onPlayed?.();
    } finally {
      // process next
      this.processQueue();
    }
  }

  private playURL(url: string): Promise<void> {
    return new Promise((resolve) => {
      const audio = new Audio(url);
      this.currentAudio = audio;
      audio.onended = () => {
        this.currentAudio = null;
        resolve();
      };
      audio.onerror = () => {
        this.currentAudio = null;
        resolve();
      };
      audio.play().catch(() => {
        this.currentAudio = null;
        resolve();
      });
    });
  }

  stop() {
    this.queue = [];
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio = null;
    }
    this.playing = false;
  }

  isPlaying() {
    return this.playing;
  }
}

export const ttsService = new TTSService();
