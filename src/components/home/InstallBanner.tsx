"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, Zap, Bell, Smartphone } from "lucide-react";

const INSTALLED_KEY = "pwa_installed";
const DISMISS_KEY = "mmeko_install_banner_dismissed";
const DISMISS_DAYS = 14;

type Mode = "native" | "manual" | null;
type Guide = { title: string; note?: string; steps: React.ReactNode[] };

const B = ({ children }: { children: React.ReactNode }) => <b className="text-white">{children}</b>;

// Manual "how to install" steps for the visitor's browser. null = this browser can't install web apps.
function getGuide(): Guide | null {
  const ua = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const inApp = /FBAN|FBAV|Instagram|Line\/|MicroMessenger|TikTok|Snapchat|musical_ly|; wv\)/i.test(ua);
  const isFirefox = /Firefox|FxiOS/.test(ua);
  const isSamsung = /SamsungBrowser/.test(ua);
  const isEdge = /Edg\//.test(ua);
  const isSafari = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|Edg\/|OPR\//.test(ua);

  if (inApp) {
    return {
      title: "Open Mmeko in your browser first",
      note: "This in-app browser can't install apps.",
      steps: [
        <>Tap the <B>⋮</B> or <B>•••</B> menu in the corner of the screen.</>,
        <>Choose <B>Open in browser</B> (Chrome or Safari).</>,
        <>Come back here and tap <B>Install app</B> again.</>,
      ],
    };
  }

  if (isIOS) {
    return {
      title: "Add Mmeko to your Home Screen",
      steps: [
        <>Tap the <B>Share</B> button{" "}
          <svg className="inline -mt-1" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a89cff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" /></svg>{" "}
          (in Safari's toolbar, or next to the address bar in Chrome).</>,
        <>Scroll down and tap <B>Add to Home Screen</B>.</>,
        <>Tap <B>Add</B>. Mmeko now opens like an app.</>,
      ],
    };
  }

  if (isAndroid) {
    if (isSamsung) {
      return {
        title: "Install Mmeko on your phone",
        steps: [
          <>Tap the <B>menu (≡)</B> at the bottom right.</>,
          <>Tap <B>Add page to</B>, then <B>Home screen</B>.</>,
          <>Tap <B>Add</B>.</>,
        ],
      };
    }
    if (isFirefox) {
      return {
        title: "Install Mmeko on your phone",
        steps: [
          <>Tap the <B>⋮</B> menu (top right or bottom right).</>,
          <>Tap <B>Install</B> (or <B>Add app to Home screen</B>).</>,
          <>Tap <B>Add</B>.</>,
        ],
      };
    }
    return {
      title: "Install Mmeko on your phone",
      steps: [
        <>Tap the <B>⋮</B> menu (3 dots) at the top right of your browser.</>,
        <>Tap <B>Install app</B>. If you don't see it, tap <B>Add to Home screen</B>.</>,
        <>Tap <B>Install</B> to confirm.</>,
      ],
    };
  }

  // Desktop
  if (isFirefox) return null; // Desktop Firefox can't install web apps
  if (isSafari) {
    return {
      title: "Add Mmeko to your Dock",
      note: "Needs Safari 17 or newer.",
      steps: [
        <>Click the <B>Share</B> button in Safari's toolbar (or open the <B>File</B> menu).</>,
        <>Choose <B>Add to Dock</B>.</>,
        <>Click <B>Add</B>.</>,
      ],
    };
  }
  return {
    title: "Install Mmeko on your computer",
    steps: [
      <>Look for the <B>install icon</B> at the right end of the address bar and click it.</>,
      isEdge
        ? <>Or open the <B>⋯</B> menu → <B>Apps</B> → <B>Install this site as an app</B>.</>
        : <>Or open the <B>⋮</B> menu → <B>Cast, save and share</B> → <B>Install Mmeko</B>.</>,
      <>Click <B>Install</B> to confirm.</>,
    ],
  };
}

export default function InstallBanner() {
  const [mode, setMode] = useState<Mode>(null);
  const [guide, setGuide] = useState<Guide | null>(null);
  const [hidden, setHidden] = useState(true);
  const [sheet, setSheet] = useState(false);
  const [busy, setBusy] = useState(false);
  const [useElement, setUseElement] = useState(false);
  const installRef = useRef<HTMLElement | null>(null);
  const deferredRef = useRef<any>(null);

  const markInstalled = useCallback(() => {
    try { localStorage.setItem(INSTALLED_KEY, "true"); } catch {}
    setSheet(false);
    setHidden(true);
  }, []);

  useEffect(() => {
    const nav: any = navigator;

    // Layer A (JS twin of the CSS rule): running as the installed app
    if (window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true) return;
    // Layer C: visitors who told us they already installed it
    try { if (localStorage.getItem(INSTALLED_KEY) === "true") return; } catch {}
    try {
      const t = Number(localStorage.getItem(DISMISS_KEY) || 0);
      if (t && Date.now() - t < DISMISS_DAYS * 86400000) return;
    } catch {}

    let cancelled = false;
    let installed = false;
    const hasWebInstall = "install" in navigator;

    const update = () => {
      if (cancelled || installed) return;
      deferredRef.current = (window as any).__mmekoInstallEvent || null;
      const g = getGuide();
      setGuide(g);
      if (hasWebInstall || deferredRef.current) {
        setUseElement(hasWebInstall && typeof (window as any).HTMLInstallElement !== "undefined");
        setMode("native");
        setHidden(false);
      } else if (g) {
        // No built-in install: show the step-by-step guide instead
        setMode("manual");
        setHidden(false);
      }
    };

    // Layer B: already installed (Chrome / Edge)
    (async () => {
      try {
        if (nav.getInstalledRelatedApps) {
          const apps = await nav.getInstalledRelatedApps();
          if (apps && apps.length > 0) { installed = true; return; }
        }
      } catch {}
      update();
    })();

    const onInstalled = () => { installed = true; markInstalled(); };
    window.addEventListener("mmeko:installready", update);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      cancelled = true;
      window.removeEventListener("mmeko:installready", update);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, [markInstalled]);

  // Layer B: the <install> element can mark itself invalid when the app is already installed
  useEffect(() => {
    const el: any = installRef.current;
    if (!useElement || !el) return;
    const check = () => { if (el.isValid === false) setHidden(true); };
    el.addEventListener("validationstatuschange", check);
    check();
    return () => el.removeEventListener("validationstatuschange", check);
  }, [useElement, hidden]);

  const openGuide = () => {
    const g = guide || getGuide();
    if (g) { setGuide(g); setSheet(true); }
  };

  const handleInstall = async () => {
    if (busy) return;
    if (mode === "manual") { openGuide(); return; }
    setBusy(true);
    try {
      const nav: any = navigator;
      if ("install" in nav) {
        try {
          await nav.install();
          markInstalled();
          return;
        } catch (e: any) {
          if (e?.name === "AbortError" || e?.name === "NotAllowedError") return; // user said no
        }
      }
      const ev = deferredRef.current;
      if (ev) {
        ev.prompt();
        const { outcome } = await ev.userChoice;
        (window as any).__mmekoInstallEvent = null;
        deferredRef.current = null;
        if (outcome === "accepted") markInstalled();
        return;
      }
      // The browser gave us nothing to call: show the manual steps
      openGuide();
    } finally {
      setBusy(false);
    }
  };

  const dismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch {}
    setHidden(true);
  };

  if (hidden || !mode) return null;

  const benefits = [
    { icon: <Zap size={13} />, label: "Faster" },
    { icon: <Bell size={13} />, label: "Alerts" },
    { icon: <Smartphone size={13} />, label: "Full screen" },
  ];

  return (
    <>
      <style>{`
        @media (display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui), (display-mode: window-controls-overlay) {
          .mmeko-install-banner, .mmeko-install-sheet { display: none !important; }
        }
        @keyframes mmeko-install-in { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes mmeko-install-glow { 0%,100% { opacity: .55 } 50% { opacity: .9 } }
        .mmeko-install-el {
          display: inline-flex; align-items: center; justify-content: center;
          padding: 10px 18px; border-radius: 12px; border: 0; cursor: pointer;
          font-size: 13px; font-weight: 700; color: #fff; white-space: nowrap;
          background: linear-gradient(135deg, #6c63ff, #9b59f5);
          box-shadow: 0 8px 22px -8px rgba(108,99,255,.8);
        }
      `}</style>

      <section
        className="mmeko-install-banner relative mx-auto w-full overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#161b34] via-[#10152b] to-[#0c1022]"
        style={{ animation: "mmeko-install-in .45s cubic-bezier(.16,1,.3,1) both" }}
      >
        <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-[#6c63ff]/30 blur-3xl" style={{ animation: "mmeko-install-glow 4s ease-in-out infinite" }} />
        <div className="pointer-events-none absolute -bottom-14 -left-8 h-36 w-36 rounded-full bg-pink-500/15 blur-3xl" />
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#6c63ff] via-[#9b59f5] to-[#ec4899]" />

        <button
          onClick={dismiss}
          aria-label="Dismiss"
          className="absolute right-3 top-3 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-white/[0.06] text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <X size={13} />
        </button>

        <div className="relative z-[1] px-5 pb-5 pt-5">
          <div className="flex items-center gap-4">
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-gradient-to-br from-[#6c63ff]/30 to-[#9b59f5]/20 shadow-[0_10px_30px_-10px_rgba(108,99,255,.9)]">
              <img src="/icons/m-logo.png" alt="" className="h-9 w-9 rounded-lg object-contain" />
            </div>
            <div className="min-w-0 flex-1 pr-6">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#a89cff]">Get the app</p>
              <h3 className="mt-0.5 text-[17px] font-extrabold leading-tight tracking-tight text-white">
                Mmeko on your home screen
              </h3>
              <p className="mt-1 text-[12.5px] leading-snug text-slate-400">
                Install in seconds. No app store needed.
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {benefits.map((b) => (
                <span key={b.label} className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-slate-300">
                  <span className="text-[#a89cff]">{b.icon}</span>
                  {b.label}
                </span>
              ))}
            </div>

            {mode === "native" && useElement
              ? React.createElement("install", { ref: installRef, className: "mmeko-install-el" }, "Install app")
              : (
                <button
                  onClick={handleInstall}
                  disabled={busy}
                  className="shrink-0 rounded-xl bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] px-5 py-2.5 text-[13px] font-bold text-white shadow-[0_8px_22px_-8px_rgba(108,99,255,.8)] transition active:scale-95 disabled:opacity-70"
                >
                  {mode === "manual" ? "How to install" : "Install app"}
                </button>
              )}
          </div>
        </div>
      </section>

      {sheet && guide && typeof document !== "undefined" &&
        createPortal(
          <div
            className="mmeko-install-sheet fixed inset-0 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4"
            style={{ zIndex: 10050 }}
            onClick={() => setSheet(false)}
          >
            <div
              className="relative w-full max-w-sm overflow-hidden rounded-t-3xl border border-white/10 bg-[#0d1220] p-6 shadow-2xl sm:rounded-3xl"
              style={{ paddingBottom: "calc(1.5rem + env(safe-area-inset-bottom, 0px))" }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="pointer-events-none absolute -top-16 left-1/2 h-40 w-64 -translate-x-1/2 rounded-full bg-[#6c63ff]/25 blur-3xl" />
              <h3 className="relative text-lg font-extrabold text-white">{guide.title}</h3>
              {guide.note && <p className="relative mt-1 text-[12.5px] text-slate-400">{guide.note}</p>}
              <ol className="relative mt-4 space-y-3.5 text-[14px] text-slate-300">
                {guide.steps.map((s, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#6c63ff]/20 text-[12px] font-bold text-[#c9c4ff]">{i + 1}</span>
                    <span className="leading-snug">{s}</span>
                  </li>
                ))}
              </ol>
              <div className="relative mt-6 flex flex-col gap-2">
                <button
                  onClick={markInstalled}
                  className="w-full rounded-xl bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] py-3 text-sm font-bold text-white"
                >
                  I already installed it
                </button>
                <button
                  onClick={() => setSheet(false)}
                  className="w-full rounded-xl border border-white/10 py-3 text-sm font-semibold text-slate-300"
                >
                  Not now
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}