// i18n utilities for Quiet Day
import type { Lang, Localized } from '@/lib/wellness/types';

export type { Lang, Localized };

export function detectLang(): Lang {
  if (typeof window === 'undefined') return 'ru';
  try {
    const stored = localStorage.getItem('quiet-day-lang');
    if (stored === 'ru' || stored === 'en') return stored;
  } catch {
    /* ignore */
  }
  // Telegram WebApp
  const tg = (window as unknown as { Telegram?: { WebApp?: { initDataUnsafe?: { user?: { language_code?: string } } } } }).Telegram?.WebApp;
  const tgLang = tg?.initDataUnsafe?.user?.language_code;
  if (tgLang === 'en') return 'en';
  if (tgLang === 'ru' || tgLang === 'uk' || tgLang === 'be') return 'ru';
  const nav = navigator.language?.toLowerCase() ?? '';
  if (nav.startsWith('en')) return 'en';
  return 'ru';
}

export function setLang(lang: Lang) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('quiet-day-lang', lang);
  } catch {
    /* ignore */
  }
}

export function tr(loc: Localized | undefined, lang: Lang): string {
  if (!loc) return '';
  return loc[lang] ?? loc.ru ?? '';
}

const REFLECTION_PROMPTS: { id: string; q: Localized }[] = [
  { id: 'presence', q: { ru: 'Что сегодня было по-настоящему вашим?', en: 'What felt truly yours today?' } },
  { id: 'body', q: { ru: 'Как ваше тело чувствовало себя сегодня?', en: 'How did your body feel today?' } },
  { id: 'water', q: { ru: 'Когда вы последний раз пили воду и что почувствовали?', en: 'When did you last drink water and what did you notice?' } },
  { id: 'breath', q: { ru: 'Где в теле вы ощутили дыхание сейчас?', en: 'Where in your body do you feel your breath right now?' } },
  { id: 'slow', q: { ru: 'Что сегодня заставило вас замедлиться?', en: 'What slowed you down today?' } },
  { id: 'grateful', q: { ru: 'За что вы сегодня благодарны?', en: 'What are you grateful for today?' } },
  { id: 'release', q: { ru: 'Что стоит отпустить перед сном?', en: 'What is worth releasing before sleep?' } },
  { id: 'tomorrow', q: { ru: 'Какое одно тихое действие вы хотите встретить завтра?', en: 'What is one quiet action you want to meet tomorrow?' } },
  { id: 'energy', q: { ru: 'Где сегодня была ваша энергия, а где — утечка?', en: 'Where was your energy today, and where did it leak?' } },
  { id: 'kindness', q: { ru: 'Как вы были добры к себе сегодня?', en: 'How were you kind to yourself today?' } },
  { id: 'pause', q: { ru: 'Когда вы сегодня остановились, чтобы просто быть?', en: 'When did you stop today just to be?' } },
  { id: 'sound', q: { ru: 'Какой звук сегодня был для вас тихой опорой?', en: 'What sound today was a quiet support for you?' } },
];

export function pickReflectionPrompt(dateStr: string, offset = 0): { id: string; q: Localized } {
  // deterministic by date: same prompt on same day
  const seed = parseInt(dateStr.replace(/-/g, ''), 10) + offset;
  const idx = Math.abs(seed) % REFLECTION_PROMPTS.length;
  return REFLECTION_PROMPTS[idx];
}

export const ALL_PROMPTS = REFLECTION_PROMPTS;
