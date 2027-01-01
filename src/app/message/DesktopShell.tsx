"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Users, Sparkles, Bell, MessageCircle, Settings, ShieldCheck } from "lucide-react";
import { MessageView } from "./Message";

const RAIL = [
  { href: "/", label: "Home", Icon: Home },
  { href: "/creators", label: "Creators", Icon: Users },
  { href: "/ritual", label: "Rituals", Icon: Sparkles },
  { href: "/notifications", label: "Notifications", Icon: Bell },
];

export default function DesktopShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mode, setMode] = useState<"unknown" | "mobile" | "desktop">("unknown");

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setMode(mq.matches ? "desktop" : "mobile");
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  if (mode === "unknown") return <div className="h-screen w-full bg-[#080b14]" />;
  if (mode === "mobile") return <>{children}</>;

  const isList = pathname === "/message";

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#05070f] text-white">
      {/* icon rail */}
      <nav className="relative z-0 hidden w-[68px] flex-shrink-0 flex-col items-center gap-2 border-r border-white/[0.06] bg-[#05070f] py-5 lg:flex">
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#6c63ff] to-[#9b59f5] text-sm font-extrabold">
          M
        </div>
        {RAIL.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            title={label}
            className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/[0.07] hover:text-white"
          >
            <Icon size={20} />
          </Link>
        ))}
        <Link
          href="/message"
          title="Messages"
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#6c63ff]/20 text-[#a89cff] ring-1 ring-[#6c63ff]/40"
        >
          <MessageCircle size={20} />
        </Link>
        <Link
          href="/settings"
          title="Settings"
          className="mt-auto flex h-11 w-11 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/[0.07] hover:text-white"
        >
          <Settings size={20} />
        </Link>
      </nav>

      {/* conversation list */}
      <aside
    className="relative h-full w-[34%] min-w-[290px] max-w-[420px] flex-shrink-0 border-r border-white/[0.06] bg-[#080b14] lg:w-[26%] lg:min-w-[340px]"
        style={{ transform: "translateZ(0)" }}
      >
        <MessageView />
      </aside>

      {/* chat */}
      <section className="relative z-10 h-full min-w-0 flex-1 bg-[#080b14]" style={{ transform: "translateZ(0)" }}>
        {isList ? (
          <div className="relative flex h-full flex-col items-center justify-center overflow-hidden px-8 text-center">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#6c63ff]/15 blur-[100px]" />
            <div className="relative mb-6 flex h-24 w-24 items-center justify-center rounded-[28px] bg-gradient-to-br from-[#6c63ff] to-[#9b59f5] shadow-[0_20px_50px_-12px_rgba(108,99,255,0.7)]">
              <MessageCircle size={38} />
            </div>
            <h2 className="relative text-2xl font-extrabold">Your messages</h2>
            <p className="relative mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
              Select a conversation from the list to start chatting.
            </p>
            <div className="relative mt-8 flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-slate-400">
              <ShieldCheck size={14} className="text-[#9b59f5]" />
              Chat and media auto-delete after 60 days
            </div>
          </div>
        ) : (
          children
        )}
      </section>
    </div>
  );
}