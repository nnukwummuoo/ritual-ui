/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { URL as API_BASE } from "@/api/config";
import { useRouter } from "next/navigation";
import { MoreVertical, Pencil, Trash2, X } from "lucide-react";

import PacmanLoader1 from "react-spinners/ClockLoader";
import { toast, ToastContainer } from "material-react-toastify";
import { Requestinfo } from "@/components/requestFrag/Requestinfo";
import { Requestsuccess } from "@/components/requestFrag/Requestsuccess";
import { Requestform } from "@/components/requestFrag/Requestform";
import { RequestDetailsForm } from "@/components/requestFrag/RequestDetailsForm";
import { getViews } from "@/store/creatorSlice";
import { getAllCreatorRatings } from "@/store/profile";
import { CreatorReview } from "./Creator_review";
import { IoArrowBack, IoCheckmarkCircleOutline } from "react-icons/io5";
import { BadgeCheck, ArrowLeftSquare, Coins, ShieldCheck } from "lucide-react";

import { useSelector, useDispatch } from "react-redux";
import {
  getmycreatorbyid,
  changecreatorstatus,
  deletecreator,
} from "@/store/creatorSlice";
import { addcrush, remove_Crush } from "@/store/creatorSlice";
// @ts-ignore: side-effect import of CSS without type declarations
import "material-react-toastify/dist/ReactToastify.css";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
// @ts-ignore: side-effect import of CSS without type declarations
import "react-loading-skeleton/dist/skeleton.css";

import CreatorByIdNav from "./CreatorByIdNav";
import FollowStrip from "./FollowStrip";
import ReputationTags from "./ReputationTags";
import { formatCreatorPrices } from "./formatCreatorPrices";
import { AppDispatch } from "@/store/store";
import { useUserId } from "@/lib/hooks/useUserId";
import { useAuth } from "@/lib/context/auth-context";
import VIPBadge from "@/components/VIPBadge";
import {
  checkVipCelebration,
  markVipCelebrationViewed,
} from "@/api/vipCelebration";
import { checkVipStatus } from "@/store/vip";
import { URL } from "@/api/config";
import { formatTourDateRange } from "@/utils/tourFormat";
import PublicExclusiveGrid from "./PublicExclusiveGrid";
import { URL as API_URL } from "@/api/config";
import axios from "axios";
import LoginPromptBanner from "@/components/LoginPromptBanner";
import { useVipPath } from "@/hooks/useVipPath";

// Types
interface RootState {
  register: { userID: string; logedin: boolean; refreshtoken: string; accesstoken: string };
  profile: { creator_page_id: string; balance: string; photolink?: string };
  creator: {
    userid: string; hostid: string; name: string; age: string;
    location: string; price: string; duration: string; description: string;
    gender: string; timeava: string; daysava: string; hosttype: string;
    photolink: string | string[]; verify: boolean; active: boolean;
    add: boolean; followingUser: boolean; message: string;
    creatorbyidstatus: string; getreviewstats: string;
    creatordeletestatus: string;
      exclusiveContentEnabled?: boolean;
    reviewList: Array<{ content: string; name: string; photolink: string; posttime: string; id: string; userid: string }>;
    addcrush_stats: string; remove_crush_stats: string;
    creatorbyid: {
      userid: string; hostid: string; name: string; username?: string;
      age: string; location: string; price: string; duration: string;
      description: string; gender: string; timeava: string; daysava: string;
      hosttype: string; photolink: string | string[]; verify: boolean;
      active: boolean; add: boolean; followingUser: boolean;
      isVip?: boolean; vipEndDate?: string;
      userPhotolink?: string | null;
      preferredLocation?: string;
       locationFixed?: boolean;
       state?: string;
       city?: string;
          exclusiveContentEnabled?: boolean;
  tours?: { city?: string; stateCode?: string; state: string; countryCode: string; startDate: string; endDate: string }[];
    };
  };
}

export default function CreatorPageView({ creatorPageId }: { creatorPageId: string }) {
  const Creator = [creatorPageId];
  const router = useRouter();
  const vipPath = useVipPath();
  const dispatch = useDispatch<AppDispatch>();

  const useridFromHook = useUserId();
  const { session } = useAuth();
  const reduxUserid = useSelector((state: RootState) => state.register.userID);
  const [userid, setUserid] = useState<string>("");
  const [fanCount, setFanCount] = useState<number>(0);
  const [showSharePopup, setShowSharePopup] = useState(false);
const [urlCopied, setUrlCopied] = useState(false);
  const [userResolved, setUserResolved] = useState(false);

  useEffect(() => {
    if (useridFromHook) setUserid(useridFromHook);
    else if (session?._id) setUserid(session._id);
    else if (reduxUserid) setUserid(reduxUserid);
    else {
      try {
        const stored = localStorage.getItem("login");
        if (stored) {
          const data = JSON.parse(stored);
          setUserid(data?.userID || data?.userid || data?.id || "");
        }
      } catch {}
    }
  }, [useridFromHook, session?._id, reduxUserid]);



  const reduxToken = useSelector((state: RootState) => state.register.accesstoken);
  const [token, setToken] = useState<string>("");

  useEffect(() => {
    if (reduxToken) setToken(reduxToken);
    else if (session?.token) setToken(session.token);
    else {
      try {
        const stored = localStorage.getItem("login");
        if (stored) {
          const data = JSON.parse(stored);
          setToken(data?.accesstoken || data?.refreshtoken || "");
        }
      } catch {}
    }
  }, [reduxToken, session?.token]);

  const message = useSelector((state: RootState) => state.creator.message);
  const creatorbyidstatus = useSelector((state: RootState) => state.creator.creatorbyidstatus);
  const getreviewstats = useSelector((state: RootState) => state.creator.getreviewstats);
  const creatordeletestatus = useSelector((state: RootState) => state.creator.creatordeletestatus);
  const reviewList = useSelector((state: RootState) => state.creator.reviewList || []);
  const ratings = useSelector((s: RootState) => (s.profile as any).ratings || []);
  const ratings_stats = useSelector((s: RootState) => (s.profile as any).ratings_stats || "idle");
  const totalRatings = useSelector((s: RootState) => (s.profile as any).totalRatings || 0);
  const averageRating = useSelector((s: RootState) => (s.profile as any).averageRating || 0);
  const ratingCounts = useSelector((s: RootState) => (s.profile as any).ratingCounts || {});
  const addcrush_stats = useSelector((state: RootState) => state.creator.addcrush_stats);
  const remove_crush_stats = useSelector((state: RootState) => state.creator.remove_crush_stats);
  const creator = useSelector((state: RootState) => state.creator.creatorbyid);
  const profile = useSelector((state: RootState) => state.profile);
  const vipStatus = useSelector((s: any) => s.vip?.vipStatus);
  const vipStatusFromCreator = creator?.isVip ? { isVip: creator.isVip, vipEndDate: creator.vipEndDate } : null;
  const isFanVerified = (profile as any).fan_verified === true;

  const [user, setUser] = useState<{ refreshtoken: string } | null>(null);
  const [showmode, setshowcreator] = useState(false);
  const [photocount, setphotocount] = useState(0);
  const [oldlink, setoldlink] = useState<string[]>([]);
  const [documentlink] = useState<string[]>([]);
  const [docCount] = useState(0);
  const [creator_page_id] = useState<[string?, string?]>([Creator[1], userid]);
  const [requestclick, setrequestclick] = useState(false);
  const [success, setsuccess] = useState(false);
  const [requested, setrequested] = useState(false);
  const [showRequestDetails, setShowRequestDetails] = useState(false);
  const [gatePopup, setGatePopup] = useState<null | "gold" | "verify">(null);

  const goToFanVerification = () => {
    setGatePopup(null);
    try {
      const raw = localStorage.getItem("login");
      if (raw) {
        const data = JSON.parse(raw);
        const username = String(data?.username || "").replace(/^@/, "");
        window.location.href = `/@${username}/fan-verification`;
        return;
      }
    } catch {}
    window.location.href = "/fan-verification";
  };
  const [review_click, setreview_click] = useState(false);
  const [viewerLocked, setViewerLocked] = useState(true); // true = not VIP (reviews locked)
  const [dcb, set_dcb] = useState(false);
  const [removeCrush, set_removeCrush] = useState(false);
  const [crush_text, set_crush_text] = useState("Add to Crush");
  const [closeOption, setcloseOption] = useState(false);

  // close the 3-dot menu when clicking anywhere outside it
  useEffect(() => {
    if (!closeOption) return;
    const close = () => setcloseOption(false);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [closeOption]);
  const [loading, setLoading] = useState(true);
  const [loading1, setLoading1] = useState(true);
  const [color1] = useState("#d49115");
  const [imglist, setimglist] = useState<string[]>([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [views, setViews] = useState(0);
  const [nonUserViews, setNonUserViews] = useState(0);
  const [showViewsModal, setShowViewsModal] = useState(false);
  const [showVipCelebration, setShowVipCelebration] = useState(false);
  const [vipCelebrationShown, setVipCelebrationShown] = useState(false);
  const [celebrationChecked, setCelebrationChecked] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imgError, setImgError] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState("");
  const [isFollowing, setIsFollowing] = useState(false);

  const navigate = (path: string) => router.push(path);

  const getCurrentUserId = () => {
    let currentUserId = userid;
    if (!currentUserId) {
      try {
        const stored = localStorage.getItem("login");
        if (stored) {
          const data = JSON.parse(stored);
          currentUserId = data?.userID || data?.userid || data?.id || "";
        }
      } catch {}
    }
    return currentUserId;
  };

  const checkVipCelebrationStatus = React.useCallback(async (userId: string, viewerId: string) => {
    if (!userId || !viewerId || !token) return false;
    try {
      const response = await checkVipCelebration(userId, viewerId, token);
      return response.shouldShowCelebration;
    } catch { return false; }
  }, [token]);

  const markVipCelebrationAsViewed = React.useCallback(async (userId: string, viewerId: string) => {
    if (!userId || !viewerId || !token) return;
    try { await markVipCelebrationViewed(userId, viewerId, token); } catch {}
  }, [token]);

  useEffect(() => {
    const creatorUserId = creator?.userid;
    if (creatorUserId) dispatch(checkVipStatus(creatorUserId) as any);
  }, [creator?.userid, dispatch]);

   useEffect(() => {
  // Only auto-show to the owner of this page
  if (!checkuser()) return;

  // Check if they've already seen/dismissed it before
  const dismissedKey = `share_popup_dismissed_${creator.hostid}`;
  const alreadyDismissed = localStorage.getItem(dismissedKey);
  if (alreadyDismissed) return;

  // First time the owner is viewing their own page — show it once
  setTimeout(() => setShowSharePopup(true), 600);
}, [creator.hostid, userid]); // re-run once userid resolves

  useEffect(() => {
    const checkCelebration = async () => {
      const currentUserId = getCurrentUserId();
      const creatorUserId = creator?.userid;
      const isVip = vipStatus?.isVip || vipStatusFromCreator?.isVip;
      if (isVip === true && creatorbyidstatus === "succeeded" && creatorUserId && currentUserId && !celebrationChecked) {
        setCelebrationChecked(true);
        try {
          const shouldShow = await checkVipCelebrationStatus(creatorUserId, currentUserId);
          if (shouldShow) {
            setShowVipCelebration(true);
            setVipCelebrationShown(true);
            await markVipCelebrationAsViewed(creatorUserId, currentUserId);
            setTimeout(() => setShowVipCelebration(false), 5000);
          }
        } catch {}
      }
    };
    checkCelebration();
  }, [vipStatus, vipStatusFromCreator, creatorbyidstatus, creator?.userid, userid, celebrationChecked, checkVipCelebrationStatus, markVipCelebrationAsViewed]);
  

  useEffect(() => {
    setVipCelebrationShown(false);
    setShowVipCelebration(false);
    setCelebrationChecked(false);
  }, [creator?.userid, Creator[0]]);

  useEffect(() => {
  if (userid) setUserResolved(true);
}, [userid]);

  useEffect(() => {
    const currentUserId = getCurrentUserId();
    if (!currentUserId || !Creator[0]) return;
    if (creatorbyidstatus !== "loading") {
      dispatch(getmycreatorbyid({ hostid: Creator[0], token, userid: currentUserId }));
    }
   // wait for the token so an admin/VIP isn't treated as logged out
    if (token) {
      dispatch(getAllCreatorRatings({ creatorId: Creator[0], token }));
    }
  }, [userid, Creator[0], token]);

  useEffect(() => {
    if (creatorbyidstatus === "succeeded") {
      setLoading(false);
      setshowcreator(true);
      checkcrush();
      const linksimg =
        Array.isArray((creator as any).creatorfiles) && (creator as any).creatorfiles.length > 0
          ? (creator as any).creatorfiles.map((f: any) => f?.creatorfilelink).filter((url: string) => typeof url === "string" && url.trim())
          : typeof creator.photolink === "string" && creator.photolink.trim()
          ? creator.photolink.split(",").filter((url: string) => url.trim())
          : Array.isArray(creator.photolink) && creator.photolink.length > 0
          ? (creator.photolink as string[]).filter((url: string) => typeof url === "string" && url.trim())
          : [];
      setphotocount(linksimg.length);
      setimglist(linksimg);
      setoldlink(linksimg);
      setCurrentImageIndex(0);
      dispatch(changecreatorstatus("idle"));
    }
    if (creatorbyidstatus === "failed") {
      setLoading(false);
      dispatch(changecreatorstatus("idle"));
    }
  }, [creatorbyidstatus, creator.photolink]);

  useEffect(() => {
    const stored = localStorage.getItem("login");
    if (stored) setUser(JSON.parse(stored));
  }, []);

 const viewRecordedFor = useRef<string | null>(null);

  useEffect(() => {
   const fetchViews = async () => {
  if (!Creator[0]) return;
  // Guard against a duplicate fire for the same creator in this session —
  // e.g. React Strict Mode's dev-only double-effect-invocation, or any
  // accidental re-render — so we only ever record one view per visit.
  if (viewRecordedFor.current === Creator[0]) return;
  viewRecordedFor.current = Creator[0];

  const currentUserId = getCurrentUserId();
  // Send userId only when actually logged in — omitting it (rather than
  // sending an empty string) is what lets the backend correctly count this
  // as a non-user view instead of silently doing nothing.
  const data = currentUserId
    ? { creator_page_id: Creator[0], userId: currentUserId }
    : { creator_page_id: Creator[0] };
  const response = await dispatch(getViews(data));
  try {
    const payload = response?.payload;
    setViews(payload?.views ?? 0);
    setNonUserViews(payload?.nonUserViews ?? 0);
  } catch { setViews(0); setNonUserViews(0); }
};
    fetchViews();
  }, [Creator[0], userid, dispatch]);

  useEffect(() => {
    if (creatordeletestatus === "succeeded") { dispatch(changecreatorstatus("idle")); setLoading(false); navigate("/"); }
    if (creatordeletestatus === "failed") { dispatch(changecreatorstatus("idle")); setLoading(false); }
  }, [creatordeletestatus]);

  useEffect(() => {
    if (addcrush_stats === "succeeded") { dispatch(changecreatorstatus("idle")); set_dcb(false); set_removeCrush(true); set_crush_text("Remove crush"); toast.success("Added to your crush list! 💜", { autoClose: 2000 }); }
    if (addcrush_stats === "failed") { dispatch(changecreatorstatus("idle")); set_crush_text("Add to crush"); set_dcb(false); }
    if (remove_crush_stats === "succeeded") { dispatch(changecreatorstatus("idle")); set_dcb(false); set_removeCrush(false); set_crush_text("Add to crush"); toast.success("Removed from your crush list", { autoClose: 2000 }); }
  }, [addcrush_stats, remove_crush_stats]);

  const checkcrush = () => {
    if (creator.add) { set_dcb(false); set_crush_text("Remove crush"); set_removeCrush(true); }
  };

  useEffect(() => {
    if (creatordeletestatus === "succeeded") { dispatch(changecreatorstatus("idle")); setLoading(false); navigate("/"); }
    if (creatordeletestatus === "failed") { toast.error(`${message}`, { autoClose: 2000 }); dispatch(changecreatorstatus("idle")); setLoading(false); }
  }, [creatordeletestatus]);

  useEffect(() => {
    if (!creator?.userid) return;
    axios
      .post(`${API_URL}/getfollowers`, { userid: creator.userid })
      .then((res) => {
        if (res.data?.ok) {
          setFanCount(res.data.data?.followers?.length || 0);
        }
      })
      .catch((err) => console.error("Failed to fetch fan count", err));
  }, [creator?.userid]);

  const checkuser = () => {
    const currentUserId = getCurrentUserId();
    return currentUserId ? creator.userid === currentUserId : false;
  };

  const getStatus = (type: string) => {
    if (type === "Fan meet") return "Meet and Greet with";
    if (type === "Fan date") return "Exclusive Date with";
    if (type === "Fan call" || type === "Fan Call") return "A Private Conversation with";
    return "Engage with";
  };

  const isFanDateCreator = String(creator?.hosttype || "").trim().toLowerCase() === "fan date";
  const normalizedCreatorHosttype = String(creator?.hosttype || "").trim().toLowerCase();
  const isFanCallCreator = normalizedCreatorHosttype === "fan call";
  const creatorServiceTitle = isFanCallCreator ? "Fan Call" : isFanDateCreator ? "Fan Date" : "Fan Meet & Greet";
  const creatorServiceNoun = isFanCallCreator ? "call" : isFanDateCreator ? "date" : "meet";
  const creatorDetailsTitle = isFanCallCreator ? "Call Details" : isFanDateCreator ? "Date Details" : "Meet Details";
  const creatorPriceValue = formatCreatorPrices(creator?.price || "") || "0";
  const creatorRateSuffix = isFanCallCreator ? "/min" : isFanDateCreator ? "/date" : "/meet";
  const creatorDurationText = isFanCallCreator ? "Billed per minute" : isFanDateCreator ? "1 hour" : "30 minutes";
 const DAY_ORDER = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  const dayRank = (d: string) => {
    const i = DAY_ORDER.indexOf(d.slice(0, 3).toLowerCase());
    return i === -1 ? 99 : i;
  };
  const timeRank = (t: string) => {
    const m = t.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
    if (!m) return 99999;
    let h = parseInt(m[1], 10) % 12;
    if (m[3].toUpperCase() === "PM") h += 12;
    return h * 60 + (m[2] ? parseInt(m[2], 10) : 0);
  };
  const availabilityDays = String(creator?.daysava || "").split(/[\s,]+/).map((d) => d.trim()).filter(Boolean)
    .sort((a, b) => dayRank(a) - dayRank(b));
  const availabilityHours = String(creator?.timeava || "").split(/[\s,]+/).map((t) => t.trim().replace(/(AM|PM)$/i, " $1").toUpperCase()).filter(Boolean)
    .sort((a, b) => timeRank(a) - timeRank(b));

  const openModal = (imageSrc: string) => { setSelectedImage(imageSrc); setIsModalOpen(true); document.body.style.overflow = "hidden"; };
  const closeModal = () => { setIsModalOpen(false); setSelectedImage(""); document.body.style.overflow = "unset"; };
  const handleModalClick = (e: React.MouseEvent<HTMLDivElement>) => { if (e.target === e.currentTarget) closeModal(); };

  const checkimg = () => {
    if (!loading && imglist.length > 0) {
      return imglist.map((imgUrl, i) => {
        const original = String(imgUrl || "").trim();
        const isStorj = original.startsWith("https://gateway.storjshare.io/");
        const key = (() => { try { const parts = original.split("/"); return parts[parts.length - 1]; } catch { return ""; } })();
        const src = isStorj && key
          ? (() => { const urlParts = original.split("/"); const bucketIndex = urlParts.findIndex((part) => part === "gateway.storjshare.io") + 1; const bucket = urlParts[bucketIndex] || "post"; return `${API_BASE}/api/image/view?publicId=${encodeURIComponent(key)}&bucket=${bucket}`; })()
          : original;
        return (
          <div key={i} className="mcp-carousel-slide" style={{ background: ["linear-gradient(160deg,#0e1525,#1a1035)", "linear-gradient(160deg,#0e1525,#0d2030)", "linear-gradient(160deg,#160e25,#1a0d30)", "linear-gradient(160deg,#0e1a25,#0d1e30)"][i % 4] }}>
            {imgError || isStorj ? (
              <img src={src} alt={`Photo ${i + 1}`} style={{ width: "100%", height: "100%", objectFit: "cover", cursor: "pointer" }} onClick={() => openModal(src)} onError={() => setImgError(true)} />
            ) : (
              <Image src={src} alt={`Photo ${i + 1}`} fill style={{ objectFit: "cover", cursor: "pointer" }} onClick={() => openModal(src)} unoptimized onError={() => setImgError(true)} priority={i === 0} />
            )}
          </div>
        );
      });
    }
    // Placeholder slides when no images
    return [0, 1, 2, 3].map((i) => (
      <div key={i} className="mcp-carousel-slide" style={{ background: ["linear-gradient(160deg,#0e1525,#1a1035)", "linear-gradient(160deg,#0e1525,#0d2030)", "linear-gradient(160deg,#160e25,#1a0d30)", "linear-gradient(160deg,#0e1a25,#0d1e30)"][i] }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, color: "var(--mcp-text3)" }}>
          <div style={{ fontSize: 42, opacity: 0.25 }}>📸</div>
          <div style={{ fontSize: 12, opacity: 0.35, fontWeight: 500 }}>Photo {i + 1} of 4</div>
        </div>
      </div>
    ));
  };

  const totalSlides = imglist.length > 0 ? imglist.length : 4;

  const deleteCreator = () => {
    if (creatordeletestatus !== "loading") {
      setLoading(true);
      dispatch(deletecreator({ oldlink, documentlink, photocount, photolink: Array.isArray(creator.photolink) ? creator.photolink : [creator.photolink].filter(Boolean), hostid: creator.hostid, token, docCount }));
    }
  };

  const confirmDelete = () => setShowDeleteModal(true);
  const handleDeleteConfirm = (confirm: boolean) => { setShowDeleteModal(false); if (confirm) deleteCreator(); };

  const Cantchat = () => {
    const currentUserId = getCurrentUserId();
    return creator.userid !== currentUserId;
  };

  const handleShare = () => setShowSharePopup(true);

  const Check_review = () => {
    setreview_click(true);
    setLoading1(ratings_stats === "loading");
  };

  const show_review = () => {
    if (!loading1) {
      if (ratings.length > 0) {
        return ratings.map((rating: any, index: number) => (
          <CreatorReview key={index} content={rating.feedback} name={rating.fanName || rating.creatorName || "Unknown"} photolink={rating.fanPhoto || rating.creatorPhoto || ""} posttime={rating.createdAt} id={rating._id} userid={rating.fanId || rating.creatorId || ""} rating={rating.rating} hostType={rating.hostType} requestId={rating.requestId} ratingType={rating.ratingType} fanName={rating.fanName} fanPhoto={rating.fanPhoto} creatorName={rating.creatorName} creatorPhoto={rating.creatorPhoto} />
        ));
      }
      return <div className="flex justify-center w-full"><p className="text-sm text-slate-300">This creator got 0 reviews</p></div>;
    }
  };

  const addTocrush = () => {
    const currentUserId = getCurrentUserId();
    if (addcrush_stats !== "loading" && removeCrush === false) { set_dcb(true); set_crush_text("adding to crush list..."); dispatch(addcrush({ userid: currentUserId, token, creator_page_id: creator.hostid })); }
    if (remove_crush_stats !== "loading" && removeCrush === true) { set_dcb(true); set_crush_text("removing crush from list..."); dispatch(remove_Crush({ userid: currentUserId, token, creator_page_id: creator.hostid })); }
  };

  const handleRequestDetailsSubmit = async (details: { date: string; time: string; venue: string }) => {
    const currentUserId = getCurrentUserId();
    const userBalance = parseFloat(profile.balance) || 0;
    const requiredAmount = parseFloat(creator.price) || 0;
  if (userBalance < requiredAmount) {
      setShowRequestDetails(false);
      setGatePopup("gold");
      return;
    }
    try {
      const response = await fetch(`${URL}/requesthost`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ userid: currentUserId, creator_page_id: creator.hostid, type: creator.hosttype, date: details.date, time: details.time, place: details.venue, price: parseFloat(creator.price) || 0 }) });
      if (response.ok) {
        setShowRequestDetails(false); setrequestclick(false);
        toast.success(`${creator.hosttype || "Fan meet"} request sent successfully!`);
        setTimeout(() => navigate("/notifications/activity"), 2000);
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || "Failed to send request");
      }
    } catch { toast.error("Error sending request"); }
  };

  const checkOnline = () => creator.active ? "online" : "offline";

 if (!loading && creator?.userid && !creator?.hosttype && !creator?.price) {
    const tst = toast.loading("Curating your creator, please wait!");
    if (Creator[0]) sessionStorage.setItem("mmeko_edit_page_id", Creator[0]);
    navigate("/creators/editcreatorpage");
    setLoading(true);
    setTimeout(() => toast.dismiss(tst), 5000);
  }
  

  const renderShowmodeSkeleton = () => (
    <SkeletonTheme baseColor="#202020" highlightColor="#444">
      <div className="w-full max-w-4xl mx-auto overflow-hidden bg-[#111624] text-white shadow-2xl">
        <div className="sticky top-0 z-40 flex h-[52px] items-center justify-between px-4 py-3 bg-[#070b15]">
          <Skeleton width={22} height={22} /><div className="flex items-center gap-2"><Skeleton width={28} height={28} className="rounded-lg" /><Skeleton width={70} height={18} /></div>
          <div className="flex items-center gap-2"><Skeleton width={66} height={32} className="rounded-lg" /><Skeleton width={34} height={34} className="rounded-full" /></div>
        </div>
        <div className="relative bg-[#111624]">
          <Skeleton width="100%" height={300} />
          <div className="relative px-5 pt-12 pb-5 bg-[#111624]">
            <div className="absolute left-5 -top-10"><Skeleton circle width={80} height={80} /></div>
            <div className="ml-28 sm:ml-32 grid grid-cols-3 items-end gap-2 sm:gap-4">
              {Array(3).fill(0).map((_, i) => (<div key={i} className="flex flex-col items-center gap-2"><Skeleton width={36} height={20} /><Skeleton width={54} height={12} /></div>))}
            </div>
            <div className="mt-5 space-y-3"><div className="flex items-center gap-2"><Skeleton width={120} height={28} /><Skeleton width={76} height={24} className="rounded" /></div><Skeleton width={92} height={16} /><Skeleton width={210} height={18} /></div>
          </div>
        </div>
        <div className="px-4 pt-3 pb-8"><div className="space-y-6"><div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><Skeleton width="100%" height={42} className="rounded-xl" /><Skeleton width="100%" height={42} className="rounded-xl" /></div><Skeleton width="100%" height={160} className="rounded-2xl" /><Skeleton width="100%" height={56} className="rounded-xl" /></div></div>
      </div>
    </SkeletonTheme>
  );

  if (loading || creatorbyidstatus === "loading" || !creator || Object.keys(creator).length === 0) {
    return <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">{renderShowmodeSkeleton()}</div>;
  }

  if (creatorbyidstatus === "failed") {
    return (
      <div className="pt-5 md:pt-0">
        <div className="flex flex-col items-center justify-center p-8 text-center">
          <h2 className="text-xl font-bold text-red-400 mb-4">Creator Not Found</h2>
          <p className="text-gray-400 mb-4">The creator you&apos;re looking for doesn&apos;t exist or has been removed.</p>
          <button onClick={() => router.push("/creators")} className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors">Back to Creators</button>
        </div>
      </div>
    );
  }

  // ─── AVATAR initials ──────────────────────────────────────────────────────
  const avatarInitials = (() => {
   const source = String(creator.name || creator.username || "M").trim().replace(/^@/, "");
    return (source.split(/\s+/).filter(Boolean)[0] || "M").charAt(0).toUpperCase();
  })();

  return (
    <>
      {/* ── Google Font ── */}
      <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />

      {/* ── Scoped styles ── */}
      <style>{`
        @media (min-width: 768px) {
          html, body {
            overflow: auto !important;
            height: auto !important;
            background: #080b14 !important;
          }
        }
        .mcp-root{--mcp-bg:#080b14;--mcp-bg2:#0b0f1c;--mcp-bg3:#0e1220;--mcp-card:#111624;--mcp-card2:#161b2e;--mcp-border:rgba(255,255,255,0.07);--mcp-border2:rgba(255,255,255,0.04);--mcp-accent:#6c63ff;--mcp-teal:#2dd4bf;--mcp-rose:#f472b6;--mcp-success:#22c55e;--mcp-gold:#f59e0b;--mcp-text:#f1f5f9;--mcp-text2:#94a3b8;--mcp-text3:#475569;background:var(--mcp-bg);color:var(--mcp-text);font-family:'Plus Jakarta Sans',sans-serif;min-height:100vh;overflow-x:hidden;-webkit-font-smoothing:antialiased;max-width:520px;margin:0 auto;}
        .mcp-nav{width:100%;box-sizing:border-box;position:sticky;top:0;z-index:50;overflow:visible;background:rgba(8,11,20,.92);backdrop-filter:blur(20px);border-bottom:1px solid var(--mcp-border);padding:0 16px;height:54px;display:flex;align-items:center;justify-content:space-between;gap:8px;}
.mcp-nav-logo{display:flex;align-items:center;gap:6px;text-decoration:none;flex-shrink:0;}
.mcp-nav-actions{display:flex;align-items:center;gap:8px;flex-shrink:0;margin-left:auto;}

        
        .mcp-nav-logo-icon{width:28px;height:28px;border-radius:7px;background:linear-gradient(135deg,#6c63ff,#9b59f5);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:white;}
        .mcp-nav-logo-name{font-size:15px;font-weight:700;color:var(--mcp-text);}
        .mcp-nav-back{background:none;border:none;color:var(--mcp-text2);font-size:22px;cursor:pointer;padding:4px 8px;border-radius:8px;transition:color .2s;line-height:1;}
        .mcp-nav-back:hover{color:var(--mcp-text);}

        .mcp-nav-share{background:rgba(255,255,255,.06);border:1px solid var(--mcp-border);color:var(--mcp-text2);font-size:13px;font-weight:600;padding:7px 14px;border-radius:8px;cursor:pointer;font-family:inherit;transition:all .2s;}
        .mcp-menu-dots{width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(255,255,255,.06);border:1px solid var(--mcp-border);cursor:pointer;padding:0;transition:background .2s;}
.mcp-menu-dots:hover{background:rgba(255,255,255,.12);}
.mcp-menu-pop{position:fixed;right:14px;top:62px;width:262px;z-index:99999;padding:8px;border-radius:18px;background:linear-gradient(180deg,#171b30,#0e1120);border:1px solid rgba(255,255,255,.1);box-shadow:0 24px 60px -12px rgba(0,0,0,.75);transform-origin:top right;animation:mcpMenuIn .16s ease-out;}
.mcp-menu-pop::before{content:"";position:absolute;top:-6px;right:14px;width:12px;height:12px;background:#171b30;border-left:1px solid rgba(255,255,255,.1);border-top:1px solid rgba(255,255,255,.1);transform:rotate(45deg);}
@keyframes mcpMenuIn{from{opacity:0;transform:translateY(-6px) scale(.96)}to{opacity:1;transform:none}}
.mcp-menu-item{position:relative;display:flex;align-items:center;gap:12px;width:100%;padding:10px;border-radius:12px;background:none;border:none;cursor:pointer;text-align:left;font-family:inherit;transition:background .15s;}
.mcp-menu-item:hover{background:rgba(255,255,255,.06);}
.mcp-menu-ico{width:38px;height:38px;border-radius:11px;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.mcp-menu-title{font-size:14px;font-weight:700;color:var(--mcp-text);line-height:1.2;}
.mcp-menu-sub{font-size:11.5px;color:var(--mcp-text2);margin-top:2px;line-height:1.3;}
.mcp-menu-sep{height:1px;background:rgba(255,255,255,.08);margin:6px 8px;}
        .mcp-nav-share:hover{color:var(--mcp-text);}
        .mcp-carousel-wrap{position:relative;width:100%;height:340px;background:var(--mcp-bg3);overflow:hidden;}
       .mcp-carousel-track{display:flex;width:100%;height:100%;transition:transform .4s cubic-bezier(.25,.8,.25,1);}
        .mcp-carousel-slide{flex:0 0 100%;width:100%;min-width:100%;max-width:100%;height:100%;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;}
        .mcp-carousel-slide img{max-width:100%;}
        .mcp-carousel-wrap::before{content:'';position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(to bottom,rgba(8,11,20,.35) 0%,transparent 25%,transparent 55%,rgba(8,11,20,.97) 100%);}
        .mcp-c-arrow{position:absolute;top:50%;transform:translateY(-50%);z-index:10;width:38px;height:38px;border-radius:50%;background:rgba(0,0,0,.55);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.12);color:white;display:flex;align-items:center;justify-content:center;font-size:18px;cursor:pointer;transition:all .2s;user-select:none;line-height:1;}
        .mcp-c-arrow:hover{background:rgba(108,99,255,.5);border-color:rgba(108,99,255,.6);}
        .mcp-c-prev{left:12px;}.mcp-c-next{right:12px;}
        .mcp-c-dots{position:absolute;bottom:18px;left:50%;transform:translateX(-50%);z-index:10;display:flex;gap:5px;align-items:center;}
        .mcp-c-dot{width:5px;height:5px;border-radius:50%;background:rgba(255,255,255,.3);transition:all .3s;cursor:pointer;}
        .mcp-c-dot.active{background:white;width:18px;border-radius:3px;}
        .mcp-c-counter{position:absolute;top:12px;right:12px;z-index:10;background:rgba(0,0,0,.5);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.1);border-radius:20px;padding:4px 10px;font-size:11px;font-weight:600;color:rgba(255,255,255,.8);}
        .mcp-profile-header{padding:0 18px 20px;margin-top:-36px;position:relative;z-index:10;}
        .mcp-profile-top{display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:14px;}
        .mcp-profile-av{width:76px;height:76px;border-radius:50%;background:linear-gradient(135deg,#6c63ff,#9b59f5);border:3px solid var(--mcp-bg);display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:800;color:white;position:relative;flex-shrink:0;}
        .mcp-av-online{position:absolute;bottom:4px;right:4px;width:14px;height:14px;border-radius:50%;background:var(--mcp-success);border:2px solid var(--mcp-bg);}
        .mcp-profile-stats{display:flex;gap:18px;align-items:center;padding-bottom:6px;}
        .mcp-pstat{text-align:center;}
        .mcp-pstat-n{font-size:17px;font-weight:800;letter-spacing:-.02em;}
        .mcp-pstat-l{font-size:10px;color:var(--mcp-text3);font-weight:500;margin-top:1px;}
        .mcp-profile-name-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;}
        .mcp-profile-name{font-size:22px;font-weight:800;letter-spacing:-.02em;}
        .mcp-badge-v{display:inline-flex;align-items:center;gap:4px;background:rgba(45,212,191,.1);border:1px solid rgba(45,212,191,.25);border-radius:6px;padding:2px 8px;font-size:10px;font-weight:700;color:var(--mcp-teal);}
        .mcp-badge-e{display:inline-flex;align-items:center;gap:4px;background:rgba(244,114,182,.1);border:1px solid rgba(244,114,182,.25);border-radius:6px;padding:2px 8px;font-size:10px;font-weight:700;color:var(--mcp-rose);}
        .mcp-profile-handle{font-size:13px;color:var(--mcp-text3);margin-bottom:7px;font-weight:500;}
        .mcp-profile-tagline{font-size:13.5px;color:var(--mcp-text2);font-weight:600;}
        .mcp-fan-badge{display:inline-flex;align-items:center;gap:5px;margin-top:10px;padding:6px 12px 6px 10px;border-radius:999px;background:linear-gradient(135deg,rgba(245,158,11,0.18),rgba(236,72,153,0.14));border:1px solid rgba(245,158,11,0.35);box-shadow:0 0 16px -4px rgba(245,158,11,0.35);}
        .mcp-fan-badge-icon{font-size:13px;filter:drop-shadow(0 0 4px rgba(245,158,11,0.6));}
        .mcp-fan-badge-count{font-size:14px;font-weight:800;color:#fde68a;letter-spacing:.01em;}
        .mcp-fan-badge-label{font-size:11px;font-weight:700;color:#fbbf24;text-transform:uppercase;letter-spacing:.06em;}
        .mcp-action-btns{display:flex;gap:10px;padding:0 18px 14px;}
        .mcp-btn-msg{flex:1;padding:12px;border-radius:11px;background:var(--mcp-card);border:1px solid var(--mcp-border);color:var(--mcp-text);font-size:13px;font-weight:700;font-family:inherit;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:7px;}
        .mcp-btn-msg:hover{border-color:rgba(108,99,255,.3);background:var(--mcp-card2);}
        .mcp-btn-msg:disabled{opacity:.5;cursor:not-allowed;}
        .mcp-btn-crush{flex:1;padding:12px;border-radius:11px;background:rgba(244,114,182,.08);border:1px solid rgba(244,114,182,.2);color:var(--mcp-rose);font-size:13px;font-weight:700;font-family:inherit;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:7px;}
        .mcp-btn-crush:hover{background:rgba(244,114,182,.15);}
        .mcp-btn-crush.active{background:rgba(244,114,182,.2);border-color:rgba(244,114,182,.4);}
        .mcp-btn-crush:disabled{opacity:.5;cursor:not-allowed;}
        .mcp-price-card{margin:0 18px 16px;background:linear-gradient(135deg,rgba(108,99,255,.1),rgba(155,89,245,.07));border:1px solid rgba(108,99,255,.2);border-radius:16px;padding:20px;position:relative;overflow:hidden;}
        .mcp-price-card::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,#6c63ff,#9b59f5,#2dd4bf);}
        .mcp-price-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;}
        .mcp-price-label{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#a89cff;}
        .mcp-price-badge-online{display:flex;align-items:center;gap:5px;background:rgba(34,197,94,.1);border:1px solid rgba(34,197,94,.2);border-radius:6px;padding:3px 9px;font-size:10px;font-weight:700;color:var(--mcp-success);}
        .mcp-price-amount{font-size:32px;font-weight:800;letter-spacing:-.03em;color:var(--mcp-text);margin-bottom:4px;display:flex;align-items:center;gap:8px;}
        .mcp-price-amount-suffix{font-size:15px;font-weight:600;color:var(--mcp-text2);}
        .mcp-price-sub{font-size:12px;color:var(--mcp-text3);margin-bottom:18px;}
        .mcp-trust-badge{display:flex;align-items:center;gap:7px;background:linear-gradient(135deg,rgba(45,212,191,.14),rgba(108,99,255,.1));border:1px solid rgba(45,212,191,.35);border-radius:10px;padding:8px 12px;margin-bottom:18px;position:relative;overflow:hidden;}
        .mcp-trust-badge::after{content:'';position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.12),transparent);animation:mcpShine 2.8s ease-in-out infinite;}
        @keyframes mcpShine{0%{left:-60%}60%{left:130%}100%{left:130%}}
        .mcp-trust-badge-icon{color:var(--mcp-success);flex-shrink:0;filter:drop-shadow(0 0 4px rgba(45,212,191,.5));}
        .mcp-trust-badge-text{font-size:12.5px;font-weight:700;color:#e8fffb;letter-spacing:.01em;}
        .mcp-price-perks{display:flex;flex-direction:column;gap:8px;}
        .mcp-perk{display:flex;align-items:center;gap:9px;font-size:12.5px;color:var(--mcp-text2);}
        .mcp-perk-dot{width:18px;height:18px;border-radius:50%;background:rgba(108,99,255,.12);border:1px solid rgba(108,99,255,.2);display:flex;align-items:center;justify-content:center;font-size:8px;color:#a89cff;flex-shrink:0;}
        .mcp-btn-rq-wrap{padding:0 18px 20px;}
        .mcp-btn-rq{width:100%;padding:16px;border-radius:14px;background:linear-gradient(135deg,#6c63ff,#9b59f5);border:none;color:white;font-size:15px;font-weight:800;font-family:inherit;cursor:pointer;letter-spacing:-.01em;display:flex;align-items:center;justify-content:center;gap:10px;box-shadow:0 6px 28px rgba(108,99,255,.4);transition:all .25s;}
        .mcp-btn-rq:disabled{opacity:.5;cursor:not-allowed;box-shadow:none;}
        .mcp-btn-rq:hover{transform:translateY(-2px);box-shadow:0 10px 36px rgba(108,99,255,.55);}
        .mcp-section{padding:0 18px;margin-bottom:24px;}
        .mcp-sec-title{font-size:11px;font-weight:700;color:var(--mcp-text);margin-bottom:14px;display:flex;align-items:center;gap:8px;letter-spacing:.08em;text-transform:uppercase;}
        .mcp-sec-title::before{content:'';display:block;width:14px;height:2px;background:var(--mcp-accent);border-radius:2px;}
        .mcp-details-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
        .mcp-di{background:var(--mcp-card);border:1px solid var(--mcp-border);border-radius:12px;padding:14px 15px;transition:border-color .2s;}
        .mcp-di:hover{border-color:rgba(108,99,255,.2);}
        .mcp-di.full{grid-column:span 2;}
        .mcp-dk{font-size:10px;font-weight:600;color:var(--mcp-text3);letter-spacing:.06em;text-transform:uppercase;margin-bottom:5px;}
        .mcp-dv{font-size:13.5px;font-weight:700;color:var(--mcp-text);line-height:1.4;}
        .mcp-days-wrap{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;}
        .mcp-day{height:38px;padding:0 12px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;letter-spacing:.03em;background:rgba(34,197,94,.07);border:1px solid rgba(34,197,94,.2);color:var(--mcp-success);}
        .mcp-hours-wrap{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;}
        .mcp-hour{padding:7px 12px;border-radius:8px;font-size:11.5px;font-weight:600;background:var(--mcp-bg3);border:1px solid var(--mcp-border2);color:var(--mcp-text2);font-family:inherit;}
        .mcp-about-text{font-size:13.5px;color:var(--mcp-text2);line-height:1.8;}
        .mcp-safety-card{margin:0 18px 24px;background:var(--mcp-card2);border:1px solid rgba(245,158,11,.15);border-radius:14px;overflow:hidden;}
        .mcp-safety-top{padding:14px 18px;border-bottom:1px solid rgba(245,158,11,.1);display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;color:#f59e0b;}
        .mcp-safety-body{padding:16px 18px;}
        .mcp-srule{display:flex;align-items:flex-start;gap:10px;margin-bottom:11px;font-size:12.5px;color:var(--mcp-text2);line-height:1.6;}
        .mcp-sbullet{width:20px;height:20px;border-radius:50%;flex-shrink:0;margin-top:1px;background:rgba(245,158,11,.1);border:1px solid rgba(245,158,11,.2);display:flex;align-items:center;justify-content:center;font-size:8px;color:#f59e0b;font-weight:700;}
        .mcp-sagree{margin-top:14px;padding-top:14px;border-top:1px solid var(--mcp-border2);font-size:11.5px;color:var(--mcp-text3);line-height:1.6;}
        .mcp-reviews-card{margin:0 18px 32px;background:var(--mcp-card);border:1px solid var(--mcp-border);border-radius:14px;padding:18px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;transition:border-color .2s;width:calc(100% - 36px);}
        .mcp-reviews-card:hover{border-color:rgba(108,99,255,.25);}
        .mcp-rev-left{display:flex;align-items:center;gap:14px;}
        .mcp-rev-star{font-size:30px;}
        .mcp-rev-n{font-size:20px;font-weight:800;letter-spacing:-.02em;}
        .mcp-rev-l{font-size:12px;color:var(--mcp-text3);font-weight:500;margin-top:2px;}
        .mcp-rev-arr{font-size:18px;color:var(--mcp-text3);}
        .mcp-follow-wrap{padding:0 18px 24px;}
        .mcp-spacer{height:48px;}
      `}</style>

      <div className="mcp-root">
        <ToastContainer position="top-center" theme="dark" />

        {/* VIP Celebration */}
        {showVipCelebration && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black bg-opacity-50 pointer-events-none">
            <div className="relative w-64 h-64 md:w-96 md:h-96">
              <Image src="/lion.gif" alt="VIP Celebration" fill className="object-contain" priority />
            </div>
          </div>
        )}

        {/* ── NAV ── */}
       <nav className="mcp-nav">
  <button className="mcp-nav-back" onClick={() => router.back()}>←</button>
  <a href="#" className="mcp-nav-logo">
    <div className="mcp-nav-logo-icon">M</div>
    <span className="mcp-nav-logo-name">mmeko</span>
  </a>
  <div className="mcp-nav-actions">
   {checkuser() && (
  <button className="mcp-nav-share" onClick={handleShare}>Share</button>
)}
{checkuser() && (
     <div style={{ position: "relative" }}>
        <button
          className="mcp-menu-dots"
          aria-label="Page options"
          onClick={(e) => { e.stopPropagation(); setcloseOption(prev => !prev); }}
        >
          <MoreVertical className="w-5 h-5" color="#c2d0e1" />
        </button>
        {closeOption && (
          <>
            <div className="mcp-menu-pop" onClick={(e) => e.stopPropagation()}>
              <button
                className="mcp-menu-item"
                onClick={() => {
                  if (Creator[0]) sessionStorage.setItem("mmeko_edit_page_id", Creator[0]);
                  navigate("/creators/editcreatorpage");
                  setcloseOption(false);
                }}
              >
                <span className="mcp-menu-ico" style={{ background: "rgba(108,99,255,.15)", color: "#a89cff" }}>
                  <Pencil className="w-4 h-4" />
                </span>
                <span>
                  <div className="mcp-menu-title">Edit page</div>
                  <div className="mcp-menu-sub">Update photos, rates and availability</div>
                </span>
              </button>

              <div className="mcp-menu-sep" />

              <button
                className="mcp-menu-item"
                onClick={() => { confirmDelete(); setcloseOption(false); }}
              >
                <span className="mcp-menu-ico" style={{ background: "rgba(244,63,94,.14)", color: "var(--mcp-rose)" }}>
                  <Trash2 className="w-4 h-4" />
                </span>
                <span>
                  <div className="mcp-menu-title" style={{ color: "var(--mcp-rose)" }}>Delete page</div>
                  <div className="mcp-menu-sub">Remove your page permanently</div>
                </span>
              </button>
            </div>
          </>
        )}
      </div>
        )}
  </div>
</nav>
        {/* ── CAROUSEL ── */}
        <div className="mcp-carousel-wrap">
          <div className="mcp-carousel-track" style={{ transform: `translateX(-${currentImageIndex * 100}%)` }}>
            {checkimg()}
          </div>
          {totalSlides > 1 && (
            <>
              <button className="mcp-c-arrow mcp-c-prev" onClick={() => setCurrentImageIndex((p) => (p === 0 ? totalSlides - 1 : p - 1))}>‹</button>
              <button className="mcp-c-arrow mcp-c-next" onClick={() => setCurrentImageIndex((p) => (p === totalSlides - 1 ? 0 : p + 1))}>›</button>
            </>
          )}
          <div className="mcp-c-counter">{currentImageIndex + 1} / {totalSlides}</div>
          <div className="mcp-c-dots">
            {Array.from({ length: totalSlides }, (_, i) => (
              <div key={i} className={`mcp-c-dot${i === currentImageIndex ? " active" : ""}`} onClick={() => setCurrentImageIndex(i)} />
            ))}
          </div>
        </div>

        {/* ── PROFILE HEADER ── */}
        <div className="mcp-profile-header">
          <div className="mcp-profile-top">
           <div className="mcp-profile-av">
{creator.userPhotolink ? (
  <img
    src={(() => {
      const original = String(creator.userPhotolink || "").trim();
      const isStorj = original.startsWith("https://gateway.storjshare.io/");
      if (isStorj) {
        const parts = original.split("/");
        const key = parts[parts.length - 1].split("?")[0];
        return `${API_BASE}/api/image/view?publicId=${encodeURIComponent(key)}&bucket=profile`;
      }
      return original;
    })()}
    alt={creator.name}
    style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }}
    onError={(e) => {
      (e.currentTarget as HTMLImageElement).style.display = "none";
      (e.currentTarget.nextSibling as HTMLElement).style.display = "flex";
    }}
  />
) : null}
  <span style={{ display: creator.userPhotolink ? "none" : "flex" }}>{avatarInitials}</span>
  {checkOnline() === "online" && <div className="mcp-av-online" />}
  {(() => {
    const isVip = vipStatus?.isVip || vipStatusFromCreator?.isVip;
    const vipEndDate = vipStatus?.vipEndDate || vipStatusFromCreator?.vipEndDate;
    return isVip === true && (
     <div style={{ position: "absolute", top: 0, right: 0, zIndex: 5 }}>
        <VIPBadge size="lg" isVip={isVip} vipEndDate={vipEndDate} />
      </div>
    );
  })()}
</div>
            <div className="mcp-profile-stats">
             <div
                className="mcp-pstat"
                onClick={() => { if (!userid) { toast.info("login to access this operation", { autoClose: 2000 }); return; } setShowViewsModal(true); }}
                style={{ cursor: "pointer" }}
              >
                <div className="mcp-pstat-n">{views + nonUserViews}</div>
                <div className="mcp-pstat-l">Views</div>
              </div>
              <div className="mcp-pstat">
                <div style={{ display: "flex", gap: 2 }}>{[...Array(5)].map((_, i) => <span key={i} style={{ fontSize: 12, color: "#f59e0b" }}>{i < Math.round(averageRating || 0) ? "★" : "☆"}</span>)}</div>
                <div className="mcp-pstat-l">Rating</div>
              </div>
              <div
                className="mcp-pstat"
                onClick={() => { if (!userid) { toast.info("login to access this operation", { autoClose: 2000 }); return; } Check_review(); }}
                style={{ cursor: "pointer" }}
              >
                <div className="mcp-pstat-n">{viewerLocked ? "🔒" : totalRatings < 1 ? "🌱" : totalRatings}</div>
                <div className="mcp-pstat-l">Reviews</div>
              </div>
            </div>
          </div>

          <div className="mcp-profile-name-row">
            <div className="mcp-profile-name">{creator.name?.split(" ")[0] || "Creator"}</div>
            {creator.verify && <div className="mcp-badge-v">✓ Verified</div>}
            {isFanDateCreator && <div className="mcp-badge-e">✦ Exclusive</div>}
          </div>
          {creator.username && (
  <div className="mcp-profile-handle">
    {String(creator.username).replace(/^@/, "")}
  </div>
)}
             <div className="mcp-profile-tagline">{getStatus(String(creator?.hosttype))} {creator.name?.split(" ")[0] || "creator"}</div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginTop: 10 }}>
         {fanCount > 0 && (
            <div className="mcp-fan-badge" style={{ marginTop: 0 }}>
              <span className="mcp-fan-badge-icon">🔥</span>
              <span className="mcp-fan-badge-count">
                {(() => {
                  const n = fanCount;
                  if (n >= 1000000) return `${(n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1)}M`;
                  if (n >= 1000) return `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}K`;
                  return String(n);
                })()}
              </span>
             <span className="mcp-fan-badge-label">{fanCount === 1 ? "Fan" : "Fans"}</span>
            </div>
          )}
          <ReputationTags creatorPageId={creatorPageId} token={token} onLockedResolved={setViewerLocked} loggedIn={!!userid} />
         </div>
        </div>

        {/* ── ACTION BUTTONS ── */}
        <div className="mcp-action-btns">
  <button
    className="mcp-btn-msg"
    onClick={() => {
      if (!Cantchat()) { toast.info("This action is meant for fans", { autoClose: 2000 }); return; }
      if (!userid) { toast.info("login to access this operation", { autoClose: 2000 }); return; }
      navigate(`/message/${creator.userid}`);
    }}
  >
    💬 Message
  </button>
 <button
    className={`mcp-btn-crush${removeCrush ? " active" : ""}`}
    disabled={dcb}
    onClick={() => {
      if (!Cantchat()) { toast.info("This action is meant for fans", { autoClose: 2000 }); return; }
      if (!userid) { toast.info("login to access this operation", { autoClose: 2000 }); return; }
      addTocrush();
      if (!removeCrush) setTimeout(() => navigate("/collections"), 1000);
    }}
  >
    {dcb ? "⏳ Processing..." : removeCrush ? "💖 Crushing" : `🎯 ${crush_text}`}
  </button>
</div>
      

        {/* ── PRICE CARD ── */}
        <div className="mcp-price-card">
          <div className="mcp-price-top">
            <div className="mcp-price-label">{creatorServiceTitle}</div>
            {checkOnline() === "online" && <div className="mcp-price-badge-online">🟢 Online Now</div>}
          </div>
          <div className="mcp-price-amount">
            <span
              className="rounded-full flex items-center justify-center shrink-0"
              style={{
                width: 32,
                height: 32,
                boxShadow: "0 4px 12px -4px rgba(245,196,81,0.5)",
              }}
            >
             <svg viewBox="0 0 24 24" width="32" height="32" xmlns="http://www.w3.org/2000/svg" style={{ filter: "drop-shadow(0 4px 8px rgba(245,196,81,0.4))" }}>
              <circle cx="12" cy="12" r="10" fill="#F5C451" />
              <circle cx="12" cy="12" r="10" fill="none" stroke="#B8860B" strokeWidth="1.2" />
              <circle cx="12" cy="12" r="7" fill="none" stroke="#B8860B" strokeWidth="0.8" opacity="0.45" />
              <path d="M12 7.3l1.1 2.6 2.7.3-2 1.8.5 2.7-2.3-1.4-2.3 1.4.5-2.7-2-1.8 2.7-.3L12 7.3z" fill="#B8860B" opacity="0.55" />
            </svg>
            </span>
          {creatorPriceValue} Gold
            <span className="mcp-price-amount-suffix">{` / ${isFanCallCreator ? "min" : isFanDateCreator ? "date" : "meet"}`}</span>
          </div>
         <div className="mcp-trust-badge">
            <ShieldCheck size={16} className="mcp-trust-badge-icon" />
            <span className="mcp-trust-badge-text">Your payment is protected</span>
          </div>
          <div className="mcp-price-perks">
            <div className="mcp-perk">
  <div className="mcp-perk-dot">✓</div>
{`Book ${creator.name?.split(" ")[0] || "them"} with confidence`}
</div>
 <div className="mcp-perk"><div className="mcp-perk-dot">✓</div>{isFanCallCreator ? creatorDurationText : "No manual screening"}</div>
            <div className="mcp-perk"><div className="mcp-perk-dot">✓</div>All communication on-platform</div>
          </div>
        </div>

        {/* ── REQUEST BUTTON ── */}
       <div className="mcp-btn-rq-wrap">
 <button
    className="mcp-btn-rq"
    onClick={() => {
      if (!Cantchat()) { toast.info("This action is meant for fans", { autoClose: 2000 }); return; }
     if (!userid) { toast.info("login to access this operation", { autoClose: 2000 }); return; }
     const have = parseFloat(profile.balance) || 0;
      const need = parseFloat(creator.price) || 0;
      if (have < need) { setGatePopup("gold"); return; }
      if (!isFanVerified) { setGatePopup("verify"); return; }
      setShowRequestDetails(true);
    }}
  >
    🎯 Request {creatorServiceTitle}
  </button>
</div>

        {/* ── FOLLOW STRIP ── */}
       <div className="mcp-follow-wrap">
  <FollowStrip creatorName={creator.name || "Creator"} creatorId={creator.hostid || ""} creatorUserId={creator.userid || ""} followingUser={creator.followingUser || false} checkuser={checkuser()} />
</div>

        {/* ── MEET DETAILS ── */}
        <div className="mcp-section">
          <div className="mcp-sec-title">{creatorDetailsTitle}</div>
          <div className="mcp-details-grid">
            <div className="mcp-di"><div className="mcp-dk">👤 Creator</div><div className="mcp-dv">{creator.name}</div></div>
            <div className="mcp-di">
  <div className="mcp-dk">📍 Country</div>
  <div className="mcp-dv">{creator.location?.split(",")[0]?.trim() || "Not specified"}</div>
</div>

<div className="mcp-di">
  <div className="mcp-dk">🏙️ State</div>
  <div className="mcp-dv">{creator.state || "Not specified"}</div>
</div>

<div className="mcp-di">
  <div className="mcp-dk">🏘️ City</div>
  <div className="mcp-dv">{creator.city || "Not specified"}</div>
</div>
           {!isFanCallCreator && <div className="mcp-di"><div className="mcp-dk">⏱️ Duration</div><div className="mcp-dv">{creatorDurationText}</div></div>}
            <div className="mcp-di"><div className="mcp-dk">⚧ Gender</div><div className="mcp-dv">{creator.gender || "Not specified"}</div></div>
            <div className="mcp-di"><div className="mcp-dk">✅ Status</div><div className="mcp-dv" style={{ color: creator.verify ? "var(--mcp-teal)" : "#f59e0b" }}>{creator.verify ? "✓ Verified Creator" : "Not verified"}</div></div>
            <div className="mcp-di full">
              <div className="mcp-dk">📅 Available Days</div>
              <div className="mcp-days-wrap">
                {availabilityDays.length > 0 ? availabilityDays.map((day) => <div key={day} className="mcp-day">{day}</div>) : <span style={{ fontSize: 13, color: "var(--mcp-text2)" }}>Not specified</span>}
              </div>
            </div>
            <div className="mcp-di full">
              <div className="mcp-dk">🕐 Available Hours</div>
              <div className="mcp-hours-wrap">
                {availabilityHours.length > 0 ? availabilityHours.map((time) => <span key={time} className="mcp-hour">{time}</span>) : <span style={{ fontSize: 13, color: "var(--mcp-text2)" }}>Not specified</span>}
              </div>
            </div>
          </div>
        </div>

        {/* ── SCHEDULED TOUR ── */}
{creator.tours && creator.tours.length > 0 && (
  <div className="mcp-section">
    <div className="mcp-sec-title">Scheduled Tour</div>
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {creator.tours.map((tour: any, i: number) => (
        <div key={i} className="mcp-di full">
          <div className="mcp-dv">
            📍 {[tour.city, tour.stateCode, tour.countryCode].filter(Boolean).join(", ")}. {formatTourDateRange(tour.startDate, tour.endDate)}
          </div>
        </div>
      ))}
    </div>
  </div>
)}

       {/* ── PREFERRED MEET-UP LOCATION (only if the creator added one) ── */}
        {!isFanCallCreator && creator.preferredLocation?.trim() && (
          <div className="mcp-section">
            <div className="mcp-sec-title">Preferred Meet-up Location</div>
            <div className="mcp-di full">
              <div className="mcp-dv">📍 {creator.preferredLocation.trim()}</div>
            </div>
          {creator.locationFixed ? (
              <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
                <span
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 5, flexShrink: 0,
                    padding: "4px 10px 4px 8px", borderRadius: 999,
                    background: "linear-gradient(135deg, rgba(108,99,255,.22), rgba(155,89,245,.16))",
                    border: "1px solid rgba(155,140,255,.4)",
                    boxShadow: "0 0 12px rgba(108,99,255,.18)",
                    fontSize: 10, fontWeight: 800, letterSpacing: ".08em",
                    textTransform: "uppercase", color: "#c4b5fd", lineHeight: 1,
                  }}
                >
                  <span style={{ fontSize: 11, lineHeight: 1 }}>🔒</span>
                  Fixed Location
                </span>
                <span style={{ fontSize: 11.5, color: "var(--mcp-text2)", lineHeight: 1.5 }}>
                  {creator.name?.split(" ")[0] || "The creator"} only accepts meetups at this location.
                </span>
              </div>
            ) : (
              <div style={{ fontSize: 11.5, color: "var(--mcp-text2)", marginTop: 8, lineHeight: 1.5 }}>
                You can pick a different location when you send your request.
              </div>
            )}
          </div>
        )}

        {/* ── EXCLUSIVE CONTENT ── */}
        {creator.exclusiveContentEnabled !== false && (
          <PublicExclusiveGrid
            creatorUserId={creator.userid || ""}
            viewerId={userid}
            token={token}
            isOwner={checkuser()}
          />
        )}

        {/* ── ABOUT ── */}
        <div className="mcp-section">
          <div className="mcp-sec-title">About {creator.name?.split(" ")[0] || "Creator"}</div>
          <div className="mcp-about-text">{creator.description || "No description yet."}</div>
        </div>

        {/* ── SAFETY ── */}
        {!isFanCallCreator && (
          <div className="mcp-safety-card">
            <div className="mcp-safety-top">⚠️ Safety Rules — Important</div>
            <div className="mcp-safety-body">
              <div className="mcp-srule"><div className="mcp-sbullet">1</div>All {creatorServiceTitle.toLowerCase()} sessions are limited to <strong style={{ color: "var(--mcp-text)" }}>{isFanDateCreator ? "1 hour." : "30 minutes."}</strong></div>
              <div className="mcp-srule"><div className="mcp-sbullet">2</div>{creatorServiceTitle} must happen in a <strong style={{ color: "var(--mcp-text)" }}>public place only</strong> — cafés, restaurants, or similar venues.</div>
              <div className="mcp-srule"><div className="mcp-sbullet">3</div>What happens after {isFanDateCreator ? "1 hour" : "30 minutes"} is <strong style={{ color: "var(--mcp-text)" }}>outside the platform&apos;s responsibility.</strong></div>
              <div className="mcp-sagree">{checkuser() ? "By creating this page you agree to follow these rules." : "By sending a request, you agree to follow these rules."}</div>
            </div>
          </div>
        )}

        {/* ── REVIEWS ── */}
        <button
          className="mcp-reviews-card"
          onClick={() => { if (!userid) { toast.info("login to access this operation", { autoClose: 2000 }); return; } Check_review(); }}
        >
          <div className="mcp-rev-left">
            <div className="mcp-rev-star">⭐</div>
            <div>
              <div className="mcp-rev-n">{totalRatings > 0 ? `${totalRatings} Reviews` : "Reviews"}</div>
              <div className="mcp-rev-l">See what fans are saying</div>
            </div>
          </div>
          <div className="mcp-rev-arr">›</div>
        </button>

        <div className="mcp-spacer" />

        {/* ── MODALS (unchanged logic) ── */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4" onClick={handleModalClick}>
            <button onClick={closeModal} className="absolute top-4 right-4 text-white text-3xl hover:text-gray-300 z-10">×</button>
            <Image src={selectedImage} alt="Fullscreen view" width={800} height={600} className="max-w-full max-h-full object-contain rounded-lg cursor-pointer" onClick={closeModal} />
          </div>
        )}

     {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={(e) => e.stopPropagation()}>
          <div className="w-full max-w-md overflow-hidden rounded-3xl border border-red-500/20 bg-[#0d1220] shadow-2xl">
            <div className="bg-gradient-to-b from-red-500/15 to-transparent px-6 pb-4 pt-6 text-center">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/15 text-2xl">⚠️</div>
              <h2 className="text-xl font-extrabold text-white">Delete your page?</h2>
              <p className="mt-1 text-sm text-slate-400">This is permanent and can&apos;t be undone.</p>
            </div>

            <div className="px-6 pb-2">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">You will lose</p>
              <ul className="space-y-2">
                {[
                  ["👁️", "All your page views"],
                  ["📩", "Any pending fan requests"],
                  ["🪙", "Any unclaimed gold"],
                ].map(([icon, text]) => (
                  <li key={text} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3.5 py-2.5 text-sm text-slate-200">
                    <span className="text-base">{icon}</span>
                    {text}
                  </li>
                ))}
              </ul>

              <div className="mt-4 rounded-xl border border-amber-400/25 bg-amber-400/10 p-3.5 text-[13px] leading-relaxed text-amber-200">
                📉 Your booking record (completed bookings, completion rate and response rate) may not carry over, so you could rank lower when you create a new page.
              </div>
            </div>

            <div className="flex gap-3 p-6">
              <button
                onClick={() => handleDeleteConfirm(false)}
                className="flex-1 rounded-xl border border-white/10 py-3 text-sm font-semibold text-slate-200 transition-colors hover:bg-white/[0.06]"
              >
                Keep my page
              </button>
              <button
                onClick={() => handleDeleteConfirm(true)}
                className="flex-1 rounded-xl bg-red-600 py-3 text-sm font-bold text-white transition-colors hover:bg-red-700"
              >
                Yes, delete
              </button>
            </div>
          </div>
        </div>
      )}

        {showViewsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 p-4" onClick={() => setShowViewsModal(false)}>
            <div
              style={{ background: "var(--mcp-card)", border: "1px solid var(--mcp-border)", borderRadius: 18, padding: 22, width: "100%", maxWidth: 360 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
                <h2 style={{ fontSize: 17, fontWeight: 800, color: "var(--mcp-text)" }}>Views breakdown</h2>
                <button onClick={() => setShowViewsModal(false)} style={{ background: "none", border: "none", color: "var(--mcp-text2)", fontSize: 22, cursor: "pointer", lineHeight: 1 }}>×</button>
              </div>

              <div style={{ background: "var(--mcp-bg3)", border: "1px solid var(--mcp-border)", borderRadius: 12, padding: "14px 16px", marginBottom: 14, textAlign: "center" }}>
                <div style={{ fontSize: 26, fontWeight: 800, color: "var(--mcp-text)" }}>{views + nonUserViews}</div>
                <div style={{ fontSize: 12, color: "var(--mcp-text2)", fontWeight: 600, marginTop: 2 }}>Total views</div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", background: "var(--mcp-bg3)", border: "1px solid var(--mcp-border)", borderRadius: 12 }}>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--mcp-text)" }}>User views</div>
                    <div style={{ fontSize: 11.5, color: "var(--mcp-teal)", fontWeight: 600, marginTop: 2 }}>Counts toward ranking</div>
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: "var(--mcp-text)" }}>{views}</div>
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", background: "var(--mcp-bg3)", border: "1px solid var(--mcp-border)", borderRadius: 12 }}>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--mcp-text)" }}>Non-user views</div>
                    <div style={{ fontSize: 11.5, color: "var(--mcp-text3)", fontWeight: 600, marginTop: 2 }}>Not counted toward ranking</div>
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: "var(--mcp-text)" }}>{nonUserViews}</div>
                </div>
              </div>

              <p style={{ fontSize: 12, color: "var(--mcp-text3)", lineHeight: 1.6 }}>
                Only visits from logged-in fans count toward ranking. This keeps rankings fair — visits from people who aren't signed in still show up here, they just don't move ranking.
              </p>
            </div>
          </div>
        )}

       {review_click && viewerLocked && (
          <div
            onClick={() => setreview_click(false)}
            style={{ position: "fixed", inset: 0, zIndex: 10050, background: "rgba(0,0,0,.65)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{ position: "relative", width: "100%", maxWidth: 360, borderRadius: 24, overflow: "hidden", background: "#0d1220", border: "1px solid rgba(255,255,255,.08)", boxShadow: "0 24px 60px rgba(0,0,0,.5)" }}
            >
              <div style={{ height: 3, background: "linear-gradient(90deg,#6c63ff,#9b59f5,#ec4899)" }} />
              <button
                onClick={() => setreview_click(false)}
                aria-label="Close"
                style={{ position: "absolute", top: 12, right: 12, width: 30, height: 30, borderRadius: 999, border: "none", background: "rgba(255,255,255,.07)", color: "#cbd5e1", cursor: "pointer", fontSize: 16, zIndex: 2 }}
              >
                ✕
              </button>
              <div style={{ padding: "28px 24px 26px", textAlign: "center" }}>
                <div style={{ fontSize: 34, marginBottom: 10 }}>🔒</div>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", color: "#94a3b8", marginBottom: 8 }}>Reviews</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#f1f5f9", marginBottom: 6 }}>Upgrade to VIP to access</div>
                <div style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.5, marginBottom: 20 }}>
                  Read what fans are saying about this creator.
                </div>
                <button
                  onClick={() => { setreview_click(false); router.push(vipPath); }}
                  style={{ width: "100%", padding: "13px 16px", borderRadius: 14, border: "none", cursor: "pointer", fontWeight: 800, fontSize: 14, color: "#fff", background: "linear-gradient(135deg,#f59e0b,#ec4899)" }}
                >
                  Upgrade to VIP
                </button>
              </div>
            </div>
          </div>
        )}

        {review_click && !viewerLocked && totalRatings < 1 && ratings_stats !== "loading" && (
          <div
            onClick={() => setreview_click(false)}
            style={{ position: "fixed", inset: 0, zIndex: 10050, background: "rgba(0,0,0,.65)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{ position: "relative", width: "100%", maxWidth: 360, borderRadius: 24, overflow: "hidden", background: "#0d1220", border: "1px solid rgba(255,255,255,.08)", boxShadow: "0 24px 60px rgba(0,0,0,.5)" }}
            >
              <div style={{ height: 3, background: "linear-gradient(90deg,#6c63ff,#9b59f5,#ec4899)" }} />
              <button
                onClick={() => setreview_click(false)}
                aria-label="Close"
                style={{ position: "absolute", top: 12, right: 12, width: 30, height: 30, borderRadius: 999, border: "none", background: "rgba(255,255,255,.07)", color: "#cbd5e1", cursor: "pointer", fontSize: 16, zIndex: 2 }}
              >
                ✕
              </button>
              <div style={{ padding: "28px 24px 26px", textAlign: "center" }}>
                <div style={{ fontSize: 34, marginBottom: 10 }}>🌱</div>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", color: "#94a3b8", marginBottom: 8 }}>Reviews</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: "#f1f5f9" }}>New to booking</div>
              </div>
            </div>
          </div>
        )}

        {review_click && !viewerLocked && (totalRatings > 0 || ratings_stats === "loading") && (
         <div className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/65 p-4 backdrop-blur-md" onClick={() => setreview_click(false)}>
            <div className="relative w-full max-w-md max-h-[80vh] overflow-hidden rounded-3xl border border-white/10 bg-[#0d1220] shadow-[0_24px_60px_rgba(0,0,0,.5)]" onClick={(e) => e.stopPropagation()}>
              <div className="h-[3px] bg-gradient-to-r from-[#6c63ff] via-[#9b59f5] to-[#ec4899]" />
              <div className="flex items-center justify-between px-6 pb-3 pt-5">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[.08em] text-slate-400">What fans say</p>
                  <h2 className="text-xl font-extrabold text-white">Reviews</h2>
                </div>
                <button onClick={() => setreview_click(false)} aria-label="Close" className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.07] transition-colors hover:bg-white/[0.12]">
                  <X className="h-4 w-4 text-slate-300" />
                </button>
              </div>
              <div className="px-5 pb-6 pt-2">
                {loading1 && <div className="flex flex-col items-center justify-center py-12"><PacmanLoader1 color={color1} loading={loading1} size={25} /><p className="text-white mt-4">Loading reviews...</p></div>}
                {!loading1 && <div className="max-h-[58vh] space-y-3 overflow-y-auto pr-1">{show_review()}</div>}
              </div>
            </div>
          </div>
        )}

        {requestclick && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-50 w-full h-full" onClick={() => setrequestclick(false)}>
            <div className="w-full h-full flex items-center justify-center p-4" onClick={(e) => e.stopPropagation()}>
              <Requestinfo setrequestclick={setrequestclick} amount={creator.price} setsuccess={setsuccess} type={creator.hosttype} />
            </div>
          </div>
        )}

        {success && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-50 w-full h-full" onClick={() => setsuccess(false)}>
            <div className="w-full h-full flex items-center justify-center p-4" onClick={(e) => e.stopPropagation()}>
              <Requestform setsuccess={setsuccess} price={Number(creator.price) || 0} toast={toast} creator_page_id={creator.hostid} type={creator.hosttype} setrequested={setrequested} creator={creator} />
            </div>
          </div>
        )}

        {requested && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-50 w-full h-full" onClick={() => setrequested(false)}>
            <div className="w-full h-full flex items-center justify-center p-4" onClick={(e) => e.stopPropagation()}>
              <Requestsuccess setrequested={setrequested} />
            </div>
          </div>
        )}

        {gatePopup && (
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onClick={() => setGatePopup(null)}
          >
            <div
              className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#161a2e] to-[#0b0d1a] p-6 text-center shadow-[0_30px_80px_-20px_rgba(108,99,255,0.6)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="pointer-events-none absolute -top-16 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-[#6c63ff]/30 blur-3xl" />

              {gatePopup === "gold" ? (() => {
                const have = parseFloat(profile.balance) || 0;
                const need = parseFloat(creator.price) || 0;
                const short = Math.max(need - have, 0);
                const isCall = creator.hosttype?.toLowerCase() === "fan call";
                return (
                  <div className="relative">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-yellow-400/10 ring-1 ring-yellow-400/30">
                      <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" fill="#facc15" stroke="#eab308" strokeWidth="1.5" />
                        <circle cx="12" cy="12" r="6.5" fill="none" stroke="#ca8a04" strokeWidth="1.2" />
                        <path d="M12 8.2l1.2 2.4 2.6.4-1.9 1.8.5 2.6L12 14.1l-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z" fill="#ca8a04" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-extrabold text-white">Not enough Gold</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                      {isCall
                        ? "A Fan Call needs at least 1 minute of Gold up front."
                        : "Top up your Gold to send this request."}
                    </p>

                    <div className="mt-5 divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[0.04] text-sm">
                      <div className="flex items-center justify-between px-4 py-3">
                        <span className="text-slate-400">Your balance</span>
                        <span className="font-bold text-white">{have.toLocaleString()} Gold</span>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3">
                        <span className="text-slate-400">{isCall ? "Minimum needed" : "Price"}</span>
                        <span className="font-bold text-white">{need.toLocaleString()} Gold</span>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3">
                        <span className="text-slate-400">You need</span>
                        <span className="font-extrabold text-yellow-300">{short.toLocaleString()} more</span>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-col gap-3">
                      <button
                        onClick={() => { setGatePopup(null); navigate("/buy-gold"); }}
                        className="w-full rounded-2xl py-3.5 text-sm font-extrabold text-white shadow-[0_14px_34px_-10px_rgba(108,99,255,0.7)]"
                        style={{ background: "linear-gradient(135deg,#6c63ff,#9b59f5)" }}
                      >
                        Buy Gold
                      </button>
                      <button
                        onClick={() => setGatePopup(null)}
                        className="w-full rounded-2xl border border-white/10 bg-white/5 py-3.5 text-sm font-bold text-slate-300"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                );
              })() : (
                <div className="relative">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#6c63ff]/15 text-3xl ring-1 ring-[#6c63ff]/30">
                    🛡️
                  </div>
                  <h3 className="text-xl font-extrabold text-white">Verify your account first</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    Most creators only accept requests from verified fans. Complete your ID and selfie check once, and it works for every creator on Mmeko.
                  </p>
                  <div className="mt-6 flex flex-col gap-3">
                    <button
                      onClick={goToFanVerification}
                      className="w-full rounded-2xl py-3.5 text-sm font-extrabold text-white shadow-[0_14px_34px_-10px_rgba(108,99,255,0.7)]"
                      style={{ background: "linear-gradient(135deg,#6c63ff,#9b59f5)" }}
                    >
                      Verify My Account
                    </button>
                    <button
                      onClick={() => setGatePopup(null)}
                      className="w-full rounded-2xl border border-white/10 bg-white/5 py-3.5 text-sm font-bold text-slate-300"
                    >
                      Not now
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {showRequestDetails && (
          <RequestDetailsForm onDone={handleRequestDetailsSubmit} onCancel={() => setShowRequestDetails(false)} creatorName={creator.name} creatorType={creator.hosttype} price={parseFloat(creator.price) || 0} creatorPhoto={creator.userPhotolink || ""} creatorActive={creator.active || false} userBalance={parseFloat(profile.balance) || 0} isFanVerified={isFanVerified} onInsufficientGold={() => navigate("/buy-gold")} preferredLocation={creator.preferredLocation || ""} locationFixed={creator.locationFixed === true} />
        )}

        {showSharePopup && (
 <div
  className="fixed inset-0 z-[300] flex items-end justify-center"
  style={{ background: "rgba(0,0,0,.65)", backdropFilter: "blur(6px)" }}
  onClick={() => {
    if (creator.hostid) {
      localStorage.setItem(`share_popup_dismissed_${creator.hostid}`, "true");
    }
    setShowSharePopup(false);
  }}
>
    <div
      className="w-full max-w-lg overflow-hidden"
      style={{ background: "#111824", borderRadius: "22px 22px 0 0", borderTop: "1px solid rgba(255,255,255,.08)", paddingBottom: 40 }}
      onClick={e => e.stopPropagation()}
    >
      {/* accent line */}
      <div style={{ height: 2, background: "linear-gradient(90deg,#6c63ff,#9b59f5,#2dd4bf)" }} />
      <div style={{ width: 36, height: 4, borderRadius: 2, background: "rgba(255,255,255,.12)", margin: "14px auto 0" }} />

      <div style={{ padding: "24px 22px 0" }}>
        {/* icon */}
        <div style={{ width: 60, height: 60, borderRadius: "50%", background: "linear-gradient(135deg,rgba(108,99,255,.2),rgba(155,89,245,.15))", border: "1px solid rgba(108,99,255,.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, marginBottom: 18 }}>🔗</div>

        <div style={{ fontSize: 19, fontWeight: 800, letterSpacing: "-.02em", marginBottom: 8 }}>Your page is live!</div>
        <div style={{ fontSize: 13.5, color: "#94a3b8", lineHeight: 1.7, marginBottom: 22 }}>
          Share your page link with fans so they can discover you and send booking requests. The more you share, <strong style={{ color: "#f1f5f9", fontWeight: 600 }}>the more requests you get.</strong>
        </div>

        {/* URL box */}
        <div style={{ display: "flex", background: "#0d1120", border: "1px solid rgba(108,99,255,.25)", borderRadius: 11, overflow: "hidden", marginBottom: 20 }}>
          <div style={{ flex: 1, padding: "12px 14px", fontSize: 12.5, color: "#94a3b8", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
  {typeof window !== "undefined" ? window.location.host : "mmeko.com"}/page/{String(creator.username || "").replace(/^@/, "")}
</div>
          <button
            onClick={async () => {
              await navigator.clipboard.writeText(
  `${window.location.origin}/page/${String(creator.username || "").replace(/^@/, "")}`
).catch(() => {});
              setUrlCopied(true);
              setTimeout(() => setUrlCopied(false), 2500);
            }}
            style={{ padding: "0 16px", minHeight: 46, background: urlCopied ? "rgba(34,197,94,.15)" : "rgba(108,99,255,.15)", border: "none", borderLeft: `1px solid ${urlCopied ? "rgba(34,197,94,.2)" : "rgba(108,99,255,.2)"}`, color: urlCopied ? "#22c55e" : "#a89cff", fontSize: 12, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0 }}
          >
            {urlCopied ? "✓ Copied!" : "📋 Copy"}
          </button>
        </div>

        {/* tip */}
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10, background: "rgba(108,99,255,.06)", border: "1px solid rgba(108,99,255,.12)", borderRadius: 10, padding: "12px 14px", marginBottom: 22 }}>
          <span style={{ fontSize: 14, flexShrink: 0, marginTop: 1 }}>💡</span>
          <div style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.6 }}>
            <strong style={{ color: "#a89cff", fontWeight: 600 }}>Pro tip:</strong> Post your link in your Instagram bio, TikTok profile, OnlyFans page or Tryst profile to reach your existing fans instantly.
          </div>
        </div>

        

        {/* actions */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <button
            onClick={async () => {
              const url = `${window.location.origin}/page/${String(creator.username || "").replace(/^@/, "")}`;
              if (navigator.share) await navigator.share({ title: `Book a meet with me on mmeko`, url });
              else { await navigator.clipboard.writeText(url).catch(() => {}); toast.success("Link copied!", { autoClose: 2000 }); }
            }}
            style={{ width: "100%", padding: 14, borderRadius: 12, background: "linear-gradient(135deg,#6c63ff,#9b59f5)", border: "none", color: "white", fontSize: 14, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 4px 20px rgba(108,99,255,.35)" }}
          >
            🔗 Share My Page
          </button>
          <button
  onClick={() => {
    // Permanently remember that this creator dismissed the popup
    if (creator.hostid) {
      localStorage.setItem(`share_popup_dismissed_${creator.hostid}`, "true");
    }
    setShowSharePopup(false);
  }}
  style={{ width: "100%", padding: 13, borderRadius: 12, background: "transparent", border: "1px solid rgba(255,255,255,.07)", color: "#94a3b8", fontSize: 14, fontWeight: 600, cursor: "pointer" }}
>
  OK, got it
</button>
        </div>
      </div>
    </div>
 </div>
)}

      {!userid && <LoginPromptBanner />}
      </div>
    </>
  );
}