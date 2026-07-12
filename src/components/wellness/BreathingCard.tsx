'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Wind, Play, Square } from 'lucide-react';
import { useWellnessStore } from '@/lib/store/wellnessStore';
import { tr } from '@/lib/i18n';
import { UI } from '@/lib/i18n/content';
import { audioEngine } from '@/lib/audio/AudioEngine';
import { ttsService } from '@/lib/audio/ttsService';
import { haptics } from '@/lib/haptics';
import {
  BREATHING_PATTERNS,
  type BreathingPattern,
  type BreathingPhase,
} from '@/lib/wellness/types';

const PATTERN_IDS: BreathingPattern[] = ['4-7-8', 'box', 'coherent', 'relax'];

interface PhaseState {
  p: BreathingPhase;
  cycle: number;
  index: number;
}

export function BreathingCard() {
  const lang = useWellnessStore((s) => s.settings.lang);
  const ttsGender = useWellnessStore((s) => s.settings.ttsGender);
  const ttsEnabled = useWellnessStore((s) => s.settings.ttsEnabled);
  const ambientEnabled = useWellnessStore((s) => s.settings.ambientEnabled);
  const setSettings = useWellnessStore((s) => s.setSettings);
  const finishSession = useWellnessStore((s) => s.finishSession);
  const cancelSession = useWellnessStore((s) => s.cancelSession);
  const sessionsToday = useWellnessStore((s) => {
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Moscow' });
    return s.days[today]?.breathing.length ?? 0;
  });

  const [pattern, setPattern] = useState<BreathingPattern>('4-7-8');
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<PhaseState | null>(null);
  const startedAtRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Mutable refs to break circular deps without re-running effect
  const stateRef = useRef({ pattern, lang, ttsGender, ttsEnabled, ambientEnabled });
  useEffect(() => {
    stateRef.current = { pattern, lang, ttsGender, ttsEnabled, ambientEnabled };
  }, [pattern, lang, ttsGender, ttsEnabled, ambientEnabled]);

  const cfg = BREATHING_PATTERNS[pattern];

  const say = useCallback((text: string) => {
    const s = stateRef.current;
    if (s.ttsEnabled) ttsService.speak(text, s.lang, s.ttsGender);
  }, []);

  const advanceRef = useRef<((index: number, cycle: number) => void) | null>(null);

  const advance = useCallback((index: number, cycle: number) => {
    const s = stateRef.current;
    const phases = BREATHING_PATTERNS[s.pattern].phases;
    const ph = phases[index];
    setPhase({ p: ph, cycle, index });

    if (ph.name === 'inhale') {
      audioEngine.breathCue('in');
      haptics.click('soft');
      say(tr(UI.breatheIn, s.lang));
    } else if (ph.name === 'exhale') {
      audioEngine.breathCue('out');
      haptics.click('soft');
      say(tr(UI.breatheOut, s.lang));
    } else {
      haptics.click('soft');
      say(tr(UI.holdBreath, s.lang));
    }

    const next = (index + 1) % phases.length;
    const nextCycle = next === 0 ? cycle + 1 : cycle;
    const target = BREATHING_PATTERNS[s.pattern].cyclesTarget;

    if (nextCycle >= target && next === 0) {
      timerRef.current = setTimeout(() => {
        audioEngine.bell(220);
        haptics.success();
        say(tr(UI.sessionDone, s.lang));
        const duration = Math.round((Date.now() - startedAtRef.current) / 1000);
        finishSession(target, duration, s.pattern);
        setRunning(false);
        setPhase(null);
        if (stateRef.current.ambientEnabled) audioEngine.startAmbient();
      }, ph.duration * 1000);
      return;
    }
    timerRef.current = setTimeout(() => {
      const fn = advanceRef.current;
      if (fn) fn(next, nextCycle);
    }, ph.duration * 1000);
  }, [say, finishSession]);

  // Keep ref in sync so recursive setTimeout sees the latest closure
  useEffect(() => {
    advanceRef.current = advance;
  }, [advance]);

  const start = useCallback(() => {
    audioEngine.ensureCtx();
    haptics.click('medium');
    if (stateRef.current.ambientEnabled) audioEngine.stopAmbient();
    startedAtRef.current = Date.now();
    setRunning(true);
    say(tr(UI.breatheIn, stateRef.current.lang));
    advance(0, 0);
  }, [advance, say]);

  const stop = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    const duration = Math.round((Date.now() - startedAtRef.current) / 1000);
    if (duration >= 10) {
      finishSession(phase?.cycle ?? 0, duration, stateRef.current.pattern);
    } else {
      cancelSession();
    }
    setRunning(false);
    setPhase(null);
    ttsService.stop();
    if (stateRef.current.ambientEnabled) audioEngine.startAmbient();
    haptics.click('medium');
  }, [finishSession, cancelSession, phase]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Ambient control
  useEffect(() => {
    if (ambientEnabled && !running) {
      audioEngine.ensureCtx();
      audioEngine.startAmbient();
    } else if (!ambientEnabled) {
      audioEngine.stopAmbient();
    }
  }, [ambientEnabled, running]);

  const phaseLabel = phase ? tr(phase.p.label, lang) : '';
  const animClass =
    phase?.p.name === 'inhale'
      ? 'anim-breathe-in'
      : phase?.p.name === 'exhale'
        ? 'anim-breathe-out'
        : 'anim-hold';

  return (
    <Card className="card-soft overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base font-serif">
          <span className="flex items-center gap-2 font-medium">
            <span className="w-7 h-7 rounded-full flex items-center justify-center bg-primary/10">
              <Wind className="h-3.5 w-3.5 text-primary" />
            </span>
            {tr(UI.breathing, lang)}
          </span>
          <span className="text-xs text-muted-foreground font-sans">
            {sessionsToday} {tr(UI.sessionsToday, lang)}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <Select value={pattern} onValueChange={(v) => setPattern(v as BreathingPattern)} disabled={running}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PATTERN_IDS.map((id) => (
                <SelectItem key={id} value={id}>
                  {tr(BREATHING_PATTERNS[id].label, lang)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">{tr(UI.ambient, lang)}</span>
            <Switch
              checked={ambientEnabled}
              onCheckedChange={(v) => setSettings({ ambientEnabled: v })}
            />
          </div>
        </div>

        {/* Breath circle */}
        <div className="relative h-56 md:h-64 flex items-center justify-center">
          {/* Outer glow */}
          <div
            className={`absolute rounded-full breath-glow pointer-events-none transition-opacity duration-700 ${running && phase ? 'opacity-100' : 'opacity-40'}`}
            style={{ width: 260, height: 260 }}
          />
          {/* Orbit ring (decorative) */}
          <div
            className="absolute rounded-full border border-primary/15 pointer-events-none"
            style={{ width: 220, height: 220 }}
          />
          {/* Main breathing circle */}
          <div
            className={`absolute rounded-full pointer-events-none ${running && phase ? animClass : ''}`}
            style={{
              width: 180,
              height: 180,
              background: 'radial-gradient(circle at 35% 35%, color-mix(in srgb, var(--primary) 30%, transparent) 0%, color-mix(in srgb, var(--primary) 8%, transparent) 70%, transparent 100%)',
              border: '1px solid color-mix(in srgb, var(--primary) 25%, transparent)',
              ['--breath-dur' as string]: `${phase?.p.duration ?? 4}s`,
            }}
          />
          {/* Inner stillness circle */}
          <div
            className="absolute rounded-full pointer-events-none"
            style={{
              width: 120,
              height: 120,
              background: 'radial-gradient(circle at 40% 40%, color-mix(in srgb, var(--primary) 15%, transparent) 0%, transparent 80%)',
            }}
          />
          <div className="text-center z-10 pointer-events-none">
            {running && phase ? (
              <>
                <div className="text-2xl md:text-3xl font-serif font-medium tracking-tight">{phaseLabel}</div>
                <div className="text-xs text-muted-foreground mt-2 tabular-nums uppercase tracking-wider">
                  {tr(UI.cycle, lang)} {phase.cycle + 1} {tr(UI.of, lang)} {cfg.cyclesTarget}
                </div>
              </>
            ) : (
              <div className="text-sm text-muted-foreground px-6 font-serif italic">
                {tr(cfg.label, lang)} · {cfg.cyclesTarget} {tr(UI.cycles, lang)}
              </div>
            )}
          </div>
        </div>

        <Button
          onClick={running ? stop : start}
          variant={running ? 'destructive' : 'default'}
          size="lg"
          className="w-full h-12 rounded-full text-base font-medium"
        >
          {running ? <Square className="h-4 w-4 mr-2" /> : <Play className="h-4 w-4 mr-2" />}
          {running ? tr(UI.stopBreathing, lang) : tr(UI.startBreathing, lang)}
        </Button>
      </CardContent>
    </Card>
  );
}
