'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import axios from 'axios';
import { motion } from 'framer-motion';
import { IoHeartOutline, IoHeart, IoShareSocialOutline, IoChatbubbleOutline, IoHome, IoVolumeHighOutline, IoVolumeMuteOutline } from 'react-icons/io5';
import { FaThLarge } from 'react-icons/fa';
import { getImageSource } from '@/lib/imageUtils';
import { useStory } from '@/contexts/StoryContext';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import CommentModal from '@/components/CommentModal';
import VIPBadge from '@/components/VIPBadge';
import { BadgeCheck } from 'lucide-react';
import GoldCoin from '@/app/message/_components/GoldCoin';
import SendGoldModal from '@/app/message/_components/SendGoldModal';
import { createPortal } from 'react-dom';
import { URL as API_URL } from '@/api/config';

interface Panel { panel_number: number; text: string; imageUrl: string | null; }
interface Story {
   userId?: string;
  _id: string; story_number: number; title: string; emotional_core: string;
  panels: Panel[]; coverImage: string | null; views: number; likes: number;
  likedBy?: string[];
   goldTotal?: number;
  comments?: Array<{ userId: string; username: string; text: string; createdAt: string; }>;
  createdAt: string;
  isCreatorRitual?: boolean;
  song?: string | null;
  user?: any;
}

// ── Gifter avatar (anonymous gets a generic silhouette) ──────────────────────
function GifterAvatar({ g, size }: { g: any; size: number }) {
  const showPhoto = !g.anonymous && g.photolink;
  return (
    <span
      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-slate-700 to-slate-900"
      style={{ width: size, height: size }}
    >
      {showPhoto ? (
        <img
          src={getImageSource(g.photolink, 'profile').src}
          alt={g.name}
          className="h-full w-full object-cover"
          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
        />
      ) : (
        <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62} fill="#94a3b8">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8z" />
        </svg>
      )}
    </span>
  );
}

// ── Everyone who gifted this ritual ──────────────────────────────────────────
function GiftersModal({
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
            <p className="text-xs text-slate-400">{gifters.length} {gifters.length === 1 ? 'person' : 'people'} supported this ritual</p>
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

// ── Sleek round action button used in the right rail ──────────────────────────
function RailBtn({
  onClick, label, children, gold = false,
}: { onClick: (e: React.MouseEvent) => void; label?: string; children: React.ReactNode; gold?: boolean }) {
  return (
    <motion.button whileTap={{ scale: 0.88 }} onClick={onClick} aria-label={label} className="group flex flex-col items-center gap-1">
      <span
        className={`flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-xl transition-all duration-200 group-hover:scale-105 ${
          gold
            ? 'border-amber-400/40 bg-gradient-to-br from-amber-400/25 to-amber-600/10 shadow-[0_0_18px_rgba(251,191,36,0.3)]'
            : 'border-white/15 bg-black/35 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.7)] group-hover:bg-white/15'
        }`}
      >
        {children}
      </span>
      {label !== undefined && (
        <span className="text-[11px] font-semibold tracking-wide text-white/90 drop-shadow">{label}</span>
      )}
    </motion.button>
  );
}

// ── Per-ritual state (panel index + like count) ───────────────────────────────
function RitualRow({
  story,
  isActive,
  userId,
  onComment,
  toggleLike,
  likedStories,
  commentCounts,
  onMore,
  username,
}: {
  story: Story;
  isActive: boolean;
  userId: string;
  onComment: (story: Story) => void;
  toggleLike: (id: string, uid: string) => Promise<void>;
  likedStories: Set<string>;
  commentCounts: Map<string, number>;
  onMore: (story: Story) => void;
  username: string; 
}) {
  const [panelIndex, setPanelIndex] = useState(0);
  const [showGold, setShowGold] = useState(false);
  const [goldTotal, setGoldTotal] = useState(story.goldTotal || 0);
  const [gifters, setGifters] = useState<any[]>([]);
  const [giftersOwner, setGiftersOwner] = useState(false);
  const [showGifters, setShowGifters] = useState(false);

  const loadGifters = () => {
    let token = '';
    try {
      const d = JSON.parse(localStorage.getItem('login') || '{}');
      token = d?.accesstoken || d?.user?.accesstoken || '';
    } catch {}
    axios
      .get(`${API_URL}/api/ritual-gold/gifters/${story._id}`, token ? { headers: { Authorization: `Bearer ${token}` } } : undefined)
      .then((res) => {
        setGifters(Array.isArray(res.data?.gifters) ? res.data.gifters : []);
        setGiftersOwner(res.data?.isOwner === true);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (isActive) loadGifters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, story._id]);
  const fmtGold = (n: number) =>
    n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`
    : n >= 1_000 ? `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`
    : String(n);
  const [likeCount, setLikeCount]   = useState(story.likes || 0);
  const trackRef   = useRef<HTMLDivElement>(null);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const router = useRouter();
  const [moreMenuStory, setMoreMenuStory] = useState<Story | null>(null);
  const [localLiked, setLocalLiked] = useState(() => likedStories.has(story._id));

const [creatorPhoto, setCreatorPhoto] = useState<string | null>(null);
  const [creatorName, setCreatorName] = useState<string | null>(null);
  const [creatorUser, setCreatorUser] = useState<any>(null);
  const poster = story.user || creatorUser || {};
  const posterVerified = !!(poster.creator_verified || poster.fan_verified);
  const posterTag = poster.creator_verified ? 'Creator' : null;

  // ── Ritual music playback ────────────────────────────────────────────
  const musicRef = useRef<HTMLAudioElement | null>(null);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const el = musicRef.current;
    if (!el || !story.song) return;

    if (isActive) {
      el.currentTime = 0;
      el.volume = 0.7;
      el.play().catch(() => {
        // Autoplay was blocked (e.g. no user gesture yet) — safe to ignore,
        // the user can still unmute/tap to trigger playback via the button.
      });
    } else {
      el.pause();
    }

    return () => {
      el.pause();
    };
  }, [isActive, story.song, story._id]);

  useEffect(() => {
    if (musicRef.current) musicRef.current.muted = muted;
  }, [muted]);



  const liked = likedStories.has(story._id);

  useEffect(() => {
  if (!story.userId || !isActive) return;
  axios.get(`/api/proxy/api/creator-rituals/user/${story.userId}`)
    .then(() => {}) // we don't need rituals here
    .catch(() => {});

  // Fetch actual profile
  import('@/api/config').then(({ URL: API_URL }) => {
    axios.post(`${API_URL}/getprofilebyID`, { userid: story.userId })
      .then(res => {
        const user = res.data?.user || res.data?.profile || res.data;
        setCreatorPhoto(user?.photolink || null);
        setCreatorUser(user || null);
        setCreatorName(`${user?.firstname || ''} ${user?.lastname || ''}`.trim() || user?.username || null);
      })
      .catch(() => {});
  });
}, [story.userId, isActive]);

  // Reset to panel 0 when this row becomes active
  useEffect(() => {
    if (isActive) {
      setPanelIndex(0);
      trackRef.current?.scrollTo({ left: 0, behavior: 'instant' as any });
    }
  }, [isActive]);

  // Sync panel index on manual horizontal scroll
 useEffect(() => {
  const el = trackRef.current;
  if (!el) return;

  const onScroll = () => {
    const idx = Math.round(el.scrollLeft / window.innerWidth);
    setPanelIndex(idx);
  };

  const onTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const onTouchMove = (e: TouchEvent) => {
    const dx = e.touches[0].clientX - touchStartX.current;
    const dy = e.touches[0].clientY - touchStartY.current;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8) {
      e.stopPropagation();
    }
  };

  el.addEventListener('scroll', onScroll, { passive: true });
  el.addEventListener('touchstart', onTouchStart, { passive: true });
  el.addEventListener('touchmove', onTouchMove, { passive: false });

  return () => {
    el.removeEventListener('scroll', onScroll);
    el.removeEventListener('touchstart', onTouchStart);
    el.removeEventListener('touchmove', onTouchMove);
  };
}, []);

  const goToPanel = (index: number) => {
    const c = Math.max(0, Math.min(index, story.panels.length - 1));
    setPanelIndex(c);
    trackRef.current?.scrollTo({ left: c * window.innerWidth, behavior: 'smooth' });
  };

  // Horizontal swipe inside this row
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    // Only handle horizontal swipes here; vertical falls through to parent snap
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
      e.stopPropagation();
      goToPanel(dx < 0 ? panelIndex + 1 : panelIndex - 1);
    }
  };

 useEffect(() => {
    setLocalLiked(likedStories.has(story._id));
}, [likedStories, story._id]);

const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!userId) return;
    const wasLiked = localLiked;
    setLocalLiked(!wasLiked);
    setLikeCount(p => wasLiked ? p - 1 : p + 1);
    if (story.isCreatorRitual) {
        try {
            await axios.post(`/api/proxy/api/creator-rituals/${story._id}/like`, { userId, username });
        } catch {
            setLocalLiked(wasLiked);
            setLikeCount(p => wasLiked ? p + 1 : p - 1);
        }
    } else {
        await toggleLike(story._id, userId);
    }
};

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}/ritual/${story._id}?type=${story.isCreatorRitual ? 'creator' : 'ai'}`;
    if (navigator.share) {
      try { await navigator.share({ title: story.title, url }); } catch {}
    } else {
      navigator.clipboard.writeText(url);
      alert('Link copied!');
    }
  };

  return (
    <div className="h-screen w-full snap-start snap-always relative flex-shrink-0">


      {/* RITUAL TITLE (shown when on panel 0) */}
      {/* {panelIndex === 0 && (
        <div className="absolute top-[84px] left-0 right-0 z-20 text-center px-8 pt-2">
          <p className="text-white/60 text-xs font-medium tracking-wide">{story.title}</p>
        </div>
      )} */}



      {/* PROGRESS SEGMENTS */}
      {isActive && story.panels.length > 1 && (
        <div className="pointer-events-none absolute left-4 right-4 top-[88px] z-20 mx-auto flex max-w-2xl gap-1">
          {story.panels.map((p, i) => (
            <span
              key={p.panel_number}
              className={`h-[3px] flex-1 rounded-full transition-all duration-300 ${i <= panelIndex ? 'bg-white' : 'bg-white/25'}`}
            />
          ))}
        </div>
      )}

      {/* HORIZONTAL PANELS */}
     <div
  ref={trackRef}
  className="h-full w-full flex snap-x snap-mandatory"
  style={{
    overflowX: 'scroll',
    overflowY: 'hidden',
    scrollbarWidth: 'none',
    touchAction: 'pan-x',  
    animation: isActive ? 'ritualEnter .4s ease both' : 'none',
  }}
>
        <style jsx>{`
          div::-webkit-scrollbar{display:none}
          @keyframes ritualEnter{from{opacity:.4;transform:scale(.98)}to{opacity:1;transform:scale(1)}}
        `}</style>

        {story.song && (
          <audio ref={musicRef} src={story.song} loop preload="auto" />
        )}

        {story.panels.map((panel, index) => (
          <div
            key={panel.panel_number}
            className="h-full flex-shrink-0 snap-start snap-always relative"
            style={{ width: '100vw' }}
          >
            {/* Background image */}
            {panel.imageUrl ? (
              <div className="absolute inset-0 z-0">
                <img
                  src={getImageSource(panel.imageUrl, 'stories').src}
                  alt={`Scene ${panel.panel_number}`}
                  className="w-full h-full object-cover"
                  onError={e => {
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1469122312224-c5846569af2c?q=80&w=2000&auto=format&fit=crop';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-black/60" />
              </div>
            ) : (
              <div className="absolute inset-0 z-0 bg-gradient-to-br from-purple-900/20 to-pink-900/20" />
            )}

           

            <div className="relative z-10 h-full flex flex-col justify-end pb-36 px-6 text-center max-w-2xl mx-auto w-full">
              <motion.p
                key={`${story._id}-panel-${index}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: index === panelIndex ? 1 : 0.4, y: 0 }}
                transition={{ duration: 0.4 }}
                className="text-[1.15rem] md:text-2xl font-medium leading-[1.55] tracking-[0.005em] text-white/95 drop-shadow-[0_2px_14px_rgba(0,0,0,0.65)]"
              >
                {panel.text}
              </motion.p>
            </div>

            {/* Desktop arrows */}
            {index > 0 && (
              <button onClick={() => goToPanel(index - 1)}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 items-center justify-center hover:bg-white/20 transition-all hidden md:flex">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            )}
            {index < story.panels.length - 1 && (
              <button onClick={() => goToPanel(index + 1)}
  className="absolute right-20 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 items-center justify-center hover:bg-white/20 transition-all hidden md:flex">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            )}

            {/* First panel swipe hint — cascading chevrons left + right like reference image */}
            {index === 0 && story.panels.length > 1 && isActive && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 0.5 }}
                className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 pointer-events-none"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>

                  {/* ← Left arrows (mirror of right, pointing left — fading right→left) */}
                  <svg width="68" height="36" viewBox="0 0 68 36">
                    <style>{`
                      @keyframes chaseLeft {
                        0%,100% { opacity: 1 }
                        50%     { opacity: 0.15 }
                      }
                      .cl1 { animation: chaseLeft 1.2s 0.54s ease-in-out infinite }
                      .cl2 { animation: chaseLeft 1.2s 0.36s ease-in-out infinite }
                      .cl3 { animation: chaseLeft 1.2s 0.18s ease-in-out infinite }
                      .cl4 { animation: chaseLeft 1.2s 0s   ease-in-out infinite }
                    `}</style>
                    {/* Leftmost = darkest (bold), fading rightward */}
                    <polyline className="cl1" points="4,3  14,18 4,33"  fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <polyline className="cl2" points="18,3 28,18 18,33" fill="none" stroke="white" strokeWidth="3"   strokeLinecap="round" strokeLinejoin="round"/>
                    <polyline className="cl3" points="32,3 42,18 32,33" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <polyline className="cl4" points="46,3 56,18 46,33" fill="none" stroke="white" strokeWidth="2"   strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>

                  <span style={{ fontSize: 10, color: 'rgba(255,255,255,.4)', letterSpacing: '0.15em', textTransform: 'uppercase', flexShrink: 0 }}>
                    swipe
                  </span>

                  {/* → Right arrows (fading left→right, darkest on right like the image) */}
                  <svg width="68" height="36" viewBox="0 0 68 36">
                    <style>{`
                      @keyframes chaseRight {
                        0%,100% { opacity: 1 }
                        50%     { opacity: 0.15 }
                      }
                      .cr1 { animation: chaseRight 1.2s 0s   ease-in-out infinite }
                      .cr2 { animation: chaseRight 1.2s 0.18s ease-in-out infinite }
                      .cr3 { animation: chaseRight 1.2s 0.36s ease-in-out infinite }
                      .cr4 { animation: chaseRight 1.2s 0.54s ease-in-out infinite }
                    `}</style>
                    {/* Lightest on left, darkest on right — exactly like the reference image */}
                    <polyline className="cr1" points="4,3  14,18 4,33"  fill="none" stroke="white" strokeWidth="2"   strokeLinecap="round" strokeLinejoin="round"/>
                    <polyline className="cr2" points="18,3 28,18 18,33" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <polyline className="cr3" points="32,3 42,18 32,33" fill="none" stroke="white" strokeWidth="3"   strokeLinecap="round" strokeLinejoin="round"/>
                    <polyline className="cr4" points="46,3 56,18 46,33" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </motion.div>
            )}

            {/* Last panel: swipe up hint */}
            {index === story.panels.length - 1 && (
              <motion.div
                animate={{ y: [0, -6, 0] }} transition={{ duration: 2, repeat: Infinity }}
                className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1 text-white/40 text-xs pointer-events-none"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                </svg>
                Swipe up for next ritual
              </motion.div>
            )}
          </div>
        ))}
      </div>

     {/* ACTION RAIL — right side */}
      <div className="absolute right-3 md:right-6 bottom-24 md:bottom-1/4 z-20 flex flex-col items-center gap-3.5">
        {isActive && (
          <motion.div
            className="flex cursor-pointer flex-col items-center gap-1"
            onClick={(e) => { e.stopPropagation(); router.push(`/${story.userId}`); }}
          >
            <div className="relative h-12 w-12 rounded-full p-[2px]" style={{ background: 'linear-gradient(135deg,#6c63ff,#9b59f5)' }}>
              <div className="h-full w-full overflow-hidden rounded-full bg-black">
                {(creatorPhoto || poster.photolink) ? (
                  <img
                    src={getImageSource(creatorPhoto || poster.photolink, 'profile').src}
                    alt="Creator"
                    className="h-full w-full object-cover"
                    onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm font-bold text-white"
                    style={{ background: 'linear-gradient(135deg,#1a0830,#0a0418)' }}>
                    {creatorName?.[0]?.toUpperCase() || story.title?.[0]?.toUpperCase() || '?'}
                  </div>
                )}
              </div>
              <VIPBadge size="md" className="absolute -top-2 -right-2 z-10" isVip={!!poster.isVip} vipEndDate={poster.vipEndDate || undefined} />
            </div>
            <span className="flex max-w-[84px] items-center justify-center gap-0.5 text-[11px] font-semibold leading-tight text-white drop-shadow">
              <span className="truncate">{poster.username || 'Profile'}</span>
              {posterVerified && <BadgeCheck size={13} fill="#6c63ff" className="shrink-0 text-white" />}
            </span>
            {posterTag === 'Creator' && (
              <span className="rounded-full border border-[#f5c451]/30 bg-black/50 px-2 py-0.5 text-[9px] font-semibold text-[#f5c451] backdrop-blur-md">
                Creator
              </span>
            )}
          </motion.div>
        )}

        <RailBtn onClick={handleLike} label={String(likeCount)}>
          {localLiked ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <defs>
                <linearGradient id="heartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6c63ff" />
                  <stop offset="100%" stopColor="#9b59f5" />
                </linearGradient>
              </defs>
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="url(#heartGrad)" />
            </svg>
          ) : (
            <IoHeartOutline className="h-[22px] w-[22px] text-white" />
          )}
        </RailBtn>

        <RailBtn onClick={(e) => { e.stopPropagation(); onComment(story); }} label={String(commentCounts.get(story._id) || story.comments?.length || 0)}>
          <IoChatbubbleOutline className="h-[22px] w-[22px] text-white" />
        </RailBtn>

       <div className="flex flex-col items-center gap-1.5">
          <RailBtn gold label={goldTotal > 0 ? fmtGold(goldTotal) : 'Gold'} onClick={(e) => { e.stopPropagation(); setShowGold(true); }}>
            <GoldCoin size={26} />
          </RailBtn>
          {gifters.length > 0 && (
            <button
              type="button"
              aria-label="See who gifted Gold"
              onClick={(e) => { e.stopPropagation(); setShowGifters(true); }}
              className="flex items-center rounded-full bg-black/35 px-1.5 py-1 backdrop-blur-xl"
            >
              {gifters.slice(0, 3).map((g, i) => (
                <span
                  key={`${g.userid || 'anon'}-${i}`}
                  className={`rounded-full border-2 border-[#0b0f1c] ring-1 ring-amber-400/50 ${i > 0 ? '-ml-2' : ''}`}
                  style={{ zIndex: 3 - i }}
                >
                  <GifterAvatar g={g} size={22} />
                </span>
              ))}
            </button>
          )}
        </div>

        <RailBtn onClick={handleShare} label="Share">
          <IoShareSocialOutline className="h-[22px] w-[22px] text-white" />
        </RailBtn>

        {story.song && (
          <RailBtn onClick={(e) => { e.stopPropagation(); setMuted(m => !m); }} label={muted ? 'Muted' : 'Sound'}>
            {muted ? <IoVolumeMuteOutline className="h-[22px] w-[22px] text-white" /> : <IoVolumeHighOutline className="h-[22px] w-[22px] text-white" />}
          </RailBtn>
        )}

        <RailBtn onClick={(e) => { e.stopPropagation(); onMore(story); }}>
          <svg className="h-5 w-5 text-white" fill="currentColor" viewBox="0 0 24 24">
            <circle cx="12" cy="5" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="12" cy="19" r="1.6" />
          </svg>
        </RailBtn>
      </div>

      <SendGoldModal
        open={showGold}
        onClose={() => setShowGold(false)}
        mode="ritual"
        ritualId={story._id}
        toid={story.userId || ''}
        toName={creatorUser?.firstname || creatorName || poster.username || 'this creator'}
     onSent={(m: any) => {
          setGoldTotal((t) => (typeof m?.goldTotal === 'number' ? m.goldTotal : t + (m?.amount || 0)));
          loadGifters();
        }}
      />

      <GiftersModal
        open={showGifters}
        onClose={() => setShowGifters(false)}
        gifters={gifters}
        isOwner={giftersOwner}
        onGo={(id) => { setShowGifters(false); router.push(`/${id}`); }}
      />
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function StoryViewPage({ fallback }: { fallback?: React.ReactNode }) {
  const params       = useParams();
  const router       = useRouter();
  const searchParams = useSearchParams();
  const storyId      = params.id as string;
  const isCreator    = searchParams.get('type') === 'creator';

  const [stories, setStories]           = useState<Story[]>([]);
  const [loading, setLoading]           = useState(true);
  const [activeIndex, setActiveIndex]   = useState(0);
  const [commentModalOpen, setCommentModalOpen] = useState(false);
  const [commentStory, setCommentStory] = useState<Story | null>(null);

  const [moreMenuStory, setMoreMenuStory] = useState<Story | null>(null);

  // Vertical snap container
  const verticalRef = useRef<HTMLDivElement>(null);

  const { likedStories, commentCounts, toggleLike, refreshStoryData } = useStory();
  

  const reduxUserId = useSelector((state: RootState) => state.register.userID);
  const [userId, setUserId]     = useState('');
  const [username, setUsername] = useState('');

  useEffect(() => {
    if (reduxUserId) setUserId(reduxUserId);
    if (typeof window !== 'undefined') {
      try {
        const d = JSON.parse(localStorage.getItem('login') || '{}');
        if (!reduxUserId && d.userID) setUserId(d.userID);
        if (d.username) setUsername(d.username);
      } catch {}
    }
  }, [reduxUserId]);

  // ── Load all rituals, scroll to the clicked one ───────────────────────────
  useEffect(() => {
    if (!storyId) return;
    (async () => {
      try {
        setLoading(true);

        // Fetch creator rituals only
        const creatorRes = await Promise.allSettled([
  axios.get('/api/proxy/api/creator-rituals/feed'),
]);

let creatorRituals: Story[] = creatorRes[0].status === 'fulfilled'
  ? (creatorRes[0].value.data.rituals || []).map((r: any) => ({
      _id: r._id,
      userId: r.userId || '', 
      story_number: 0,
      title: r.title,
      emotional_core: '',
      panels: (r.panels || []).map((p: any) => ({
        panel_number: p.panel_number,
        text: p.subtitle || '',
        imageUrl: p.imageUrl || null,
      })),
      coverImage: r.coverImage || null,
       song: r.song || null,
      views: r.views || 0,
      likes: r.likes || 0,
      likedBy: r.likedBy || [],
      goldTotal: r.goldTotal || 0,
      comments: r.comments || [],
      createdAt: r.createdAt,
      isCreatorRitual: true,
      user: r.user || null,
    }))
  : [];

// If the target ritual isn't in the active feed (expired),
// fetch it directly by ID so profile viewers can still watch it
const foundInFeed = creatorRituals.some(s => s._id === storyId);
if (!foundInFeed) {
  try {
    const single = await axios.get(`/api/proxy/api/creator-rituals/${storyId}`);
    const r = single.data.ritual;
    if (r) {
      const singleStory: Story = {
        _id: r._id,
        userId: r.userId || '', 
        story_number: 0,
        title: r.title,
        emotional_core: '',
        panels: (r.panels || []).map((p: any) => ({
          panel_number: p.panel_number,
          text: p.subtitle || '',
          imageUrl: p.imageUrl || null,
        })),
        coverImage: r.coverImage || null,
         song: r.song || null,
        views: r.views || 0,
        likes: r.likes || 0,
        likedBy: r.likedBy || [],
        goldTotal: r.goldTotal || 0,
        comments: r.comments || [],
        createdAt: r.createdAt,
        isCreatorRitual: true,
        user: r.user || null,
      };
      // Put it at the front so it's index 0
      creatorRituals = [singleStory, ...creatorRituals];
    }
  } catch (err) {
    console.warn('[StoryViewPage] Could not fetch single ritual:', err);
  }
}

const all = [...creatorRituals];
setStories(all);

        // Find the clicked story and scroll to it
        const targetIdx = all.findIndex(s => s._id === storyId);
        const scrollTo  = Math.max(0, targetIdx);
        setActiveIndex(scrollTo);

        // Scroll vertically to the correct ritual
        setTimeout(() => {
          if (verticalRef.current) {
            verticalRef.current.scrollTo({
              top: scrollTo * window.innerHeight,
              behavior: 'instant' as any,
            });
          }
        }, 50);

        all.forEach(s => refreshStoryData(s._id, s.isCreatorRitual));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [storyId]);

  // Track active ritual as user scrolls vertically
  useEffect(() => {
    const el = verticalRef.current;
    if (!el) return;
    const onScroll = () => {
      const idx = Math.round(el.scrollTop / window.innerHeight);
      setActiveIndex(idx);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [stories]);

  const activeStory = stories[activeIndex] || null;

  if (loading && fallback) return <>{fallback}</>;

  if (loading) {
    return (
      <div style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: '#080b14',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: 40, fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}>
        {/* bg glow */}
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse 60% 60% at 50% 50%, rgba(108,99,255,.06) 0%, transparent 70%)', animation: 'bgBreath 3s ease-in-out infinite' }} />

        {/* rings + logo */}
        <div style={{ position: 'relative', width: 160, height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '1.5px solid rgba(108,99,255,.12)', animation: 'ringRotate 3s linear infinite' }}>
            <div style={{ position: 'absolute', inset: -1.5, borderRadius: '50%', border: '1.5px solid transparent', borderTopColor: '#6c63ff', borderRightColor: 'rgba(155,89,245,.5)', animation: 'ringRotate 1.8s cubic-bezier(.5,0,.5,1) infinite', filter: 'drop-shadow(0 0 6px rgba(108,99,255,.6))' }} />
          </div>
          <div style={{ position: 'absolute', inset: 14, borderRadius: '50%', border: '1px solid rgba(108,99,255,.07)' }}>
            <div style={{ position: 'absolute', inset: -1, borderRadius: '50%', border: '1px solid transparent', borderBottomColor: '#9b59f5', borderLeftColor: 'rgba(108,99,255,.4)', animation: 'ringRotate 2.4s cubic-bezier(.5,0,.5,1) infinite reverse', filter: 'drop-shadow(0 0 4px rgba(155,89,245,.5))' }} />
          </div>
          <div style={{ position: 'absolute', inset: 30, borderRadius: '50%', border: '1px solid rgba(108,99,255,.05)' }}>
            <div style={{ position: 'absolute', inset: -1, borderRadius: '50%', border: '1px solid transparent', borderTopColor: 'rgba(212,168,83,.6)', animation: 'ringRotate 1.2s cubic-bezier(.5,0,.5,1) infinite', filter: 'drop-shadow(0 0 4px rgba(212,168,83,.4))' }} />
          </div>
          {/* orbit dots */}
          <div style={{ position: 'absolute', inset: 0, animation: 'ringRotate 2.5s linear infinite' }}><div style={{ position: 'absolute', top: '50%', left: '50%', width: 6, height: 6, borderRadius: '50%', background: '#6c63ff', boxShadow: '0 0 8px #6c63ff', transform: 'translate(-50%,-50%) translateY(-76px)' }} /></div>
          <div style={{ position: 'absolute', inset: 0, animation: 'ringRotate 3.5s linear infinite reverse' }}><div style={{ position: 'absolute', top: '50%', left: '50%', width: 4, height: 4, borderRadius: '50%', background: '#9b59f5', boxShadow: '0 0 6px #9b59f5', transform: 'translate(-50%,-50%) translateY(-68px)' }} /></div>
          <div style={{ position: 'absolute', inset: 0, animation: 'ringRotate 4.5s linear infinite' }}><div style={{ position: 'absolute', top: '50%', left: '50%', width: 5, height: 5, borderRadius: '50%', background: 'rgba(212,168,83,.8)', boxShadow: '0 0 8px rgba(212,168,83,.6)', transform: 'translate(-50%,-50%) translateY(-60px)' }} /></div>
          {/* logo */}
          <div style={{ position: 'relative', zIndex: 10, animation: 'logoPulse 2s ease-in-out infinite' }}>
            <div style={{ width: 72, height: 72, borderRadius: '22.6%', overflow: 'hidden', position: 'relative' }}>
              <svg width="72" height="72" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="ll" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#6c63ff"/><stop offset="100%" stopColor="#9b59f5"/></linearGradient>
                  <linearGradient id="ls" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#fff" stopOpacity=".15"/><stop offset="100%" stopColor="#fff" stopOpacity="0"/></linearGradient>
                </defs>
                <rect width="512" height="512" rx="116" fill="url(#ll)"/>
                <rect width="512" height="256" rx="116" fill="url(#ls)"/>
                <text x="256" y="345" textAnchor="middle" fontFamily="Georgia,serif" fontSize="300" fontWeight="700" fill="white">M</text>
              </svg>
              <div style={{ position: 'absolute', top: '-100%', left: '-100%', width: '60%', height: '200%', background: 'linear-gradient(105deg,transparent 40%,rgba(255,255,255,.15) 50%,transparent 60%)', animation: 'shineSweep 3s ease-in-out infinite', transform: 'skewX(-15deg)', pointerEvents: 'none' }} />
            </div>
          </div>
        </div>

        {/* text */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-.01em', color: '#f1f5f9', opacity: 0, animation: 'fadeInUp .8s .4s ease forwards' }}>mmeko</div>
          <div style={{ width: 120, height: 2, background: 'rgba(255,255,255,.06)', borderRadius: 2, overflow: 'hidden', opacity: 0, animation: 'fadeInUp .8s .6s ease forwards' }}>
            <div style={{ height: '100%', background: 'linear-gradient(90deg,#6c63ff,#9b59f5)', borderRadius: 2, boxShadow: '0 0 8px rgba(108,99,255,.6)', animation: 'progressLoad 3s cubic-bezier(.4,0,.2,1) .8s infinite' }} />
          </div>
          <div style={{ display: 'flex', gap: 6, opacity: 0, animation: 'fadeInUp .8s .8s ease forwards' }}>
            {[0,1,2].map(i => <div key={i} style={{ width: 4, height: 4, borderRadius: '50%', background: '#475569', animation: `dotBounce 1.4s ${i*.2}s ease-in-out infinite` }} />)}
          </div>
        </div>

        <style>{`
          @keyframes bgBreath{0%,100%{opacity:.5;transform:scale(1)}50%{opacity:1;transform:scale(1.05)}}
          @keyframes ringRotate{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
          @keyframes logoPulse{0%,100%{transform:scale(1);filter:drop-shadow(0 0 12px rgba(108,99,255,.4))}50%{transform:scale(1.04);filter:drop-shadow(0 0 24px rgba(108,99,255,.7))}}
          @keyframes shineSweep{0%{left:-100%;top:-100%}30%{left:150%;top:-100%}100%{left:150%;top:-100%}}
          @keyframes fadeInUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
          @keyframes progressLoad{0%{width:0%;opacity:1}70%{width:100%;opacity:1}90%{width:100%;opacity:0}100%{width:0%;opacity:0}}
          @keyframes dotBounce{0%,80%,100%{transform:scale(1);background:#475569}40%{transform:scale(1.4);background:#6c63ff}}
        `}</style>
      </div>
    );
  }

  if (stories.length === 0) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center text-white">
          <h2 className="text-2xl font-bold mb-4">This Ritual has passed</h2>
          <button onClick={() => router.push('/ritual?view=grid')}
            className="px-6 py-3 bg-purple-600 rounded-full hover:bg-purple-700 transition-colors">
            Back to Rituals
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-black text-white overflow-hidden relative">

     {/* FIXED HEADER */}
      <div className="fixed left-0 right-0 top-0 z-50 bg-gradient-to-b from-black/85 via-black/40 to-transparent">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 pb-6 pt-4">
          <button
            onClick={() => router.push('/ritual?view=grid')}
            aria-label="All rituals"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/35 backdrop-blur-xl transition hover:bg-white/15 active:scale-95"
          >
            <FaThLarge className="h-[17px] w-[17px] text-white" />
          </button>
          <div className="mx-4 min-w-0 flex-1 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#a89cff]">Rituals</p>
            <h1 className="mt-0.5 line-clamp-1 text-[15px] font-bold text-white">{activeStory?.title || 'Rituals'}</h1>
            {activeStory && activeStory.story_number > 0 && (
              <p className="text-xs text-gray-400">Episode {activeStory.story_number}</p>
            )}
          </div>
          <button
            onClick={() => router.push('/')}
            aria-label="Home"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/35 backdrop-blur-xl transition hover:bg-white/15 active:scale-95"
          >
            <IoHome className="h-[18px] w-[18px] text-white" />
          </button>
        </div>
      </div>
      {/* VERTICAL SNAP CONTAINER — one full-screen row per ritual */}
     <div
  ref={verticalRef}
  className="h-screen w-full flex flex-col snap-y snap-mandatory overflow-y-scroll"
  style={{ scrollbarWidth: 'none', touchAction: 'pan-y' }}
>
        <style jsx>{`div::-webkit-scrollbar{display:none}`}</style>

      {stories.map((story, idx) => (
    <RitualRow
        key={story._id}
        story={story}
        isActive={idx === activeIndex}
        userId={userId}
        username={username}   // ← add this
        onComment={(s) => { setCommentStory(s); setCommentModalOpen(true); }}
        toggleLike={toggleLike}
        likedStories={likedStories}
        commentCounts={commentCounts}
        onMore={(s) => setMoreMenuStory(s)}
    />
))}
      </div>

      {/* COMMENT MODAL */}
     <CommentModal
    isOpen={commentModalOpen}
    onClose={() => setCommentModalOpen(false)}
    storyId={commentStory?._id || ''}
    storyTitle={commentStory?.title || ''}
    userId={userId}
    username={username}
    isCreatorRitual={commentStory?.isCreatorRitual ?? false}  // ← add this
/>

      {/* MORE MENU MODAL */}
{moreMenuStory && (
  <div
    className="fixed inset-0 z-50 flex items-end justify-center"
    style={{ background: 'rgba(0,0,0,0.6)' }}
    onClick={() => setMoreMenuStory(null)}
  >
    <div
      className="w-full max-w-lg mb-6 mx-4 rounded-2xl overflow-hidden"
      style={{ background: '#161b2e', border: '1px solid rgba(255,255,255,.1)' }}
      onClick={e => e.stopPropagation()}
    >
      {/* Handle bar */}
      <div className="flex justify-center pt-3 pb-1">
        <div style={{ width: 36, height: 4, borderRadius: 2, background: 'rgba(255,255,255,.2)' }} />
      </div>

      {/* Title */}
      <div className="px-5 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,.07)' }}>
        <p className="text-white font-semibold text-sm line-clamp-1">{moreMenuStory.title}</p>
      </div>

      {/* Delete option — only show if it's the user's own ritual */}
      {moreMenuStory.userId === userId ? (
        <button
          className="w-full flex items-center gap-3 px-5 py-4 hover:bg-white/5 transition-colors text-left"
          onClick={async () => {
            if (!confirm('Delete this ritual? This cannot be undone.')) return;
            try {
              await axios.post(`/api/proxy/api/creator-rituals/${moreMenuStory._id}/delete`, { userId });
              setMoreMenuStory(null);
              // Remove from local list
              setStories(prev => prev.filter(s => s._id !== moreMenuStory._id));
            } catch (err: any) {
              alert(err?.response?.data?.message || 'Failed to delete ritual');
            }
          }}
        >
          <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'rgba(239,68,68,.12)' }}>
            <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </div>
          <div>
            <p className="text-red-400 font-semibold text-sm">Delete Ritual</p>
            <p className="text-gray-500 text-xs">Permanently remove this ritual</p>
          </div>
        </button>
      ) : (
        <div className="px-5 py-4 text-gray-500 text-sm">No actions available</div>
      )}

      {/* Cancel */}
      <div className="px-4 pb-4 pt-1">
        <button
          onClick={() => setMoreMenuStory(null)}
          className="w-full py-3 rounded-xl text-sm font-semibold text-gray-300 hover:text-white transition"
          style={{ background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.07)' }}
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  );
}