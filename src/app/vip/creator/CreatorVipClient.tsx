/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/store/store";
import { upgradeToVip, checkVipStatus, clearVipError, cancelVip } from "@/store/vip";
import { toast } from "react-toastify";
import { URL as API_URL } from "@/api/config";
import { useRouter } from "next/navigation";

const CreatorVIPPage = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const loggedInUserId = useSelector((state: RootState) => state.register.userID);
  const vipStatus = useSelector((state: RootState) => state.vip.vipStatus);
  const upgradeLoading = useSelector((state: RootState) => state.vip.upgradeLoading);
  const upgradeError = useSelector((state: RootState) => state.vip.upgradeError);
  const profile = useSelector((state: RootState) => state.profile);
  const goldBalance = vipStatus?.goldBalance || Number(profile.balance) || 0;

  const [hasShownToast, setHasShownToast] = React.useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = React.useState(false);
  const [showInsufficientGoldModal, setShowInsufficientGoldModal] = React.useState(false);

  const getUserId = () => {
    try {
      const raw = localStorage.getItem("login");
      if (raw) return JSON.parse(raw)?.userID || "";
    } catch {}
    return "";
  };
  const userId = loggedInUserId || getUserId();

  const continueVip = async () => {
    if (!userId) {
      toast.error("Please log in to continue VIP");
      return;
    }
    try {
      let token = "";
      try {
        const raw = localStorage.getItem("login");
        if (raw) {
          const d = JSON.parse(raw);
          token = d?.accesstoken || d?.refreshtoken || "";
        }
      } catch {}
      const response = await fetch(`${API_URL}/vip/continue`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ userid: userId }),
      });
      const data = await response.json();
      if (data.ok) {
        toast.success("VIP auto-renewal enabled!");
        dispatch(checkVipStatus(userId) as any);
      } else {
        toast.error(data.message || "Failed to continue VIP");
      }
    } catch {
      toast.error("Failed to continue VIP");
    }
  };

  useEffect(() => {
    if (userId) dispatch(checkVipStatus(userId) as any);
  }, [userId, dispatch]);

  useEffect(() => {
    setHasShownToast(false);
    dispatch(clearVipError());
  }, [dispatch]);

  const handleUpgrade = async () => {
    if (!userId) {
      toast.error("Please log in to upgrade to VIP");
      return;
    }
    if (goldBalance < 150) {
      setShowInsufficientGoldModal(true);
      return;
    }
    try {
      const result = await dispatch(upgradeToVip({ userid: userId, duration: 30 }) as any);
      if (result.type.endsWith("/fulfilled") && !hasShownToast) {
        toast.success("Successfully upgraded to VIP!");
        setHasShownToast(true);
        setTimeout(() => setHasShownToast(false), 2000);
      }
    } catch {}
  };

  const handleCancelVip = async () => {
    if (!userId) {
      toast.error("Please log in to cancel VIP");
      return;
    }
    try {
      const result = await dispatch(cancelVip(userId) as any);
      if (result.type.endsWith("/fulfilled")) {
        toast.success("VIP subscription cancelled successfully!");
        setShowCancelConfirm(false);
        dispatch(checkVipStatus(userId) as any);
      } else {
        toast.error("Failed to cancel VIP subscription. Please try again.");
      }
    } catch {
      toast.error("Failed to cancel VIP subscription. Please try again.");
    }
  };

  useEffect(() => {
    if (upgradeError && !hasShownToast) {
      toast.error(upgradeError);
      setHasShownToast(true);
      setTimeout(() => {
        dispatch(clearVipError());
        setHasShownToast(false);
      }, 100);
    }
  }, [upgradeError, dispatch, hasShownToast]);

  return (
    <div className="min-h-screen bg-[#080b14] text-white">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8 pb-16 space-y-5">

        {/* ── Hero ── */}
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#f59e0b]/[0.14] via-[#0d1220] to-[#0d1220] p-6 sm:p-9">
          <div className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-[#ec4899]/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-12 h-56 w-56 rounded-full bg-[#6c63ff]/20 blur-3xl" />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-amber-300">
                👑 VIP
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-300">
                ✓ For verified creators
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Know your numbers.{" "}
              <span className="bg-gradient-to-r from-[#f59e0b] to-[#ec4899] bg-clip-text text-transparent">Own your craft.</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm sm:text-[15px] leading-relaxed text-slate-300">
              VIP gives you a clear view of how you&apos;re doing, the full picture of what fans are saying, and a real person on our team whenever you need one.
            </p>
          </div>
        </div>

        {/* ── The promise ── */}
        <div className="relative overflow-hidden rounded-3xl border border-emerald-400/25 bg-gradient-to-br from-emerald-500/[0.10] to-[#0d1220] p-5 sm:p-7">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-400/15 text-2xl">⚖️</span>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white">VIP never changes how you rank.</h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-slate-300">
                There is no paid boost, no ads and no paid placement on Mmeko, and VIP is not counted anywhere in the ranking.
                Creators rise because of real work: bookings they complete, how quickly they reply, how often their portfolio is viewed and how complete it is.
                A VIP creator and a free creator with the same record rank exactly the same.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {["No paid boost", "No ads", "No paid placement"].map((t) => (
                  <span key={t} className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                    <span aria-hidden>✕</span> {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Your numbers ── */}
        <Section title="See your numbers" icon="📊" sub="A private dashboard of how fans experience you.">
          <div className="grid sm:grid-cols-3 gap-3">
            <Tile emoji="⚡" title="Response rate" text="How often and how quickly you reply to fans." />
            <Tile emoji="✅" title="Completion rate" text="How reliably your bookings and calls are completed." />
            <Tile emoji="⭐" title="Reviews" text="Your rating at a glance, right on your earnings page." />
          </div>
        </Section>

        {/* ── Reviews & reputation ── */}
        <Section title="The full picture" icon="💬" sub="Understand your reputation and the people you work with.">
          <Perk title="Read every review about you" text="See the rating and feedback fans leave after each booking." />
          <Perk title="See how other creators are doing" text="Check anyone's response and completion record, and read their fan reviews." />
          <Perk title="Know your fans" text="Read the reviews creators have left on a fan before you accept." />
        </Section>

       {/* ── Discovery & location ── */}
        <Section title="Discovery & location" icon="🧭">
          <div className="grid sm:grid-cols-2 gap-4">
            <Perk title="VIP filters" text="Sort creators by Most Booked and Fastest Replies." />
            <Perk title="Change location any time" text="Free accounts can change country, state or city once every 30 days. VIP has no limit." />
          </div>
        </Section>

        {/* ── Badge & presence ── */}
        <div className="grid md:grid-cols-2 gap-5">
          <Section title="Stand out" icon="🦁">
            <Perk title="Golden Lion badge" text="On your profile, portfolio, messages, and comments." />
            <Perk title="Lion entrance effect" text="A golden lion animation when you step into VIP chats and profiles." />
            
          </Section>
          <Section title="Get through faster" icon="🚀">
            <Perk title="Priority messaging" text="Your chats rise to the top of the inbox." />
            <Perk title="Archive on your terms" text="You choose what stays and what fades." />
          </Section>
        </div>

       {/* ── Travel Mode ── */}
        <Section title="Travel Mode" icon="✈️">
          <Perk
            title="Schedule tours"
            text="Heading somewhere new? Put your tour on your portfolio so fans in that city know when you're coming. Old tour dates that have passed won&apos;t be seen by fans in that city."
          />
        </Section>

        {/* ── Support ── */}
        <Section title="Someone in your corner" icon="🛟">
          <div className="grid sm:grid-cols-2 gap-4">
            <Perk title="1-on-1 support concierge" text="A real person on our team, not a ticket queue." />
            <Perk title="Dispute protection" text="We step in when a booking doesn't go to plan." />
          </div>
        </Section>

       {/* ── How ranking works ── */}
        <div className="rounded-2xl border border-white/[0.07] bg-[#0d1220] p-5 sm:p-6">
          <div className="flex items-center gap-2.5 mb-1">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.05] text-base">🏆</span>
            <h2 className="text-[15px] font-bold text-white">How creators really rank</h2>
          </div>
          <p className="text-[13px] text-slate-400 mb-4">
            The same for everyone, VIP or not. New creators also get a temporary visibility boost for their first 30 days.
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              ["1", "Complete what you accept", "Bookings and calls that fans mark complete are the strongest signal."],
              ["2", "Reply to your fans", "Quick, consistent replies lift your response rate and speed."],
              ["3", "Get your portfolio seen", "Views from registered users add to your score, so share your booking page."],
              ["4", "Be online", "Being online right now gives you a small live lift."],
              ["5", "Keep your portfolio complete", "Photos, a good description and your availability all count."],
              ["6", "Don't let bookings expire", "Accepted bookings that run out, or are cancelled, lower your score."],
            ].map(([n, t, d]) => (
              <div key={n} className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#f59e0b] to-[#ec4899] text-xs font-extrabold text-white">{n}</span>
                <div>
                  <p className="text-sm font-semibold text-slate-100">{t}</p>
                  <p className="mt-0.5 text-[12.5px] leading-relaxed text-slate-400">{d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Status ── */}
        {vipStatus?.isVip && (
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.08] p-5 text-center">
            <h3 className="text-lg font-bold text-emerald-300 mb-1">🎉 You&apos;re a VIP Member!</h3>
            <p className="text-emerald-200/90 text-sm">
              {vipStatus.daysRemaining > 0 ? `${vipStatus.daysRemaining} days remaining` : "VIP Status Active"}
            </p>
            <p className="text-emerald-200/70 text-xs mt-1">
              Auto-renewal: {vipStatus.autoRenewal ? "Enabled" : "Disabled"}
            </p>
          </div>
        )}

        {/* ── Pricing ── */}
        <div className="rounded-3xl border border-white/[0.08] bg-[#0d1220] p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="text-center sm:text-left">
            <p className="flex items-baseline justify-center sm:justify-start gap-1.5">
              <span className="text-4xl font-extrabold tabular-nums text-white">150</span>
              <span className="text-sm font-bold text-orange-300">Gold</span>
              <span className="text-sm text-slate-500">/ month</span>
            </p>
            <p className="mt-1 text-sm text-slate-400">Cancel anytime. Your ranking stays the same either way.</p>
            <p className="mt-0.5 text-xs text-slate-500">Your balance: {goldBalance} Gold</p>
          </div>

          {vipStatus?.isVip ? (
            vipStatus.autoRenewal ? (
              <button
                onClick={() => setShowCancelConfirm(true)}
                className="w-full sm:w-64 py-3.5 px-4 rounded-xl font-bold text-white bg-rose-500/90 hover:bg-rose-500 transition-colors"
              >
                Cancel Auto-Renewal
              </button>
            ) : (
              <button
                onClick={continueVip}
                className="w-full sm:w-64 py-3.5 px-4 rounded-xl font-bold text-white bg-gradient-to-r from-emerald-500 to-green-500 hover:brightness-110 transition-all"
              >
                Continue VIP
              </button>
            )
          ) : (
            <button
              onClick={handleUpgrade}
              disabled={upgradeLoading}
              className={`w-full sm:w-64 py-3.5 px-4 rounded-xl font-bold text-white transition-all ${
                upgradeLoading
                  ? "bg-slate-600 cursor-not-allowed"
                  : "bg-gradient-to-r from-[#f59e0b] to-[#ec4899] hover:brightness-110 shadow-lg shadow-pink-500/20"
              }`}
            >
              {upgradeLoading ? "Processing..." : "Upgrade"}
            </button>
          )}
        </div>

        <p className="text-center text-[12.5px] leading-relaxed text-slate-400">
          VIP is paid from your purchased Gold balance, not your earnings. Your earnings are converted to USD and paid out to your USDT or USDC wallet when you request a payout.
        </p>

        <p className="text-center text-xs text-slate-500">
          Looking for the fan perks?{" "}
          <button onClick={() => router.push("/vip")} className="font-semibold text-[#a89cff] hover:underline">
            See VIP for fans
          </button>
        </p>

        {/* Cancel Confirmation Modal */}
        {showCancelConfirm && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0f1424] p-6 shadow-2xl">
              <h3 className="text-lg font-bold text-white mb-3">Cancel VIP Auto-Renewal</h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-6">
                Are you sure you want to cancel VIP auto-renewal? Your VIP will remain active until it expires, but it won&apos;t automatically renew.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowCancelConfirm(false)}
                  className="flex-1 py-3 rounded-xl border border-white/10 text-slate-300 font-semibold hover:bg-white/[0.06] transition-colors"
                >
                  Keep Auto-Renewal
                </button>
                <button
                  onClick={handleCancelVip}
                  className="flex-1 py-3 rounded-xl bg-rose-500 text-white font-bold hover:bg-rose-600 transition-colors"
                >
                  Yes, Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Insufficient Gold Modal */}
        {showInsufficientGoldModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0f1424] p-6 shadow-2xl">
              <h3 className="text-lg font-bold text-white mb-3">Insufficient Gold Balance</h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-6">
                You need 150 gold to upgrade to VIP. You currently have {goldBalance} gold.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowInsufficientGoldModal(false)}
                  className="flex-1 py-3 rounded-xl border border-white/10 text-slate-300 font-semibold hover:bg-white/[0.06] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setShowInsufficientGoldModal(false);
                    router.push("/buy-gold");
                  }}
                  className="flex-1 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] hover:brightness-110 transition-all"
                >
                  Purchase Gold
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

function Section({ title, icon, sub, children }: { title: string; icon: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#0d1220] p-5">
      <div className="flex items-center gap-2.5 mb-1">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.05] text-base">{icon}</span>
        <h2 className="text-[15px] font-bold text-white">{title}</h2>
      </div>
      {sub ? <p className="text-[13px] text-slate-500 mb-4 ml-[42px]">{sub}</p> : <div className="mb-3" />}
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Tile({ emoji, title, text }: { emoji: string; title: string; text: string }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center">
      <div className="text-2xl mb-2">{emoji}</div>
      <p className="text-sm font-bold text-slate-100">{title}</p>
      <p className="mt-1 text-[12.5px] leading-relaxed text-slate-400">{text}</p>
    </div>
  );
}

function Perk({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#f59e0b] to-[#ec4899]">
        <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
      </span>
      <div>
        <h3 className="text-sm font-semibold text-slate-100">{title}</h3>
        <p className="mt-0.5 text-[13px] leading-relaxed text-slate-400">{text}</p>
      </div>
    </div>
  );
}

export default CreatorVIPPage;