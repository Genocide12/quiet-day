'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Activity } from 'lucide-react';
import { useWellnessStore } from '@/lib/store/wellnessStore';
import { tr } from '@/lib/i18n';
import { UI } from '@/lib/i18n/content';
import { haptics } from '@/lib/haptics';
import type { MovementLog } from '@/lib/wellness/types';

export function MovementCard() {
  const lang = useWellnessStore((s) => s.settings.lang);
  const today = useWellnessStore((s) => s.days[new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Moscow' })]);
  const setMovement = useWellnessStore((s) => s.setMovement);
  const m: MovementLog = today?.movement ?? {
    date: new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Moscow' }),
    steps: 0,
    activeMinutes: 0,
    kind: '',
  };

  const update = (patch: Partial<MovementLog>) => {
    setMovement({ ...m, ...patch });
    haptics.click('soft');
  };

  return (
    <Card className="card-soft">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base font-serif font-medium">
          <span className="w-7 h-7 rounded-full flex items-center justify-center bg-primary/10">
            <Activity className="h-3.5 w-3.5 text-primary" />
          </span>
          {tr(UI.movement, lang)}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs text-muted-foreground">{tr(UI.movementSteps, lang)}</Label>
            <Input
              type="number"
              min={0}
              value={m.steps ?? 0}
              onChange={(e) => update({ steps: parseInt(e.target.value, 10) || 0 })}
              className="mt-1 rounded-xl bg-muted/30 border-border/50"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">{tr(UI.movementMinutes, lang)}</Label>
            <Input
              type="number"
              min={0}
              value={m.activeMinutes ?? 0}
              onChange={(e) => update({ activeMinutes: parseInt(e.target.value, 10) || 0 })}
              className="mt-1 rounded-xl bg-muted/30 border-border/50"
            />
          </div>
        </div>
        <div>
          <Label className="text-xs text-muted-foreground">{tr(UI.movementKind, lang)}</Label>
          <Input
            type="text"
            value={m.kind ?? ''}
            onChange={(e) => update({ kind: e.target.value })}
            placeholder={lang === 'ru' ? 'прогулка, йога…' : 'walk, yoga…'}
            className="mt-1 rounded-xl bg-muted/30 border-border/50"
          />
        </div>
      </CardContent>
    </Card>
  );
}
