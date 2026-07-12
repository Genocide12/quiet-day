// Wellness types for Quiet Day app

export type Lang = 'ru' | 'en';
export type Localized = { ru: string; en: string };

export type ThemePhase = 'morning' | 'day' | 'dusk' | 'night';

export type MoodLevel = 1 | 2 | 3 | 4 | 5;

export type BreathingPattern = '4-7-8' | 'box' | 'coherent' | 'relax';

export interface BreathingPhase {
  name: 'inhale' | 'hold-in' | 'exhale' | 'hold-out';
  duration: number; // seconds
  label: Localized;
}

export interface BreathingSession {
  id: string;
  date: string; // ISO date (YYYY-MM-DD)
  startedAt: number; // timestamp
  durationSec: number;
  pattern: BreathingPattern;
  cycles: number;
}

export interface WaterLog {
  date: string; // YYYY-MM-DD
  glasses: number; // 0..8
  goal: number; // default 8
  history: { at: number; glasses: number }[]; // every increment event
}

export interface MoodLog {
  date: string;
  morning?: MoodLevel;
  evening?: MoodLevel;
  note?: string;
}

export interface SleepLog {
  date: string; // date you woke up
  hours: number;
  quality: 1 | 2 | 3 | 4 | 5;
  bedTime?: string; // HH:MM
  wakeTime?: string;
}

export interface MovementLog {
  date: string;
  steps?: number;
  activeMinutes?: number;
  kind?: string; // walk, yoga, gym...
}

export interface ReflectionLog {
  date: string;
  promptId: string;
  question: Localized;
  answer: string;
  createdAt: number;
}

export interface DayEntry {
  date: string; // YYYY-MM-DD
  water: WaterLog;
  mood: MoodLog;
  sleep?: SleepLog;
  movement?: MovementLog;
  reflection?: ReflectionLog;
  breathing: BreathingSession[];
}

export interface Settings {
  lang: Lang;
  theme: 'auto' | ThemePhase;
  waterGoal: number;
  ttsEnabled: boolean;
  ttsGender: 'female' | 'male';
  ambientEnabled: boolean;
  hapticsEnabled: boolean;
  reminders: {
    water: boolean;
    mood: boolean;
    reflection: boolean;
  };
}

export const DEFAULT_SETTINGS: Settings = {
  lang: 'ru',
  theme: 'auto',
  waterGoal: 8,
  ttsEnabled: true,
  ttsGender: 'female',
  ambientEnabled: true,
  hapticsEnabled: true,
  reminders: {
    water: true,
    mood: true,
    reflection: true,
  },
};

export const BREATHING_PATTERNS: Record<BreathingPattern, { label: Localized; phases: BreathingPhase[]; cyclesTarget: number }> = {
  '4-7-8': {
    label: { ru: '4-7-8 расслабление', en: '4-7-8 relax' },
    phases: [
      { name: 'inhale', duration: 4, label: { ru: 'Вдох', en: 'Inhale' } },
      { name: 'hold-in', duration: 7, label: { ru: 'Задержка', en: 'Hold' } },
      { name: 'exhale', duration: 8, label: { ru: 'Выдох', en: 'Exhale' } },
    ],
    cyclesTarget: 4,
  },
  box: {
    label: { ru: 'Квадрат', en: 'Box' },
    phases: [
      { name: 'inhale', duration: 4, label: { ru: 'Вдох', en: 'Inhale' } },
      { name: 'hold-in', duration: 4, label: { ru: 'Задержка', en: 'Hold' } },
      { name: 'exhale', duration: 4, label: { ru: 'Выдох', en: 'Exhale' } },
      { name: 'hold-out', duration: 4, label: { ru: 'Пауза', en: 'Pause' } },
    ],
    cyclesTarget: 6,
  },
  coherent: {
    label: { ru: 'Когерентное 5-5', en: 'Coherent 5-5' },
    phases: [
      { name: 'inhale', duration: 5, label: { ru: 'Вдох', en: 'Inhale' } },
      { name: 'exhale', duration: 5, label: { ru: 'Выдох', en: 'Exhale' } },
    ],
    cyclesTarget: 8,
  },
  relax: {
    label: { ru: 'Расслабление 3-6', en: 'Relax 3-6' },
    phases: [
      { name: 'inhale', duration: 3, label: { ru: 'Вдох', en: 'Inhale' } },
      { name: 'exhale', duration: 6, label: { ru: 'Выдох', en: 'Exhale' } },
    ],
    cyclesTarget: 8,
  },
};

export const MOOD_LABELS: Record<MoodLevel, Localized> = {
  1: { ru: 'Тяжело', en: 'Rough' },
  2: { ru: 'Так себе', en: 'Low' },
  3: { ru: 'Нормально', en: 'OK' },
  4: { ru: 'Хорошо', en: 'Good' },
  5: { ru: 'Прекрасно', en: 'Great' },
};

export const MOOD_EMOJI: Record<MoodLevel, string> = {
  1: '😔',
  2: '😕',
  3: '😐',
  4: '🙂',
  5: '😊',
};

export function todayStr(tz = 'Europe/Moscow'): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: tz });
}

export function emptyWater(date: string, goal: number): WaterLog {
  return { date, glasses: 0, goal, history: [] };
}

export function emptyDay(date: string, goal: number): DayEntry {
  return {
    date,
    water: emptyWater(date, goal),
    mood: { date },
    breathing: [],
  };
}
