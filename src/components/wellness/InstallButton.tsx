'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { useWellnessStore } from '@/lib/store/wellnessStore';
import { tr } from '@/lib/i18n';
import { UI } from '@/lib/i18n/content';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function isStandaloneMode() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

export function InstallButton() {
  const lang = useWellnessStore((s) => s.settings.lang);
  // Lazy init: only true if we already know we're standalone.
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if (isStandaloneMode()) {
      // Defer to avoid synchronous setState in effect body
      const id = setTimeout(() => setInstalled(true), 0);
      return () => clearTimeout(id);
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallEvent(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed) {
    return (
      <Button variant="ghost" size="sm" disabled>
        ✓ {tr(UI.installed, lang)}
      </Button>
    );
  }
  if (!installEvent) return null;

  const onInstall = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === 'accepted') setInstalled(true);
    setInstallEvent(null);
  };

  return (
    <Button onClick={onInstall} variant="outline" size="sm">
      <Download className="h-4 w-4 mr-1" />
      {tr(UI.installApp, lang)}
    </Button>
  );
}
