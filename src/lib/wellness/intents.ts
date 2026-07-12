// Daily intents — short, calm phrases for the hero section
import type { Localized } from '@/lib/wellness/types';

export const DAILY_INTENTS: { id: string; text: Localized }[] = [
  { id: 'presence', text: { ru: 'Сегодня я замедляюсь', en: 'Today I slow down' } },
  { id: 'breath', text: { ru: 'Сегодня я дышу полно', en: 'Today I breathe fully' } },
  { id: 'water', text: { ru: 'Сегодня я пью воду с вниманием', en: 'Today I drink water with attention' } },
  { id: 'kindness', text: { ru: 'Сегодня я добр к себе', en: 'Today I am kind to myself' } },
  { id: 'pause', text: { ru: 'Сегодня я делаю тихие паузы', en: 'Today I take quiet pauses' } },
  { id: 'listen', text: { ru: 'Сегодня я слушаю тело', en: 'Today I listen to my body' } },
  { id: 'gratitude', text: { ru: 'Сегодня я замечаю хорошее', en: 'Today I notice the good' } },
  { id: 'release', text: { ru: 'Сегодня я отпускаю лишнее', en: 'Today I release what is extra' } },
  { id: 'warmth', text: { ru: 'Сегодня я несу тепло внутри', en: 'Today I carry warmth within' } },
  { id: 'clarity', text: { ru: 'Сегодня я ищу ясность', en: 'Today I seek clarity' } },
  { id: 'softness', text: { ru: 'Сегодня я бываю мягким', en: 'Today I am gentle' } },
  { id: 'rhythm', text: { ru: 'Сегодня я иду в своём ритме', en: 'Today I move at my own pace' } },
];

export function dailyIntent(dateStr: string): { id: string; text: Localized } {
  const seed = parseInt(dateStr.replace(/-/g, ''), 10);
  const idx = Math.abs(seed) % DAILY_INTENTS.length;
  return DAILY_INTENTS[idx];
}
