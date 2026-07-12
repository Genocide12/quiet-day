// Daily cron — sends evening reflection prompt to owner (Vercel cron daily)
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const BOT_TOKEN = process.env.BOT_TOKEN ?? '';
const OWNER_TG_ID = process.env.OWNER_TG_ID ?? '';
const CRON_SECRET = process.env.CRON_SECRET ?? '';
const APP_URL = process.env.APP_URL ?? '';

const PROMPTS_RU = [
  'Что сегодня было по-настоящему вашим?',
  'Как ваше тело чувствовало себя сегодня?',
  'За что вы сегодня благодарны?',
  'Что стоит отпустить перед сном?',
  'Что заставило вас замедлиться сегодня?',
  'Где сегодня была ваша энергия, а где — утечка?',
  'Как вы были добры к себе сегодня?',
  'Когда вы сегодня остановились, чтобы просто быть?',
];
const PROMPTS_EN = [
  'What felt truly yours today?',
  'How did your body feel today?',
  'What are you grateful for today?',
  'What is worth releasing before sleep?',
  'What slowed you down today?',
  'Where was your energy today, and where did it leak?',
  'How were you kind to yourself today?',
  'When did you stop today just to be?',
];

async function tgNotify(text: string) {
  if (!BOT_TOKEN || !OWNER_TG_ID) return false;
  try {
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: OWNER_TG_ID, text, parse_mode: 'HTML' }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  if (CRON_SECRET) {
    const auth = req.headers.get('authorization') ?? '';
    const provided = auth.replace(/^Bearer\s+/i, '');
    if (provided !== CRON_SECRET) {
      return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
    }
  }

  const day = new Date().getDate();
  const promptRu = PROMPTS_RU[day % PROMPTS_RU.length];
  const promptEn = PROMPTS_EN[day % PROMPTS_EN.length];

  const text = `🌙 <b>Тихий день · Рефлексия</b>\n\n<i>${promptRu}</i>\n\n<i>${promptEn}</i>${APP_URL ? `\n\n<a href="${APP_URL}">Открыть веб-версию / Open web app</a>` : ''}`;

  const sent = await tgNotify(text);
  return NextResponse.json({ ok: sent, at: new Date().toISOString() });
}

export async function GET() {
  return NextResponse.json({ ok: true, service: 'cron-daily' });
}
