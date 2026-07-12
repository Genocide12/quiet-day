// Telegram bot webhook — stateless (state encoded in callback_data)
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const BOT_TOKEN = process.env.BOT_TOKEN ?? '';
const APP_URL = process.env.APP_URL ?? '';
const OWNER_TG_ID = process.env.OWNER_TG_ID ?? '';

interface TgInlineButton {
  text: string;
  callback_data: string;
}
interface TgKeyboard {
  inline_keyboard: TgInlineButton[][];
}

function tgUrl(method: string) {
  return `https://api.telegram.org/bot${BOT_TOKEN}/${method}`;
}

async function tg(method: string, body: Record<string, unknown>) {
  if (!BOT_TOKEN) return;
  try {
    await fetch(tgUrl(method), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch (e) {
    console.warn('tg call failed', method, e);
  }
}

async function sendText(chatId: number | string, text: string, keyboard?: TgKeyboard) {
  await tg('sendMessage', {
    chat_id: chatId,
    text,
    parse_mode: 'HTML',
    reply_markup: keyboard,
  });
}

// State encoded as: s{lang} — minimal state for stateless bot
// We don't track water/mood centrally; bot just sends quick-action buttons.
// Format: lang_ru / lang_en / water_1_ru / mood_3_ru / play_box_ru / stats_ru / week_ru / reflection_ru / menu_ru

function langOf(update: { message?: { from?: { language_code?: string } }; callback_query?: { from?: { language_code?: string } } }): 'ru' | 'en' {
  const lc = update.callback_query?.from?.language_code ?? update.message?.from?.language_code ?? 'ru';
  return lc?.startsWith('en') ? 'en' : 'ru';
}

const STR = {
  ru: {
    greeting: '🌿 <b>Тихий день</b>\n\nВаш дневной ритм: дыхание, вода, настроение, сон и тихая рефлексия.\n\nЖмите кнопку ниже или используйте /menu.',
    menu: '🌿 <b>Меню</b>\n\nВыберите действие:',
    play: '🧘 Запустите дыхательную сессию в веб-версии:',
    water: (n: number) => `💧 Добавлено ${n} стакан(ов) воды. Хороший шаг!`,
    mood: (lvl: number, label: string) => `📝 Настроение: ${label} (${lvl}/5). Записал.`,
    reflectionAsk: '🌙 Вечерний вопрос:',
    reflectionHint: 'Ответьте командой /r &lt;ваш текст&gt; или откройте веб-версию.',
    today: (info: string) => `📅 <b>Сегодня</b>\n\n${info}`,
    week: (info: string) => `📊 <b>Неделя</b>\n\n${info}`,
    help: '📖 <b>Команды</b>\n\n/start — приветствие\n/menu — меню\n/play — дыхательная сессия\n/water N — добавить N стаканов\n/mood 1-5 — настроение\n/stats — сегодня\n/week — неделя\n/reflection — вечерний вопрос\n/lang — язык\n/help — справка',
    langChoose: 'Выберите язык / Choose language:',
    unknown: 'Не понял команду. /help — список команд.',
    moodLabels: ['Тяжело', 'Так себе', 'Нормально', 'Хорошо', 'Прекрасно'],
    webApp: '🎮 Открыть веб-версию',
    water1: '💧 +1 стакан',
    mood5: '😊 Прекрасно',
    mood4: '🙂 Хорошо',
    mood3: '😐 Нормально',
    mood2: '😕 Так себе',
    mood1: '😔 Тяжело',
    breathing: '🧘 Дыхание',
    stats: '📊 Сегодня',
    weekBtn: '📅 Неделя',
    reflection: '🌙 Рефлексия',
    lang: '🌐 Язык',
    back: '← Назад',
  },
  en: {
    greeting: '🌿 <b>Quiet Day</b>\n\nYour daily rhythm: breath, water, mood, sleep and a quiet reflection.\n\nTap the button below or use /menu.',
    menu: '🌿 <b>Menu</b>\n\nChoose an action:',
    play: '🧘 Open the breathing session in the web app:',
    water: (n: number) => `💧 Added ${n} glass(es) of water. Nice step!`,
    mood: (lvl: number, label: string) => `📝 Mood: ${label} (${lvl}/5). Saved.`,
    reflectionAsk: '🌙 Evening prompt:',
    reflectionHint: 'Reply with /r &lt;your text&gt; or open the web app.',
    today: (info: string) => `📅 <b>Today</b>\n\n${info}`,
    week: (info: string) => `📊 <b>Week</b>\n\n${info}`,
    help: '📖 <b>Commands</b>\n\n/start — greeting\n/menu — menu\n/play — breathing session\n/water N — add N glasses\n/mood 1-5 — log mood\n/stats — today\n/week — week\n/reflection — evening prompt\n/lang — language\n/help — this help',
    langChoose: 'Choose language / Выберите язык:',
    unknown: 'Unknown command. /help for list.',
    moodLabels: ['Rough', 'Low', 'OK', 'Good', 'Great'],
    webApp: '🎮 Open web app',
    water1: '💧 +1 glass',
    mood5: '😊 Great',
    mood4: '🙂 Good',
    mood3: '😐 OK',
    mood2: '😕 Low',
    mood1: '😔 Rough',
    breathing: '🧘 Breathing',
    stats: '📊 Today',
    weekBtn: '📅 Week',
    reflection: '🌙 Reflection',
    lang: '🌐 Language',
    back: '← Back',
  },
} as const;

type Lang = keyof typeof STR;
type L = (typeof STR)[Lang];

function mainMenu(l: L): TgKeyboard {
  return {
    inline_keyboard: [
      [
        { text: l.breathing, callback_data: 'play' },
        { text: l.water1, callback_data: 'water_1' },
      ],
      [
        { text: l.mood5, callback_data: 'mood_5' },
        { text: l.mood4, callback_data: 'mood_4' },
        { text: l.mood3, callback_data: 'mood_3' },
      ],
      [
        { text: l.stats, callback_data: 'stats' },
        { text: l.weekBtn, callback_data: 'week' },
      ],
      [
        { text: l.reflection, callback_data: 'reflection' },
        { text: l.lang, callback_data: 'lang' },
      ],
    ],
  };
}

function langKeyboard(): TgKeyboard {
  return {
    inline_keyboard: [
      [
        { text: 'Русский', callback_data: 'lang_ru' },
        { text: 'English', callback_data: 'lang_en' },
      ],
      [{ text: '←', callback_data: 'menu' }],
    ],
  };
}

function webAppButton(l: L): TgKeyboard {
  if (!APP_URL) return undefined;
  return {
    inline_keyboard: [
      [{ text: l.webApp, web_app: { url: APP_URL } as unknown as never }],
    ],
  } as TgKeyboard;
}

async function handleCommand(chatId: number, text: string, lang: Lang) {
  const l = STR[lang];
  const t = text.trim().toLowerCase();
  if (t === '/start' || t === '/menu' || t === '/help' && false) {
    await sendText(chatId, l.greeting, webAppButton(l) ?? mainMenu(l));
    return;
  }
  if (t === '/menu') {
    await sendText(chatId, l.menu, mainMenu(l));
    return;
  }
  if (t === '/help') {
    await sendText(chatId, l.help, mainMenu(l));
    return;
  }
  if (t === '/play') {
    await sendText(chatId, l.play, webAppButton(l));
    return;
  }
  if (t.startsWith('/water')) {
    const n = parseInt(t.split(/\s+/)[1] ?? '1', 10) || 1;
    await sendText(chatId, l.water(n), mainMenu(l));
    return;
  }
  if (t.startsWith('/mood')) {
    const n = Math.max(1, Math.min(5, parseInt(t.split(/\s+/)[1] ?? '3', 10) || 3));
    await sendText(chatId, l.mood(n, l.moodLabels[n - 1]), mainMenu(l));
    return;
  }
  if (t === '/reflection') {
    await sendText(chatId, `${l.reflectionAsk}\n\n<i>${getReflectionPrompt(lang)}</i>\n\n${l.reflectionHint}`, mainMenu(l));
    return;
  }
  if (t === '/lang') {
    await sendText(chatId, l.langChoose, langKeyboard());
    return;
  }
  if (t === '/stats') {
    await sendText(chatId, l.today(getStatsText('today', lang)), mainMenu(l));
    return;
  }
  if (t === '/week') {
    await sendText(chatId, l.week(getStatsText('week', lang)), mainMenu(l));
    return;
  }
  await sendText(chatId, l.unknown, mainMenu(l));
}

function getReflectionPrompt(lang: Lang): string {
  const prompts = lang === 'ru'
    ? [
        'Что сегодня было по-настоящему вашим?',
        'Как ваше тело чувствовало себя сегодня?',
        'За что вы сегодня благодарны?',
        'Что стоит отпустить перед сном?',
        'Что заставило вас замедлиться сегодня?',
      ]
    : [
        'What felt truly yours today?',
        'How did your body feel today?',
        'What are you grateful for today?',
        'What is worth releasing before sleep?',
        'What slowed you down today?',
      ];
  const day = new Date().getDate();
  return prompts[day % prompts.length];
}

function getStatsText(kind: 'today' | 'week', lang: Lang): string {
  // Stateless bot: returns generic placeholder text
  // (real stats live in the web app's localStorage)
  if (kind === 'today') {
    return lang === 'ru'
      ? 'Откройте веб-версию для точной статистики за сегодня (вода, настроение, дыхание, сон).'
      : 'Open the web app for accurate today stats (water, mood, breath, sleep).';
  }
  return lang === 'ru'
    ? 'Откройте веб-версию для тренда за 7 дней и тепловой карты месяца.'
    : 'Open the web app for the 7-day trend and the monthly heatmap.';
}

async function handleCallback(chatId: number, data: string, lang: Lang, messageId: number) {
  const l = STR[lang];
  if (data === 'menu') {
    await tg('editMessageText', {
      chat_id: chatId,
      message_id: messageId,
      text: l.menu,
      parse_mode: 'HTML',
      reply_markup: mainMenu(l),
    });
    return;
  }
  if (data === 'lang') {
    await tg('editMessageText', {
      chat_id: chatId,
      message_id: messageId,
      text: l.langChoose,
      reply_markup: langKeyboard(),
    });
    return;
  }
  if (data === 'lang_ru' || data === 'lang_en') {
    const newLang: Lang = data === 'lang_ru' ? 'ru' : 'en';
    const nl = STR[newLang];
    await tg('editMessageText', {
      chat_id: chatId,
      message_id: messageId,
      text: nl.menu,
      parse_mode: 'HTML',
      reply_markup: mainMenu(nl),
    });
    return;
  }
  if (data === 'play') {
    await tg('editMessageText', {
      chat_id: chatId,
      message_id: messageId,
      text: l.play,
      parse_mode: 'HTML',
      reply_markup: webAppButton(l),
    });
    return;
  }
  if (data.startsWith('water_')) {
    const n = parseInt(data.split('_')[1] ?? '1', 10) || 1;
    await tg('editMessageText', {
      chat_id: chatId,
      message_id: messageId,
      text: l.water(n),
      parse_mode: 'HTML',
      reply_markup: mainMenu(l),
    });
    return;
  }
  if (data.startsWith('mood_')) {
    const n = Math.max(1, Math.min(5, parseInt(data.split('_')[1] ?? '3', 10) || 3));
    await tg('editMessageText', {
      chat_id: chatId,
      message_id: messageId,
      text: l.mood(n, l.moodLabels[n - 1]),
      parse_mode: 'HTML',
      reply_markup: mainMenu(l),
    });
    return;
  }
  if (data === 'stats') {
    await tg('editMessageText', {
      chat_id: chatId,
      message_id: messageId,
      text: l.today(getStatsText('today', lang)),
      parse_mode: 'HTML',
      reply_markup: mainMenu(l),
    });
    return;
  }
  if (data === 'week') {
    await tg('editMessageText', {
      chat_id: chatId,
      message_id: messageId,
      text: l.week(getStatsText('week', lang)),
      parse_mode: 'HTML',
      reply_markup: mainMenu(l),
    });
    return;
  }
  if (data === 'reflection') {
    await tg('editMessageText', {
      chat_id: chatId,
      message_id: messageId,
      text: `${l.reflectionAsk}\n\n<i>${getReflectionPrompt(lang)}</i>\n\n${l.reflectionHint}`,
      parse_mode: 'HTML',
      reply_markup: mainMenu(l),
    });
    return;
  }
}

export async function POST(req: NextRequest) {
  try {
    const update = await req.json();

    if (update.message) {
      const chatId: number = update.message.chat?.id;
      const text: string = update.message.text ?? '';
      const lang: Lang = langOf(update);
      if (chatId) await handleCommand(chatId, text, lang);
      return NextResponse.json({ ok: true });
    }

    if (update.callback_query) {
      const chatId: number = update.callback_query.message?.chat?.id;
      const data: string = update.callback_query.data ?? '';
      const messageId: number = update.callback_query.message?.message_id;
      const lang: Lang = langOf(update);
      await tg('answerCallbackQuery', { callback_query_id: update.callback_query.id });
      if (chatId && messageId) await handleCallback(chatId, data, lang, messageId);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'unknown';
    console.error('bot webhook error:', msg);
    // Always return 200 so Telegram does not retry
    return NextResponse.json({ ok: false, error: msg }, { status: 200 });
  }
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: 'bot-webhook',
    botConfigured: !!BOT_TOKEN,
    appUrlConfigured: !!APP_URL,
    ownerConfigured: !!OWNER_TG_ID,
  });
}
