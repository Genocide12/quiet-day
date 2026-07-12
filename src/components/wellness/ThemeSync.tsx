'use client';

import { useEffect } from 'react';
import { useWellnessStore } from '@/lib/store/wellnessStore';
import type { ThemePhase } from '@/lib/wellness/types';

function phaseForHour(h: number): ThemePhase {
  if (h >= 5 && h < 10) return 'morning';
  if (h >= 10 && h < 17) return 'day';
  if (h >= 17 && h < 21) return 'dusk';
  return 'night';
}

export function ThemeSync() {
  const settings = useWellnessStore((s) => s.settings);

  useEffect(() => {
    const apply = () => {
      const phase = settings.theme === 'auto' ? phaseForHour(new Date().getHours()) : settings.theme;
      document.documentElement.setAttribute('data-theme', phase);
      // also keep light/dark class in sync for shadcn components
      const isDark = phase === 'night' || phase === 'dusk';
      document.documentElement.classList.toggle('dark', isDark);
    };
    apply();
    // re-apply every 15 min in case user keeps the app open across a phase boundary
    const id = setInterval(apply, 15 * 60 * 1000);
    return () => clearInterval(id);
  }, [settings.theme]);

  return null;
}
