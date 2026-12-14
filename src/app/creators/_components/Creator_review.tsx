/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Trash2 } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import RingLoader from "react-spinners/RingLoader";
import { deletereview, changecreatorstatus } from "@/store/creatorSlice";
import { format } from "date-fns";
import type { RootState, AppDispatch } from "@/store/store";
import { getImageSource } from "@/lib/imageUtils";

const DEFAULT_REVIEWER_IMAGE = "";

interface CreatorReviewProps {
  name: string;
  photolink: string;
  content: string;
  id: string;
  userid: string;
  posttime: string;
  rating?: number;
  hostType?: string;
  requestId?: string;
  ratingType?: string; // 'fan-to-creator' or 'creator-to-creator'
  fanName?: string;
  fanPhoto?: string;
  creatorName?: string;
  creatorPhoto?: string;
}

const firstNameOf = (n?: string) => (n || "").trim().split(/\s+/)[0] || "Member";

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg,#6c63ff,#9b59f5)",
  "linear-gradient(135deg,#ec4899,#f59e0b)",
  "linear-gradient(135deg,#14b8a6,#6c63ff)",
  "linear-gradient(135deg,#f59e0b,#ef4444)",
  "linear-gradient(135deg,#22c55e,#14b8a6)",
  "linear-gradient(135deg,#a855f7,#ec4899)",
];

export const CreatorReview: React.FC<CreatorReviewProps> = ({
  name,
  photolink,
  content,
  id,
  userid,
  posttime,
  rating,
  hostType,
  requestId,
  ratingType,
  fanName,
  fanPhoto,
  creatorName,
  creatorPhoto,
}) => {
  // createdAt can be an ISO string or a millisecond timestamp
  const parsed = /^\d+$/.test(String(posttime)) ? new Date(parseInt(posttime)) : new Date(posttime);
  const dateText = isNaN(parsed.getTime()) ? "" : format(parsed, "MMM d, yyyy");

  const [image, setImage] = useState<string>(DEFAULT_REVIEWER_IMAGE);
  const [imageError, setImageError] = useState(false);

  const reviewerInfo =
    ratingType === "creator-to-creator"
      ? { name: creatorName || name, photo: creatorPhoto || photolink }
      : { name: fanName || name, photo: fanPhoto || photolink };

  const displayName = firstNameOf(reviewerInfo.name);

  const myID = useSelector((state: any) => state.register.userID);
  const review_delete_stats = useSelector((state: RootState) => state.creator.review_delete_stats);
  const token = useSelector((state: any) => state.register.accessToken);
  const dispatch = useDispatch<AppDispatch>();

  const [loading, setLoading] = useState(false);

  let hash = 0;
  for (let i = 0; i < displayName.length; i++) hash = displayName.charCodeAt(i) + ((hash << 5) - hash);
  const avatarBg = AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];

  useEffect(() => {
    const photoToUse = reviewerInfo.photo;
    if (photoToUse) {
      setImage(photoToUse);
      setImageError(false);
    }
  }, [reviewerInfo.photo]);

  useEffect(() => {
    if (review_delete_stats === "succeeded" || review_delete_stats === "failed") {
      setLoading(false);
      dispatch(changecreatorstatus("idle"));
    }
  }, [review_delete_stats, dispatch]);

  const showDelete = () => myID === userid;

  const deleteMyReview = () => {
    if (review_delete_stats !== "loading") {
      setLoading(true);
      dispatch(deletereview({ token, id }));
    }
  };

  const hasValidImage =
    image && image.trim() !== "" && image !== "null" && image !== "undefined" && !imageError;

  return (
    <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div
          className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full text-sm font-extrabold text-white"
          style={{ background: avatarBg, boxShadow: "0 0 0 2px rgba(255,255,255,.08)" }}
        >
          {hasValidImage ? (
            <Image
              alt={displayName}
              src={getImageSource(image, "profile").src}
              className="h-full w-full object-cover"
              width={40}
              height={40}
              onError={() => setImageError(true)}
            />
          ) : (
            displayName.charAt(0).toUpperCase()
          )}
        </div>

        <div className="min-w-0 flex-1">
          {/* Name + stars */}
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[15px] font-bold text-white">{displayName}</p>
            {rating ? (
              <div className="flex shrink-0 gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span key={star} className={`text-[15px] leading-none ${star <= rating ? "text-amber-400" : "text-slate-600"}`}>
                    ★
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          {/* Chips */}
          {(hostType || ratingType === "creator-to-creator") && (
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {hostType && (
                <span className="rounded-full border border-[#6c63ff]/30 bg-[#6c63ff]/15 px-2 py-0.5 text-[11px] font-semibold text-[#c4bcff]">
                  {hostType}
                </span>
              )}
              {ratingType === "creator-to-creator" && (
                <span className="rounded-full border border-pink-400/30 bg-pink-400/10 px-2 py-0.5 text-[11px] font-semibold text-pink-300">
                  Creator
                </span>
              )}
            </div>
          )}

          {/* Feedback */}
          {content ? (
            <p className="mt-2.5 text-[13px] leading-relaxed text-slate-300">&ldquo;{content}&rdquo;</p>
          ) : null}

          {dateText && <p className="mt-2 text-[11px] text-slate-500">{dateText}</p>}
        </div>

        {showDelete() && (
          <button onClick={deleteMyReview} aria-label="Delete review" className="shrink-0 rounded-lg p-1.5 hover:bg-white/[0.06]">
            <Trash2 width={18} height={18} className="text-red-400" />
          </button>
        )}
      </div>

      {loading && (
        <div className="mt-3 flex items-center gap-2">
          <RingLoader color="#d49115" loading={loading} size={20} aria-label="Loading Spinner" data-testid="loader" />
          <p className="text-xs text-slate-400">Deleting...</p>
        </div>
      )}
    </div>
  );
};