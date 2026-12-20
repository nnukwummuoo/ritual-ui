"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { BadgeCheck, Volume2, VolumeX, Heart, Eye, MessageCircle, ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import VIPBadge from "@/components/VIPBadge";
import CommentModal from "@/components/CommentModal";
import { StoryProvider } from "@/contexts/StoryContext";
import { getImageSource } from "@/lib/imageUtils";
import GoldCoin from "@/app/message/_components/GoldCoin";
import SendGoldModal from "@/app/message/_components/SendGoldModal";
import { GifterAvatar, GiftersModal, fmtGold } from "@/components/RitualGifters";
// ... keep your other imports ...
import { URL as API_URL } from "@/api/config";

export interface FeedRitual {
  _id: string;
  userId: string;
  title: string;
  panels: { panel_number: number; imageUrl: string; subtitle?: string }[];
  coverImage?: string | null;
  song?: string | null;
  likes: number;
  goldTotal?: number;
  views: number;
  commentCount?: number;
  likedByMe?: boolean;
  createdAt: string;
  expiresAt?: string;
  user?: {
    username?: string;
    firstname?: string;
    lastname?: string;
    photolink?: string;
    isVip?: boolean;
    vipEndDate?: string | null;
    creator_verified?: boolean;
    fan_verified?: boolean;
  } | null;
}

// Mute choice is shared by every ritual card during this visit
let feedMuted = false;

const timeAgo = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
};

interface Props {
  ritual: FeedRitual;
  loggedInUserId: string;
  username?: string;
}

const RitualPostCard: React.FC<Props> = ({ ritual, loggedInUserId, username }) => {
  const router = useRouter();
  const mediaRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const [panelIndex, setPanelIndex] = useState(0);
  const [muted, setMuted] = useState(feedMuted);
  const [blocked, setBlocked] = useState(false); // browser refused autoplay
  const [liked, setLiked] = useState(!!ritual.likedByMe);
  const [likeCount, setLikeCount] = useState(ritual.likes || 0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentTotal, setCommentTotal] = useState(ritual.commentCount ?? 0);
  const [goldTotal, setGoldTotal] = useState(ritual.goldTotal || 0);
  const [showGold, setShowGold] = useState(false);
  const [showGifters, setShowGifters] = useState(false);
  const [gifters, setGifters] = useState<any[]>([]);
  const [giftersOwner, setGiftersOwner] = useState(false);

  const reloadGifters = useCallback(() => {
    if (!ritual._id) return;
    let token = "";
    try {
      const d = JSON.parse(localStorage.getItem("login") || "{}");
      token = d?.accesstoken || d?.user?.accesstoken || "";
    } catch {}
    axios
      .get(
        `${API_URL}/api/ritual-gold/gifters/${ritual._id}`,
        token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
      )
      .then((res) => {
        setGifters(Array.isArray(res.data?.gifters) ? res.data.gifters : []);
        setGiftersOwner(res.data?.isOwner === true);
      })
      .catch(() => {});
  }, [ritual._id]);

  useEffect(() => {
    if (goldTotal > 0) reloadGifters();
  }, [goldTotal, reloadGifters]);
  const isOwner = !!loggedInUserId && String(ritual.userId) === String(loggedInUserId);

  const u = ritual.user || {};
  const creatorVerified = !!u.creator_verified;
  const isVerified = creatorVerified;
  const displayName = u.username || `${u.firstname || ""} ${u.lastname || ""}`.trim() || "User";
  const initials =
    `${(u.firstname || displayName)[0] || ""}${(u.lastname || "")[0] || ""}`.toUpperCase() || "?";

  const panels = ritual.panels || [];
  const daysLeft = ritual.expiresAt
    ? Math.max(0, Math.ceil((new Date(ritual.expiresAt).getTime() - Date.now()) / 86400000))
    : null;

  // Auto-play the song while the photos are on screen, pause when scrolled away
  useEffect(() => {
    const el = mediaRef.current;
    if (!el || !ritual.song) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        const a = audioRef.current;
        if (!a) return;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          a.volume = 0.7;
          a.muted = feedMuted;
          a.play().then(() => setBlocked(false)).catch(() => setBlocked(true));
        } else {
          a.pause();
        }
      },
      { threshold: [0, 0.6, 1] }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      audioRef.current?.pause();
    };
  }, [ritual._id, ritual.song]);

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = blocked ? false : !muted;
    feedMuted = next;
    setMuted(next);
    const a = audioRef.current;
    if (a) {
      a.muted = next;
      if (!next) a.play().then(() => setBlocked(false)).catch(() => {});
    }
  };

  const onScroll = () => {
    const el = trackRef.current;
    if (!el || !el.clientWidth) return;
    setPanelIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const c = Math.max(0, Math.min(i, panels.length - 1));
    el.scrollTo({ left: c * el.clientWidth, behavior: "smooth" });
  };

  const handleLike = async () => {
    if (!loggedInUserId) return;
    const was = liked;
    setLiked(!was);
    setLikeCount((p) => (was ? p - 1 : p + 1));
    try {
      await axios.post(`/api/proxy/api/creator-rituals/${ritual._id}/like`, {
        userId: loggedInUserId,
        username,
      });
    } catch {
      setLiked(was);
      setLikeCount((p) => (was ? p + 1 : p - 1));
    }
  };

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await axios.post(`/api/proxy/api/creator-rituals/${ritual._id}/delete`, { userId: loggedInUserId });
      audioRef.current?.pause();
      setDeleted(true);
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to delete ritual");
      setDeleting(false);
      setConfirmOpen(false);
    }
  };

  const openRitual = () => router.push(`/ritual/${ritual._id}?type=creator`);
  const openProfile = () => u.username && router.push(`/${u.username}`);

  const soundOff = muted || blocked;
 const photo = u.photolink ? getImageSource(u.photolink, "profile").src : "";

  if (deleted) return null;
  // Past its 30 days: drop it from the feed even if the page has been open a long time
  if (ritual.expiresAt && new Date(ritual.expiresAt).getTime() <= Date.now()) return null;

  return (
    <div className="mx-auto w-full max-w-[30rem] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1220]">
      {/* Header */}
      <div className="flex items-center gap-3 p-3">
        <button type="button" onClick={openProfile} className="relative shrink-0">
          {photo ? (
            <img src={photo} alt={displayName} className="h-10 w-10 rounded-full object-cover" />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#161b2e] text-sm font-bold text-white">
              {initials}
            </div>
          )}
          <VIPBadge size="md" className="absolute -top-2 -right-2 z-10" isVip={u.isVip || false} vipEndDate={u.vipEndDate || undefined} />
        </button>

        <div className="min-w-0 flex-1">
          <button type="button" onClick={openProfile} className="flex max-w-full items-center gap-1 text-left">
            <span className="truncate text-sm font-semibold text-white">{displayName}</span>
            {isVerified && <BadgeCheck size={15} fill="#6c63ff" className="shrink-0 text-white" />}
          </button>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <span className="rounded-full border border-[#6c63ff]/30 bg-[#1a1838] px-2 py-0.5 text-[10px] font-semibold text-[#c9c4ff]">
              Ritual
            </span>
            {creatorVerified && (
              <span className="rounded-full border border-[#f5c451]/25 bg-[#2a2310] px-2 py-0.5 text-[10px] font-semibold text-[#f5c451]">
                Creator
              </span>
            )}
           
            <span className="text-[11px] text-slate-500">{timeAgo(ritual.createdAt)}</span>
          </div>
        </div>

        {daysLeft !== null && (
          <span className="shrink-0 rounded-full border border-white/10 bg-[#161b2e] px-2.5 py-1 text-[10px] font-semibold text-slate-400">
           {daysLeft}d left
          </span>
        )}
        {isOwner && (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            aria-label="Delete ritual"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#161b2e] text-slate-400 transition-colors [@media(hover:hover)]:hover:text-red-400"
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>

      {/* Photos (swipe) + song */}
      <div ref={mediaRef} className="relative aspect-[4/5] w-full bg-black">
        {ritual.song && <audio ref={audioRef} src={ritual.song} loop preload="metadata" />}

        <div
          ref={trackRef}
          onScroll={onScroll}
          className="flex h-full w-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden"
          style={{ scrollbarWidth: "none" }}
        >
          {panels.map((p, i) => (
            <div key={p.panel_number ?? i} className="relative h-full w-full shrink-0 snap-center">
              <img
                src={getImageSource(p.imageUrl, "stories").src}
                alt={`${ritual.title} ${i + 1}`}
                loading={i < 2 ? "eager" : "lazy"}
                className="h-full w-full object-cover"
              />
              {p.subtitle ? (
                <div className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-10 ${gifters.length ? "pl-[5rem]" : ""}`}>
                  <p className="text-sm font-medium leading-snug text-white">{p.subtitle}</p>
                </div>
              ) : null}
            </div>
          ))}
        </div>

        {/* Progress segments */}
        <div className="pointer-events-none absolute inset-x-3 top-2 flex gap-0.5">
          {panels.map((_, i) => (
            <div key={i} className={`h-0.5 flex-1 rounded-full ${i <= panelIndex ? "bg-white" : "bg-white/30"}`} />
          ))}
        </div>

        {/* Counter */}
        <div className="pointer-events-none absolute left-3 top-5 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-semibold text-white">
          {Math.min(panelIndex + 1, panels.length)}/{panels.length}
        </div>

        {/* Top gifters */}
        {gifters.length > 0 && (
          <button
            type="button"
            aria-label="See who gifted Gold"
            onClick={(e) => { e.stopPropagation(); setShowGifters(true); }}
            className="absolute bottom-3 left-3 z-10 flex items-center rounded-full bg-black/55 px-1.5 py-1 backdrop-blur-md"
          >
            {gifters.slice(0, 3).map((g, i) => (
              <span
                key={`${g.userid || "anon"}-${i}`}
                className={`rounded-full border-2 border-[#0b0f1c] ring-1 ring-amber-400/50 ${i > 0 ? "-ml-2" : ""}`}
                style={{ zIndex: 3 - i }}
              >
                <GifterAvatar g={g} size={26} />
              </span>
            ))}
          </button>
        )}

        {/* Mute / unmute */}
        {ritual.song && (
          <button
            type="button"
            onClick={toggleMute}
            aria-label={soundOff ? "Unmute ritual song" : "Mute ritual song"}
            className={`absolute right-3 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white ${blocked ? "animate-pulse" : ""}`}
          >
            {soundOff ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
        )}

        {/* Desktop arrows */}
        {panelIndex > 0 && (
          <button
            type="button"
            onClick={() => goTo(panelIndex - 1)}
            className="absolute left-2 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white md:flex"
          >
            <ChevronLeft size={18} />
          </button>
        )}
        {panelIndex < panels.length - 1 && (
          <button
            type="button"
            onClick={() => goTo(panelIndex + 1)}
            className="absolute right-2 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white md:flex"
          >
            <ChevronRight size={18} />
          </button>
        )}
      </div>

      {/* Title + footer */}
      <div className="px-4 pt-3">
        <p className="text-sm font-semibold text-white">{ritual.title}</p>
      </div>
      <div className="flex items-center justify-between gap-3 px-4 pb-3 pt-2">
        <div className="flex items-center gap-4 text-slate-400">
          <button type="button" onClick={handleLike} className="flex items-center gap-1.5 text-sm">
            <Heart size={18} className={liked ? "text-[#9b59f5]" : ""} fill={liked ? "#9b59f5" : "none"} />
            <span>{likeCount}</span>
          </button>
          <button type="button" onClick={() => setCommentsOpen(true)} className="flex items-center gap-1.5 text-sm">
            <MessageCircle size={18} />
            {commentTotal}
          </button>
          <button type="button" onClick={() => setShowGold(true)} aria-label="Send Gold" className="flex items-center gap-1.5 text-sm">
            <GoldCoin size={20} />
            <span className={goldTotal > 0 ? "font-semibold text-amber-300" : ""}>{goldTotal > 0 ? fmtGold(goldTotal) : "Gold"}</span>
          </button>
          <span className="flex items-center gap-1.5 text-sm">
            <Eye size={18} />
            {ritual.views || 0}
          </span>
        </div>
        <button
          type="button"
          onClick={openRitual}
          className="rounded-full border border-white/10 bg-[#161b2e] px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors [@media(hover:hover)]:hover:bg-[#1e2540]"
        >
         Open Ritual →
        </button>
      </div>

      <StoryProvider>
        <CommentModal
          isOpen={commentsOpen}
          onClose={() => {
            setCommentsOpen(false);
            // refresh the count shown on the card
            axios
              .get(`/api/proxy/api/creator-rituals/${ritual._id}?noView=1`)
              .then((res) => {
                const list = res?.data?.ritual?.comments;
                if (Array.isArray(list)) setCommentTotal(list.length);
              })
              .catch(() => {});
          }}
          storyId={ritual._id}
          storyTitle={ritual.title}
          userId={loggedInUserId}
          username={username || ""}
          isCreatorRitual={true}
        />
      </StoryProvider>

      <SendGoldModal
        open={showGold}
        onClose={() => setShowGold(false)}
        mode="ritual"
        ritualId={ritual._id}
        toid={ritual.userId}
        toName={u.firstname || u.username || "this creator"}
        onSent={(m: any) => {
          setGoldTotal((t) => (typeof m?.goldTotal === "number" ? m.goldTotal : t + (m?.amount || 0)));
          reloadGifters();
        }}
      />

      <GiftersModal
        open={showGifters}
        onClose={() => setShowGifters(false)}
        gifters={gifters}
        isOwner={giftersOwner}
        onGo={(id) => { setShowGifters(false); router.push(`/${id}`); }}
      />

      {confirmOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4"
          onClick={() => !deleting && setConfirmOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-white/[0.08] bg-[#0d1220] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-400">
              <Trash2 size={22} />
            </div>
            <h3 className="text-center text-base font-bold text-white">Delete this Ritual?</h3>
            <p className="mt-2 text-center text-sm text-slate-400">
              It will be removed from the feed and your profile. This can&apos;t be undone.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmOpen(false)}
                className="flex-1 rounded-full border border-white/10 bg-[#161b2e] py-2.5 text-sm font-semibold text-slate-200 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="flex-1 rounded-full bg-red-500 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RitualPostCard;