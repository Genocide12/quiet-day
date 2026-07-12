// Zustand store for Quiet Day with persist + migrate
'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  type DayEntry,
  type Settings,
  type MoodLevel,
  type BreathingPattern,
  type BreathingSession,
  type BreathingPhase,
  type SleepLog,
  type MovementLog,
  type ReflectionLog,
  type Lang,
  DEFAULT_SETTINGS,
  BREATHING_PATTERNS,
  todayStr,
  emptyDay,
} from '@/lib/wellness/types';
import { pickReflectionPrompt } from '@/lib/i18n';

interface WellnessState {
  settings: Settings;
  days: Record<string, DayEntry>; // by date YYYY-MM-DD
  activeSession: {
    pattern: BreathingPattern;
    phaseIndex: number;
    cycle: number;
    startedAt: number;
    phaseEndsAt: number;
  } | null;
}

interface WellnessActions {
  setLang: (lang: Lang) => void;
  setSettings: (patch: Partial<Settings>) => void;
  resetAll: () => void;

  getToday: () => DayEntry;
  getDay: (date: string) => DayEntry | undefined;

  // Water
  addWater: (glasses?: number) => void;
  setWaterGoal: (goal: number) => void;

  // Mood
  setMood: (slot: 'morning' | 'evening', level: MoodLevel, note?: string) => void;

  // Sleep
  setSleep: (sleep: SleepLog) => void;

  // Movement
  setMovement: (m: MovementLog) => void;

  // Reflection
  setReflection: (r: ReflectionLog) => void;

  // Breathing
  startSession: (pattern: BreathingPattern) => BreathingSession | null;
  finishSession: (cycles: number, durationSec: number, pattern: BreathingPattern) => void;
  cancelSession: () => void;

  // Stats helpers
  exportJSON: () => string;
}

function ensureToday(state: WellnessState): DayEntry {
  const date = todayStr();
  return state.days[date] ?? emptyDay(date, state.settings.waterGoal);
}

export const useWellnessStore = create<WellnessState & WellnessActions>()(
  persist(
    (set, get) => ({
      settings: DEFAULT_SETTINGS,
      days: {},
      activeSession: null,

      setLang: (lang) => {
        set((s) => ({ settings: { ...s.settings, lang } }));
        try {
          localStorage.setItem('quiet-day-lang', lang);
        } catch {
          /* ignore */
        }
      },

      setSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      resetAll: () => {
        set({ days: {}, activeSession: null, settings: DEFAULT_SETTINGS });
        try {
          localStorage.removeItem('quiet-day-lang');
        } catch {
          /* ignore */
        }
      },

      getToday: () => ensureToday(get()),
      getDay: (date) => get().days[date],

      addWater: (glasses = 1) =>
        set((s) => {
          const date = todayStr();
          const cur = s.days[date] ?? emptyDay(date, s.settings.waterGoal);
          const newGlasses = Math.max(0, Math.min(20, cur.water.glasses + glasses));
          const updated: DayEntry = {
            ...cur,
            water: {
              ...cur.water,
              glasses: newGlasses,
              goal: s.settings.waterGoal,
              history: [...cur.water.history, { at: Date.now(), glasses: newGlasses }],
            },
          };
          return { days: { ...s.days, [date]: updated } };
        }),

      setWaterGoal: (goal) =>
        set((s) => ({ settings: { ...s.settings, waterGoal: Math.max(1, Math.min(20, goal)) } })),

      setMood: (slot, level, note) =>
        set((s) => {
          const date = todayStr();
          const cur = s.days[date] ?? emptyDay(date, s.settings.waterGoal);
          const mood = { ...cur.mood, [slot]: level, date };
          if (note !== undefined) mood.note = note;
          return { days: { ...s.days, [date]: { ...cur, mood } } };
        }),

      setSleep: (sleep) =>
        set((s) => {
          const date = todayStr();
          const cur = s.days[date] ?? emptyDay(date, s.settings.waterGoal);
          return { days: { ...s.days, [date]: { ...cur, sleep } } };
        }),

      setMovement: (m) =>
        set((s) => {
          const date = todayStr();
          const cur = s.days[date] ?? emptyDay(date, s.settings.waterGoal);
          return { days: { ...s.days, [date]: { ...cur, movement: m } } };
        }),

      setReflection: (r) =>
        set((s) => {
          const date = todayStr();
          const cur = s.days[date] ?? emptyDay(date, s.settings.waterGoal);
          return { days: { ...s.days, [date]: { ...cur, reflection: r } } };
        }),

      startSession: (pattern) => {
        const cfg = BREATHING_PATTERNS[pattern];
        const now = Date.now();
        const session: BreathingSession = {
          id: `${now}`,
          date: todayStr(),
          startedAt: now,
          durationSec: 0,
          pattern,
          cycles: 0,
        };
        set((s) => ({
          activeSession: {
            pattern,
            phaseIndex: 0,
            cycle: 0,
            startedAt: now,
            phaseEndsAt: now + cfg.phases[0].duration * 1000,
          },
        }));
        // session saved on finish; return for caller if needed
        void session;
        return null;
      },

      finishSession: (cycles, durationSec, pattern) => {
        set((s) => {
          const date = todayStr();
          const cur = s.days[date] ?? emptyDay(date, s.settings.waterGoal);
          const session: BreathingSession = {
            id: `${Date.now()}`,
            date,
            startedAt: Date.now() - durationSec * 1000,
            durationSec,
            pattern,
            cycles,
          };
          return {
            days: { ...s.days, [date]: { ...cur, breathing: [...cur.breathing, session] } },
            activeSession: null,
          };
        });
      },

      cancelSession: () => set({ activeSession: null }),

      exportJSON: () => {
        const { days, settings } = get();
        return JSON.stringify({ exportedAt: new Date().toISOString(), settings, days }, null, 2);
      },
    }),
    {
      name: 'quiet-day-store',
      version: 1,
      migrate: (persisted: unknown, version: number) => {
        // future migrations go here
        if (!persisted || typeof persisted !== 'object') return persisted;
        const p = persisted as Partial<WellnessState>;
        if (version < 1 && p.settings) {
          // ensure all reminders flags exist
          p.settings = { ...DEFAULT_SETTINGS, ...p.settings };
        }
        return p;
      },
    },
  ),
);

// Helper to get current phase for a running session
export function currentPhase(active: WellnessState['activeSession']): {
  phase: BreathingPhase;
  index: number;
  cycle: number;
  nextAt: number;
} | null {
  if (!active) return null;
  const cfg = BREATHING_PATTERNS[active.pattern];
  return {
    phase: cfg.phases[active.phaseIndex],
    index: active.phaseIndex,
    cycle: active.cycle,
    nextAt: active.phaseEndsAt,
  };
}

// Get reflection prompt for today
export function todayReflection(lang: Lang) {
  const date = todayStr();
  const prompt = pickReflectionPrompt(date);
  return prompt;
}
