"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { X, Check } from "lucide-react";
import { URL as API_URL } from "@/api/config";
import GoldCoin from "./GoldCoin";

type SentMessage = { _id: string; fromid: string; toid: string; content: string; date: string; coin: boolean };

type Props = {
  open: boolean;
  onClose: () => void;
  toid: string;
  toName: string;
  onSent: (message: SentMessage) => void;
  mode?: "chat" | "ritual";
  ritualId?: string;
  recipientIsCreator?: boolean; // false = the person being chatted with isn't a verified creator
};

const QUICK = [10, 50, 100, 500];

const getToken = () => {
  try {
    const raw = localStorage.getItem("login");
    if (raw) {
      const d = JSON.parse(raw);
      return d?.accesstoken || d?.user?.accesstoken || "";
    }
  } catch {}
  return "";
};

export default function SendGoldModal({ open, onClose, toid, toName, onSent, mode = "chat", ritualId, recipientIsCreator }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState(0);
  const [isCreator, setIsCreator] = useState(false);
  const [amount, setAmount] = useState("");
  const [sending, setSending] = useState(false);
  const [anonymous, setAnonymous] = useState(false);

  useEffect(() => {
    if (!open) return;
    setAmount("");
    setAnonymous(false);
    setSending(false);
    setLoading(true);
    let cancelled = false;
    (async () => {
      try {
        const res = await axios.get(`${API_URL}/api/chat-gold/balance`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        if (cancelled) return;
        setBalance(Number(res.data?.balance) || 0);
        setIsCreator(res.data?.creator_verified === true);
      } catch {
        if (!cancelled) toast.error("Couldn't load your balance. Please try again.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open]);

  if (!open) return null;

  const value = parseInt(amount || "0", 10);
  const insufficient = value > 0 && value > balance;
  const canSend = !sending && value >= 1 && !insufficient;

  const send = async () => {
    if (!canSend) return;
    setSending(true);
    try {
const res = await axios.post(
        mode === "ritual" ? `${API_URL}/api/ritual-gold/send` : `${API_URL}/api/chat-gold/send`,
        mode === "ritual" ? { toid, amount: value, ritualId, anonymous } : { toid, amount: value },
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );
      if (res.data?.ok) {
        toast.success(`${value} Gold sent to ${toName}`);
        onSent(mode === "ritual" ? ({ goldTotal: res.data.goldTotal, amount: value } as any) : res.data.message);
        onClose();
      }
    } catch (err: any) {
      const data = err?.response?.data;
      if (data?.code === "INSUFFICIENT_FUNDS") {
        setBalance(Number(data.balance) || 0);
      } else {
        toast.error(data?.message || "Couldn't send Gold. Please try again.");
      }
    } finally {
      setSending(false);
    }
  };

  return createPortal(
   <div
      className="fixed inset-0 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4"
      style={{ zIndex: 10050 }}
      onClick={onClose}
    >
      <style>{`@keyframes goldPop{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:none}}`}</style>
      <div
        className="relative w-full max-w-sm overflow-hidden rounded-t-3xl border border-amber-400/25 bg-[#0d1220] p-6 shadow-2xl sm:rounded-3xl"
        style={{ animation: "goldPop .2s ease-out", paddingBottom: "calc(1.5rem + env(safe-area-inset-bottom, 0px))" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pointer-events-none absolute -top-16 left-1/2 h-40 w-64 -translate-x-1/2 rounded-full bg-amber-400/20 blur-3xl" />
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 rounded-full p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
        >
          <X size={18} />
        </button>

        <div className="relative flex flex-col items-center text-center">
          <GoldCoin size={64} />

          {loading ? (
            <div className="mt-5 h-24 w-full animate-pulse rounded-2xl bg-white/5" />
          ) : isCreator ? (
            <>
              <h3 className="mt-4 text-lg font-bold text-white">Gold gifts come from fans</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
               {mode === "ritual"
                  ? "Only fans can send Gold on rituals. When a fan loves your ritual, they can gift you right here, and it goes straight to your earnings."
                  : "Only fans can send Gold in chat. If you'd like to be gifted, ask your fan to send you some Gold. It goes straight to your earnings."}
              </p>
              <button
                onClick={onClose}
                className="mt-5 w-full rounded-xl border border-white/10 bg-white/5 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                Got it
              </button>
            </>
         ) : recipientIsCreator === false ? (
            <>
              <h3 className="mt-4 text-lg font-bold text-white">Verified creators only</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                You can only send Gold gifts to verified creators.
              </p>
              <button
                onClick={onClose}
                className="mt-5 w-full rounded-xl border border-white/10 bg-white/5 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                Got it
              </button>
            </>
          ) : (
            <>
              <h3 className="mt-4 text-lg font-bold text-white">Send Gold to {toName}</h3>
              <p className="mt-1 text-xs text-slate-400">
                Your balance:{" "}
                <span className="font-bold text-amber-300">{balance.toLocaleString()} Gold</span>
              </p>

              <div className="mt-5 w-full">
                <div
                  className={`flex items-center gap-2 rounded-2xl border bg-[#111624] px-4 py-3 transition ${
                    insufficient ? "border-red-500/60" : "border-white/10 focus-within:border-amber-400/60"
                  }`}
                >
                  <GoldCoin size={22} />
                  <input
                    type="text"
                    inputMode="numeric"
                    autoFocus
                    value={amount}
                    onChange={(e) => setAmount(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="Enter amount"
                    className="w-full bg-transparent text-lg font-bold text-white outline-none placeholder:text-slate-600"
                  />
                  <span className="text-xs font-semibold text-slate-500">Gold</span>
                </div>

                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  {QUICK.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setAmount(String(q))}
                      className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-400/20"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              {mode === "ritual" && (
                <button
                  type="button"
                  onClick={() => setAnonymous((a) => !a)}
                  className="mt-4 flex w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-left transition hover:bg-white/[0.06]"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                      anonymous ? "border-amber-400 bg-amber-400 text-[#2a1800]" : "border-white/25"
                    }`}
                  >
                    {anonymous && <Check size={14} strokeWidth={3} />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold text-slate-200">Gift anonymously</span>
                    {anonymous && (
                      <span className="block text-[11px] text-slate-500">Your name and photo stay hidden.</span>
                    )}
                  </span>
                </button>
              )}

              {insufficient ? (
                <div className="mt-5 w-full rounded-2xl border border-red-500/30 bg-red-500/10 p-4">
                  <p className="text-sm font-bold text-red-300">Insufficient balance</p>
                  <p className="mt-1 text-xs text-red-200/70">
                    You need {value.toLocaleString()} Gold but only have {balance.toLocaleString()}.
                  </p>
                  <button
                    onClick={() => {
                      onClose();
                      router.push("/buy-gold");
                    }}
                    className="mt-3 w-full rounded-xl bg-gradient-to-r from-amber-400 to-amber-600 py-3 text-sm font-extrabold text-[#2a1800] shadow-lg shadow-amber-500/30 hover:brightness-110"
                  >
                    Get more Gold
                  </button>
                </div>
              ) : (
                <button
                  onClick={send}
                  disabled={!canSend}
                  className="mt-5 w-full rounded-xl bg-gradient-to-r from-amber-400 to-amber-600 py-3 text-sm font-extrabold text-[#2a1800] shadow-lg shadow-amber-500/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {sending ? "Sending…" : value > 0 ? `Send ${value.toLocaleString()} Gold` : "Send Gold"}
                </button>
              )}
            </>
          )}
        </div>
     </div>
    </div>,
    document.body
  );
}