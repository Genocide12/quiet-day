'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Smile } from 'lucide-react';
import { useWellnessStore } from '@/lib/store/wellnessStore';
import { tr } from '@/lib/i18n';
import { UI } from '@/lib/i18n/content';
import { MOOD_EMOJI, MOOD_LABELS, type MoodLevel } from '@/lib/wellness/types';
import { haptics } from '@/lib/haptics';

export function MoodCard() {
  const lang = useWellnessStore((s) => s.settings.lang);
  const today = useWellnessStore((s) => s.days[new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Moscow' })]);
  const setMood = useWellnessStore((s) => s.setMood);
  const morning = today?.mood.morning;
  const evening = today?.mood.evening;
  const note = today?.mood.note ?? '';

  const pick = (slot: 'morning' | 'evening', lvl: MoodLevel) => {
    setMood(slot, lvl, note);
    haptics.click('soft');
  };

  return (
    <Card className="card-soft">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base font-serif font-medium">
          <span className="w-7 h-7 rounded-full flex items-center justify-center bg-primary/10">
            <Smile className="h-3.5 w-3.5 text-primary" />
          </span>
          {tr(UI.mood, lang)}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <MoodRow label={tr(UI.moodMorning, lang)} value={morning} onPick={(l) => pick('morning', l)} lang={lang} />
        <MoodRow label={tr(UI.moodEvening, lang)} value={evening} onPick={(l) => pick('evening', l)} lang={lang} />
        <Textarea
          value={note}
          onChange={(e) => setMood(morning ? 'morning' : 'evening', morning ?? evening ?? 3, e.target.value)}
          placeholder={tr(UI.moodNote, lang)}
          className="resize-none text-sm rounded-xl bg-muted/30 border-border/50"
          rows={2}
        />
      </CardContent>
    </Card>
  );
}

function MoodRow({
  label,
  value,
  onPick,
  lang,
}: {
  label: string;
  value?: MoodLevel;
  onPick: (l: MoodLevel) => void;
  lang: 'ru' | 'en';
}) {
  return (
    <div>
      <div className="text-xs text-muted-foreground mb-2">{label}</div>
      <div className="flex justify-between gap-1">
        {([1, 2, 3, 4, 5] as MoodLevel[]).map((lvl) => (
          <button
            key={lvl}
            onClick={() => onPick(lvl)}
            className={`flex-1 flex flex-col items-center gap-1 py-2.5 rounded-xl border transition-all ${
              value === lvl
                ? 'border-primary bg-primary/10 scale-105 shadow-soft'
                : 'border-transparent hover:bg-muted/50'
            }`}
            aria-label={tr(MOOD_LABELS[lvl], lang)}
          >
            <span className="text-2xl leading-none">{MOOD_EMOJI[lvl]}</span>
            <span className="text-[10px] text-muted-foreground">{tr(MOOD_LABELS[lvl], lang)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
