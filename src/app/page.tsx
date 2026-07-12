'use client';

import { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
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
import { dailyIntent } from '@/lib/wellness/intents';
import { Sun, Moon, Sunset, Sunrise } from 'lucide-react';

function phaseInfo() {
  const h = new Date().getHours();
  if (h >= 5 && h < 10) return { phase: 'morning', icon: Sunrise, label: { ru: 'Утро', en: 'Morning' }, greeting: { ru: 'Доброе утро', en: 'Good morning' } };
  if (h >= 10 && h < 17) return { phase: 'day', icon: Sun, label: { ru: 'День', en: 'Day' }, greeting: { ru: 'Добрый день', en: 'Good day' } };
  if (h >= 17 && h < 21) return { phase: 'dusk', icon: Sunset, label: { ru: 'Закат', en: 'Dusk' }, greeting: { ru: 'Добрый вечер', en: 'Good evening' } };
  return { phase: 'night', icon: Moon, label: { ru: 'Ночь', en: 'Night' }, greeting: { ru: 'Тихой ночи', en: 'Good night' } };
}

const WEEKDAYS_RU = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS_RU = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function Home() {
  const lang = useWellnessStore((s) => s.settings.lang);
  const setLang = useWellnessStore((s) => s.setLang);
  const hapticsEnabled = useWellnessStore((s) => s.settings.hapticsEnabled);
  const ttsEnabled = useWellnessStore((s) => s.settings.ttsEnabled);
  const phase = phaseInfo();
  const PhaseIcon = phase.icon;

  const todayStr = useMemo(() => new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Moscow' }), []);
  const intent = useMemo(() => dailyIntent(todayStr), [todayStr]);

  const dateLabel = useMemo(() => {
    const d = new Date();
    const weekday = lang === 'ru' ? WEEKDAYS_RU[d.getDay()] : WEEKDAYS_EN[d.getDay()];
    const month = lang === 'ru' ? MONTHS_RU[d.getMonth()] : MONTHS_EN[d.getMonth()];
    return `${weekday}, ${d.getDate()} ${month}`;
  }, [lang]);

  // Init: detect language, sync services
  useEffect(() => {
    const detected = detectLang();
    if (detected !== lang) setLang(detected);
    ttsService.setEnabled(ttsEnabled);
    haptics.setEnabled(hapticsEnabled);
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

  useEffect(() => {
    haptics.setEnabled(hapticsEnabled);
  }, [hapticsEnabled]);
  useEffect(() => {
    ttsService.setEnabled(ttsEnabled);
  }, [ttsEnabled]);

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="sticky top-0 z-30 backdrop-blur-xl bg-background/70 border-b border-border/50"
      >
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-3 md:py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="w-10 h-10 md:w-11 md:h-11 rounded-full flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, color-mix(in srgb, var(--primary) 25%, transparent) 0%, color-mix(in srgb, var(--accent) 20%, transparent) 100%)',
                border: '1px solid color-mix(in srgb, var(--primary) 20%, transparent)',
              }}
            >
              <PhaseIcon className="h-5 w-5 text-primary" />
            </motion.div>
            <div>
              <h1 className="text-base md:text-lg font-serif font-medium leading-tight tracking-tight">
                {tr(UI.appName, lang)}
              </h1>
              <p className="text-[11px] md:text-xs text-muted-foreground leading-tight">
                {tr(phase.label, lang)} · {dateLabel}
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
                haptics.click('soft');
              }}
              className="text-xs font-medium px-2.5 py-1.5 rounded-full border border-border/60 hover:bg-muted/50 hover:border-border transition-all"
              aria-label="Toggle language"
            >
              {lang === 'ru' ? 'EN' : 'RU'}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Main content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 md:px-6 py-6 md:py-10 relative">
        {/* Hero — daily intent */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut', delay: 0.1 }}
          className="mb-8 md:mb-12 text-center"
        >
          <p className="text-xs md:text-sm uppercase tracking-[0.2em] text-muted-foreground/70 mb-3">
            {tr(phase.greeting, lang)}
          </p>
          <h2 className="text-2xl md:text-4xl font-serif font-medium tracking-tight leading-tight max-w-2xl mx-auto">
            <span className="text-gradient">{tr(intent.text, lang)}</span>
          </h2>
          <p className="mt-3 text-sm text-muted-foreground max-w-md mx-auto">
            {tr(UI.tagline, lang)}
          </p>
        </motion.section>

        <Tabs defaultValue="today" className="space-y-6 md:space-y-8">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-3 h-11 rounded-full bg-muted/50 border border-border/50 p-1">
            <TabsTrigger value="today" className="rounded-full data-[state=active]:bg-background data-[state=active]:shadow-soft transition-all">
              {tr(UI.today, lang)}
            </TabsTrigger>
            <TabsTrigger value="stats" className="rounded-full data-[state=active]:bg-background data-[state=active]:shadow-soft transition-all">
              {tr(UI.stats, lang)}
            </TabsTrigger>
            <TabsTrigger value="settings" className="rounded-full data-[state=active]:bg-background data-[state=active]:shadow-soft transition-all">
              {tr(UI.settings, lang)}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="today" className="space-y-4 md:space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.15 }}
                className="md:col-span-2"
              >
                <BreathingCard />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.20 }}
              >
                <WaterCard />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.25 }}
              >
                <MoodCard />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.30 }}
              >
                <SleepCard />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.35 }}
              >
                <MovementCard />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.40 }}
                className="md:col-span-2"
              >
                <ReflectionCard />
              </motion.div>
            </div>
          </TabsContent>

          <TabsContent value="stats" className="space-y-4 md:space-y-5">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <StatsPanel />
            </motion.div>
          </TabsContent>

          <TabsContent value="settings" className="space-y-4 md:space-y-5">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5"
            >
              <SettingsPanel />
              <Card className="h-full">
                <CardContent className="p-6 md:p-8 text-sm text-muted-foreground space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-base font-serif font-medium text-foreground">
                      {lang === 'ru' ? 'О приложении' : 'About'}
                    </h3>
                    <p>
                      {lang === 'ru'
                        ? '«Тихий день» — это дневной ритм: дыхание, вода, настроение, сон и тихая рефлексия в одном месте. Данные хранятся локально в браузере — никакой регистрации, никакого сервера.'
                        : 'Quiet Day is a daily rhythm: breath, water, mood, sleep and a quiet reflection in one place. Data is stored locally in your browser — no sign-up, no server.'}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-base font-serif font-medium text-foreground">
                      {lang === 'ru' ? 'Темы меняются сами' : 'Themes shift on their own'}
                    </h3>
                    <p>
                      {lang === 'ru'
                        ? 'Утром — мягкое розовое золото, днём — тёплый песчаник, на закате — янтарь, ночью — глубокий индиго. Природа подсказывает ритм.'
                        : 'Morning brings soft rose-gold, day carries warm sandstone, dusk glows amber, night settles into deep indigo. Nature sets the rhythm.'}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-base font-serif font-medium text-foreground">
                      {lang === 'ru' ? 'Приватность' : 'Privacy'}
                    </h3>
                    <p>
                      {lang === 'ru'
                        ? 'Все записи остаются в вашем устройстве. Экспорт в JSON — в любой момент во вкладке «Статистика».'
                        : 'Everything stays on your device. Export to JSON anytime from the Stats tab.'}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-border/50 bg-background/40 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-5 md:py-6 text-center text-xs text-muted-foreground">
          <p className="font-serif italic text-sm mb-1">
            {lang === 'ru' ? '«Тишина — это язык богов, всё остальное — плохой перевод.»' : '"Silence is the language of God, all else is poor translation."'}
          </p>
          <p>
            {tr(UI.appName, lang)} · {new Date().getFullYear()} ·{' '}
            <a href="/api/health-check" className="underline hover:text-foreground transition-colors" target="_blank" rel="noreferrer">
              health
            </a>{' '}
            ·{' '}
            <a href="/api/bot-webhook" className="underline hover:text-foreground transition-colors" target="_blank" rel="noreferrer">
              bot
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
