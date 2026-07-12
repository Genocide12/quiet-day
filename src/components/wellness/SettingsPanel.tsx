'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Settings as SettingsIcon, Trash2 } from 'lucide-react';
import { useWellnessStore } from '@/lib/store/wellnessStore';
import { tr } from '@/lib/i18n';
import { UI } from '@/lib/i18n/content';
import { ttsService } from '@/lib/audio/ttsService';
import { haptics } from '@/lib/haptics';
import type { Lang, ThemePhase } from '@/lib/wellness/types';

export function SettingsPanel() {
  const lang = useWellnessStore((s) => s.settings.lang);
  const settings = useWellnessStore((s) => s.settings);
  const setLang = useWellnessStore((s) => s.setLang);
  const setSettings = useWellnessStore((s) => s.setSettings);
  const resetAll = useWellnessStore((s) => s.resetAll);

  const handleLang = (l: Lang) => {
    setLang(l);
  };

  const handleTheme = (v: string) => {
    setSettings({ theme: v as ThemePhase | 'auto' });
  };

  const handleTtsTest = () => {
    if (!settings.ttsEnabled) return;
    ttsService.stop();
    const sample = lang === 'ru' ? 'Тихий день. Дышите спокойно.' : 'Quiet day. Breathe calmly.';
    ttsService.speak(sample, lang, settings.ttsGender);
  };

  return (
    <Card className="card-soft">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base font-serif font-medium">
          <span className="w-7 h-7 rounded-full flex items-center justify-center bg-primary/10">
            <SettingsIcon className="h-3.5 w-3.5 text-primary" />
          </span>
          {tr(UI.settings, lang)}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Language */}
        <div>
          <div className="text-xs text-muted-foreground mb-2">{tr(UI.language, lang)}</div>
          <div className="flex gap-2">
            <Button
              variant={lang === 'ru' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleLang('ru')}
            >
              Русский
            </Button>
            <Button
              variant={lang === 'en' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleLang('en')}
            >
              English
            </Button>
          </div>
        </div>

        {/* Theme */}
        <div>
          <div className="text-xs text-muted-foreground mb-2">{tr(UI.theme, lang)}</div>
          <Select value={settings.theme} onValueChange={handleTheme}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="auto">{tr(UI.themeAuto, lang)}</SelectItem>
              <SelectItem value="morning">{tr(UI.themeMorning, lang)}</SelectItem>
              <SelectItem value="day">{tr(UI.themeDay, lang)}</SelectItem>
              <SelectItem value="dusk">{tr(UI.themeDusk, lang)}</SelectItem>
              <SelectItem value="night">{tr(UI.themeNight, lang)}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Water goal */}
        <div>
          <div className="text-xs text-muted-foreground mb-2">
            {tr(UI.waterGoalLabel, lang)}: <span className="text-foreground font-medium">{settings.waterGoal}</span>
          </div>
          <Slider
            value={[settings.waterGoal]}
            min={4}
            max={15}
            step={1}
            onValueChange={(v) => setSettings({ waterGoal: v[0] })}
          />
        </div>

        {/* TTS */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm">{tr(UI.ttsEnabled, lang)}</span>
            <Switch
              checked={settings.ttsEnabled}
              onCheckedChange={(v) => {
                setSettings({ ttsEnabled: v });
                ttsService.setEnabled(v);
              }}
            />
          </div>
          {settings.ttsEnabled && (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm">{tr(UI.ttsGender, lang)}</span>
                <Select
                  value={settings.ttsGender}
                  onValueChange={(v) => setSettings({ ttsGender: v as 'female' | 'male' })}
                >
                  <SelectTrigger className="h-8 w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="female">{tr(UI.female, lang)}</SelectItem>
                    <SelectItem value="male">{tr(UI.male, lang)}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button variant="ghost" size="sm" onClick={handleTtsTest}>
                ▶
              </Button>
            </div>
          )}
        </div>

        {/* Ambient + Haptics */}
        <div className="flex items-center justify-between">
          <span className="text-sm">{tr(UI.ambientEnabled, lang)}</span>
          <Switch
            checked={settings.ambientEnabled}
            onCheckedChange={(v) => setSettings({ ambientEnabled: v })}
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm">{tr(UI.hapticsEnabled, lang)}</span>
          <Switch
            checked={settings.hapticsEnabled}
            onCheckedChange={(v) => {
              setSettings({ hapticsEnabled: v });
              haptics.setEnabled(v);
            }}
          />
        </div>

        {/* Reminders */}
        <div className="space-y-2 border-t pt-3">
          <div className="text-xs text-muted-foreground">{tr(UI.reminders, lang)}</div>
          <div className="flex items-center justify-between">
            <span className="text-sm">{tr(UI.reminderWater, lang)}</span>
            <Switch
              checked={settings.reminders.water}
              onCheckedChange={(v) => setSettings({ reminders: { ...settings.reminders, water: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">{tr(UI.reminderMood, lang)}</span>
            <Switch
              checked={settings.reminders.mood}
              onCheckedChange={(v) => setSettings({ reminders: { ...settings.reminders, mood: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">{tr(UI.reminderReflection, lang)}</span>
            <Switch
              checked={settings.reminders.reflection}
              onCheckedChange={(v) => setSettings({ reminders: { ...settings.reminders, reflection: v } })}
            />
          </div>
        </div>

        {/* Reset */}
        <Button
          variant="outline"
          size="sm"
          className="w-full text-destructive hover:text-destructive"
          onClick={() => {
            if (confirm(lang === 'ru' ? 'Сбросить все данные?' : 'Reset all data?')) {
              resetAll();
            }
          }}
        >
          <Trash2 className="h-4 w-4 mr-1" />
          {tr(UI.resetState, lang)}
        </Button>
      </CardContent>
    </Card>
  );
}
