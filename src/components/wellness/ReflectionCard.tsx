'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Moon, Volume2, Save } from 'lucide-react';
import { useWellnessStore, todayReflection } from '@/lib/store/wellnessStore';
import { tr, setLang as persistLang } from '@/lib/i18n';
import { UI } from '@/lib/i18n/content';
import { ttsService } from '@/lib/audio/ttsService';
import { haptics } from '@/lib/haptics';
import type { Lang, ReflectionLog } from '@/lib/wellness/types';

export function ReflectionCard() {
  const lang = useWellnessStore((s) => s.settings.lang);
  const ttsGender = useWellnessStore((s) => s.settings.ttsGender);
  const ttsEnabled = useWellnessStore((s) => s.settings.ttsEnabled);
  const today = useWellnessStore((s) => s.days[new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Moscow' })]);
  const setReflection = useWellnessStore((s) => s.setReflection);
  const days = useWellnessStore((s) => s.days);

  const prompt = todayReflection(lang);
  const [answer, setAnswer] = useState(today?.reflection?.answer ?? '');

  const listen = () => {
    if (!ttsEnabled) return;
    audioEnsure();
    haptics.click('soft');
    ttsService.stop();
    ttsService.speak(tr(prompt.q, lang), lang, ttsGender);
  };

  const save = () => {
    if (!answer.trim()) return;
    const r: ReflectionLog = {
      date: new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Moscow' }),
      promptId: prompt.id,
      question: prompt.q,
      answer: answer.trim(),
      createdAt: Date.now(),
    };
    setReflection(r);
    haptics.success();
  };

  // recent reflections (last 7)
  const recent = Object.values(days)
    .filter((d) => d.reflection)
    .sort((a, b) => (b.reflection!.createdAt - a.reflection!.createdAt))
    .slice(0, 7);

  return (
    <Card className="card-soft md:col-span-2 overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base font-serif">
          <span className="flex items-center gap-2 font-medium">
            <span className="w-7 h-7 rounded-full flex items-center justify-center bg-primary/10">
              <Moon className="h-3.5 w-3.5 text-primary" />
            </span>
            {tr(UI.reflection, lang)}
          </span>
          {ttsEnabled && (
            <Button onClick={listen} variant="ghost" size="sm" className="rounded-full">
              <Volume2 className="h-4 w-4 mr-1" />
              {tr(UI.reflectionListen, lang)}
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="relative p-5 md:p-6 rounded-2xl bg-muted/30 border border-border/50">
          <div className="absolute top-3 left-3 text-5xl text-primary/15 font-serif leading-none select-none">"</div>
          <div className="text-[11px] text-muted-foreground mb-2 uppercase tracking-[0.18em]">{tr(UI.reflectionPrompt, lang)}</div>
          <p className="text-lg md:text-xl font-serif italic leading-snug pl-6">{tr(prompt.q, lang)}</p>
        </div>
        <Textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder={tr(UI.reflectionAnswer, lang)}
          rows={4}
          className="resize-none rounded-xl bg-muted/30 border-border/50 text-base"
        />
        <Button onClick={save} disabled={!answer.trim()} size="sm" className="rounded-full">
          <Save className="h-4 w-4 mr-1" />
          {tr(UI.moodSave, lang)}
        </Button>

        {recent.length > 0 && (
          <div>
            <div className="text-xs text-muted-foreground mb-2">{tr(UI.reflectionHistory, lang)}</div>
            <ScrollArea className="max-h-64 rounded border p-2">
              <div className="space-y-3">
                {recent.map((d) => (
                  <div key={d.date} className="text-sm">
                    <div className="text-xs text-muted-foreground">{d.date}</div>
                    <div className="italic font-serif">{tr(d.reflection!.question, lang)}</div>
                    <div className="mt-0.5">{d.reflection!.answer}</div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function audioEnsure() {
  // touch AudioContext via a no-op through haptics
  haptics.click('soft');
}
