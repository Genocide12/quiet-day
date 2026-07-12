'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, Download, TrendingUp, CalendarDays } from 'lucide-react';
import { useWellnessStore } from '@/lib/store/wellnessStore';
import { tr } from '@/lib/i18n';
import { UI } from '@/lib/i18n/content';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

function dateNDaysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toLocaleDateString('en-CA', { timeZone: 'Europe/Moscow' });
}

export function StatsPanel() {
  const lang = useWellnessStore((s) => s.settings.lang);
  const days = useWellnessStore((s) => s.days);
  const exportJSON = useWellnessStore((s) => s.exportJSON);

  // 7-day trend
  const week = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const date = dateNDaysAgo(6 - i);
      const d = days[date];
      return {
        date: date.slice(5),
        water: d?.water.glasses ?? 0,
        mood: d?.mood.morning ?? d?.mood.evening ?? null,
        sleep: d?.sleep?.hours ?? null,
        breath: d?.breathing.length ?? 0,
        steps: d?.movement?.steps ?? 0,
      };
    });
  }, [days]);

  // 30-day heatmap data
  const heatmap = useMemo(() => {
    return Array.from({ length: 30 }).map((_, i) => {
      const date = dateNDaysAgo(29 - i);
      const d = days[date];
      const water = d?.water.glasses ?? 0;
      const goal = d?.water.goal ?? 8;
      const mood = d?.mood.morning ?? d?.mood.evening ?? null;
      const breath = d?.breathing.length ?? 0;
      const score = (water / goal) * 0.4 + (mood ? (mood / 5) * 0.3 : 0) + Math.min(breath / 2, 1) * 0.3;
      return { date, score: Math.round(score * 100), water, mood, breath };
    });
  }, [days]);

  // Insights
  const insights = useMemo(() => {
    const items: string[] = [];
    const withBreath = Object.values(days).filter((d) => d.breathing.length > 0);
    const withoutBreath = Object.values(days).filter((d) => d.breathing.length === 0 && (d.mood.morning || d.mood.evening));
    const avg = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);

    if (withBreath.length >= 2 && withoutBreath.length >= 2) {
      const m1 = avg(withBreath.map((d) => d.mood.morning ?? d.mood.evening ?? 0).filter(Boolean));
      const m2 = avg(withoutBreath.map((d) => d.mood.morning ?? d.mood.evening ?? 0).filter(Boolean));
      if (m1 > 0 && m2 > 0) {
        const pct = Math.round(((m1 - m2) / m2) * 100);
        if (pct !== 0) {
          items.push(tr(UI.correlationMeditationMood, lang).replace('{x}', String(Math.abs(pct))));
        }
      }
    }

    const wellHydrated = Object.values(days).filter((d) => d.water.glasses >= d.water.goal && (d.mood.morning || d.mood.evening));
    const lowHydrated = Object.values(days).filter((d) => d.water.glasses < d.water.goal / 2 && (d.mood.morning || d.mood.evening));
    if (wellHydrated.length >= 2 && lowHydrated.length >= 2) {
      const m1 = avg(wellHydrated.map((d) => d.mood.morning ?? d.mood.evening ?? 0).filter(Boolean));
      const m2 = avg(lowHydrated.map((d) => d.mood.morning ?? d.mood.evening ?? 0).filter(Boolean));
      if (m1 > 0 && m2 > 0) {
        const pct = Math.round(((m1 - m2) / m2) * 100);
        if (pct !== 0) {
          items.push(tr(UI.correlationWaterMood, lang).replace('{x}', String(Math.round(wellHydrated[0].water.goal))).replace('{y}', String(Math.abs(pct))));
        }
      }
    }

    const goodSleep = Object.values(days).filter((d) => d.sleep && d.sleep.hours >= 7 && (d.mood.morning || d.mood.evening));
    const poorSleep = Object.values(days).filter((d) => d.sleep && d.sleep.hours < 6 && (d.mood.morning || d.mood.evening));
    if (goodSleep.length >= 2 && poorSleep.length >= 2) {
      const m1 = avg(goodSleep.map((d) => d.mood.morning ?? d.mood.evening ?? 0).filter(Boolean));
      const m2 = avg(poorSleep.map((d) => d.mood.morning ?? d.mood.evening ?? 0).filter(Boolean));
      if (m1 > 0 && m2 > 0) {
        const pct = Math.round(((m1 - m2) / m2) * 100);
        if (pct !== 0) {
          items.push(tr(UI.correlationSleepMood, lang).replace('{x}', String(Math.abs(pct))));
        }
      }
    }
    return items;
  }, [days, lang]);

  const onExport = () => {
    const json = exportJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quiet-day-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const heatColor = (score: number) => {
    if (score === 0) return 'bg-muted';
    if (score < 30) return 'bg-primary/20';
    if (score < 60) return 'bg-primary/40';
    if (score < 85) return 'bg-primary/70';
    return 'bg-primary';
  };

  return (
    <Card className="card-soft md:col-span-2 overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base font-serif">
          <span className="flex items-center gap-2 font-medium">
            <span className="w-7 h-7 rounded-full flex items-center justify-center bg-primary/10">
              <BarChart3 className="h-3.5 w-3.5 text-primary" />
            </span>
            {tr(UI.stats, lang)}
          </span>
          <Button onClick={onExport} variant="outline" size="sm" className="rounded-full">
            <Download className="h-4 w-4 mr-1" />
            {tr(UI.exportData, lang)}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="trend">
          <TabsList className="grid w-full grid-cols-3 h-10 rounded-full bg-muted/50 border border-border/50 p-1 mb-5">
            <TabsTrigger value="trend" className="rounded-full data-[state=active]:bg-background data-[state=active]:shadow-soft text-xs">
              <TrendingUp className="h-3 w-3 mr-1" />
              {tr(UI.weeklyTrend, lang)}
            </TabsTrigger>
            <TabsTrigger value="heatmap" className="rounded-full data-[state=active]:bg-background data-[state=active]:shadow-soft text-xs">
              <CalendarDays className="h-3 w-3 mr-1" />
              {tr(UI.monthlyHeatmap, lang)}
            </TabsTrigger>
            <TabsTrigger value="insights" className="rounded-full data-[state=active]:bg-background data-[state=active]:shadow-soft text-xs">
              💡 {tr(UI.insights, lang)}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="trend" className="space-y-5 mt-5">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground/70 mb-2">{tr(UI.water, lang)}</div>
              <ResponsiveContainer width="100%" height={110}>
                <BarChart data={week}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted/30" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10 }} width={20} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 12, border: '1px solid var(--border)', background: 'var(--popover)' }} />
                  <Bar dataKey="water" fill="var(--primary)" radius={[6, 6, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground/70 mb-2">{tr(UI.mood, lang)}</div>
              <ResponsiveContainer width="100%" height={110}>
                <LineChart data={week}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted/30" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[1, 5]} tick={{ fontSize: 10 }} width={20} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 12, border: '1px solid var(--border)', background: 'var(--popover)' }} />
                  <Line type="monotone" dataKey="mood" stroke="var(--primary)" strokeWidth={2.5} dot={{ r: 4, fill: 'var(--primary)' }} connectNulls />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground/70 mb-2">{tr(UI.sleep, lang)}</div>
              <ResponsiveContainer width="100%" height={110}>
                <LineChart data={week}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted/30" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 12]} tick={{ fontSize: 10 }} width={20} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 12, border: '1px solid var(--border)', background: 'var(--popover)' }} />
                  <Line type="monotone" dataKey="sleep" stroke="var(--chart-2)" strokeWidth={2.5} dot={{ r: 4, fill: 'var(--chart-2)' }} connectNulls />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>

          <TabsContent value="heatmap" className="mt-4">
            <div className="grid grid-cols-10 gap-1.5">
              {heatmap.map((d) => (
                <div
                  key={d.date}
                  className={`aspect-square rounded-md ${heatColor(d.score)} hover:ring-2 hover:ring-primary/40 hover:scale-110 transition-all cursor-default`}
                  title={`${d.date}: ${d.score}% (water ${d.water}, mood ${d.mood ?? '-'}, breath ${d.breath})`}
                />
              ))}
            </div>
            <div className="flex items-center justify-between mt-4 text-xs text-muted-foreground">
              <span className="tabular-nums">{heatmap[0]?.date}</span>
              <div className="flex items-center gap-1.5">
                <span>{lang === 'ru' ? 'меньше' : 'less'}</span>
                <div className="w-3 h-3 rounded-md bg-muted-foreground/20" />
                <div className="w-3 h-3 rounded-md bg-primary/30" />
                <div className="w-3 h-3 rounded-md bg-primary/50" />
                <div className="w-3 h-3 rounded-md bg-primary/75" />
                <div className="w-3 h-3 rounded-md bg-primary" />
                <span>{lang === 'ru' ? 'больше' : 'more'}</span>
              </div>
              <span className="tabular-nums">{heatmap[heatmap.length - 1]?.date}</span>
            </div>
          </TabsContent>

          <TabsContent value="insights" className="mt-4">
            {insights.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-4xl mb-3 opacity-30">🌿</div>
              <p className="text-sm text-muted-foreground">{tr(UI.noDataYet, lang)}</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {insights.map((ins, i) => (
                  <li key={i} className="text-sm p-4 rounded-2xl bg-muted/40 border border-border/50 leading-relaxed">
                    <span className="text-base mr-1">💡</span> {ins}
                  </li>
                ))}
              </ul>
            )}
            <p className="text-xs text-muted-foreground mt-6 text-center italic font-serif">
              {lang === 'ru'
                ? 'Инсайты строятся по вашим данным за всё время. Чем больше дней — тем точнее паттерны.'
                : 'Insights are computed from all your data. The more days — the more accurate the patterns.'}
            </p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
