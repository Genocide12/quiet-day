'use client';

import { useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { WaterCard } from '@/components/wellness/WaterCard';
import { BreathingCard } from '@/components/wellness/BreathingCard';
import { MoodCard } from '@/components/wellness/MoodCard';
import { SleepCard } from '@/components/wellness/SleepCard';
import { MovementCard } from '@/components/wellness/MovementCard';
import { ReflectionCard } from '@/components/wellness/ReflectionCard';
import { StatsPanel } from '@/components/wellness/StatsPanel';
import { SettingsPanel } from '@/components/wellness/SettingsPanel';
import { InstallButton } from '@/components/wellness/InstallButton';
import { useWellnessStore } from '@/lib/store/wellnessStore';
import { detectLang, setLang as persistLang, tr } from '@/lib/i18n';
import { UI } from '@/lib/i18n/content';
import { ttsService } from '@/lib/audio/ttsService';
import { haptics } from '@/lib/haptics';
import { audioEngine } from '@/lib/audio/AudioEngine';
import { Sun, Moon, Sunset, Sunrise } from 'lucide-react';

function phaseInfo() {
  const h = new Date().getHours();
  if (h >= 5 && h < 10) return { phase: 'morning', icon: Sunrise, label: { ru: 'Утро', en: 'Morning' } };
  if (h >= 10 && h < 17) return { phase: 'day', icon: Sun, label: { ru: 'День', en: 'Day' } };
  if (h >= 17 && h < 21) return { phase: 'dusk', icon: Sunset, label: { ru: 'Закат', en: 'Dusk' } };
  return { phase: 'night', icon: Moon, label: { ru: 'Ночь', en: 'Night' } };
}

export default function Home() {
  const lang = useWellnessStore((s) => s.settings.lang);
  const setLang = useWellnessStore((s) => s.setLang);
  const hapticsEnabled = useWellnessStore((s) => s.settings.hapticsEnabled);
  const ttsEnabled = useWellnessStore((s) => s.settings.ttsEnabled);
  const phase = phaseInfo();
  const PhaseIcon = phase.icon;

  // Init: detect language, sync services
  useEffect(() => {
    const detected = detectLang();
    if (detected !== lang) setLang(detected);
    ttsService.setEnabled(ttsEnabled);
    haptics.setEnabled(hapticsEnabled);
    // first user gesture resumes audio context
    const onFirstGesture = () => {
      audioEngine.ensureCtx();
      haptics.click('soft');
      document.removeEventListener('click', onFirstGesture);
      document.removeEventListener('touchstart', onFirstGesture);
    };
    document.addEventListener('click', onFirstGesture);
    document.addEventListener('touchstart', onFirstGesture);
    return () => {
      document.removeEventListener('click', onFirstGesture);
      document.removeEventListener('touchstart', onFirstGesture);
    };
  }, []);

  // keep services in sync when settings change
  useEffect(() => {
    haptics.setEnabled(hapticsEnabled);
  }, [hapticsEnabled]);
  useEffect(() => {
    ttsService.setEnabled(ttsEnabled);
  }, [ttsEnabled]);

  const todayStr = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Moscow' });

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-background/80 border-b">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center">
              <PhaseIcon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-base font-semibold leading-tight">{tr(UI.appName, lang)}</h1>
              <p className="text-[11px] text-muted-foreground leading-tight">
                {tr(phase.label, lang)} · {todayStr}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <InstallButton />
            <button
              onClick={() => {
                const nl = lang === 'ru' ? 'en' : 'ru';
                setLang(nl);
                persistLang(nl);
              }}
              className="text-xs px-2 py-1 rounded border border-border hover:bg-muted transition-colors"
              aria-label="Toggle language"
            >
              {lang === 'ru' ? 'EN' : 'RU'}
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6">
        <div className="mb-6 text-center">
          <h2 className="text-2xl md:text-3xl font-serif font-medium tracking-tight">
            {tr(UI.tagline, lang)}
          </h2>
        </div>

        <Tabs defaultValue="today" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 max-w-md mx-auto">
            <TabsTrigger value="today">{tr(UI.today, lang)}</TabsTrigger>
            <TabsTrigger value="stats">{tr(UI.stats, lang)}</TabsTrigger>
            <TabsTrigger value="settings">{tr(UI.settings, lang)}</TabsTrigger>
          </TabsList>

          <TabsContent value="today" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <BreathingCard />
              <WaterCard />
              <MoodCard />
              <SleepCard />
              <MovementCard />
              <ReflectionCard />
            </div>
          </TabsContent>

          <TabsContent value="stats" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <StatsPanel />
              <SettingsPanel />
            </div>
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SettingsPanel />
              <div className="md:col-span-1">
                <Card className="h-full">
                  <CardContent className="p-6 text-sm text-muted-foreground space-y-3">
                    <p>
                      {lang === 'ru'
                        ? 'Данные хранятся локально в браузере (localStorage). Никакой регистрации, никакого сервера.'
                        : 'Data is stored locally in your browser (localStorage). No sign-up, no server.'}
                    </p>
                    <p>
                      {lang === 'ru'
                        ? 'Чтобы подключить Telegram-бота, задеплойте проект и установите webhook через /api/bot-webhook.'
                        : 'To connect the Telegram bot, deploy the project and set the webhook via /api/bot-webhook.'}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t bg-background/60">
        <div className="max-w-5xl mx-auto px-4 py-4 text-center text-xs text-muted-foreground">
          <p>
            {tr(UI.appName, lang)} · {new Date().getFullYear()} ·{' '}
            <a href="/api/health-check" className="underline hover:text-foreground" target="_blank" rel="noreferrer">
              health
            </a>{' '}
            ·{' '}
            <a href="/api/bot-webhook" className="underline hover:text-foreground" target="_blank" rel="noreferrer">
              bot
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
