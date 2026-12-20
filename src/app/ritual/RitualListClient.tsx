'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import axios from 'axios';
import { motion } from 'framer-motion';
import { IoHeartOutline, IoHeart, IoChatbubbleOutline, IoHome } from 'react-icons/io5';
import { getImageSource } from '@/lib/imageUtils';
import { useStory } from '@/contexts/StoryContext';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import CommentModal from '@/components/CommentModal';
import RitualEmptyState from './RitualEmptyState';

interface Panel {
  panel_number: number;
  text: string;
  imageUrl: string | null;
}

interface Story {
  _id: string;
  story_number: number;
  title: string;
  emotional_core: string;
  panels: Panel[];
  coverImage: string | null;
  views: number;
  likes: number;
  likedBy?: string[];
  comments?: Array<{ userId: string; username: string; text: string; createdAt: string; }>;
  createdAt: string;
  isCreatorRitual?: boolean;
   user?: any;
}

export default function RitualPage({ fallback }: { fallback?: React.ReactNode }) {
  const router       = useRouter();
  const searchParams = useSearchParams();

  const [stories, setStories]                     = useState<Story[]>([]);
  const [loading, setLoading]                     = useState(true);
  const [commentModalOpen, setCommentModalOpen]   = useState(false);
  const [selectedStoryId, setSelectedStoryId]     = useState('');
  const [selectedStoryTitle, setSelectedStoryTitle] = useState('');

  const { likedStories, commentCounts, likeCounts, toggleLike, refreshStoryData } = useStory();



  const reduxUserId = useSelector((state: RootState) => state.register.userID);
  const [userId, setUserId]     = useState<string>('');
  const [username, setUsername] = useState<string>('');

  useEffect(() => {
    if (reduxUserId) setUserId(reduxUserId);
    if (typeof window !== 'undefined') {
      try {
        const loginData = localStorage.getItem('login');
        if (loginData) {
          const parsed = JSON.parse(loginData);
          if (!reduxUserId) setUserId(parsed.userID || '');
          setUsername(parsed.username || '');
        }
      } catch {}
    }
  }, [reduxUserId]);

  // ── Race both APIs — redirect the instant the first one returns anything ──
// ── Race both APIs — redirect the instant the first one returns anything ──
useEffect(() => {
  // ✅ If coming from grid button, skip redirect and just show grid
  if (searchParams.get('view') === 'grid') {
    axios.get('/api/proxy/api/creator-rituals/feed').then(res => {
      const rituals: Story[] = (res.data.rituals || []).map((r: any) => ({
        _id: r._id, story_number: 0, title: r.title, emotional_core: '',
        panels: (r.panels || []).map((p: any) => ({
          panel_number: p.panel_number, text: p.subtitle || '', imageUrl: p.imageUrl || null,
        })),
        coverImage: r.coverImage || null, views: r.views || 0, likes: r.likes || 0,
        likedBy: r.likedBy || [], comments: r.comments || [],
        createdAt: r.createdAt, isCreatorRitual: true, user: r.user || null,
      }));
      setStories(rituals);
      setLoading(false);
    }).catch(() => { setLoading(false); });
    return; // ← don't auto-redirect
  }

  let redirected = false;

  const tryRedirect = (stories: Story[]) => {
    if (redirected || stories.length === 0) return;
    redirected = true;
    const story = stories[Math.floor(Math.random() * Math.min(stories.length, 5))];
    const type = story.isCreatorRitual ? 'creator' : 'ai';
    router.replace(`/ritual/${story._id}?type=${type}`);
  };

  axios.get('/api/proxy/api/creator-rituals/feed').then(res => {
    const rituals: Story[] = (res.data.rituals || []).map((r: any) => ({
      _id: r._id, story_number: 0, title: r.title, emotional_core: '',
      panels: (r.panels || []).map((p: any) => ({
        panel_number: p.panel_number, text: p.subtitle || '', imageUrl: p.imageUrl || null,
      })),
      coverImage: r.coverImage || null, views: r.views || 0, likes: r.likes || 0,
      likedBy: r.likedBy || [], comments: r.comments || [],
      createdAt: r.createdAt, isCreatorRitual: true, user: r.user || null,
    }));
    tryRedirect(rituals);
    setStories(rituals);
    setLoading(false);
  }).catch(() => { setLoading(false); });
}, []);

  // fetchStories kept for grid refresh on pull-to-refresh
  const fetchStories = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/proxy/api/creator-rituals/feed');
      const rituals: Story[] = (res.data.rituals || []).map((r: any) => ({
        _id: r._id, story_number: 0, title: r.title, emotional_core: '',
        panels: (r.panels || []).map((p: any) => ({
          panel_number: p.panel_number, text: p.subtitle || '', imageUrl: p.imageUrl || null,
        })),
        coverImage: r.coverImage || null, views: r.views || 0, likes: r.likes || 0,
        likedBy: r.likedBy || [], comments: r.comments || [],
        createdAt: r.createdAt, isCreatorRitual: true, user: r.user || null,
      }));
      setStories(rituals);
      rituals.forEach(s => refreshStoryData(s._id));
    } catch {}
    finally { setLoading(false); }
  };

  const handleStoryClick = (story: Story) => {
    const type = story.isCreatorRitual ? 'creator' : 'ai';
    router.push(`/ritual/${story._id}?type=${type}`);
  };

  const handleLike = async (e: React.MouseEvent, storyId: string) => {
    e.stopPropagation();
    if (!userId) return;
    await toggleLike(storyId, userId);
  };

  const handleComment = (e: React.MouseEvent, story: Story) => {
    e.stopPropagation();
    setSelectedStoryId(story._id);
    setSelectedStoryTitle(story.title);
    setCommentModalOpen(true);
  };

  // ── Loading: transparent screen while race completes (usually < 300ms) ──
  if (loading && stories.length === 0) {
    return fallback ? <>{fallback}</> : <div style={{ position: 'fixed', inset: 0, background: '#080b14' }} />;
  }

    // ── Empty ─────────────────────────────────────────────────────────────────
  if (stories.length === 0) {
  return <RitualEmptyState />;
  }

  // ── Grid view ─────────────────────────────────────────────────────────────
  return (
    <div className="h-screen bg-black text-white overflow-hidden relative">

      {/* Header */}
      <div className="fixed left-0 right-0 top-0 z-50 bg-gradient-to-b from-black/90 via-black/50 to-transparent">
        <div className="mx-auto max-w-7xl px-4 pb-6 pt-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#a89cff]">Mmeko</p>
              <h1 className="text-3xl font-extrabold leading-none tracking-tight text-white md:text-5xl">Daily Rituals</h1>
              <p className="mt-2 text-sm text-slate-400">Fresh stories from creators. Tap one to watch.</p>
            </div>
            <button
              onClick={() => {
                const story = stories[Math.floor(Math.random() * stories.length)];
                const type = story.isCreatorRitual ? 'creator' : 'ai';
                router.push(`/ritual/${story._id}?type=${type}`);
              }}
              className="flex shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] px-5 py-2.5 text-sm font-bold text-white shadow-[0_10px_28px_-10px_rgba(108,99,255,0.9)] transition hover:brightness-110 active:scale-95"
            >
              <span className="text-[11px]">▶</span> Watch
            </button>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="h-screen overflow-y-auto pt-36 pb-28 px-3 sm:px-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4 max-w-7xl mx-auto">
          {stories.map((story) => (
            <motion.div
              key={story._id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35 }}
              className="group relative cursor-pointer overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1220] shadow-[0_12px_32px_-16px_rgba(0,0,0,0.8)] transition-all duration-300 hover:-translate-y-0.5 hover:border-white/20"
              onClick={() => handleStoryClick(story)}
            >
              <div className="relative aspect-[3/4] overflow-hidden">
                {story.coverImage ? (
                  <img
                    src={getImageSource(story.coverImage, 'stories').src}
                    alt={story.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    onError={e => {
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1469122312224-c5846569af2c?q=80&w=2000';
                    }}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-purple-900/30 to-pink-900/30" />
                )}

                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-transparent" />

               {/* Tag: verified creators only */}
                {story.user?.creator_verified && (
                  <div className="absolute top-2 left-2 rounded-full border border-[#f5c451]/30 bg-black/55 px-2.5 py-1 text-[10px] font-semibold text-[#f5c451] backdrop-blur-md">
                    Creator
                  </div>
                )}
                

                {/* Content */}
                <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
                  <h3 className="text-sm md:text-base font-bold mb-0.5 line-clamp-2">
                    {story.title}
                  </h3>
                  <p className="text-xs text-gray-400 mb-1">
                    {story.story_number > 0 ? `Ep. ${story.story_number} · ` : ''}
                    {story.panels?.length || 0} panels
                  </p>

                  {/* Like + Comment */}
                  <div className="flex items-center gap-3 text-xs mt-1">
                    <button
                      onClick={(e) => handleLike(e, story._id)}
                      className="flex items-center gap-1 hover:text-red-500 transition-colors"
                    >
                      {likedStories.has(story._id)
                        ? <IoHeart className="w-3.5 h-3.5 text-red-500" />
                        : <IoHeartOutline className="w-3.5 h-3.5" />}
                      <span>{likeCounts.get(story._id) || story.likes || 0}</span>
                    </button>
                    <button
                      onClick={(e) => handleComment(e, story)}
                      className="flex items-center gap-1 hover:text-blue-400 transition-colors"
                    >
                      <IoChatbubbleOutline className="w-3.5 h-3.5" />
                      <span>{commentCounts.get(story._id) || story.comments?.length || 0}</span>
                    </button>
                  </div>
                </div>

                {/* Hover tint */}
                <div className="absolute inset-0 bg-purple-600/0 group-hover:bg-purple-600/10 transition-colors duration-300" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Home button */}
      <div className="fixed left-4 bottom-4 z-50">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => router.push('/')}
          aria-label="Home"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-black/40 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.7)] backdrop-blur-xl transition-all hover:bg-white/15">
            <IoHome className="w-6 h-6" />
          </div>
        </motion.button>
      </div>

      {/* Comment modal */}
      <CommentModal
        isOpen={commentModalOpen}
        onClose={() => setCommentModalOpen(false)}
        storyId={selectedStoryId}
        storyTitle={selectedStoryTitle}
        userId={userId}
        username={username}
      />
    </div>
  );
}