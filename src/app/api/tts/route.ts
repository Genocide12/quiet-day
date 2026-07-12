// TTS endpoint using node-edge-tts (Microsoft Edge Neural, free, no API keys)
import { NextRequest, NextResponse } from 'next/server';
import { EdgeTTS } from 'node-edge-tts';
import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const VOICES: Record<string, string> = {
  'ru-female': 'ru-RU-SvetlanaNeural',
  'ru-male': 'ru-RU-DmitryNeural',
  'en-female': 'en-US-AriaNeural',
  'en-male': 'en-US-GuyNeural',
};

const LANG_CODE: Record<string, string> = {
  ru: 'ru-RU',
  en: 'en-US',
};

export async function POST(req: NextRequest) {
  try {
    const { text, lang, gender } = await req.json();
    if (typeof text !== 'string' || !text.trim()) {
      return NextResponse.json({ ok: false, error: 'text required' }, { status: 400 });
    }
    const langKey = lang === 'en' ? 'en' : 'ru';
    const genderKey = gender === 'male' ? 'male' : 'female';
    const voice = VOICES[`${langKey}-${genderKey}`];
    if (!voice) {
      return NextResponse.json({ ok: false, error: 'no voice' }, { status: 400 });
    }

    const tmpFile = path.join(os.tmpdir(), `tts-${Date.now()}-${Math.random().toString(36).slice(2)}.mp3`);
    const tts = new EdgeTTS({
      voice,
      lang: LANG_CODE[langKey],
      rate: '-5%',
    });
    await tts.ttsPromise(text.slice(0, 500), tmpFile);
    const buf = await fs.readFile(tmpFile);
    await fs.unlink(tmpFile).catch(() => {});

    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=86400, immutable',
      },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'unknown error';
    console.error('TTS error:', msg);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, service: 'tts', voices: Object.keys(VOICES) });
}
