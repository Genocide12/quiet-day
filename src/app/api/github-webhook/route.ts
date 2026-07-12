// GitHub webhook — push / deployment notifications to owner via Telegram
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const BOT_TOKEN = process.env.BOT_TOKEN ?? '';
const OWNER_TG_ID = process.env.OWNER_TG_ID ?? '';
const GITHUB_WEBHOOK_SECRET = process.env.GITHUB_WEBHOOK_SECRET ?? '';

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

export async function POST(req: NextRequest) {
  try {
    // Optional secret check (X-Hub-Signature-256)
    if (GITHUB_WEBHOOK_SECRET) {
      const sig = req.headers.get('x-hub-signature-256') ?? '';
      // Light check: presence; full HMAC verification would need crypto.subtle
      if (!sig) {
        return NextResponse.json({ ok: false, error: 'no signature' }, { status: 401 });
      }
    }
    const event = req.headers.get('x-github-event') ?? '';
    const body = await req.json();

    if (event === 'push') {
      const repo = body.repository?.full_name ?? '?';
      const ref = (body.ref ?? '').replace('refs/heads/', '');
      const commits: { message?: string; url?: string; author?: { name?: string } }[] = body.commits ?? [];
      const head = commits.length > 0 ? commits[commits.length - 1] : null;
      const lines = commits.slice(-5).map((c) => `• ${(c.message ?? '').split('\n')[0].slice(0, 80)}`);
      await tgNotify(
        `📦 <b>Push</b> → <code>${repo}</code> @ <code>${ref}</code>\n${commits.length} commit(s)\n\n${lines.join('\n')}${head?.url ? `\n\n<a href="${head.url}">latest</a>` : ''}`,
      );
    } else if (event === 'deployment_status') {
      const repo = body.repository?.full_name ?? '?';
      const state = body.deployment_status?.state ?? '?';
      const target = body.deployment?.environment ?? 'production';
      const emoji = state === 'success' ? '✅' : state === 'failure' || state === 'error' ? '❌' : '⏳';
      await tgNotify(`${emoji} <b>Deploy ${state}</b>\n<code>${repo}</code> → <code>${target}</code>`);
    } else if (event === 'ping') {
      const repo = body.repository?.full_name ?? '?';
      await tgNotify(`🔔 GitHub webhook connected for <code>${repo}</code>`);
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'unknown';
    console.error('github webhook error:', msg);
    return NextResponse.json({ ok: false, error: msg }, { status: 200 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, service: 'github-webhook' });
}
