'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Droplets, Plus, Minus } from 'lucide-react';
import { useWellnessStore } from '@/lib/store/wellnessStore';
import { tr } from '@/lib/i18n';
import { UI } from '@/lib/i18n/content';
import { audioEngine } from '@/lib/audio/AudioEngine';
import { haptics } from '@/lib/haptics';

export function WaterCard() {
  const lang = useWellnessStore((s) => s.settings.lang);
  const today = useWellnessStore((s) => s.days[safeToday(s)]);
  const addWater = useWellnessStore((s) => s.addWater);
  const waterGoal = useWellnessStore((s) => s.settings.waterGoal);

  const glasses = today?.water.glasses ?? 0;
  const goal = today?.water.goal ?? waterGoal;
  const pct = Math.min(100, (glasses / goal) * 100);

  const onAdd = () => {
    addWater(1);
    audioEngine.drop();
    haptics.click('soft');
  };
  const onRemove = () => {
    addWater(-1);
    haptics.click('soft');
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <span className="flex items-center gap-2">
            <Droplets className="h-4 w-4 text-primary" />
            {tr(UI.water, lang)}
          </span>
          <span className="text-xs text-muted-foreground tabular-nums">
            {glasses} / {goal} {tr(UI.waterGlasses, lang)}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress ring */}
        <div className="relative h-32 flex items-center justify-center">
          <svg className="absolute inset-0 -rotate-90 pointer-events-none" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="6" className="text-muted/30" />
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
              className="text-primary transition-all duration-500"
              strokeDasharray={`${(pct / 100) * 2 * Math.PI * 42} ${2 * Math.PI * 42}`}
            />
          </svg>
          <div className="text-center pointer-events-none">
            <div className="text-3xl font-semibold tabular-nums">{glasses}</div>
            <div className="text-xs text-muted-foreground">{tr(UI.waterGlasses, lang)}</div>
          </div>
        </div>

        {/* 8 dots visualization */}
        <div className="grid grid-cols-8 gap-1.5">
          {Array.from({ length: Math.max(8, goal) }).map((_, i) => (
            <div
              key={i}
              className={`h-2 rounded-full transition-colors ${i < glasses ? 'bg-primary' : 'bg-muted'}`}
            />
          ))}
        </div>

        {glasses >= goal && (
          <p className="text-center text-sm text-primary font-medium">✓ {tr(UI.waterDone, lang)}</p>
        )}

        <div className="flex gap-2">
          <Button onClick={onAdd} className="flex-1" size="lg">
            <Plus className="h-4 w-4 mr-1" />
            {tr(UI.addGlass, lang)}
          </Button>
          <Button onClick={onRemove} variant="outline" size="lg" disabled={glasses === 0}>
            <Minus className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// helper to get today's date string without importing from store circularly
function safeToday(s: { settings: { waterGoal: number } }): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Moscow' });
}
