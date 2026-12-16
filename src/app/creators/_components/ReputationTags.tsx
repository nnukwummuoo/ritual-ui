"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { URL as API_BASE } from "@/api/config";
import { toast } from "material-react-toastify";
import { useVipPath } from "@/hooks/useVipPath";

type Resp = { mode: "new" } | { mode: "full"; repliesWithin: string; rate: number };
type Book = { mode: "new" } | { mode: "count"; completed: number } | { mode: "full"; completed: number; rate: number };

type Data = { locked: boolean; response?: Resp; booking?: Book } | null;

export default function ReputationTags({
 creatorPortfolioId,
  token,
  loggedIn = false,
  onLockedResolved,
}: {
  creatorPortfolioId: string;
  token?: string;
   loggedIn?: boolean;
  onLockedResolved?: (locked: boolean) => void;
}) {
  const router = useRouter();
  const vipPath = useVipPath();
  const [data, setData] = useState<Data>(null);
  const [open, setOpen] = useState<null | "response" | "booking">(null);

  useEffect(() => {
    if (!creatorPortfolioId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/creator-reputation/${creatorPortfolioId}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const j = await res.json();
      if (!cancelled && j?.ok) {
          setData({ locked: !!j.locked, response: j.response, booking: j.booking });
          onLockedResolved?.(!!j.locked);
        } else if (!cancelled) {
          setData({ locked: true });
          onLockedResolved?.(true);
        }
      } catch {
        if (!cancelled) {
          setData({ locked: true });
          onLockedResolved?.(true);
        }
      }
    })();
    return () => { cancelled = true; };
  }, [creatorPortfolioId, token]);

  const locked = !data || data.locked;

  const openTag = (which: "response" | "booking") => {
    if (!loggedIn) {
      toast.info("login to access this operation", { autoClose: 2000 });
      return;
    }
    setOpen(which);
  };

  const renderBody = () => {
    if (open === "response") {
      const r = data?.response;
      if (!r || r.mode === "new") {
        return { big: "New here", small: "Still building response stats." };
      }
      return {
        big: `Typically replies within ${r.repliesWithin}`,
        small: `${r.rate}% response rate`,
      };
    }
    const b = data?.booking;
    if (!b || b.mode === "new") return { big: "New to booking", small: "Completion stats appear after a few completed bookings." };
    if (b.mode === "count") return { big: `${b.completed} completed bookings`, small: "" };
    return { big: `${b.completed} completed bookings`, small: `${b.rate}% completion` };
  };

  const body = open && !locked ? renderBody() : null;

  const modal =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            onClick={() => setOpen(null)}
            style={{ position: "fixed", inset: 0, zIndex: 10050, background: "rgba(0,0,0,.65)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{ position: "relative", width: "100%", maxWidth: 360, borderRadius: 24, overflow: "hidden", background: "#0d1220", border: "1px solid rgba(255,255,255,.08)", boxShadow: "0 24px 60px rgba(0,0,0,.5)" }}
            >
              <div style={{ height: 3, background: "linear-gradient(90deg,#6c63ff,#9b59f5,#ec4899)" }} />
              <button
                onClick={() => setOpen(null)}
                aria-label="Close"
                style={{ position: "absolute", top: 12, right: 12, width: 30, height: 30, borderRadius: 999, border: "none", background: "rgba(255,255,255,.07)", color: "#cbd5e1", cursor: "pointer", fontSize: 16, zIndex: 2 }}
              >
                ✕
              </button>

              <div style={{ padding: "28px 24px 26px", textAlign: "center" }}>
                <div style={{ fontSize: 34, marginBottom: 10 }}>
                  {locked ? "🔒" : open === "response" ? "⚡" : "✅"}
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", color: "#94a3b8", marginBottom: 8 }}>
                  {open === "response" ? "Response rate" : "Booking completion"}
                </div>

                {locked ? (
                  <>
                    <div style={{ fontSize: 18, fontWeight: 800, color: "#f1f5f9", marginBottom: 6 }}>
                      Upgrade to VIP to access
                    </div>
                    <div style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.5, marginBottom: 20 }}>
                      See how fast this creator replies and how reliably they complete bookings.
                    </div>
                    <button
                    onClick={() => { setOpen(null); router.push(vipPath); }}
                      style={{ width: "100%", padding: "13px 16px", borderRadius: 14, border: "none", cursor: "pointer", fontWeight: 800, fontSize: 14, color: "#fff", background: "linear-gradient(135deg,#f59e0b,#ec4899)" }}
                    >
                      Upgrade to VIP
                    </button>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize: 20, fontWeight: 800, color: "#f1f5f9", lineHeight: 1.3 }}>{body?.big}</div>
                    {body?.small ? (
                      <div style={{ marginTop: 8, fontSize: 15, fontWeight: 700, color: "#a89cff" }}>{body.small}</div>
                    ) : null}
                  </>
                )}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

 const invite = data !== null && data.locked; // non-VIP: gentle nudge. VIP: perfectly still.

  return (
    <>
      <style>{`
        .rep-pill{position:relative;display:inline-flex;align-items:center;gap:6px;padding:6px 10px 6px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#e2e8f0;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;}
        .rep-chev{font-size:15px;line-height:1;opacity:.65;margin-top:-1px;}
        .rep-pill-invite::before{content:"";position:absolute;inset:-1px;border-radius:inherit;padding:1px;pointer-events:none;
          background:linear-gradient(135deg,#f59e0b,#a855f7);
          -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;
          mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);
          opacity:.2;animation:repBreath 4s ease-in-out infinite;}
        @keyframes repBreath{0%,100%{opacity:.2}50%{opacity:.9}}
        @media (prefers-reduced-motion:reduce){.rep-pill-invite::before{animation:none;opacity:.5}}
      `}</style>

      <button type="button" className={`rep-pill${invite ? " rep-pill-invite" : ""}`} onClick={() => openTag("response")}>
        <span>⚡</span> Replies <span className="rep-chev">›</span>
      </button>
      <button type="button" className={`rep-pill${invite ? " rep-pill-invite" : ""}`} onClick={() => openTag("booking")}>
        <span>✅</span> Completed <span className="rep-chev">›</span>
      </button>
      {modal}
    </>
  );
}