'use client';

import { useEffect } from 'react';

// Headless: catches the browser's install event for the home-page InstallBanner.
export default function PWAInstallPrompt() {
  useEffect(() => {
    const onBefore = (e: Event) => {
      e.preventDefault();
      (window as any).__mmekoInstallEvent = e;
      window.dispatchEvent(new Event('mmeko:installready'));
    };
    const onInstalled = () => {
      (window as any).__mmekoInstallEvent = null;
      try { localStorage.setItem('pwa_installed', 'true'); } catch {}
    };
    window.addEventListener('beforeinstallprompt', onBefore);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBefore);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  return null;
}