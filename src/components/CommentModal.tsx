'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IoClose, IoSend } from 'react-icons/io5';
import { useStory } from '@/contexts/StoryContext';
import { BadgeCheck } from 'lucide-react';
import VIPBadge from '@/components/VIPBadge';
import { getImageSource } from '@/lib/imageUtils';

interface Comment {
    userId: string;
    username: string;
    text: string;
    createdAt: string;
    photolink?: string;
    firstname?: string;
    lastname?: string;
    isVip?: boolean;
    vipEndDate?: string | null;
    creator_verified?: boolean;
    fan_verified?: boolean;
}

interface CommentModalProps {
    isOpen: boolean;
    onClose: () => void;
    storyId: string;
    storyTitle: string;
    userId: string;
    username: string;
    isCreatorRitual?: boolean;  // ← add this
}

export default function CommentModal({ isOpen, onClose, storyId, storyTitle, userId, username, isCreatorRitual = false }: CommentModalProps) {
    const [comments, setComments] = useState<Comment[]>([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(false);
   const [submitting, setSubmitting] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const [isDesktop, setIsDesktop] = useState(false);

    useEffect(() => {
        const mq = window.matchMedia('(min-width: 768px)');
        const update = () => setIsDesktop(mq.matches);
        update();
        mq.addEventListener('change', update);
        return () => mq.removeEventListener('change', update);
    }, []);

    const { getStoryComments, addComment } = useStory();

    useEffect(() => {
        if (isOpen) {
            loadComments();
            // Focus input when modal opens
            setTimeout(() => inputRef.current?.focus(), 300);
        }
    }, [isOpen, storyId]);

   const loadComments = async () => {
    setLoading(true);
    try {
        const fetchedComments = await getStoryComments(storyId, isCreatorRitual);
        setComments(fetchedComments || []);
    } catch (error) {
        console.error('Error loading comments:', error);
    } finally {
        setLoading(false);
    }
};
    const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || submitting) return;

    setSubmitting(true);
    try {
        await addComment(storyId, userId, username, newComment.trim(), isCreatorRitual);
        setNewComment('');
        await loadComments();
    } catch (error) {
        console.error('Error submitting comment:', error);
    } finally {
        setSubmitting(false);
    }
};

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200]"
                    />

                 {/* Modal (bottom sheet on mobile, centered on desktop) */}
                    <div className="pointer-events-none fixed inset-0 z-[201] flex items-end justify-center md:items-center md:p-6">
                    <motion.div
                        initial={isDesktop ? { opacity: 0, scale: 0.94, y: 12 } : { y: '100%' }}
                        animate={isDesktop ? { opacity: 1, scale: 1, y: 0 } : { y: 0 }}
                        exit={isDesktop ? { opacity: 0, scale: 0.94, y: 12 } : { y: '100%' }}
                        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                        className="pointer-events-auto flex max-h-[80vh] w-full flex-col rounded-t-3xl bg-gradient-to-b from-gray-900 to-black md:max-w-[520px] md:rounded-3xl md:border md:border-white/10 md:shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)]"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-4 border-b border-white/10">
                            <div>
                                <h3 className="text-lg font-bold text-white">Comments</h3>
                                <p className="text-sm text-gray-400 line-clamp-1">{storyTitle}</p>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all"
                            >
                                <IoClose className="w-6 h-6 text-white" />
                            </button>
                        </div>

                        {/* Comments List */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {loading ? (
                                <div className="flex justify-center py-8">
                                    <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                                </div>
                            ) : comments.length === 0 ? (
                                <div className="text-center py-12">
                                    <p className="text-gray-400">No comments yet</p>
                                    <p className="text-sm text-gray-500 mt-2">Be the first to comment!</p>
                                </div>
                            ) : (
                                comments.map((comment, index) => (
                                    <motion.div
                                        key={index}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="flex gap-3"
                                    >
                                      {/* Avatar */}
                                        <div className="relative w-10 h-10 flex-shrink-0">
                                            {comment.photolink ? (
                                                <img
                                                    src={getImageSource(comment.photolink, 'profile').src}
                                                    alt={comment.username}
                                                    className="w-10 h-10 rounded-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                                                    <span className="text-white font-bold text-sm">
                                                        {(comment.username || '?').charAt(0).toUpperCase()}
                                                    </span>
                                                </div>
                                            )}
                                            {comment.isVip && (
                                                <VIPBadge size="md" className="absolute -top-2 -right-2 z-10" isVip={comment.isVip} vipEndDate={comment.vipEndDate || undefined} />
                                            )}
                                        </div>

                                        {/* Comment Content */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="flex items-center gap-1 min-w-0">
                                                    <span className="text-white font-semibold text-sm truncate">{comment.username}</span>
                                                    {(comment.creator_verified || comment.fan_verified) && (
                                                        <BadgeCheck size={15} fill="#6c63ff" className="text-white shrink-0" />
                                                    )}
                                                </span>
                                                
                                                <span className="text-gray-500 text-xs">
                                                    {formatDate(comment.createdAt)}
                                                </span>
                                            </div>
                                            <p className="text-gray-200 text-sm leading-relaxed">
                                                {comment.text}
                                            </p>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </div>

                        {/* Input Form */}
                        <form onSubmit={handleSubmit} className="p-4 border-t border-white/10 bg-black/50">
                            <div className="flex gap-3">
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    placeholder="Add a comment..."
                                    className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-full text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    maxLength={500}
                                />
                                <button
                                    type="submit"
                                    disabled={!newComment.trim() || submitting}
                                    className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 transition-transform"
                                >
                                    {submitting ? (
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    ) : (
                                        <IoSend className="w-5 h-5 text-white" />
                                    )}
                                </button>
                            </div>
                            {newComment.length > 400 && (
                                <p className="text-xs text-gray-400 mt-2 text-right">
                                    {500 - newComment.length} characters remaining
                                </p>
                            )}
                      </form>
                    </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
}
