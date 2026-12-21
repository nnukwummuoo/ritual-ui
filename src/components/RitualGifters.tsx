'use client';

import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import { getImageSource } from '@/lib/imageUtils';
import VIPBadge from '@/components/VIPBadge';
import GoldCoin from '@/app/message/_components/GoldCoin';
import { URL as API_URL } from '@/api/config';

export const fmtGold = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`
  : n >= 1_000 ? `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`
  : String(n);

// Loads a ritual's gifters (amounts come back only for the ritual's owner)
export function useRitualGifters(ritualId: string, enabled = true) {
  const [gifters, setGifters] = useState<any[]>([]);
  const [isOwner, setIsOwner] = useState(false);

  const reload = useCallback(() => {
    let token = '';
    try {
      const d = JSON.parse(localStorage.getItem('login') || '{}');
      token = d?.accesstoken || d?.user?.accesstoken || '';
    } catch {}
    axios
      .get(
        `${API_URL}/api/ritual-gold/gifters/${ritualId}`,
        token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
      )
      .then((res) => {
        setGifters(Array.isArray(res.data?.gifters) ? res.data.gifters : []);
        setIsOwner(res.data?.isOwner === true);
      })
      .catch(() => {});
  }, [ritualId]);

  useEffect(() => {
    if (enabled) reload();
  }, [enabled, reload]);

  return { gifters, isOwner, reload };
}

export function GifterAvatar({ g, size }: { g: any; size: number }) {
  const [broken, setBroken] = useState(false);
  const showPhoto = !g.anonymous && g.photolink && !broken;
  const initial = String(g.name || '?').trim().charAt(0).toUpperCase() || '?';

  return (
    <span
      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#161b2e]"
      style={{ width: size, height: size }}
    >
      {g.anonymous ? (
        <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62} fill="#94a3b8">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8z" />
        </svg>
      ) : showPhoto ? (
        <img
          src={getImageSource(g.photolink, 'profile').src}
          alt={g.name}
          className="h-full w-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : (
        <span className="font-bold text-white" style={{ fontSize: size * 0.42, lineHeight: 1 }}>
          {initial}
        </span>
      )}
    </span>
  );
}

export function GiftersModal({
  open, onClose, gifters, isOwner, onGo,
}: { open: boolean; onClose: () => void; gifters: any[]; isOwner: boolean; onGo: (userid: string) => void }) {
  if (!open || typeof document === 'undefined') return null;
  return createPortal(
    <div
      className="fixed inset-0 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4"
      style={{ zIndex: 10050 }}
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[80vh] w-full max-w-sm flex-col overflow-hidden rounded-t-3xl border border-amber-400/25 bg-[#0d1220] shadow-2xl sm:rounded-3xl"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pointer-events-none absolute -top-16 left-1/2 h-40 w-64 -translate-x-1/2 rounded-full bg-amber-400/15 blur-3xl" />
        <div className="relative flex items-center gap-3 px-5 pb-3 pt-5">
          <GoldCoin size={34} />
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold text-white">Gold gifters</h3>
            <p className="text-xs text-slate-400">
              {gifters.length} {gifters.length === 1 ? 'person' : 'people'} supported this ritual
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-slate-400 hover:text-white"
          >
            ✕
          </button>
        </div>

        <ul className="relative flex-1 space-y-1 overflow-y-auto px-3 pb-5">
          {gifters.map((g, i) => {
            const clickable = !g.anonymous && g.userid;
            return (
              <li key={`${g.userid || 'anon'}-${i}`}>
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => clickable && onGo(g.userid)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${clickable ? 'hover:bg-white/[0.05]' : 'cursor-default'}`}
                >
                  <span className="w-5 text-center text-[12px] font-bold text-slate-500">{i + 1}</span>
                  <span className="relative">
                    <GifterAvatar g={g} size={44} />
                    {!g.anonymous && g.isVip && (
                      <VIPBadge size="sm" isVip={true} vipEndDate={g.vipEndDate || undefined} />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-white">{g.name}</span>
                  {isOwner && typeof g.amount === 'number' && (
                    <span className="flex items-center gap-1 text-[13px] font-bold text-amber-300">
                      <GoldCoin size={16} /> {g.amount.toLocaleString()}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>,
    document.body
  );
}