'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Moon } from 'lucide-react';
import { useWellnessStore } from '@/lib/store/wellnessStore';
import { tr } from '@/lib/i18n';
import { UI } from '@/lib/i18n/content';
import { haptics } from '@/lib/haptics';
import type { SleepLog } from '@/lib/wellness/types';

export function SleepCard() {
  const lang = useWellnessStore((s) => s.settings.lang);
  const today = useWellnessStore((s) => s.days[new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Moscow' })]);
  const setSleep = useWellnessStore((s) => s.setSleep);
  const sleep: SleepLog = today?.sleep ?? {
    date: new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Moscow' }),
    hours: 7,
    quality: 3,
  };

  const update = (patch: Partial<SleepLog>) => {
    setSleep({ ...sleep, ...patch });
    haptics.click('soft');
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Moon className="h-4 w-4 text-primary" />
          {tr(UI.sleep, lang)}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs text-muted-foreground">{tr(UI.sleepHours, lang)}</Label>
            <Input
              type="number"
              min={0}
              max={14}
              step={0.5}
              value={sleep.hours}
              onChange={(e) => update({ hours: parseFloat(e.target.value) || 0 })}
              className="mt-1"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">{tr(UI.sleepQuality, lang)}</Label>
            <div className="flex gap-1 mt-1">
              {[1, 2, 3, 4, 5].map((q) => (
                <button
                  key={q}
                  onClick={() => update({ quality: q as SleepLog['quality'] })}
                  className={`flex-1 h-9 rounded-md border text-sm transition-all ${
                    sleep.quality === q ? 'border-primary bg-primary/15 font-medium' : 'border-border hover:bg-muted'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs text-muted-foreground">{tr(UI.bedTime, lang)}</Label>
            <Input
              type="time"
              value={sleep.bedTime ?? ''}
              onChange={(e) => update({ bedTime: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">{tr(UI.wakeTime, lang)}</Label>
            <Input
              type="time"
              value={sleep.wakeTime ?? ''}
              onChange={(e) => update({ wakeTime: e.target.value })}
              className="mt-1"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
