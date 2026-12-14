"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { URL as API_BASE } from "@/api/config";

type Resp = { mode: "new" } | { mode: "full"; repliesWithin: string; rate: number };
type Book = { mode: "new" } | { mode: "count"; completed: number } | { mode: "full"; completed: number; rate: number };

type StatsData = {
  locked: boolean;
  response?: Resp;
  booking?: Book;
  reviews?: { total: number; avg: number };
};

export default function CreatorStatsCard({
  portfolioId,
  token,
}: {
  portfolioId: string;
  token?: string;
}) {
  const router = useRouter();
  const [data, setData] = useState<StatsData | null>(null);

  useEffect(() => {
    if (!portfolioId) return;
    let cancelled = false;
    const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

    (async () => {
      try {
        const [repRes, revRes] = await Promise.all([
          fetch(`${API_BASE}/creator-reputation/${portfolioId}`, { headers }),
          fetch(`${API_BASE}/review/creator/${portfolioId}/all`, { headers }),
        ]);
        const rep = await repRes.json().catch(() => null);
        const rev = await revRes.json().catch(() => null);

        if (cancelled) return;
        const locked = !rep?.ok || !!rep.locked;
        setData({
          locked,
          response: rep?.response,
          booking: rep?.booking,
          reviews: !locked && rev?.ok && !rev.locked
            ? { total: Number(rev.totalRatings) || 0, avg: Number(rev.averageRating) || 0 }
            : undefined,
        });
      } catch {
        if (!cancelled) setData({ locked: true });
      }
    })();

    return () => { cancelled = true; };
  }, [portfolioId, token]);

  const locked = !!data?.locked;

  // ---- tile contents ----
  const tiles = (() => {
    // Locked: fixed neutral placeholders (blurred below); the real numbers never reach the page
    if (locked || !data) {
      return [
        { icon: "⚡", label: "Response rate", big: "88%", small: "Replies fast" },
        { icon: "✅", label: "Completion rate", big: "88%", small: "00 completed" },
        { icon: "⭐", label: "Reviews", big: "88", small: "Avg 0.0" },
      ];
    }

    const r = data.response;
    const b = data.booking;
    const rv = data.reviews;

    return [
      !r || r.mode === "new"
        ? { icon: "⚡", label: "Response rate", big: "New here", small: "Still building stats", muted: true }
        : { icon: "⚡", label: "Response rate", big: `${r.rate}%`, small: `Replies within ${r.repliesWithin}` },

      !b || b.mode === "new"
        ? { icon: "✅", label: "Completion rate", big: "New", small: "Appears after 2 completed bookings", muted: true }
        : b.mode === "count"
          ? { icon: "✅", label: "Completion rate", big: `${b.completed}`, small: "completed bookings" }
          : { icon: "✅", label: "Completion rate", big: `${b.rate}%`, small: `${b.completed} completed` },

      !rv || rv.total < 1
        ? { icon: "🌱", label: "Reviews", big: "New here", small: "No reviews yet", muted: true }
        : { icon: "⭐", label: "Reviews", big: String(rv.total), small: `Avg ${rv.avg.toFixed(1)}` },
    ];
  })();

  return (
    <div className="mb-4 w-full rounded-3xl border border-white/[0.08] bg-[#0d1220] p-5 text-white">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Your stats</p>
          <p className="mt-0.5 text-[13px] text-slate-400">How fans see your reliability</p>
        </div>
        <span className="shrink-0 rounded-full border border-[#f59e0b]/30 bg-[#f59e0b]/10 px-2.5 py-1 text-[10.5px] font-bold text-[#fbbf24]">
          👑 VIP
        </span>
      </div>

      <div className="relative">
        <div
          className="grid grid-cols-3 gap-2.5"
          style={locked ? { filter: "blur(9px)" } : undefined}
          aria-hidden={locked}
        >
          {tiles.map((t) => (
            <div
              key={t.label}
              className={`rounded-2xl border border-white/[0.07] bg-white/[0.03] px-2.5 py-3.5 text-center ${!data ? "animate-pulse" : ""}`}
            >
              <div className="text-lg leading-none">{t.icon}</div>
              <div
                className={`mt-2 font-extrabold leading-tight ${
                  (t as any).muted ? "text-[13px] text-slate-300" : "text-[22px] text-white"
                }`}
              >
                {t.big}
              </div>
              <div className="mt-1 text-[10.5px] font-semibold uppercase tracking-wide text-slate-500">{t.label}</div>
              <div className="mt-1 text-[10.5px] leading-snug text-slate-500">{t.small}</div>
            </div>
          ))}
        </div>

        {locked && (
          <div className="absolute inset-0 flex items-center justify-center px-2">
            <button
              type="button"
              onClick={() => router.push("/vip")}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#f59e0b] to-[#ec4899] px-4 py-2.5 text-[13px] font-extrabold text-white shadow-lg shadow-pink-500/25 hover:brightness-110 active:scale-[0.99]"
            >
              🔒 Upgrade to VIP to see your stats
            </button>
          </div>
        )}
      </div>
    </div>
  );
}