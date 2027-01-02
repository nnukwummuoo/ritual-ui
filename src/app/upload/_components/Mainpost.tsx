/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState } from "react";
import { toast } from "react-toastify";
import { FaImage, FaVideo, FaPlus, FaTimes } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/store/store";
import { getallpost, hydrateFromCache } from "@/store/post";
import { createMultiMediaPost } from "@/store/post";
import { useRouter } from "next/navigation";
import { useUserId } from "@/lib/hooks/useUserId";
import { useAuthToken } from "@/lib/hooks/useAuthToken";
import { uploadPostMediaFiles } from "@/lib/storj";
import FileLimitPopup from "@/app/upload/_components/FileLimitPopup";
import ContentPolicyModal from "@/components/ContentPolicyModal";

const MAX_FILES = 10;
const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB

type SelectedFile = {
  file: File;
  previewUrl: string;
  type: "image" | "video";
};

export const Mainpost = () => {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { firstname, lastname, username } = useSelector((s: RootState) => s.profile);
  const posts = useSelector((s: RootState) => s.post.allPost as any[]);

  const userid = useUserId();
  const token = useAuthToken();

  const [postcontent, setpostcontent] = useState<string>("");
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ current: number; total: number } | null>(null);
  const [uploadPercent, setUploadPercent] = useState(0);

  const [showBanWarning, setShowBanWarning] = useState(false);
  const [agreedToPolicy, setAgreedToPolicy] = useState(false);
  const [showSizeWarning, setShowSizeWarning] = useState(false);
  const [oversizedFileType, setOversizedFileType] = useState<"image" | "video" | null>(null);

  const getAuthorFields = () => {
    const currentUsername = username || (() => { try { return localStorage.getItem('username') || ''; } catch { return ''; } })();
    const currentName = [firstname, lastname].filter(Boolean).join(' ') || currentUsername;
    return { currentUsername, currentName };
  };

  const handleFilesSelected = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const remaining = MAX_FILES - selectedFiles.length;
    if (remaining <= 0) {
      toast.info(`You can only attach up to ${MAX_FILES} files per post`);
      return;
    }

    const incoming = Array.from(files).slice(0, remaining);
    if (incoming.length < files.length) {
      toast.info(`Only ${MAX_FILES} files are allowed per post — some files were skipped`);
    }

    const validFiles: SelectedFile[] = [];
    for (const file of incoming) {
      const isImage = file.type.startsWith("image/");
      const isVideo = file.type.startsWith("video/");

      if (!isImage && !isVideo) {
        toast.error(`${file.name} is not a supported image or video file`);
        continue;
      }

      if (isImage && file.size > MAX_IMAGE_SIZE) {
        setOversizedFileType("image");
        setShowSizeWarning(true);
        continue;
      }
      if (isVideo && file.size > MAX_VIDEO_SIZE) {
        setOversizedFileType("video");
        setShowSizeWarning(true);
        continue;
      }

      validFiles.push({
        file,
        previewUrl: URL.createObjectURL(file),
        type: isImage ? "image" : "video",
      });
    }

    if (validFiles.length > 0) {
      setSelectedFiles((prev) => [...prev, ...validFiles]);
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => {
      const next = [...prev];
      try { URL.revokeObjectURL(next[index].previewUrl); } catch {}
      next.splice(index, 1);
      return next;
    });
  };

  const resetForm = () => {
    selectedFiles.forEach((f) => { try { URL.revokeObjectURL(f.previewUrl); } catch {} });
    setSelectedFiles([]);
    setpostcontent("");
    setShowModal(false);
    setUploadProgress(null);
  };

  const submitPost = async () => {
    if (!userid || !token) {
      toast.error("Please log in to post");
      return;
    }
    if (!postcontent.trim() && selectedFiles.length === 0) {
      toast.error("Write something or attach media before posting");
      return;
    }

    try {
      setLoading(true);
      const { currentUsername, currentName } = getAuthorFields();

      let mediaItems: { url: string; publicId: string; type: "image" | "video" }[] = [];

      if (selectedFiles.length > 0) {
       setUploadPercent(0);
        setUploadProgress({ current: 0, total: selectedFiles.length });
        mediaItems = await uploadPostMediaFiles(
          selectedFiles.map((f) => f.file),
          (current, total) => setUploadProgress({ current, total }),
          (percent) => setUploadPercent(percent)
        );
      }

      await dispatch(
        createMultiMediaPost({
          userid,
          token,
          content: postcontent,
          mediaItems,
          authorUsername: currentUsername || undefined,
          authorName: currentName || undefined,
          handle: currentUsername || undefined,
        }) as any
      ).unwrap();

      toast.success("Post created", { autoClose: 800 });
      resetForm();

      try {
        await dispatch(getallpost({} as any)).unwrap();
      } catch (err) {
        console.error(err);
      }

      setTimeout(() => router.push("/"), 100);
    } catch (e: any) {
      const msg = typeof e === "string" ? e : e?.message || "Failed to create post";
      toast.error(msg);
    } finally {
     setLoading(false);
      setUploadProgress(null);
      setUploadPercent(0);
    }
  };

  const handlePostClick = () => {
    if (selectedFiles.length > 0) {
      setShowBanWarning(true);
    } else {
      submitPost();
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 text-white">
      {/* Page heading */}
      <div className="px-1">
        <h1 className="text-2xl font-extrabold tracking-tight">Create a post</h1>
        <p className="mt-1 text-sm text-slate-400">Share a moment with your fans — photos, videos or just words.</p>
      </div>

      {/* Composer card */}
      <div
        className="relative overflow-hidden rounded-3xl border border-white/[0.08] p-5 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.9)]"
        style={{ background: "linear-gradient(180deg,#0f1324 0%,#0a0d1a 100%)" }}
      >
        <div className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[#6c63ff]/15 blur-[80px]" />
        <div className="absolute inset-x-0 top-0 h-[3px]" style={{ background: "linear-gradient(90deg,#6c63ff,#9b59f5,#2dd4bf)" }} />

        <div className="relative flex flex-col gap-4">
          {/* Author row */}
          <div className="flex items-center gap-3">
            <div
              className="flex h-11 w-11 items-center justify-center rounded-full text-sm font-extrabold"
              style={{ background: "linear-gradient(135deg,#6c63ff,#9b59f5)" }}
            >
              {(firstname || username || "U").toString().slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-bold text-white">
                {[firstname, lastname].filter(Boolean).join(" ") || username || "You"}
              </p>
              <p className="text-xs text-slate-500">Posting to your followers</p>
            </div>
          </div>

          {/* Text */}
          <div>
            <textarea
              className="w-full resize-none rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-[15px] leading-relaxed text-white placeholder:text-slate-500 transition focus:border-[#6c63ff]/60 focus:bg-white/[0.05] focus:outline-none focus:ring-4 focus:ring-[#6c63ff]/10"
              placeholder="What's hot?!"
              rows={4}
              value={postcontent}
              onChange={(e) => setpostcontent(e.target.value)}
            />
            <div className="mt-2 flex items-center justify-between gap-3 px-1">
              <p className="text-xs text-slate-500">
                Tip: add hashtags like <span className="text-[#a89cff]">#fun</span> <span className="text-[#a89cff]">#lifestyle</span> to get discovered
              </p>
              <span className="text-xs tabular-nums text-slate-600">{postcontent.length}</span>
            </div>
          </div>

          {/* Media */}
          {selectedFiles.length === 0 ? (
            <label className="group flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-white/10 bg-white/[0.02] px-4 py-8 text-center transition hover:border-[#6c63ff]/50 hover:bg-[#6c63ff]/[0.05]">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#6c63ff]/15 text-[#a89cff] transition group-hover:scale-105">
                <FaImage size={20} />
              </span>
              <span className="text-sm font-semibold text-slate-200">Add photos or videos</span>
              <span className="text-xs text-slate-500">Up to {MAX_FILES} files · images 10MB · videos 50MB</span>
              <input
                type="file"
                accept="image/*,video/*"
                multiple
                className="hidden"
                onChange={(e) => { handleFilesSelected(e.target.files); e.target.value = ""; }}
              />
            </label>
          ) : (
            <div>
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Media</span>
                <span className="text-xs tabular-nums text-slate-500">{selectedFiles.length}/{MAX_FILES}</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                {selectedFiles.map((f, i) => (
                  <div key={i} className="group relative aspect-square overflow-hidden rounded-2xl border border-white/10 bg-black">
                    {f.type === "image" ? (
                      <img src={f.previewUrl} className="h-full w-full object-cover" alt="" />
                    ) : (
                      <video src={f.previewUrl} className="h-full w-full object-cover" muted />
                    )}
                    {f.type === "video" && (
                      <span className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-semibold backdrop-blur">
                        <FaVideo size={9} /> Video
                      </span>
                    )}
                    <button
                      onClick={() => removeFile(i)}
                      aria-label="Remove file"
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur transition hover:bg-red-500"
                    >
                      <FaTimes size={10} />
                    </button>
                  </div>
                ))}
                {selectedFiles.length < MAX_FILES && (
                  <label className="flex aspect-square cursor-pointer items-center justify-center rounded-2xl border-2 border-dashed border-white/10 text-slate-400 transition hover:border-[#6c63ff]/50 hover:bg-[#6c63ff]/[0.05] hover:text-[#a89cff]">
                    <FaPlus />
                    <input
                      type="file"
                      accept="image/*,video/*"
                      multiple
                      className="hidden"
                      onChange={(e) => { handleFilesSelected(e.target.files); e.target.value = ""; }}
                    />
                  </label>
                )}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/[0.07]">
              <FaImage className="text-emerald-400" />
              <span>Photo/Video</span>
              <input
                type="file"
                accept="image/*,video/*"
                multiple
                className="hidden"
                onChange={(e) => { handleFilesSelected(e.target.files); e.target.value = ""; }}
              />
            </label>

            <button
              disabled={loading || (!postcontent.trim() && selectedFiles.length === 0)}
              onClick={handlePostClick}
              className="relative flex min-w-[160px] items-center justify-center gap-2 overflow-hidden rounded-xl px-6 py-2.5 text-sm font-bold text-white shadow-[0_10px_30px_-10px_rgba(108,99,255,0.8)] transition enabled:hover:brightness-110 enabled:active:scale-[0.98] disabled:opacity-50"
              style={{ background: uploadProgress ? "#3b3480" : "linear-gradient(135deg,#6c63ff,#9b59f5)" }}
            >
              <span
                aria-hidden
                className="absolute inset-y-0 left-0 transition-[width] duration-200 ease-out"
                style={{ width: `${uploadProgress ? uploadPercent : 0}%`, background: "linear-gradient(135deg,#6c63ff,#9b59f5)" }}
              />
              <span className="relative z-10 flex items-center gap-2">
                {loading && (
                  <svg className="h-4 w-4 animate-spin text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                )}
                {uploadProgress
                  ? uploadPercent >= 100
                    ? "Finishing…"
                    : `Uploading ${uploadPercent}%${uploadProgress.total > 1 ? ` (${uploadProgress.current}/${uploadProgress.total})` : ""}`
                  : loading
                  ? "Posting"
                  : "Post"}
              </span>
            </button>
          </div>
        </div>
      </div>

      <ContentPolicyModal
        open={showBanWarning}
        agreed={agreedToPolicy}
        onAgreedChange={setAgreedToPolicy}
        onCancel={() => setShowBanWarning(false)}
        onContinue={() => {
          if (!agreedToPolicy) return;
          setShowBanWarning(false);
          submitPost();
        }}
        context="homepage"
      />

      <FileLimitPopup
        open={showSizeWarning}
        type={oversizedFileType || "video"}
        onClose={() => setShowSizeWarning(false)}
        onChooseDifferent={() => setShowSizeWarning(false)}
      />
    </div>
  );
};