'use client';

import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import type { RootState } from '@/store/store';
import { follow as followThunk, unfollow as unfollowThunk, getfollow } from '@/store/profile';

// Ask for the following list once per page visit (the home page already loads it)
let followListRequested = false;

function FollowIcon({ filled, light }: { filled: boolean; light?: boolean }) {
  const off = light ? '#ffffff' : '#64748b';
  return filled ? (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <circle cx="9" cy="7" r="4" stroke="#22c55e" strokeWidth="1.8" />
      <path d="M1 21v-2a7 7 0 0114 0v2" stroke="#22c55e" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M16 11l2.5 2.5L23 9" stroke="#22c55e" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <circle cx="9" cy="7" r="4" stroke={off} strokeWidth="1.8" />
      <path d="M1 21v-2a7 7 0 0114 0v2" stroke={off} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M19 8v6M16 11h6" stroke={off} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default function FollowAuthorButton({
  authorId,
  variant = 'bar',
}: {
  authorId?: string;
  variant?: 'bar' | 'rail';
}) {
  const dispatch = useDispatch<any>();
  const userId = useSelector((s: RootState) => s.register.userID);
  const reduxToken = useSelector((s: RootState) => s.register.accesstoken);
  const followingData: any = useSelector((s: RootState) => (s.profile as any).getfollow_data);
  const followingList: string[] = followingData?.following?.map((u: any) => String(u.id)) || [];

  const [token, setToken] = useState<string>(reduxToken || '');
  useEffect(() => {
    if (reduxToken) { setToken(reduxToken); return; }
    try {
      const d = JSON.parse(localStorage.getItem('login') || '{}');
      setToken(d?.accesstoken || d?.refreshtoken || '');
    } catch {}
  }, [reduxToken]);

  const [override, setOverride] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!userId || !token || followListRequested || followingData?.following) return;
    followListRequested = true;
    dispatch(getfollow({ userid: userId, token }));
  }, [userId, token, followingData, dispatch]);

  if (!authorId) return null;
  if (userId && String(userId) === String(authorId)) return null; // your own content

  const following = override ?? followingList.includes(String(authorId));

  const onClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!userId || !token) {
      toast.error('Please log in to follow users');
      return;
    }
    if (busy) return;
    setBusy(true);
    const was = following;
    setOverride(!was);
    try {
      if (was) {
        await dispatch(unfollowThunk({ userid: String(authorId), followerid: userId, token })).unwrap();
        toast.success('Unfollowed successfully!');
      } else {
        await dispatch(followThunk({ userid: String(authorId), followerid: userId, token })).unwrap();
        toast.success('Followed successfully!');
      }
      await dispatch(getfollow({ userid: userId, token }));
      setOverride(null);
    } catch {
      setOverride(was);
      toast.error(`Failed to ${was ? 'unfollow' : 'follow'}. Please try again.`);
    } finally {
      setBusy(false);
    }
  };

  if (variant === 'rail') {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={following ? 'Unfollow' : 'Follow'}
        aria-pressed={following}
        className="group flex flex-col items-center gap-1"
      >
        <span
          className={`flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-xl transition-all duration-200 group-hover:scale-105 group-active:scale-90 ${
            following
              ? 'border-emerald-400/40 bg-emerald-500/15'
              : 'border-white/15 bg-black/35 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.7)] group-hover:bg-white/15'
          }`}
        >
          <FollowIcon filled={following} light />
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={following ? 'Unfollow' : 'Follow'}
      aria-pressed={following}
      className={`flex items-center gap-2 rounded-[9px] px-2 py-2 transition-all duration-200 ${
        following ? 'bg-[rgba(34,197,94,0.08)]' : 'hover:bg-white/5'
      }`}
    >
      <FollowIcon filled={following} />
    </button>
  );
}