"use client";
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { IoClose, IoSend } from "react-icons/io5";
import { BadgeCheck } from "lucide-react";
import VIPBadge from "@/components/VIPBadge";
import { getImageSource } from "@/lib/imageUtils";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  comments: any[];
  loading: boolean;
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  sending: boolean;
  title?: string;
}

const toTime = (c: any): number => {
  const raw = c?.commenttime || c?.date || c?.createdAt || c?.created_at || c?.timestamp || c?.time || c?.postedAt || c?.posted_at;
  if (!raw) return 0;
  const t = new Date(raw).getTime();
  return Number.isNaN(t) ? 0 : t;
};

const timeAgo = (t: number): string => {
  if (!t) return "recently";
  const mins = Math.floor((Date.now() - t) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(t).toLocaleDateString();
};

const isVipActive = (c: any) => !!(c?.isVip && c?.vipEndDate && new Date(c.vipEndDate) > new Date());

const PostCommentSheet: React.FC<Props> = ({
  isOpen,
  onClose,
  comments,
  loading,
  value,
  onChange,
  onSend,
  sending,
  title = "Comments",
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 300);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  if (!mounted) return null;

  const sorted = [...(comments || [])].sort((a: any, b: any) => {
    const av = isVipActive(a);
    const bv = isVipActive(b);
    if (av && !bv) return -1;
    if (bv && !av) return 1;
    return toTime(b) - toTime(a);
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim() || sending) return;
    onSend();
  };

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="post-comments-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200]"
          />

         {/* Sheet (bottom on mobile, centered on desktop) */}
          <div className="pointer-events-none fixed inset-0 z-[201] flex items-end justify-center md:items-center md:p-6">
          <motion.div
            key="post-comments-sheet"
            initial={isDesktop ? { opacity: 0, scale: 0.94, y: 12 } : { y: "100%" }}
            animate={isDesktop ? { opacity: 1, scale: 1, y: 0 } : { y: 0 }}
            exit={isDesktop ? { opacity: 0, scale: 0.94, y: 12 } : { y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="pointer-events-auto flex max-h-[80vh] w-full flex-col rounded-t-3xl bg-gradient-to-b from-gray-900 to-black md:max-w-[520px] md:rounded-3xl md:border md:border-white/10 md:shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <div>
                <h3 className="text-lg font-bold text-white">{title}</h3>
                <p className="text-sm text-gray-400">
                  {sorted.length} {sorted.length === 1 ? "comment" : "comments"}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close comments"
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all"
              >
                <IoClose className="w-6 h-6 text-white" />
              </button>
            </div>

            {/* Comments list */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : sorted.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-400">No comments yet</p>
                  <p className="text-sm text-gray-500 mt-2">Be the first to comment!</p>
                </div>
              ) : (
                sorted.map((c: any, i: number) => {
                  const photoRaw =
                    c?.commentuserphoto || c?.photo || c?.photolink || c?.photoLink || c?.profileImage || c?.avatar || c?.image;
                  const hasPhoto =
                    typeof photoRaw === "string" && photoRaw.trim() && photoRaw !== "null" && photoRaw !== "undefined";
                  const name =
                    c?.username ||
                    c?.commentusername ||
                    [c?.firstname, c?.lastname].filter(Boolean).join(" ") ||
                    c?.fullname ||
                    c?.fullName ||
                    c?.name ||
                    c?.author ||
                    "User";
                  const initial =
                    c?.initials ||
                    [c?.firstname, c?.lastname]
                      .filter(Boolean)
                      .map((n: string) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2) ||
                    String(name).charAt(0).toUpperCase() ||
                    "?";
                  const verified = !!(c?.isVerified || c?.creator_verified || c?.fan_verified);

                  return (
                    <motion.div
                      key={c?._id || c?.commentid || i}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i, 8) * 0.05 }}
                      className="flex gap-3"
                    >
                      {/* Avatar */}
                      <div className="relative w-10 h-10 flex-shrink-0">
                        {hasPhoto ? (
                          <img
                            src={getImageSource(photoRaw, "profile").src}
                            alt={String(name)}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                            <span className="text-white font-bold text-sm">{initial}</span>
                          </div>
                        )}
                        {isVipActive(c) && (
                          <VIPBadge size="md" className="absolute -top-2 -right-2 z-10" isVip={c.isVip} vipEndDate={c.vipEndDate} />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="flex items-center gap-1 min-w-0">
                            <span className="text-white font-semibold text-sm truncate">{name}</span>
                            {verified && <BadgeCheck size={15} fill="#6c63ff" className="text-white shrink-0" />}
                          </span>
                          <span className="text-gray-500 text-xs shrink-0">{timeAgo(toTime(c))}</span>
                        </div>
                        <p className="text-gray-200 text-sm leading-relaxed break-words">
                          {c?.content || c?.comment || String(c)}
                        </p>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit} className="p-4 border-t border-white/10 bg-black/50">
              <div className="flex gap-3">
                <input
                  ref={inputRef}
                  type="text"
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  placeholder="Add a comment..."
                  className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-full text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  maxLength={500}
                />
                <button
                  type="submit"
                  disabled={!value.trim() || sending}
                  className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 transition-transform"
                >
                  {sending ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <IoSend className="w-5 h-5 text-white" />
                  )}
                </button>
              </div>
              {value.length > 400 && (
                <p className="text-xs text-gray-400 mt-2 text-right">{500 - value.length} characters remaining</p>
              )}
           </form>
          </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default PostCommentSheet;