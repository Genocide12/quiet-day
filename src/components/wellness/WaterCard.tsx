'use client';

import { motion } from 'framer-motion';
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
  const circumference = 2 * Math.PI * 42;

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
    <Card className="card-soft overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base font-serif">
          <span className="flex items-center gap-2 font-medium">
            <span className="w-7 h-7 rounded-full flex items-center justify-center bg-primary/10">
              <Droplets className="h-3.5 w-3.5 text-primary" />
            </span>
            {tr(UI.water, lang)}
          </span>
          <span className="text-xs text-muted-foreground tabular-nums font-sans">
            {glasses} / {goal}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Progress ring with gradient */}
        <div className="relative h-40 flex items-center justify-center">
          <svg className="absolute inset-0 -rotate-90 pointer-events-none" viewBox="0 0 100 100">
            <defs>
              <linearGradient id="water-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.9" />
                <stop offset="100%" stopColor="var(--chart-2)" stopOpacity="0.7" />
              </linearGradient>
            </defs>
            <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="5" className="text-muted/40" />
            <motion.circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="url(#water-grad)"
              strokeWidth="5"
              strokeLinecap="round"
              initial={{ strokeDasharray: `0 ${circumference}` }}
              animate={{ strokeDasharray: `${(pct / 100) * circumference} ${circumference}` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </svg>
          <motion.div
            key={glasses}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="text-center pointer-events-none"
          >
            <div className="text-4xl font-serif font-medium tabular-nums">{glasses}</div>
            <div className="text-[11px] text-muted-foreground uppercase tracking-wider">{tr(UI.waterGlasses, lang)}</div>
          </motion.div>
        </div>

        {/* 8 dots visualization */}
        <div className="flex justify-center gap-1.5">
          {Array.from({ length: Math.max(8, goal) }).map((_, i) => (
            <motion.div
              key={i}
              initial={false}
              animate={{
                scale: i < glasses ? 1 : 0.85,
                opacity: i < glasses ? 1 : 0.4,
              }}
              transition={{ duration: 0.3, delay: i * 0.03 }}
              className={`h-2.5 rounded-full transition-colors ${i < glasses ? 'bg-primary' : 'bg-muted-foreground/30'}`}
              style={{ width: `${Math.max(8, 100 / Math.max(8, goal) - 2)}%`, maxWidth: 24 }}
            />
          ))}
        </div>

        {glasses >= goal && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center text-sm text-primary font-medium font-serif italic"
          >
            ✓ {tr(UI.waterDone, lang)}
          </motion.p>
        )}

        <div className="flex gap-2">
          <Button
            onClick={onAdd}
            className="flex-1 h-12 rounded-full text-base font-medium"
            size="lg"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            {tr(UI.addGlass, lang)}
          </Button>
          <Button
            onClick={onRemove}
            variant="outline"
            size="lg"
            disabled={glasses === 0}
            className="h-12 w-12 rounded-full p-0"
          >
            <Minus className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function safeToday(s: { settings: { waterGoal: number } }): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Moscow' });
}
