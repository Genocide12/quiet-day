// Health check — called by GitHub Actions hourly
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const APP_URL = process.env.APP_URL ?? process.env.VERCEL_URL ?? '';
const BOT_TOKEN = process.env.BOT_TOKEN ?? '';
const OWNER_TG_ID = process.env.OWNER_TG_ID ?? '';
const CRON_SECRET = process.env.CRON_SECRET ?? '';

async function tgNotify(text: string) {
  if (!BOT_TOKEN || !OWNER_TG_ID) return;
  try {
    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: OWNER_TG_ID, text, parse_mode: 'HTML' }),
    });
  } catch {
    /* ignore */
  }
}

async function checkUrl(name: string, url: string, opts?: RequestInit) {
  try {
    const start = Date.now();
    const res = await fetch(url, { ...opts, signal: AbortSignal.timeout(10000) });
    const ms = Date.now() - start;
    return { name, ok: res.ok, status: res.status, ms };
  } catch (e) {
    return { name, ok: false, status: 0, ms: 0, error: e instanceof Error ? e.message : 'unknown' };
  }
}

async function checkTelegramWebhook() {
  if (!BOT_TOKEN) return { name: 'Telegram webhook', ok: false, status: 0, ms: 0, error: 'no token' };
  try {
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getWebhookInfo`, {
      signal: AbortSignal.timeout(10000),
    });
    const data = await res.json();
    const ok = data.ok && !data.result?.last_error_message;
    return { name: 'Telegram webhook', ok, status: res.status, ms: 0, info: data.result?.url ?? '' };
  } catch (e) {
    return { name: 'Telegram webhook', ok: false, status: 0, ms: 0, error: e instanceof Error ? e.message : 'unknown' };
  }
}

export async function POST(req: NextRequest) {
  // Verify auth
  if (CRON_SECRET) {
    const auth = req.headers.get('authorization') ?? '';
    const provided = auth.replace(/^Bearer\s+/i, '');
    if (provided !== CRON_SECRET) {
      return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
    }
  }

  const baseUrl = APP_URL || (req.nextUrl?.origin ?? '');
  if (!baseUrl) {
    return NextResponse.json({ ok: false, error: 'no APP_URL' }, { status: 500 });
  }

  const results = [
    await checkUrl('Web app', baseUrl),
    await checkUrl('TTS API', `${baseUrl}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'test', lang: 'ru', gender: 'female' }),
    }),
    await checkUrl('Bot webhook', `${baseUrl}/api/bot-webhook`),
    await checkTelegramWebhook(),
  ];

  const allOk = results.every((r) => r.ok);
  if (!allOk) {
    const lines = results.map((r) => `${r.ok ? '✅' : '❌'} ${r.name}: ${r.status}${r.error ? ` (${r.error})` : ''}`);
    await tgNotify(`🚨 <b>Quiet Day alert</b>\n\n${lines.join('\n')}`);
  }

  return NextResponse.json({ ok: allOk, results, at: new Date().toISOString() });
}

export async function GET() {
  return NextResponse.json({ ok: true, service: 'health-check', appUrl: APP_URL || 'unset' });
}
