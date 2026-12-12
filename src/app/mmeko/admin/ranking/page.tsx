"use client";

import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { URL } from "@/api/config";
import { useAuthToken } from "@/lib/hooks/useAuthToken";

type Config = {
  mode: "shadow" | "live";
  weights: { reliability: number; response: number; popularity: number; profile: number };
  onlineBonus: number;
  newBoostMax: number;
  newBoostDays: number;
  viewCap: number;
  jitter: number;
  shrinkK: number;
  outcomeWindowDays: number;
};

type Row = { position: number; wasPosition: number; name: string; online: boolean; views: number; score: number; boost: number };

const card = "bg-gray-800 border border-gray-700 rounded-2xl p-5";
const label = "text-sm font-semibold text-gray-200";
const hint = "text-xs text-gray-400 mt-0.5";

function Slider({
  title, help, value, min, max, step = 1, suffix = "", onChange,
}: {
  title: string; help: string; value: number; min: number; max: number; step?: number; suffix?: string;
  onChange: (n: number) => void;
}) {
  return (
    <div className="py-3 border-b border-gray-700/60 last:border-0">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className={label}>{title}</div>
          <div className={hint}>{help}</div>
        </div>
        <div className="text-indigo-300 font-bold tabular-nums whitespace-nowrap">{value}{suffix}</div>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full mt-2 accent-indigo-500"
      />
    </div>
  );
}

export default function RankingSettingsPage() {
  const token = useAuthToken();
  const [cfg, setCfg] = useState<Config | null>(null);
  const [defaults, setDefaults] = useState<Config | null>(null);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState<Row[] | null>(null);
  const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const r = await axios.get(`${URL}/creator-ranking/settings`, { headers });
      setCfg(r.data.config);
      setDefaults(r.data.defaults);
    } catch {
      toast.error("Could not load ranking settings");
    }
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [load]);

  const loadPreview = async () => {
    try {
      const r = await axios.get(`${URL}/creator-ranking/preview?limit=30`, { headers });
      setPreview(r.data.newOrder || []);
    } catch {
      toast.error("Could not load preview");
    }
  };

  const save = async (recalculate: boolean) => {
    if (!cfg) return;
    setSaving(true);
    try {
      const r = await axios.put(`${URL}/creator-ranking/settings`, cfg, { headers });
      setCfg(r.data.config);
      if (recalculate) {
        const run = await axios.post(`${URL}/creator-ranking/run`, {}, { headers });
        toast.success(run.data?.updated != null ? `Saved. Recalculated ${run.data.updated} creators.` : "Saved.");
        await loadPreview();
      } else {
        toast.success("Saved. Weight changes apply at the next nightly run (or use Save & recalculate).");
      }
    } catch {
      toast.error("Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (!cfg) return <div className="p-6 text-gray-400">Loading ranking settings…</div>;

  const set = (patch: Partial<Config>) => setCfg({ ...cfg, ...patch });
  const setW = (k: keyof Config["weights"], v: number) => setCfg({ ...cfg, weights: { ...cfg.weights, [k]: v } });
  const totalBase = cfg.weights.reliability + cfg.weights.response + cfg.weights.popularity + cfg.weights.profile;

  return (
    <div className="p-4 md:p-6 space-y-5 max-w-3xl">
      <div>
        <h1 className="text-xl font-bold text-white">Creator ranking</h1>
        <p className="text-sm text-gray-400 mt-1">
          Controls how creators are ordered on the Creators page and the home page. The "newest first" switch still overrides everything when it is ON.
        </p>
      </div>

      {/* MODE */}
      <div className={card}>
        <div className={label}>Mode</div>
        <div className={hint}>Shadow keeps today's order (online, then views). Live uses the blended score below.</div>
        <div className="flex gap-2 mt-3">
          {(["shadow", "live"] as const).map((m) => (
            <button
              key={m}
              onClick={() => set({ mode: m })}
              className={`px-4 py-2 rounded-xl text-sm font-semibold border transition ${
                cfg.mode === m
                  ? m === "live" ? "bg-emerald-600/30 border-emerald-500 text-emerald-300" : "bg-indigo-600/30 border-indigo-500 text-indigo-300"
                  : "bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600"
              }`}
            >
              {m === "live" ? "Live (blended score)" : "Shadow (current order)"}
            </button>
          ))}
        </div>
        <div className={`${hint} mt-2`}>Mode and Online bonus take effect within about a minute of saving.</div>
      </div>

      {/* WEIGHTS */}
      <div className={card}>
        <div className="flex items-center justify-between">
          <div className={label}>Score weights (points)</div>
          <div className="text-xs text-gray-400">Base total: <span className="text-white font-semibold">{totalBase}</span> + online {cfg.onlineBonus}</div>
        </div>
        <Slider title="Booking reliability" help="Completed bookings vs creator cancellations and no-shows" value={cfg.weights.reliability} min={0} max={60} onChange={(v) => setW("reliability", v)} />
        <Slider title="Response rate and speed" help="How often and how fast creators reply to fans" value={cfg.weights.response} min={0} max={60} onChange={(v) => setW("response", v)} />
        <Slider title="Popularity (views)" help="Log-scaled portfolio views, so big creators can't run away" value={cfg.weights.popularity} min={0} max={60} onChange={(v) => setW("popularity", v)} />
        <Slider title="Profile quality" help="Photos, description, availability filled in" value={cfg.weights.profile} min={0} max={30} onChange={(v) => setW("profile", v)} />
        <Slider title="Online bonus" help="Added live when the creator is online right now" value={cfg.onlineBonus} min={0} max={50} onChange={(v) => set({ onlineBonus: v })} />
      </div>

      {/* NEW CREATOR */}
      <div className={card}>
        <div className={label}>New creator boost</div>
        <div className={hint}>Fades out daily. Ends immediately if the creator cancels or no-shows a booking.</div>
        <Slider title="Maximum boost" help="Extra points on day 1" value={cfg.newBoostMax} min={0} max={50} onChange={(v) => set({ newBoostMax: v })} />
        <Slider title="Boost duration" help="Days until the boost reaches zero (0 = off)" value={cfg.newBoostDays} min={0} max={90} suffix=" days" onChange={(v) => set({ newBoostDays: v })} />
      </div>

      {/* FAIRNESS */}
      <div className={card}>
        <div className={label}>Fairness controls</div>
        <Slider title="Views cap" help="Views beyond this stop adding popularity points" value={cfg.viewCap} min={100} max={20000} step={100} onChange={(v) => set({ viewCap: v })} />
        <Slider title="Daily shuffle" help="± points that change each day so near-equal creators rotate (0 = off)" value={cfg.jitter} min={0} max={10} step={0.5} onChange={(v) => set({ jitter: v })} />
        <Slider title="New-data caution" help="Higher = few bookings/replies move a creator's score less" value={cfg.shrinkK} min={1} max={20} onChange={(v) => set({ shrinkK: v })} />
        <Slider title="Booking history window" help="Bookings older than this count half" value={cfg.outcomeWindowDays} min={30} max={365} suffix=" days" onChange={(v) => set({ outcomeWindowDays: v })} />
      </div>

      {/* ACTIONS */}
      <div className="flex flex-wrap gap-2">
        <button disabled={saving} onClick={() => save(false)} className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50">
          {saving ? "Saving…" : "Save"}
        </button>
        <button disabled={saving} onClick={() => save(true)} className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50">
          Save &amp; recalculate now
        </button>
        <button disabled={saving} onClick={loadPreview} className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-gray-700 hover:bg-gray-600 text-gray-200 disabled:opacity-50">
          Preview top 30
        </button>
        <button
          disabled={saving || !defaults}
          onClick={() => defaults && setCfg({ ...defaults, mode: cfg.mode })}
          className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-gray-700 hover:bg-gray-600 text-gray-300 disabled:opacity-50"
        >
          Reset to defaults
        </button>
      </div>

      {/* PREVIEW */}
      {preview && (
        <div className={`${card} overflow-x-auto`}>
          <div className={`${label} mb-3`}>Preview: new order vs current order</div>
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-gray-400 text-xs uppercase">
                <th className="py-2 pr-3">New</th><th className="pr-3">Was</th><th className="pr-3">Creator</th>
                <th className="pr-3">Online</th><th className="pr-3">Views</th><th className="pr-3">Score</th><th>Boost</th>
              </tr>
            </thead>
            <tbody>
              {preview.map((r) => (
                <tr key={r.position} className="border-t border-gray-700/60 text-gray-200">
                  <td className="py-2 pr-3 font-semibold">{r.position}</td>
                  <td className="pr-3 text-gray-400">{r.wasPosition}</td>
                  <td className="pr-3">{r.name}</td>
                  <td className="pr-3">{r.online ? "🟢" : "—"}</td>
                  <td className="pr-3">{r.views}</td>
                  <td className="pr-3">{r.score}</td>
                  <td>{r.boost ? `+${r.boost}` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}