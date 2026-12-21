/* eslint-disable @typescript-eslint/no-unused-vars */

/* eslint-disable @typescript-eslint/no-explicit-any */

"use client"

import React, { useEffect, useRef, useState } from "react";

import Skeleton, { SkeletonTheme } from "react-loading-skeleton";

import "react-loading-skeleton/dist/skeleton.css";

import ProfileRitualsTab from "@/components/ProfileRitualsTab";

import Tabs from "./Tabs";

import { useVipPath } from "@/hooks/useVipPath";

import DropdownMenu from "./DropDonMenu";

import ProfileTopNav from "./ProfileTopNav";

import { useParams, useRouter, usePathname } from "next/navigation";

import { useDispatch, useSelector } from "react-redux";

import { getprofile, getfollow, follow, unfollow, getAllUserRatings, getFanRatings } from "@/store/profile";

import { getViewingProfile, getViewingFollow, clearViewingProfile } from "@/store/viewingProfile";

import { checkVipStatus } from "@/store/vip";

import type { AppDispatch, RootState } from "@/store/store";

import { getImageSource } from "@/lib/imageUtils";

import { generateInitials } from "@/utils/generateInitials";

import { updateEdit } from "@/store/comprofile";

import { getSocket } from "@/lib/socket";

import { BiPencil } from "react-icons/bi";

import { MoreVertical, MoreHorizontal, BadgeCheck, Trash2 } from "lucide-react";

import axios from "axios";

import { Heart, MessageCircle, X, Plus, Upload, Lock, Sparkles, Film, ArrowUpRight } from "lucide-react";

import Image from "next/image";

import { URL as API_URL } from "@/api/config";

import PostActions from "@/components/home/PostActions";

import { useVideoAutoPlay } from "@/hooks/useVideoAutoPlayNew";

import { toast } from "react-toastify";

import Notifybuy from "./Notifybuy";

import { postlike } from "@/store/like";

import { getpostcomment, postcomment } from "@/store/comment";

import VIPBadge from "@/components/VIPBadge";

import { checkVipCelebration, markVipCelebrationViewed } from "@/api/vipCelebration";

import PostMediaCollage from "@/components/home/PostMediaCollage";

function FollowStatusIcon({ following }: { following?: boolean }) {
  return following ? (
    // Following state — person + green checkmark
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="9" cy="7" r="4" stroke="#22c55e" strokeWidth="1.8" />
      <path d="M1 21v-2a7 7 0 0114 0v2" stroke="#22c55e" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M16 11l2.5 2.5L23 9" stroke="#22c55e" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    // Not following — person + plus
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="1.8" />
      <path d="M1 21v-2a7 7 0 0114 0v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M19 8v6M16 11h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}



// Add the same constants from PostsCard

const PROD_BASE = process.env.NEXT_PUBLIC_API || ""; // fallback when local proxy is down



// Helper function to format numbers (e.g., 1000 -> 1K)

const formatNumber = (num: number): string => {

  if (!num) return '0';

  if (num < 1000) return num.toString();

  if (num < 1000000) return `${(num / 1000).toFixed(1)}K`;

  return `${(num / 1000000).toFixed(1)}M`;

};



// Utility function to format relative time (same as RemainingPosts and FirstPost)

const formatRelativeTime = (timestamp: string | number | Date): string => {

  try {

    const now = new Date();

    let time: Date;



    // Handle different timestamp formats

    if (typeof timestamp === 'number') {

      time = new Date(timestamp < 10000000000 ? timestamp * 1000 : timestamp);

    } else if (typeof timestamp === 'string') {

      if (/^\d+$/.test(timestamp)) {

        const numTimestamp = parseInt(timestamp, 10);

        time = new Date(numTimestamp < 10000000000 ? numTimestamp * 1000 : numTimestamp);

      } else {

        time = new Date(timestamp);

      }

    } else {

      time = new Date(timestamp);

    }



    if (isNaN(time.getTime())) {

      if (typeof timestamp === 'string') {

        const altTime = new Date(timestamp.replace(/[^\d]/g, ''));

        if (!isNaN(altTime.getTime())) {

          time = altTime;

        } else {

          return 'recently';

        }

      } else if (typeof timestamp === 'number') {

        if (timestamp > 1000000000000) {

          time = new Date(timestamp);

        } else if (timestamp > 1000000000) {

          time = new Date(timestamp * 1000);

        } else {

          return 'recently';

        }

      } else {

        return 'recently';

      }



      if (isNaN(time.getTime())) {

        return 'recently';

      }

    }



    const diffInSeconds = Math.floor((now.getTime() - time.getTime()) / 1000);



    if (diffInSeconds < 0) {

      const futureDiff = Math.abs(diffInSeconds);

      if (futureDiff < 3600) {

        return 'in a moment';

      } else if (futureDiff < 86400) {

        const hours = Math.floor(futureDiff / 3600);

        return `in ${hours}h`;

      } else if (futureDiff < 31536000) {

        const days = Math.floor(futureDiff / 86400);

        return `in ${days}d`;

      } else {

        return 'recently';

      }

    }



    if (diffInSeconds < 60) {

      return 'just now';

    }



    const diffInMinutes = Math.floor(diffInSeconds / 60);

    if (diffInMinutes < 60) {

      return `${diffInMinutes}m ago`;

    }



    const diffInHours = Math.floor(diffInMinutes / 60);

    if (diffInHours < 24) {

      return `${diffInHours}h ago`;

    }



    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInDays < 7) {

      return `${diffInDays}d ago`;

    }



    const diffInWeeks = Math.floor(diffInDays / 7);

    if (diffInWeeks < 4) {

      return `${diffInWeeks}w ago`;

    }



    const diffInMonths = Math.floor(diffInDays / 30);

    if (diffInMonths < 12) {

      return `${diffInMonths}mo ago`;

    }



    const diffInYears = Math.max(1, Math.floor(diffInDays / 365));

    return `${diffInYears}y ago`;

  } catch (error) {

    return 'recently';

  }

};



// const Months = [

//   "January",

//   "February",

//   "March",

//   "April",

//   "May",

//   "June",

//   "July",

//   "August",

//   "September",

//   "October",

//   "November",

//   "December",

// ];



export const Profile = ({ fallback }: { fallback?: React.ReactNode }) => {

  const params = useParams();

  const router = useRouter();
  const vipPath = useVipPath();



  const dispatch = useDispatch<AppDispatch>();

  // const fileRef = useRef<HTMLInputElement | null>(null);



  // State for user posts

  const [userPosts, setUserPosts] = useState<any[]>([]);

  const [isLoadingPosts, setIsLoadingPosts] = useState(false);
  const [isLoadingMorePosts, setIsLoadingMorePosts] = useState(false);
  const [postsPage, setPostsPage] = useState(1);
  const [postsHasMore, setPostsHasMore] = useState(false);
  const [postsTotal, setPostsTotal] = useState(0);
  const [isLoadingMoreExclusive, setIsLoadingMoreExclusive] = useState(false);
  const [exclusivePage, setExclusivePage] = useState(1);
  const [exclusiveHasMore, setExclusiveHasMore] = useState(false);
  const [exclusiveTotal, setExclusiveTotal] = useState(0);
  const [reviewsShown, setReviewsShown] = useState(20);
  const [ritualCount, setRitualCount] = useState(0);



  // State for exclusive posts

  const [exclusivePosts, setExclusivePosts] = useState<any[]>([]);

  const [isLoadingExclusivePosts, setIsLoadingExclusivePosts] = useState(false);

  const [selectedPost, setSelectedPost] = useState<any>(null);

  const [showPostModal, setShowPostModal] = useState(false);



  // State for exclusive post modal

  const [showExclusivePostModal, setShowExclusivePostModal] = useState(false);

  const [clickedExclusivePostId, setClickedExclusivePostId] = useState<string | null>(null);



  // State for editing exclusive post

  const [showEditExclusiveModal, setShowEditExclusiveModal] = useState(false);

  const [editingExclusivePost, setEditingExclusivePost] = useState<any>(null);

  const [editExclusiveContent, setEditExclusiveContent] = useState<string>("");

  const [editExclusivePrice, setEditExclusivePrice] = useState<string>("");

  const [editExclusiveFile, setEditExclusiveFile] = useState<File | null>(null);

  const [editExclusivePreview, setEditExclusivePreview] = useState<string | null>(null);

  const [isUpdatingExclusive, setIsUpdatingExclusive] = useState(false);

  const [avatarSrc, setAvatarSrc] = useState<string | undefined>(undefined);

  const [clickedPostId, setClickedPostId] = useState<string | null>(null);

  const [ritualTotalLikes, setRitualTotalLikes] = useState(0);

  // Get current user profile data (for side menu and current user info)

  const currentUserProfile = useSelector((s: RootState) => s.profile);



  // Get viewing profile data (for the profile being viewed)

  const viewingProfile = useSelector((s: RootState) => s.viewingProfile);



  // Get VIP status from Redux

  const vipStatus = useSelector((s: RootState) => s.vip.vipStatus);



  // Get ratings from Redux

  const { ratings, ratings_stats, totalRatings, averageRating, ratingCounts } = useSelector((s: RootState) => s.profile);
  const reviewsLocked = useSelector((s: RootState) => (s.profile as any).ratings_locked === true);



  // Get fan ratings from Redux

  const { fanRatings, fanRatings_stats, totalFanRatings, averageFanRating, fanRatingCounts } = useSelector((s: RootState) => s.profile);





  const [showProfilePictureModal, setShowProfilePictureModal] = useState(false);

  const [profilePostAspectRatios, setProfilePostAspectRatios] = useState<Record<string, number>>({});

const clampAspectRatio = (ratio: number) => {
  const MIN_RATIO = 4 / 5;
  const MAX_RATIO = 1.91;
  return Math.min(MAX_RATIO, Math.max(MIN_RATIO, ratio));
};



  // VIP status state for the profile owner (the user whose profile is being viewed)

  const [profileOwnerVipStatus, setProfileOwnerVipStatus] = useState<boolean>(false);



  // VIP celebration animation state

  const [showVipCelebration, setShowVipCelebration] = useState(false);




  // VIP celebration tracking state

  const [vipCelebrationShown, setVipCelebrationShown] = useState(false);

  const [celebrationChecked, setCelebrationChecked] = useState(false);



  // State for exclusive post purchase

  const [purchasedPostIds, setPurchasedPostIds] = useState<Set<string>>(new Set());

  const [showPurchaseModal, setShowPurchaseModal] = useState(false);

  const [purchasePost, setPurchasePost] = useState<any>(null);
  const [exclusiveLightboxPost, setExclusiveLightboxPost] = useState<any>(null);

  const [openGridMenuPostId, setOpenGridMenuPostId] = useState<string | null>(null);
const [deletingGridPostId, setDeletingGridPostId] = useState<string | null>(null);

  const [userBalance, setUserBalance] = useState<number>(0);

  const [isPurchasing, setIsPurchasing] = useState(false);

  const [isCheckingPurchase, setIsCheckingPurchase] = useState(false);


  // Slug from URL (username or user id for backward compatibility); usernames may include @ (e.g. @folashade)
  // Decode so %40 becomes @ (Next.js passes path segments encoded)
  const rawSlug = ((params as any)?.slug ?? (params as any)?.userid) as string;
  const slug = (() => { try { return rawSlug ? decodeURIComponent(rawSlug) : ""; } catch { return rawSlug || ""; } })();
  const slugNorm = (slug || "").replace(/^@+/, "");
  const isSlugObjectId = slug && /^[a-f0-9]{24}$/i.test(String(slug));
  const isViewingOwnProfileBySlug = isSlugObjectId
    ? slug === currentUserProfile.userId
    : Boolean((currentUserProfile.username || "").replace(/^@+/, "") && ((currentUserProfile.username || "").replace(/^@+/, "") === slugNorm));
  // Resolved viewing user id: from loaded profile state (viewing or own)
  const viewingUserId = (viewingProfile?.userId && viewingProfile.userId) ? viewingProfile.userId : (isViewingOwnProfileBySlug ? currentUserProfile.userId : "");

  // Determine which profile data to use: slug refers to current user, or loaded profile is current user
  const isViewingOwnProfile = isViewingOwnProfileBySlug || (viewingProfile?.userId && viewingProfile.userId === currentUserProfile.userId);
  const profileSlugForUrl = (isViewingOwnProfile ? currentUserProfile.username : viewingProfile?.username) || viewingUserId || slug;

 const profileData = isViewingOwnProfile ? currentUserProfile : viewingProfile;
const isFanVerified = isViewingOwnProfile
  ? !!(currentUserProfile as any)?.fan_verified
  : !!(viewingProfile as any)?.fan_verified;
const isCreatorPending = isViewingOwnProfile
  ? (currentUserProfile as any)?.Creator_Application_status === "pending"
  : (viewingProfile as any)?.Creator_Application_status === "pending";
const isFanPending = isViewingOwnProfile
  ? (currentUserProfile as any)?.fan_application_status === "pending"
  : (viewingProfile as any)?.fan_application_status === "pending";

  const {

    status,

    firstname,

    lastname,

    username,
    creator_verified,

  } = profileData;



  // Access properties that might not exist on both types

  const bio = (profileData as any).bio || "";
  const photolink = (profileData as any).photolink || "";





  const error = useSelector((s: RootState) => s.profile.error);

  const createdAt = useSelector((s: RootState) => (s as any).profile?.createdAt as string | undefined);

  const reduxUserId = useSelector((s: RootState) => s.register.userID);

  const reduxToken = useSelector((s: RootState) => s.register.accesstoken);



  // Get userid and token from localStorage if not in Redux

  const [localUserid, setLocalUserid] = React.useState("");

  const [localToken, setLocalToken] = React.useState("");



  const loggedInUserId = reduxUserId || localUserid;

  const token = reduxToken || localToken;

  const isSelf = Boolean(loggedInUserId && viewingUserId && loggedInUserId === viewingUserId);



  // Get all selectors unconditionally

  const currentProfileStatus = useSelector((state: RootState) => state.profile.status);

  const viewingProfileStatus = useSelector((state: RootState) => state.viewingProfile.status);

  const currentProfile = useSelector((state: RootState) => state.profile);

  const viewingProfileData = useSelector((state: RootState) => state.viewingProfile);

  const currentFollowData = useSelector((state: RootState) => state.profile.getfollow_data as any);

  const viewingFollowData = useSelector((state: RootState) => state.viewingProfile.getfollow_data as any);

  const currentFollowStats = useSelector((state: RootState) => state.profile.getfollow_stats);

  const viewingFollowStats = useSelector((state: RootState) => state.viewingProfile.getfollow_stats);

  // Use conditional logic to select the right data

  const getprofilebyidstats = isViewingOwnProfile ? currentProfileStatus : viewingProfileStatus;

  const profile = isViewingOwnProfile ? currentProfile : viewingProfileData;

  const getfollow_data = isViewingOwnProfile ? currentFollowData : viewingFollowData;

  const getfollow_stats = isViewingOwnProfile ? currentFollowStats : viewingFollowStats;



  const userid = useSelector((state: RootState) => state.register.userID);

  const pathname = usePathname();
  const { postuserid } = useParams();



  // Load userid and token from localStorage if not in Redux

  React.useEffect(() => {


    
    if (typeof window !== "undefined") {

      try {

        const raw = localStorage.getItem("login");

        if (raw) {

          const data = JSON.parse(raw);



          // Set user ID if not in Redux

          if (!reduxUserId && data?.userID) {

            setLocalUserid(data.userID);

          }



          // Set token if not in Redux

          if (!reduxToken && (data?.accesstoken || data?.refreshtoken)) {

            setLocalToken(data.accesstoken || data.refreshtoken);

          }

        }

      } catch (error) {

        console.error("[ProfilePage] Error retrieving data from localStorage:", error);

      }

    }

  }, [reduxUserId, reduxToken]);



  // Target user ID for profile data: when viewing another user, use only viewingUserId (never fall back to current user id)
  const targetUserId = isViewingOwnProfile
    ? (viewingUserId || userid || localUserid)
    : (viewingUserId || postuserid);



  // URL params and auth info ready

  const formatter = new Intl.NumberFormat("en-US");



  const [creator_portfolio_id, setcreator_portfolio_id] = useState<string[]>([]);

  const [isFollowing, setisFollowing] = useState(false);

  const [isProcessing, setIsProcessing] = useState(false);

  const fetchedCreatorsRef = useRef<Set<string>>(new Set());

  // Track the last fetched profile to prevent infinite loops

  const lastFetchedProfileRef = useRef<string | null>(null);

  const [showFanVerifiedModal, setShowFanVerifiedModal] = useState(false);



  useEffect(() => {
    lastFetchedProfileRef.current = null;
    dispatch(clearViewingProfile());
  }, [slug, dispatch]);



  // Check VIP status for the profile owner (the user whose profile is being viewed)

  useEffect(() => {

    if (viewingUserId) {

      dispatch(checkVipStatus(viewingUserId));

    }

  }, [viewingUserId, dispatch]);



  // Check if VIP celebration should be shown (database-based)

  const checkVipCelebrationStatus = React.useCallback(async (userId: string, viewerId: string) => {

    if (!userId || !viewerId || !token) return false;



    try {

      const response = await checkVipCelebration(userId, viewerId, token);

      return response.shouldShowCelebration;

    } catch (error) {

      console.error('Error checking VIP celebration status:', error);

      return false;

    }

  }, [token]);



  // Mark VIP celebration as viewed (database-based)

  const markVipCelebrationAsViewed = React.useCallback(async (userId: string, viewerId: string) => {

    if (!userId || !viewerId || !token) return;



    try {

      await markVipCelebrationViewed(userId, viewerId, token);

    } catch (error) {

      console.error('Error marking VIP celebration as viewed:', error);

    }

  }, [token]);



  // Update VIP status when Redux state changes

  useEffect(() => {

    setProfileOwnerVipStatus(vipStatus?.isVip || false);

  }, [vipStatus]);



  // Check VIP celebration status when VIP status is confirmed

  useEffect(() => {

    const checkCelebration = async () => {

      if (vipStatus?.isVip && status !== 'loading' && viewingUserId && loggedInUserId && !celebrationChecked) {

        setCelebrationChecked(true);



        try {

          const shouldShow = await checkVipCelebrationStatus(viewingUserId, loggedInUserId);



          if (shouldShow) {

            setShowVipCelebration(true);

            setVipCelebrationShown(true);



            // Mark as viewed in database

            await markVipCelebrationAsViewed(viewingUserId, loggedInUserId);



            // Hide the celebration after 5 seconds

            setTimeout(() => {

              setShowVipCelebration(false);

            }, 5000);

          }

        } catch (error) {

          console.error('Error checking VIP celebration:', error);

        }

      }

    };



    checkCelebration();

  }, [vipStatus, status, viewingUserId, loggedInUserId, celebrationChecked, checkVipCelebrationStatus, markVipCelebrationAsViewed]);

  useEffect(() => {
    // Fetch by slug (or own userId); do not require viewingUserId — it's empty until profile loads when viewing another user
    // Read token from Redux first, then fall back to localStorage
    const tokenFromRedux = (() => {

      try {
        return (window as any).__REDUX_TOKEN__ ?? undefined;
      } catch {
        return undefined;
      }

    })();



    const tokenFromRegister = ((): string | undefined => {

      try {

        const state = (dispatch as any).getState?.() as RootState | undefined;

        return state?.register?.accesstoken || state?.register?.refreshtoken || undefined;

      } catch {

        return undefined;

      }

    })();



    let token: string | undefined = tokenFromRegister || tokenFromRedux;

    if (!token) {

      try {

        const raw = localStorage.getItem("login");

        if (raw) {

          const saved = JSON.parse(raw);

          token = saved?.accesstoken || saved?.refreshtoken;

        }

      } catch { }

    }



    // Fetch profile (viewing profile is cleared when slug changes in a separate effect)
    if (isViewingOwnProfileBySlug && loggedInUserId) {
      const profileKey = `own-${loggedInUserId}-${pathname}`;
      if (lastFetchedProfileRef.current !== profileKey) {
        lastFetchedProfileRef.current = profileKey;
        dispatch(getprofile({ userid: loggedInUserId, token } as any));
      }
    } else if (slug) {
      const profileKey = `viewing-${slug}-${pathname}`;
      if (lastFetchedProfileRef.current !== profileKey) {
        lastFetchedProfileRef.current = profileKey;
        if (isSlugObjectId) {
          dispatch(getViewingProfile({ userid: String(slug), token: token || "" }));
        } else {
          dispatch(getViewingProfile({ username: String(slug), token: token || "" }));
        }
      }
    }
  }, [slug, isSlugObjectId, isViewingOwnProfileBySlug, dispatch, loggedInUserId, pathname]);



  // Cleanup effect to restore current user profile when navigating away

  // Viewing profile is cleared when slug changes (in the slug effect); do not clear on unmount
  // so that React Strict Mode double-mount does not wipe data after the first fetch completes.

  // Canonicalize URL: when user landed with id, show username in URL
  useEffect(() => {
    if (!slug || !isSlugObjectId || status !== "succeeded") return;
    const canonicalUsername = isViewingOwnProfile ? currentUserProfile.username : viewingProfile?.username;
    if (canonicalUsername && String(canonicalUsername).trim() && pathname === `/${slug}`) {
      router.replace(`/${canonicalUsername}`, { scroll: false });
    }
  }, [slug, isSlugObjectId, status, isViewingOwnProfile, currentUserProfile.username, viewingProfile?.username, pathname, router]);

  useEffect(() => {

    return () => {

      if (avatarSrc && avatarSrc.startsWith("blob:")) URL.revokeObjectURL(avatarSrc);

    };

  }, [avatarSrc]);



  // Ensure follow data is loaded for both current user and viewed user profiles

  useEffect(() => {

    if (targetUserId) {

      if (isViewingOwnProfile && token) {

        // For current user's own profile, use regular getfollow
        dispatch(getfollow({ userid: String(targetUserId), token }));

      } else if (!isViewingOwnProfile) {

        // For other user's profile, use viewing profile thunks
        dispatch(getViewingFollow({ userid: String(targetUserId), token: token || "" }));

      }

    }

  }, [targetUserId, token, isViewingOwnProfile, dispatch, loggedInUserId]);



  useEffect(() => {

    const profileStatus = isViewingOwnProfile ? currentUserProfile.status : viewingProfile.status;



    if (profileStatus === "succeeded") {



      // Fetch follower data for the profile we're viewing

      if (targetUserId) {

        if (isViewingOwnProfile && token) {

          dispatch(getfollow({ userid: String(targetUserId), token }));

        } else if (!isViewingOwnProfile) {

          dispatch(getViewingFollow({ userid: String(targetUserId), token: token || "" }));

          // Also fetch the current logged-in user's following list for star icon
          if (loggedInUserId && token) {
            dispatch(getfollow({ userid: String(loggedInUserId), token }));
          }

        }

      }



      cantfandc();

    }



    if (getprofilebyidstats === "failed") {

      // dispatch(comprofilechangeStatus("idle"));

    }

  }, [getprofilebyidstats, userid, postuserid, loggedInUserId, token, dispatch, isViewingOwnProfile, targetUserId]);



  // Get followers/following from API response - EXACTLY like following page

  const apiFollowers = React.useMemo(() => {

    return (getfollow_data?.followers as any[]) || [];

  }, [getfollow_data]);



  const apiFollowing = React.useMemo(() => {

    return (getfollow_data?.following as any[]) || [];

  }, [getfollow_data]);



  // Track stats data



  // Calculate follower/following counts and total likes

  const profileStats = React.useMemo(() => {

    // Try to get counts from API data first

    let followersCount = apiFollowers.length;

    let followingCount = apiFollowing.length;



    // Calculate total likes from all user posts

  const totalLikes = userPosts.reduce((sum, post) => {
  return sum + (post.totalLikes || post.likeCount || post.likes?.length || 0);
}, 0) + ritualTotalLikes; 



    // Fallback to profile data if API data is not available

    if (followersCount === 0 && profileData) {

      followersCount = (profileData as any).followers || 0;

    }

    if (followingCount === 0 && profileData) {

      followingCount = (profileData as any).following || 0;

    }



    return {

      followersCount,

      followingCount,

      totalLikes

    };

  }, [apiFollowers.length, apiFollowing.length, getfollow_data, isViewingOwnProfile, profileData, userPosts]);



  // Get current user's following list from Redux (EXACT same as following page)

  const followingList = useSelector((state: RootState) => {

    interface FollowData {

      following?: Array<{ id: string }>;

    }

    const followingData = state.profile.getfollow_data as FollowData;

    return followingData?.following?.map(u => u.id) || [];

  }, (left, right) => {

    // Custom equality check to prevent unnecessary re-renders

    if (left.length !== right.length) return false;

    return left.every((id, index) => id === right[index]);

  });



  // Check if logged-in user is following the profile being viewed (EXACT same as following page)

  useEffect(() => {

    if (loggedInUserId && targetUserId && targetUserId !== loggedInUserId) {

      // Use the same logic as following page

      if (followingList.includes(Array.isArray(targetUserId) ? targetUserId.join(',') : String(targetUserId))) {

        setisFollowing(true);

      } else {

        setisFollowing(false);

      }

    }

  }, [followingList, loggedInUserId, targetUserId]);



  // Setup socket for real-time follow/unfollow updates

  useEffect(() => {

    if (!loggedInUserId || !targetUserId) return;



    // Try to get socket connection

    const socket = getSocket();

    if (!socket) {

      // Fallback: poll for updates every 10 seconds if socket is not available

      const intervalId = setInterval(() => {

        if (loggedInUserId && token) {

          if (isViewingOwnProfile) {

            dispatch(getfollow({ userid: loggedInUserId, token }));

          } else {

            dispatch(getViewingFollow({ userid: String(targetUserId), token }));

          }

        }

      }, 10000);



      return () => clearInterval(intervalId);

    }



    // Listen for follow/unfollow events

    const handleFollowUpdate = (data: any) => {

      // Check if this update is relevant to the current profile

      if (data.target === targetUserId || data.actor === loggedInUserId) {

        // Refresh follow data

        if (loggedInUserId && token) {

          if (isViewingOwnProfile) {

            dispatch(getfollow({ userid: loggedInUserId, token }));

          } else {

            dispatch(getViewingFollow({ userid: String(targetUserId), token }));

          }

        }

      }

    };



    socket.on('follow_update', handleFollowUpdate);



    return () => {

      socket.off('follow_update', handleFollowUpdate);

    };

  }, [loggedInUserId, targetUserId, token, dispatch, isViewingOwnProfile]);







  // Fetch user posts - wrapped in useCallback to avoid dependency cycle

  const fetchUserPosts = React.useCallback(async (userId: string, page: number = 1) => {

    if (!userId) { // Removed token check to allow guest access

      return;

    }



    if (page === 1) setIsLoadingPosts(true); else setIsLoadingMorePosts(true);



    try {

      // Use the URL constant from config for backend requests
      // For guest access, we might not have a token. 
      // If the backend requires a token, we might need to handle 401s or use a public endpoint.
      // Assuming getalluserpost is public as per analysis.

      const headers: any = {
        'Content-Type': 'application/json',
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await axios.post(`${API_URL}/getalluserpost`,

        {

          userid: userId,

          sort: 'newest', // Request posts sorted by newest first
          page,
          limit: 20

        },

        {

          headers,

          timeout: 10000

        }

      );





      // Extract posts from response - handle different response formats

      let posts = [];



      if (response.data) {

        // Try different possible response structures

        if (Array.isArray(response.data)) {

          posts = response.data;

        } else if (response.data.posts && Array.isArray(response.data.posts)) {

          posts = response.data.posts;

        } else if (response.data.post && Array.isArray(response.data.post)) {

          posts = response.data.post;

        } else if (response.data.data && response.data.data.posts && Array.isArray(response.data.data.posts)) {

          posts = response.data.data.posts;

        }

      }



      // Fetch likes and comments for each post, just like in fetchposts function

      const postsWithLikesAndComments = await Promise.all(posts.map(async (post: any) => {

        try {

          // Get likes for this post

          const likeResponse = await axios.get(`${API_URL}/like`, {

            params: { postid: post._id || post.postid || post.id }

          });



          // Get comments for this post

          const commentResponse = await axios.put(`${API_URL}/getpostcomment`, {

            postid: post._id || post.postid || post.id

          });



          // Enrich comments with user information

          if (commentResponse.data && commentResponse.data.comment && Array.isArray(commentResponse.data.comment)) {

            const { enrichCommentsWithUserInfo } = await import('@/utils/enrichComments');

            const enrichedComments = await enrichCommentsWithUserInfo(commentResponse.data.comment);

            commentResponse.data.comment = enrichedComments;

          }



          const postData = { ...post };



          if (likeResponse.data.ok) {

            postData.likeCount = likeResponse.data.likeCount;

            postData.likedBy = likeResponse.data.likedBy;

          }



          if (commentResponse.data.ok) {

            const comments = commentResponse.data.comment || commentResponse.data.comments || [];

            postData.comments = comments;

            postData.commentCount = comments.length;

          }



          return postData;

        } catch (err) {

          // Handle error gracefully

          return {

            ...post,

            likeCount: post.likeCount || 0,

            likedBy: post.likedBy || [],

            comments: post.comments || [],

            commentCount: post.commentCount || post.comments?.length || 0

          };

        }

      }));



      // Use the posts with likes and comments instead of original posts

      posts = postsWithLikesAndComments;



      // Filter posts to ensure they belong to the specific user and count total likes

      const filteredPosts = posts.filter((post: any) => {

        // Check if post belongs to the user we're viewing

        const postUserId = post.userid || post.user?.userid || post.user?._id || post.userId;

        const belongsToUser = String(postUserId) === String(userId);



        if (belongsToUser) {

          // Get total likes for this post

          let totalLikes = 0;



          // Try different possible structures where likes might be stored

          if (Array.isArray(post.likes)) {

            totalLikes = post.likes.length;

          } else if (Array.isArray(post.like)) {

            totalLikes = post.like.length;

          } else if (typeof post.likeCount === 'number') {

            totalLikes = post.likeCount;

          }



          // Attach the total likes count to the post

          post.totalLikes = totalLikes;



        }



        return belongsToUser;

      });



      setUserPosts((prev: any[]) => (page > 1 ? [...prev, ...filteredPosts] : filteredPosts));
      setPostsPage(page);
      setPostsHasMore(!!response.data?.hasMore);
      setPostsTotal(Number(response.data?.total) || 0);



    } catch (error) {

      // Only use mock data for current user in development

      if (typeof window !== 'undefined' &&

        window.location.hostname === 'localhost' &&

        userId === loggedInUserId) {


      } else {

        setUserPosts([]);

      }

    } finally {

      setIsLoadingPosts(false);
      setIsLoadingMorePosts(false);

    }

  }, [token, loggedInUserId]);



  // Fetch exclusive posts

  // Check if user has purchased a post

  const checkPostPurchase = React.useCallback(async (postId: string) => {

    if (!loggedInUserId || !token || !postId) return false;



    try {

      setIsCheckingPurchase(true);

      const response = await axios.post(`${API_URL}/checkExclusivePostPurchase`, {

        userid: loggedInUserId,

        postid: postId,

      }, {

        headers: { Authorization: `Bearer ${token}` }

      });



      if (response.data?.ok && response.data?.purchased) {

        setPurchasedPostIds(prev => new Set([...prev, postId]));

        return true;

      }

      return false;

    } catch (error) {

      console.error("Error checking post purchase:", error);

      return false;

    } finally {

      setIsCheckingPurchase(false);

    }

  }, [loggedInUserId, token]);



  // Get user balance

  const fetchUserBalance = React.useCallback(async () => {

    if (!loggedInUserId || !token) return;



    try {

      const response = await axios.post(`${API_URL}/getprofilebyID`, {

        userid: loggedInUserId,

      }, {

        headers: { Authorization: `Bearer ${token}` }

      });



      if (response.data?.ok) {

        // Try user.balance first, then profile.balance, then coinBalance

        const balance = response.data?.user?.balance ||

          response.data?.profile?.balance ||

          response.data?.user?.coinBalance ||

          response.data?.profile?.coinBalance ||

          "0";

        setUserBalance(parseFloat(balance) || 0);

      }

    } catch (error) {

      console.error("Error fetching user balance:", error);

    }

  }, [loggedInUserId, token]);



  // Handle purchase

  const handlePurchasePost = React.useCallback(async (post: any, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }

    if (!loggedInUserId || !token) {
      toast.error("Please login to purchase exclusive content");
      return;
    }

    if (!post) return;



    const postId = post._id || post.postid || post.id;

    const postPrice = parseFloat(post.price) || 0;



    // Check balance first (don't await to prevent blocking UI)
    fetchUserBalance().then(() => {
      // Balance will be checked in the modal
    });

    // Show confirmation modal immediately
    setPurchasePost(post);

    setShowPurchaseModal(true);

  }, [loggedInUserId, token, fetchUserBalance]);


  const fetchExclusivePosts = React.useCallback(async (userId: string, page: number = 1) => {

    if (!userId) {

      console.log('[fetchExclusivePosts] Skipping - missing userId');

      return;

    }



    console.log('[fetchExclusivePosts] Fetching exclusive posts for userId:', userId);

    if (page === 1) setIsLoadingExclusivePosts(true); else setIsLoadingMoreExclusive(true);



    try {

      const headers: any = {
        'Content-Type': 'application/json',
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await axios.post(`${API_URL}/getallExclusivePosts`,

        { userid: userId, page, limit: 20 },

        {

          headers,

          timeout: 20000

        }

      );



      console.log('[fetchExclusivePosts] Response received:', {

        ok: response.data?.ok,

        postsCount: response.data?.posts?.length || 0,

        message: response.data?.message

      });



      let posts = [];

      if (response.data && response.data.ok) {

        posts = response.data.posts || [];

        console.log('[fetchExclusivePosts] Posts extracted:', posts.length);

      } else {

        console.warn('[fetchExclusivePosts] Response not OK:', response.data);

      }



      // Filter posts to ensure they belong to the specific user

      const filteredPosts = posts.filter((post: any) => {

        const postUserId = post.userid || post.user?.userid || post.user?._id || post.userId;

        return String(postUserId) === String(userId);

      });



      console.log('[fetchExclusivePosts] Filtered posts:', filteredPosts.length);

      setExclusivePosts((prev: any[]) => (page > 1 ? [...prev, ...filteredPosts] : filteredPosts));
      setExclusivePage(page);
      setExclusiveHasMore(!!response.data?.hasMore);
      setExclusiveTotal(Number(response.data?.total) || 0);


      // Check purchased status for all posts if user is logged in and not viewing own profile
      if (loggedInUserId && loggedInUserId !== userId && filteredPosts.length > 0) {
        console.log('[fetchExclusivePosts] Checking purchase status for', filteredPosts.length, 'posts');
        const purchaseChecks = filteredPosts.map(async (post: any) => {
          const postId = post._id || post.postid || post.id;
          if (postId) {
            try {
              const purchaseResponse = await axios.post(`${API_URL}/checkExclusivePostPurchase`, {
                userid: loggedInUserId,
                postid: postId,
              }, {
                headers: { Authorization: `Bearer ${token}` }
              });

              if (purchaseResponse.data?.ok && purchaseResponse.data?.purchased) {
                setPurchasedPostIds(prev => new Set([...prev, String(postId)]));
              }
            } catch (error) {
              console.error(`Error checking purchase for post ${postId}:`, error);
            }
          }
        });

        try {
          await Promise.all(purchaseChecks);
        } catch (e) {
          console.error("Error in purchase checks:", e);
        }
      }
    } catch (error: any) {

      console.error("[fetchExclusivePosts] Error fetching exclusive posts:", error);

      // Log detailed error information
      if (error.response) {
        console.error("[fetchExclusivePosts] Response error:", {
          status: error.response.status,
          statusText: error.response.statusText,
          data: error.response.data,
          url: error.config?.url,
          method: error.config?.method
        });
      } else if (error.request) {
        console.error("[fetchExclusivePosts] Request error - no response received from server");
        console.error("Request details:", {
          url: `${API_URL}/getallExclusivePosts`,
          method: 'POST',
          userId: userId
        });
      } else {
        console.error("[fetchExclusivePosts] Error setting up request:", error.message);
      }

      // Set empty array on error to prevent UI issues
      setExclusivePosts([]);

    } finally {

      setIsLoadingExclusivePosts(false);
      setIsLoadingMoreExclusive(false);

    }

  }, [token, loggedInUserId]);

  // Handle edit for an exclusive post from the grid's own 3-dot menu
  const handleEditExclusiveGridPost = React.useCallback((post: any) => {
    const postId = post._id || post.postid || post.id;
    setOpenGridMenuPostId(null);
    router.push(`/${profileSlugForUrl}/upload-exclusive?postId=${postId}`);
  }, [router, profileSlugForUrl]);

  // Handle delete for an exclusive post from the grid's own 3-dot menu
 const handleDeleteExclusiveGridPost = React.useCallback(async (post: any) => {
    const postId = post._id || post.postid || post.id;

    if (!postId || !token) {
      toast.error("Unable to delete post. Please log in and try again.");
      return;
    }

    let confirmed = false;
    try {
      confirmed = await new Promise<boolean>((resolve) => {
        toast.info(
          <div className="flex flex-col gap-3 bg-red-900 p-4 rounded-lg">
            <div className="text-white">
              Are you sure you want to delete this exclusive content? This action cannot be undone.
            </div>
            <div className="flex gap-2 justify-end">
              <button
                className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                onClick={() => { toast.dismiss(); resolve(true); }}
              >
                Delete
              </button>
              <button
                className="px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700 text-sm"
                onClick={() => { toast.dismiss(); resolve(false); }}
              >
                Cancel
              </button>
            </div>
          </div>,
          { position: "top-center", autoClose: false, closeOnClick: false, draggable: false, className: "toast-confirmation" }
        );
      });
    } catch (confirmError) {
      console.error("Error showing delete confirmation:", confirmError);
      toast.error("Something went wrong opening the confirmation dialog.");
      return;
    }

    if (!confirmed) return;

    setOpenGridMenuPostId(null);
    setDeletingGridPostId(String(postId));

    try {
      const response = await axios.patch(`${API_URL}/exclusive`, { id: postId }, {
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` }
      });

      if (response.data?.ok) {
        toast.success("Exclusive post deleted successfully!");
        setExclusivePosts((prev: any[]) => prev.filter((p) => {
          const pId = p._id || p.postid || p.id;
          return String(pId) !== String(postId);
        }));
        if (targetUserId) {
          setTimeout(() => { fetchExclusivePosts(String(targetUserId)); }, 500);
        }
      } else {
        toast.error(response.data?.message || "Failed to delete post");
      }
    } catch (error: any) {
      console.error("Error deleting exclusive post:", error);
      if (error.response) {
        toast.error(error.response.data?.message || error.response.statusText || "Failed to delete post");
      } else if (error.request) {
        toast.error("Network error. Please check your connection and try again.");
      } else {
        toast.error("Failed to delete post. Please try again.");
      }
    } finally {
      setDeletingGridPostId(null);
    }
  }, [token, targetUserId, fetchExclusivePosts]);


  // Confirm purchase

  const confirmPurchase = React.useCallback(async () => {

    if (!purchasePost || !loggedInUserId || !token || isPurchasing) return;



    const postId = purchasePost._id || purchasePost.postid || purchasePost.id;

    const postPrice = parseFloat(purchasePost.price) || 0;



    try {

      setIsPurchasing(true);



      const response = await axios.post(`${API_URL}/purchaseExclusivePost`, {

        userid: loggedInUserId,

        postid: postId,

      }, {

        headers: { Authorization: `Bearer ${token}` }

      });



      if (response.data?.ok) {

        // Mark as purchased

        setPurchasedPostIds(prev => new Set([...prev, postId]));

        // Update balance

        if (response.data?.newBalance !== undefined) {

          setUserBalance(response.data.newBalance);

        }

        // Close modal

        setShowPurchaseModal(false);

        setPurchasePost(null);

        toast.success("Content purchased successfully!");

        // Refresh exclusive posts

        fetchExclusivePosts(String(targetUserId));

      } else {

        toast.error(response.data?.message || "Purchase failed");

      }

    } catch (error: any) {

      console.error("Error purchasing post:", error);

      if (error.response?.data?.message === "Insufficient balance") {

        toast.error("Insufficient balance. Please buy more gold.");

        setShowPurchaseModal(false);

        setPurchasePost(null);

      } else {

        toast.error(error.response?.data?.message || "Failed to purchase post");

      }

    } finally {

      setIsPurchasing(false);

    }

  }, [purchasePost, loggedInUserId, token, isPurchasing, targetUserId, fetchExclusivePosts]);



  // Clear posts when switching users to prevent showing wrong posts

  useEffect(() => {

    setUserPosts([]);

    setExclusivePosts([]);

  }, [viewingUserId]);



  // Reset VIP celebration tracking when switching users

  useEffect(() => {

    setVipCelebrationShown(false);

    setShowVipCelebration(false);

    setCelebrationChecked(false);

  }, [viewingUserId]);



  // Fetch posts and reviews when profile is loaded - ONLY for the specific user being viewed

  // Fetch posts and reviews when profile is loaded - ONLY for the specific user being viewed

  useEffect(() => {

    if (targetUserId) {

      // Add a small delay to ensure other API calls complete first

      const timer = setTimeout(() => {

        fetchUserPosts(String(targetUserId));

        // Exclusive posts might require token? Let's assume it's like regular posts for now, 
        // but likely locked content won't be viewable. 
        // However, we want to show the LOCKED posts.
        fetchExclusivePosts(String(targetUserId));

        axios.get(`/api/proxy/api/creator-rituals/user/${targetUserId}?page=1&limit=1`)
  .then(res => {
    const rituals = res.data.rituals || [];
    setRitualCount(Number(res.data.total) || rituals.length);
    const totalRitualLikes = Number(res.data.totalLikes) || 0;
    setRitualTotalLikes(totalRitualLikes);
  })
  .catch(() => {
    setRitualCount(0);
    setRitualTotalLikes(0);
  });



        // Always fetch fan ratings (creator-to-fan) for all users
        dispatch(getFanRatings({ fanId: String(targetUserId), token: token || "" }));

      }, 500);



      return () => clearTimeout(timer);

    }

  }, [targetUserId, token, fetchUserPosts, fetchExclusivePosts, dispatch]);



  // Fetch user balance on mount

  useEffect(() => {

    if (loggedInUserId && token) {

      fetchUserBalance();

    }

  }, [loggedInUserId, token, fetchUserBalance]);



//   useEffect(() => {
//   if (loggedInUserId && token) {
//     axios.post(`${API_URL}/getprofilebyID`, 
//       { userid: loggedInUserId },
//       { headers: { Authorization: `Bearer ${token}` } }
//     ).then((res) => {
//       if (res.data?.ok) {
//         const user = res.data?.user || res.data?.profile || {};
//         setIsFanVerified(user.fan_verified === true);
//       }
//     }).catch(() => {});
//   }
// }, [loggedInUserId, token]);

  // Separate effect for creator ratings to avoid infinite loops

  useEffect(() => {

    if (targetUserId && profileData) {

      const creatorId = (profileData as any)?.creator_portfolio_id || targetUserId;



      // Fetch creator ratings (fan-to-creator) if this is a creator profile

      if ((

        (profileData as any).creator === true ||

        (profileData as any).creator_portfolio_id ||

        (profileData as any).creatorname ||

        (profileData as any).creator_verified === true

      )) {

        // Check if we've already fetched for this creator to prevent duplicate calls

        if (!fetchedCreatorsRef.current.has(creatorId + (token ? ":auth" : ":anon"))) {

          fetchedCreatorsRef.current.add(creatorId + (token ? ":auth" : ":anon"));

          dispatch(getAllUserRatings({ userId: creatorId, token: token || "" }));

        }

      }

    }

  }, [targetUserId, token, dispatch, profileData?.creator, profileData?.creator_portfolio_id, profileData?.creatorname, profileData?.creator_verified]);



  // Clear fetched creators ref when target user changes

  useEffect(() => {

    fetchedCreatorsRef.current.clear();

  }, [targetUserId]);



  // Handle follow/unfollow button click - EXACT same pattern as following page

  const onFollowClick = async () => {

    if (!targetUserId || isProcessing) {

      return;

    }



    // Get token from localStorage if not in Redux state (EXACT same as following page)

    let authToken = token;

    if (!authToken) {

      try {

        const loginData = localStorage.getItem('login');

        if (loginData) {

          const parsedData = JSON.parse(loginData);

          authToken = parsedData.accesstoken || parsedData.refreshtoken;

        }

      } catch (error) {

        console.error("[ProfilePage] Error retrieving token from localStorage:", error);

      }

    }



    if (!authToken) {

      toast.error("Please log in to follow/unfollow users");
      // Use router.push to redirect to login if desired, or just show toast
      // router.push('/auth/login');

      return;

    }



    setIsProcessing(true);



    try {

      // Perform follow/unfollow action (EXACT same as following page)

      if (isFollowing) {

        try {

          await dispatch(unfollow({

            userid: Array.isArray(targetUserId) ? targetUserId.join(',') : targetUserId,

            followerid: loggedInUserId,

            token: authToken

          })).unwrap();



          // Update local state

          setisFollowing(false);



          // Show success toast

          toast.success("Unfollowed successfully!");

        } catch (error: unknown) {

          // If the error is "not following this user", update the UI state

          const errorMessage = error instanceof Error ? error.message : String(error);

          if (errorMessage.includes("not following")) {

            setisFollowing(false);

          } else {

            throw error; // Re-throw for the outer catch

          }

        }

      } else {

        try {

          await dispatch(follow({

            userid: Array.isArray(targetUserId) ? targetUserId.join(',') : targetUserId,

            followerid: loggedInUserId,

            token: authToken

          })).unwrap();





          // Update local state

          setisFollowing(true);



          // Show success toast

          toast.success("Followed successfully!");

        } catch (error: unknown) {

          // Handle empty error objects or objects without message property

          let errorMessage = "";

          if (error instanceof Error) {

            errorMessage = error.message;

          } else if (typeof error === 'object' && error !== null) {

            // Try to extract message from response data if available

            const errorObj = error as Record<string, unknown>;

            errorMessage =

              (errorObj.message as string) ||

              ((errorObj.response as Record<string, unknown>)?.data as Record<string, unknown>)?.message as string ||

              JSON.stringify(error);

          } else {

            errorMessage = String(error);

          }



          // If the error is "already followed", update UI to show Following

          if (errorMessage.includes("already followed")) {

            setisFollowing(true);

            // Don't throw error - this is expected behavior

          } else {

            // For other errors, still assume following (safer approach)

            setisFollowing(true);

          }

        }

      }



      // Try to emit socket event to notify other users (EXACT same as following page)

      try {

        const socket = getSocket();

        if (socket && socket.connected) {

          socket.emit('follow_update', {

            actor: loggedInUserId,

            target: targetUserId,

            action: isFollowing ? 'unfollow' : 'follow'

          });

        }

      } catch {

        // Socket error - continue with normal flow

      }



      // Always refresh followers/following lists regardless of socket status (EXACT same as following page)

      dispatch(getfollow({ userid: loggedInUserId, token: authToken }));



    } catch (error: unknown) {

      // Handle empty error objects or objects without message property

      let errorMessage = "";

      if (error instanceof Error) {

        errorMessage = error.message;

      } else if (typeof error === 'object' && error !== null) {

        // Try to extract message from response data if available

        const errorObj = error as Record<string, unknown>;

        errorMessage =

          (errorObj.message as string) ||

          ((errorObj.response as Record<string, unknown>)?.data as Record<string, unknown>)?.message as string ||

          JSON.stringify(error);

      } else {

        errorMessage = String(error);

      }



      // For follow errors (which are most common), assume it's "already followed"

      if (!isFollowing || errorMessage.includes("already followed")) {

        setisFollowing(true);



        // Update DOM attributes to reflect the followed state

        const element = document.querySelector(`[data-userid="${targetUserId}"]`);

        if (element) {

          element.setAttribute('data-following', 'true');

        }

      } else if (errorMessage.includes("not following")) {

        setisFollowing(false);



        // Update DOM attributes to reflect the unfollowed state

        const element = document.querySelector(`[data-userid="${targetUserId}"]`);

        if (element) {

          element.setAttribute('data-following', 'false');

        }

      } else {

        // For other errors, show an alert

        alert("Failed to " + (isFollowing ? "unfollow" : "follow") + ". Please try again.");

      }

    } finally {

      setIsProcessing(false);

    }

  };



  const cantfandc = () => {

    if (loggedInUserId && viewingUserId) {

      setcreator_portfolio_id([viewingUserId, loggedInUserId]);

    }

  };



  // Function to get media source with fallbacks (same as in PostsCard)

  const getMediaSource = (post: any) => {

    // Infer post type: prefer explicit fields if present

    let postType: string = post?.posttype || post?.type || "text";

    if (!postType) {

      if (post?.postphoto || post?.image) postType = "image";

      else if (post?.postvideo || post?.video) postType = "video";

    }



    // Resolve media reference (cover more backend key variants) - same as PostsCard

    const mediaRef =

      post?.postphoto ||

      post?.postvideo ||

      post?.postlink ||

      post?.postFile ||

      post?.file ||

      post?.proxy_view ||

      post?.file_link ||

      post?.media ||

      post?.image ||

      post?.video ||

      post?.thumblink ||

      // support top-level identifiers

      post?.publicId ||

      post?.public_id ||

      post?.imageId ||

      post?.postfilepublicid ||

      post?.postfilelink ||

      "";



    const asString = typeof mediaRef === "string" ? mediaRef : (mediaRef?.publicId || mediaRef?.public_id || mediaRef?.url || "");

    const isHttpUrl = typeof asString === "string" && /^https?:\/\//i.test(asString);

    const isBlobUrl = typeof asString === "string" && /^blob:/i.test(asString);

    const isDataUrl = typeof asString === "string" && /^data:/i.test(asString);

    const isUrl = isHttpUrl || isBlobUrl || isDataUrl;



    // Use bucket detection for Storj URLs

    const imageSource = getImageSource(asString, 'post');

    let src = imageSource.src;

    // Poster/thumbnail for video (same as FirstPost/RemainingPosts) – show first while video loads

    const posterRef = post?.thumblink || post?.postphoto || post?.image || post?.thumbnail || "";

    const posterSource = posterRef ? getImageSource(typeof posterRef === "string" ? posterRef : (posterRef?.publicId || posterRef?.public_id || posterRef?.url || ""), 'post').src : "";

    // Video: use stream endpoint for range requests (same as FirstPost) – fetches faster

    if (postType === "video") {

      const videoFileKey = imageSource.key || (!isUrl ? asString : null);

      if (videoFileKey) {

        src = `${API_URL}/api/video/stream/${encodeURIComponent(videoFileKey)}`;

      }

    }

    // Fallback URLs: use video/stream for video so error fallbacks match

    const queryUrlPrimary = asString ? `${API_URL}/api/image/view?publicId=${encodeURIComponent(asString)}` : "";

    const pathUrlPrimary = asString ? `${API_URL}/${postType === "video" ? "api/video/stream" : "api/image/view"}/${encodeURIComponent(asString)}` : "";

    const queryUrlFallback = asString ? `${process.env.NEXT_PUBLIC_API || ""}/api/image/view?publicId=${encodeURIComponent(asString)}` : "";

    const pathUrlFallback = asString ? `${process.env.NEXT_PUBLIC_API || ""}/${postType === "video" ? "api/video/stream" : "api/image/view"}/${encodeURIComponent(asString)}` : "";

    return {

      src,

      postType,

      asString,

      queryUrlPrimary,

      pathUrlPrimary,

      queryUrlFallback,

      pathUrlFallback,

      posterSource

    };

  };



  // Post modal component

  //   const PostModal = () => {

  //     if (!selectedPost) return null;



  //     const { src, postType } = getMediaSource(selectedPost);



  //     return (

  //       <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4">

  //         <div className="bg-[#080b14] rounded-lg max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">

  //           {/* Header */}

  //           <div className="p-4 border-b border-gray-800 flex justify-between items-center">

  //             <div className="flex items-center gap-3">

  //               <div className="w-10 h-10 rounded-full bg-gray-700 overflow-hidden">

  //                 {selectedPost.user?.photolink ? (

  //                   <Image 

  //                     src={selectedPost.user.photolink} 

  //                     alt="Profile" 

  //                     width={40} 

  //                     height={40} 

  //                     className="object-cover w-full h-full"

  //                   />

  //                 ) : (

  //                   <div className="w-full h-full bg-gray-600 flex items-center justify-center text-gray-400">

  //                     {selectedPost.user?.firstname?.charAt(0) || '?'}

  //                   </div>

  //                 )}

  //               </div>

  //               <div>

  //                 <p className="font-medium">{selectedPost.user?.firstname} {selectedPost.user?.lastname}</p>

  //                 <p className="text-xs text-gray-400">{selectedPost.user?.username}</p>

  //               </div>

  //             </div>

  //             <button 

  //               onClick={() => setShowPostModal(false)}

  //               className="text-gray-400 hover:text-white"

  //             >

  //               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">

  //                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />

  //               </svg>

  //             </button>

  //           </div>



  //           {/* Content */}

  //           <div className="flex-1 overflow-auto">

  //             {/* Media display with proper fallbacks */}

  //             {postType === "image" && src && (

  //               <div className="relative aspect-square bg-black">

  //                 <img

  //                   src={src}

  //                   alt={selectedPost?.content || "post image"}

  //                   className="w-full h-full object-contain"

  //                   onError={(e) => {

  //                     const img = e.currentTarget as HTMLImageElement & { dataset: any };

  //                     const { pathUrlPrimary, queryUrlFallback, pathUrlFallback } = getMediaSource(selectedPost);



  //                     // First fallback: switch to path URL on same base

  //                     if (!img.dataset.fallback1 && pathUrlPrimary) {

  //                       img.dataset.fallback1 = "1";

  //                       img.src = pathUrlPrimary;

  //                       return;

  //                     }

  //                     // Second fallback: try query on PROD base

  //                     if (!img.dataset.fallback2 && queryUrlFallback) {

  //                       img.dataset.fallback2 = "1";

  //                       img.src = queryUrlFallback;

  //                       return;

  //                     }

  //                     // Final fallback: try path on PROD base

  //                     if (!img.dataset.fallback3 && pathUrlFallback) {

  //                       img.dataset.fallback3 = "1";

  //                       img.src = pathUrlFallback;

  //                     }

  //                   }}

  //                 />

  //               </div>

  //             )}



  //             {postType === "video" && src && (

  //               <div className="relative aspect-square bg-black">

  //                 <video

  //                   src={src}

  //                   controls

  //                   className="w-full h-full object-contain"

  //                   onError={(e) => {

  //                     const video = e.currentTarget as HTMLVideoElement & { dataset: any };

  //                     const { pathUrlPrimary, queryUrlFallback, pathUrlFallback } = getMediaSource(selectedPost);



  //                     // First fallback: switch to path URL on same base

  //                     if (!video.dataset.fallback1 && pathUrlPrimary) {

  //                       video.dataset.fallback1 = "1";

  //                       video.src = pathUrlPrimary;

  //                       video.load();

  //                       return;

  //                     }

  //                     // Second fallback: try query on PROD base

  //                     if (!video.dataset.fallback2 && queryUrlFallback) {

  //                       video.dataset.fallback2 = "1";

  //                       video.src = queryUrlFallback;

  //                       video.load();

  //                       return;

  //                     }

  //                     // Final fallback: try path on PROD base

  //                     if (!video.dataset.fallback3 && pathUrlFallback) {

  //                       video.dataset.fallback3 = "1";

  //                       video.src = pathUrlFallback;

  //                       video.load();

  //                     }

  //                   }}

  //                 />

  //               </div>

  //             )}



  //             {/* Post content */}

  //             <div className="p-4">

  //               <p className="mb-4">{selectedPost.content}</p>



  //               {/* Stats */}

  // {/* Use Post Action Here */}

  //               {/* <div className="flex items-center gap-4 text-sm text-gray-400">

  //                 <div className="flex items-center gap-1">

  //                   <Heart  className="w-4 h-4" />

  //                   <span>{formatNumber(selectedPost.totalLikes || selectedPost.likeCount || selectedPost.likes?.length || 0)}</span>

  //                 </div>

  //                 <div className="flex items-center gap-1">

  //                   <MessageCircle className="w-4 h-4" />

  //                   <span>{formatNumber(selectedPost.comments?.length || 0)} comments</span>

  //                 </div>

  //               </div> */}

  //             </div>

  //           </div>

  //         </div>

  //       </div>

  //     );

  //   };



  // Video Component for profile modal - using the same approach as FirstPost and RemainingPosts

  const VideoComponent = React.memo(function VideoComponent({ post, src, pathUrlPrimary, queryUrlFallback, pathUrlFallback, posterSource, isFirstVideo = false, className }: {

    post: any;

    src: string;

    pathUrlPrimary?: string;

    queryUrlFallback?: string;

    pathUrlFallback?: string;

    posterSource?: string;

    isFirstVideo?: boolean;

    className?: string;

  }) {

    // Use useVideoAutoPlay hook but disable auto-play for profile modal

    const { videoRef, isPlaying, isVisible, autoPlayBlocked, togglePlay, toggleMute, isMuted } = useVideoAutoPlay({

      autoPlay: false, // Disable auto-play for profile modal

      muted: true,

      loop: true,

      postId: post?._id || post?.postid || post?.id || `profile-post-${Math.random()}`

    });



    // State and ref for auto-hiding video controls (same as FirstPost/RemainingPosts)

    const [showControls, setShowControls] = React.useState(false);

    const [isVideoLoaded, setIsVideoLoaded] = React.useState(false);

    const controlsTimerRef = React.useRef<NodeJS.Timeout | null>(null);



    // Clear timeout when component unmounts

    React.useEffect(() => {

      // Show controls initially when the video loads (for profile modal)

      setShowControls(true);



      // Don't auto-hide controls initially since videos don't auto-play

      // Controls will hide after user interaction



      return () => {

        // Clean up all timeouts on unmount

        if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current);

      };

    }, []);



    return (

      <div className={`relative w-full rounded overflow-hidden bg-black ${className || 'h-[400px]'}`}>

        {/* Video skeleton - show only when no poster (same as FirstPost) */}

        {!isVideoLoaded && !posterSource && (

          <div className="absolute inset-0 w-full h-full bg-[#111624] animate-pulse flex items-center justify-center">

            <div className="w-16 h-16 bg-gray-600 rounded-full flex items-center justify-center">

              <svg className="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 24 24">

                <polygon points="5 3 19 12 5 21 5 3"></polygon>

              </svg>

            </div>

          </div>

        )}



        {/* Video with controls that auto-hide – show as soon as poster or video is ready */}

        <div

          className={`relative w-full h-full ${(isVideoLoaded || posterSource) ? 'opacity-100' : 'opacity-0 absolute top-0 left-0'} transition-opacity duration-300`}

          onMouseMove={() => {

            // Show controls and reset the timer when mouse moves

            setShowControls(true);

            if (controlsTimerRef.current) {

              clearTimeout(controlsTimerRef.current);

            }

            controlsTimerRef.current = setTimeout(() => {

              setShowControls(false);

            }, 3000);

          }}

          onClick={() => {

            // Show controls and toggle play when clicking

            setShowControls(true);

            togglePlay();

            if (controlsTimerRef.current) {

              clearTimeout(controlsTimerRef.current);

            }

            controlsTimerRef.current = setTimeout(() => {

              setShowControls(false);

            }, 3000);

          }}

        >

          <video

            ref={videoRef}

            src={src}

            muted

            loop

            playsInline

            preload="auto"

            poster={posterSource}

  className="w-full h-full object-contain rounded cursor-pointer"

            onLoadedData={(e) => {
              const video = e.currentTarget as HTMLVideoElement;
              // Check if video is actually loaded
              if (video.readyState >= 2) {
                setIsVideoLoaded(true);
              }
            }}
            onCanPlay={() => {
              setIsVideoLoaded(true);
            }}
            onLoadedMetadata={() => {
              setIsVideoLoaded(true);

            }}

            onError={(e) => {

              const video = e.currentTarget as HTMLVideoElement & { dataset: any };

              if (!video.dataset.fallback1 && pathUrlPrimary) {

                video.dataset.fallback1 = "1";

                video.src = pathUrlPrimary;

                video.load();

                return;

              }

              if (!video.dataset.fallback2 && queryUrlFallback) {

                video.dataset.fallback2 = "1";

                video.src = queryUrlFallback;

                video.load();

                return;

              }

              if (!video.dataset.fallback3 && pathUrlFallback) {

                video.dataset.fallback3 = "1";

                video.src = pathUrlFallback;

                video.load();

              }

            }}

          />



          {/* Volume Button - Shows only when showControls is true */}

          {showControls && (

            <div className="absolute bottom-3 right-3 z-10 transition-opacity duration-300 opacity-100">

              <button

                onClick={(e) => {

                  e.stopPropagation();

                  toggleMute();

                  // Reset auto-hide timer when interacting with controls

                  if (controlsTimerRef.current) {

                    clearTimeout(controlsTimerRef.current);

                  }

                  controlsTimerRef.current = setTimeout(() => {

                    setShowControls(false);

                  }, 3000);

                }}

                className="bg-black bg-opacity-70 rounded-full p-2.5 hover:bg-opacity-90 transition-all hover:scale-110"

                aria-label={isMuted ? "Unmute video" : "Mute video"}

              >

                {isMuted ? (

                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">

                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>

                    <line x1="23" y1="9" x2="17" y2="15"></line>

                    <line x1="17" y1="9" x2="23" y2="15"></line>

                  </svg>

                ) : (

                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">

                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>

                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>

                  </svg>

                )}

              </button>

            </div>

          )}



          {/* Center Play/Pause Button - Always show initially since videos don't auto-play */}

          {(showControls || autoPlayBlocked || !isPlaying) && (

            <div className="absolute inset-0 flex items-center justify-center transition-opacity duration-300 opacity-100">

              <div

                onClick={(e) => {

                  e.stopPropagation();

                  togglePlay();

                  // Reset auto-hide timer when interacting with controls

                  if (controlsTimerRef.current) {

                    clearTimeout(controlsTimerRef.current);

                  }

                  controlsTimerRef.current = setTimeout(() => {

                    setShowControls(false);

                  }, 3000);

                }}

                className={`bg-black bg-opacity-70 rounded-full p-5 hover:bg-opacity-90 hover:scale-110 cursor-pointer transition-all ${autoPlayBlocked ? 'animate-pulse' : ''

                  }`}

              >

                {isPlaying ? (

                  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">

                    <rect x="6" y="4" width="4" height="16"></rect>

                    <rect x="14" y="4" width="4" height="16"></rect>

                  </svg>

                ) : (

                  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">

                    <polygon points="5 3 19 12 5 21 5 3"></polygon>

                  </svg>

                )}

              </div>

              {autoPlayBlocked && (

                <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">



                </div>

              )}

            </div>

          )}

        </div>

      </div>

    );

  });



  // Post Modal component - Full screen modal showing all posts using RemainingPosts

  const PostModal = () => {

    // State for managing UI state for all posts in the modal

    const [modalUi, setModalUi] = React.useState<Record<string, any>>({});

    const scrollContainerRef = React.useRef<HTMLDivElement>(null);

    // State for full-screen image viewer

    const [fullScreenImage, setFullScreenImage] = React.useState<string | null>(null);



    // Handle Escape key to close full-screen image

    React.useEffect(() => {

      const handleEscape = (e: KeyboardEvent) => {

        if (e.key === 'Escape' && fullScreenImage) {

          setFullScreenImage(null);

        }

      };



      if (fullScreenImage) {

        window.addEventListener('keydown', handleEscape);

        // Prevent body scroll when full-screen image is open

        document.body.style.overflow = 'hidden';

      } else {

        document.body.style.overflow = '';

      }



      return () => {

        window.removeEventListener('keydown', handleEscape);

        document.body.style.overflow = '';

      };

    }, [fullScreenImage]);



    // Scroll to clicked post when modal opens

    React.useEffect(() => {

      if (clickedPostId && scrollContainerRef.current && showPostModal) {

        // Small delay to ensure DOM is ready

        const timer = setTimeout(() => {

          const postElement = scrollContainerRef.current?.querySelector(`[data-post-id="${clickedPostId}"]`);

          if (postElement) {

            // Scroll to the post with smooth behavior

            postElement.scrollIntoView({

              behavior: 'smooth',

              block: 'start',

              inline: 'nearest'

            });

          }

        }, 100);



        return () => clearTimeout(timer);

      }

    }, [clickedPostId, showPostModal]);



    // Reset clicked post ID and close full-screen image when modal closes

    React.useEffect(() => {

      if (!showPostModal) {

        setClickedPostId(null);

        setFullScreenImage(null);

      }

    }, [showPostModal]);



    if (!userPosts || userPosts.length === 0) return null;



    return (

      <div className="fixed inset-0 z-[100] bg-[#080b14]">

        {/* Header */}

        <div className="sticky top-0 z-10 bg-[#080b14] border-b border-gray-800 p-4 flex justify-between items-center">

          <div className="flex items-center gap-3">

            <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gray-700">

              {(() => {

                const profileImage = isViewingOwnProfile ? photolink : profileData?.photolink;

                const userName = isViewingOwnProfile ? `${firstname} ${lastname}`.trim() :

                  `${profileData?.firstname || ""} ${profileData?.lastname || ""}`.trim();

                const initials = userName.split(/\s+/).map(n => n[0]).join('').toUpperCase().slice(0, 2) || "?";



                if (profileImage && profileImage.trim() && profileImage !== "null" && profileImage !== "undefined") {

                  const imageSource = getImageSource(profileImage, 'profile');

                  return (

                    <Image

                      src={imageSource.src}

                      alt="Profile"

                      width={40}

                      height={40}

                      className="object-cover w-full h-full"

                    />

                  );

                }



                return (

                  <div className="w-full h-full bg-gray-600 flex items-center justify-center text-white text-sm font-semibold">

                    {initials}

                  </div>

                );

              })()}

            </div>

            <div>

              <h2 className="text-white font-semibold text-lg">

                {isViewingOwnProfile ? `${firstname} ${lastname}`.trim() :

                  `${profileData?.firstname || ""} ${profileData?.lastname || ""}`.trim()}

              </h2>

              <p className="text-gray-400 text-sm">

                {userPosts.length} {userPosts.length === 1 ? 'post' : 'posts'}

              </p>

            </div>

          </div>

          <button

            onClick={() => setShowPostModal(false)}

            className="text-gray-400 hover:text-white transition-colors p-2"

          >

            <X className="w-6 h-6" />

          </button>

        </div>



        {/* Posts Content */}

        <div ref={scrollContainerRef} className="h-[calc(100vh-80px)] overflow-y-auto">

          <div className="max-w-2xl mx-auto p-4 space-y-6">

            {userPosts.map((post, index) => {

              const { src, postType, pathUrlPrimary, queryUrlFallback, pathUrlFallback, posterSource } = getMediaSource(post);
              const mediaItemsArr = Array.isArray(post?.mediaItems) ? post.mediaItems.filter((m: any) => m && m.url) : [];



              // Extract post data for state management
              const postId = post._id || post.postid || post.id;
              const postAuthorId = post?.userid || post?.userId || post?.ownerid || post?.ownerId || post?.authorId || post?.createdBy;

              // Determine if user has liked this post
              const likeCount = Number(post?.likeCount || 0);
              const likedByArr = Array.isArray(post?.likedBy) ? post.likedBy : [];
              const idStr = (v: any) => (v == null ? undefined : String(v));
              const selfIdStr = idStr(loggedInUserId) || idStr(localUserid);
              const liked = !!(selfIdStr && likedByArr.includes(selfIdStr));

              // Determine if user is following this post's author
              const isFollowing = followingList.includes(
                Array.isArray(postAuthorId) ? postAuthorId.join(',') : String(postAuthorId)
              );

              // Get UI state with fallbacks to actual data
              const uiState = modalUi[postId] || {};
              const uiLiked = uiState.liked ?? liked;
              const uiLikeCount = uiState.likeCount ?? likeCount;
              const uiIsFollowing = uiState.isFollowing ?? isFollowing;
              const commentsArr: any[] = Array.isArray(post?.comments)
                ? post?.comments
                : Array.isArray(post?.comment)
                  ? post?.comment
                  : [];
              const uiComments = uiState.comments ?? commentsArr;
              const commentCount = commentsArr.length || Number(post?.commentCount || 0);
              const uiCommentCount = uiState.commentCount ?? commentCount;

              return (

                <div

                  key={post._id || post.postid || index}

                  data-post-id={post._id || post.postid || post.id}

                 className="mx-auto max-w-[30rem] w-full bg-[#111624] rounded-2xl p-3.5"
                >
                  {/* Post Header */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="relative">
                        <div className="size-8 rounded-full overflow-hidden bg-gray-700 flex-shrink-0">

                          {(() => {

                            const profileImage = isViewingOwnProfile ? photolink : profileData?.photolink;

                            const userName = isViewingOwnProfile ? `${firstname} ${lastname}`.trim() :

                              `${profileData?.firstname || ""} ${profileData?.lastname || ""}`.trim();

                            const initials = userName.split(/\s+/).map(n => n[0]).join('').toUpperCase().slice(0, 2) || "?";



                            if (profileImage && profileImage.trim() && profileImage !== "null" && profileImage !== "undefined") {

                              const imageSource = getImageSource(profileImage, 'profile');

                              return (

                                <Image

                                  src={imageSource.src}

                                  alt="Profile"

                                  width={40}

                                  height={40}

                                  className="object-cover w-full h-full"

                                />

                              );

                            }



                            return (

                              <div className="w-full h-full bg-gray-600 flex items-center justify-center text-white text-sm font-semibold">

                                {initials}

                              </div>

                            );

                          })()}

                        </div>

                        {/* VIP Badge for post author */}

                        {(() => {

                          // Check if current user (viewing own profile) is VIP

                          if (isViewingOwnProfile && vipStatus?.isVip) {

                          return <VIPBadge size="md" className="absolute -top-1.5 -right-1.5" isVip={vipStatus.isVip} vipEndDate={vipStatus.vipEndDate} />;

                          }



                          // Check if profile owner (being viewed) is VIP

                          if (!isViewingOwnProfile && profileOwnerVipStatus) {

                            return <VIPBadge size="md" className="absolute -top-1.5 -right-1.5" isVip={profileOwnerVipStatus} vipEndDate={vipStatus?.vipEndDate} />;

                          }



                          return null;

                        })()}

                      </div>
<div className="flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="font-semibold text-white flex items-center gap-1 text-[14.5px] leading-tight">
                            {isViewingOwnProfile ? firstname : profileData?.firstname || ""}
                            {/* Creator Verified Badge */}
                            {(() => {
                              const isVerified = (isViewingOwnProfile ? creator_verified : profileData?.creator_verified) || isFanVerified;
                              return isVerified && (
                                <BadgeCheck size={15} fill="white" className="text-black" />
                              );
                            })()}
                          </p>
                          <span className="text-gray-500 text-[13px]">
                            {isViewingOwnProfile ? username : profileData?.username || ""}
                          </span>
                          {post?.createdAt && (
                            <>
                              <span className="text-gray-600 text-[13px]">·</span>
                              <span className="text-gray-500 text-[13px]">
                                {(() => {
                                  const formatted = formatRelativeTime(post.createdAt);
                                  return formatted === 'Invalid time' || formatted === 'Unknown time' ? 'recently' : formatted;
                                })()}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>



               {/* Post Content */}
                  {post?.content && (
                    <div className="mb-2.5">
                      <p className="text-white text-[14.5px] leading-snug">{post.content}</p>
                    </div>
                  )}



                  {/* Post Media */}
                  {mediaItemsArr.length > 1 && (
                    <PostMediaCollage items={mediaItemsArr} />
                  )}
{mediaItemsArr.length <= 1 && postType === "image" && src && (
                    <div
                      className="w-full relative rounded-xl overflow-hidden bg-black"
                      style={{ aspectRatio: profilePostAspectRatios[post?._id || post?.postid || post?.id] ? clampAspectRatio(profilePostAspectRatios[post?._id || post?.postid || post?.id]) : 4 / 5 }}
                    >
                      <Image
                        src={src}
                        alt={post?.content || "post image"}

                        width={800}

                        height={400}

                        className="w-full h-full object-cover cursor-pointer hover:opacity-95 transition-opacity duration-200"

                        onLoad={(e) => {

                          const img = e.currentTarget as HTMLImageElement;

                          const pid = post?._id || post?.postid || post?.id;

                          if (img.naturalWidth && img.naturalHeight && pid) {

                            setProfilePostAspectRatios((prev) => ({ ...prev, [pid]: img.naturalWidth / img.naturalHeight }));

                          }

                        }}

                        onClick={() => {

                          // Get the full image source with fallbacks

                          const { pathUrlPrimary, queryUrlFallback, pathUrlFallback } = getMediaSource(post);

                          const imageSrc = src || pathUrlPrimary || queryUrlFallback || pathUrlFallback || '';

                          if (imageSrc) {

                            setFullScreenImage(imageSrc);

                          }

                        }}

                        onError={(e) => {

                          const img = e.currentTarget as HTMLImageElement & { dataset: any };

                          const { pathUrlPrimary, queryUrlFallback, pathUrlFallback } = getMediaSource(post);

                          if (!img.dataset.fallback1 && pathUrlPrimary) {

                            img.dataset.fallback1 = "1";

                            img.src = pathUrlPrimary;

                            return;

                          }

                          if (!img.dataset.fallback2 && queryUrlFallback) {

                            img.dataset.fallback2 = "1";

                            img.src = queryUrlFallback;

                            return;

                          }

                          if (!img.dataset.fallback3 && pathUrlFallback) {

                            img.dataset.fallback3 = "1";

                            img.src = pathUrlFallback;

                          }

                        }}

                      />

                    </div>

                  )}


{mediaItemsArr.length <= 1 && postType === "video" && src && (
  <VideoComponent

                      post={post}

                      src={src}

                      pathUrlPrimary={pathUrlPrimary}

                      queryUrlFallback={queryUrlFallback}

                      pathUrlFallback={pathUrlFallback}

                      posterSource={posterSource}

                    />

                  )}



                  {/* Post Actions */}

                <PostActions
                    className="mt-2.5 pt-1"

                    starred={uiIsFollowing}

                    liked={uiLiked}

                    likeCount={uiLikeCount}

                    commentCount={uiCommentCount}

                    post={post}

                    onStar={async () => {

                      if (!loggedInUserId || !postAuthorId || !token) {

                        toast.error("Please log in to follow users");

                        return;

                      }



                      const currentUiState = modalUi[postId] || {};

                      const currentlyFollowing = currentUiState.isFollowing ?? isFollowing;



                      // Optimistic UI update

                      setModalUi(prev => ({

                        ...prev,

                        [postId]: {

                          ...prev[postId],

                          isFollowing: !currentlyFollowing,

                        },

                      }));



                      try {

                        if (currentlyFollowing) {

                          await dispatch(unfollow({

                            userid: Array.isArray(postAuthorId) ? postAuthorId.join(',') : postAuthorId,

                            followerid: loggedInUserId,

                            token

                          })).unwrap();



                          toast.success("Unfollowed successfully!");

                        } else {

                          await dispatch(follow({

                            userid: Array.isArray(postAuthorId) ? postAuthorId.join(',') : postAuthorId,

                            followerid: loggedInUserId,

                            token

                          })).unwrap();



                          toast.success("Followed successfully!");

                        }



                        dispatch(getfollow({ userid: loggedInUserId, token }));



                      } catch {

                        // Revert optimistic update on error

                        setModalUi(prev => ({

                          ...prev,

                          [postId]: {

                            ...prev[postId],

                            isFollowing: currentlyFollowing,

                          },

                        }));



                        toast.error(`Failed to ${currentlyFollowing ? 'unfollow' : 'follow'}. Please try again.`);

                      }

                    }}

                    onLike={async () => {

                      const uid = String(loggedInUserId || localUserid || "");



                      if (!postId || !token) {

                        toast.error("Please login to like posts");

                        return;

                      }



                      const curr = modalUi[postId] || {};

                      const nextLiked = !(curr.liked ?? liked);

                      const currentCount = curr.likeCount ?? likeCount;



                      // Optimistic UI update

                      setModalUi(prev => ({

                        ...prev,

                        [postId]: {

                          ...curr,

                          liked: nextLiked,

                          likeCount: Math.max(0, currentCount + (nextLiked ? 1 : -1)),

                        },

                      }));



                      try {

                        await dispatch(postlike({

                          userid: uid,

                          postid: postId,

                          token: token

                        } as any)).unwrap();



                        toast.success(nextLiked ? "Post liked!" : "Post unliked!");



                      } catch (err) {

                        // Revert optimistic update on error

                        setModalUi(prev => ({

                          ...prev,

                          [postId]: {

                            ...prev[postId],

                            liked: !nextLiked,

                            likeCount: currentCount,

                          },

                        }));



                        toast.error("Failed to update like. Please try again.");

                      }

                    }}

                    onComment={() => {

                      const currentUiState = modalUi[postId] || {};

                      const isCurrentlyOpen = currentUiState.open;



                      setModalUi(prev => ({

                        ...prev,

                        [postId]: { ...(prev[postId] || {}), open: !isCurrentlyOpen }

                      }));



                      // Fetch comments if not already loaded

                      const curr = modalUi[postId];

                      if (curr && Array.isArray(curr.comments) && curr.comments.length > 0) {

                        return;

                      }



                      const shouldFetch = !(curr && Array.isArray(curr.comments));



                      if (shouldFetch) {

                        setModalUi(prev => ({

                          ...prev,

                          [postId]: { ...(prev[postId] || {}), loadingComments: true }

                        }));



                        dispatch(getpostcomment({ postid: postId } as any)).unwrap()

                          .then((res: any) => {

                            const arr = (res && (res.comment || res.comments)) || [];



                            setModalUi(prev => ({

                              ...prev,

                              [postId]: {

                                ...(prev[postId] || {}),

                                comments: arr,

                                loadingComments: false,

                                commentCount: arr.length,

                              }

                            }));

                          })

                          .catch((error: any) => {

                            console.error('💬 Comments fetch error:', error);

                            setModalUi(prev => ({

                              ...prev,

                              [postId]: { ...(prev[postId] || {}), loadingComments: false }

                            }));

                          });

                      }

                    }}

                  />



                  {/* Comments Section */}

                  {modalUi[postId]?.open && (

                    <div className="mt-2 border-t border-gray-700 pt-2">

                      {modalUi[postId]?.loadingComments ? (

                        <p className="text-sm text-gray-400">Loading comments…</p>

                      ) : (

                        <div className="space-y-2">

                          {uiComments && uiComments.length > 0 ? (

                            uiComments.map((c: any, i: number) => (

                              <div key={i} className="text-sm text-gray-200 flex items-start gap-2 relative">

                                <div className="relative flex-shrink-0 w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-xs overflow-hidden">

                                  {(() => {

                                    const profileImage = c?.commentuserphoto || c?.photo || c?.photolink || c?.photoLink || c?.profileImage || c?.avatar || c?.image;



                                    if (profileImage && profileImage.trim() && profileImage !== 'null' && profileImage !== 'undefined') {

                                      const imageSource = getImageSource(profileImage, 'profile');

                                      return (

                                        <Image

                                          src={imageSource.src}

                                          alt="Profile picture"

                                          width={32}

                                          height={32}

                                          className="object-cover w-full h-full rounded-full"

                                        />

                                      );

                                    }



                                    return (

                                      <div className="w-full h-full rounded-full bg-gray-600 flex items-center justify-center text-xs text-white font-medium">

                                        {(() => {

                                          if (c?.initials) return c.initials;

                                          const firstName = c?.firstname || '';

                                          const lastName = c?.lastname || '';

                                          if (firstName || lastName) {

                                            const nameParts = [firstName, lastName].filter(Boolean);

                                            return nameParts.map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

                                          }

                                          return (c?.commentusername || c?.username || 'U').charAt(0).toUpperCase();

                                        })()}

                                      </div>

                                    );

                                  })()}

                                </div>



                                {/* VIP Badge for commenter */}

                                {(() => {

                                  const isVipActive = c?.isVip && c?.vipEndDate && new Date(c.vipEndDate) > new Date();

                                  return isVipActive && (

                                    <VIPBadge size="md" className="absolute -top-2 left-4 z-10" isVip={c.isVip} vipEndDate={c.vipEndDate} />

                                  );

                                })()}



                                <div className="flex-1">

                                  <div className="flex items-center justify-between">

                                    <span className="font-medium text-gray-300 flex items-center gap-1">

                                      {(() => {

                                        const combinedName = [c?.firstname, c?.lastname].filter(Boolean).join(" ");

                                        return combinedName ||

                                          c?.commentusername ||

                                          c?.fullname ||

                                          c?.fullName ||

                                          c?.name ||

                                          c?.username ||

                                          c?.author ||

                                          'User';

                                      })()}

                                      {/* Creator Verified Badge for commenter */}

                                      {(() => {

                                        const isVerified = c?.isVerified || c?.creator_verified || c?.fan_verified;

                                        return isVerified && (

                                          <BadgeCheck size={15} fill="#6c63ff" className="text-white inline ml-1 align-text-bottom" />

                                        );

                                      })()}

                                    </span>

                                    <span className="text-xs text-gray-500">

                                      {formatRelativeTime(c?.commenttime || c?.createdAt || Date.now())}

                                    </span>

                                  </div>

                                  <div className="text-gray-200 mt-1">

                                    {c?.content || c?.comment || String(c)}

                                  </div>

                                </div>

                              </div>

                            ))

                          ) : (

                            <p className="text-sm text-gray-500">No comments yet.</p>

                          )}

                          <div className="flex items-center gap-2 pt-1">

                            <input

                              value={modalUi[postId]?.input || ""}

                              onChange={(e) => {

                                const v = e.target.value;

                                setModalUi(prev => ({

                                  ...prev,

                                  [postId]: { ...(prev[postId] || {}), input: v },

                                }));

                              }}

                              placeholder="Write a comment…"

                              className="flex-1 bg-[#080b14] border border-gray-700 rounded px-3 py-2 text-sm outline-none focus:border-gray-500"

                            />

                            <button

                              disabled={!modalUi[postId]?.input?.trim() || modalUi[postId]?.sending}

                              onClick={() => {

                                const text = (modalUi[postId]?.input || '').trim();

                                if (!text) return;



                                // Optimistic comment add

                                setModalUi(prev => ({

                                  ...prev,

                                  [postId]: {

                                    ...(prev[postId] || {}),

                                    input: "",

                                    sending: true,

                                    comments: [

                                      ...((prev[postId]?.comments as any[]) || []),

                                      {

                                        content: text,

                                        comment: text,

                                        // Use current logged-in user's info, not profile owner's

                                        username: `${currentUserProfile.firstname} ${currentUserProfile.lastname}`.trim() || currentUserProfile.username || 'you',

                                        commentusername: `${currentUserProfile.firstname} ${currentUserProfile.lastname}`.trim() || currentUserProfile.username || 'you',

                                        firstname: currentUserProfile.firstname || '',

                                        lastname: currentUserProfile.lastname || '',

                                        commentuserphoto: currentUserProfile.photolink || '',

                                        photolink: currentUserProfile.photolink || '',

                                        initials: generateInitials(currentUserProfile.firstname, currentUserProfile.lastname, currentUserProfile.username),

                                        isVip: vipStatus?.isVip || false,

                                        vipEndDate: vipStatus?.vipEndDate || null,

                                        isVerified: !!(currentUserProfile.creator_verified || (currentUserProfile as any).fan_verified),

                                        creator_verified: currentUserProfile.creator_verified || false,

                                        createdAt: new Date().toISOString(),

                                        commenttime: Date.now(),

                                        temp: true,

                                      },

                                    ],

                                    commentCount: ((prev[postId]?.comments as any[]) || []).length + 1,

                                  },

                                }));



                                const uid = String(loggedInUserId || localUserid || "");

                                if (uid && postId && token) {

                                  dispatch(postcomment({ userid: uid, postid: postId, content: text, token: token } as any)).unwrap()

                                    .then(() => {

                                      dispatch(getpostcomment({ postid: postId } as any)).unwrap()

                                        .then((commentRes: any) => {

                                          const serverComments = (commentRes && (commentRes.comment || commentRes.comments)) || [];

                                          setModalUi(prev => ({

                                            ...prev,

                                            [postId]: {

                                              ...(prev[postId] || {}),

                                              sending: false,

                                              comments: serverComments,

                                              commentCount: serverComments.length,

                                            },

                                          }));

                                        })

                                        .catch(() => {

                                          setModalUi(prev => ({

                                            ...prev,

                                            [postId]: { ...(prev[postId] || {}), sending: false },

                                          }));

                                        });

                                    })

                                    .catch(() => {

                                      setModalUi(prev => ({

                                        ...prev,

                                        [postId]: { ...(prev[postId] || {}), sending: false },

                                      }));

                                    });

                                } else {

                                  setModalUi(prev => ({

                                    ...prev,

                                    [postId]: { ...(prev[postId] || {}), sending: false },

                                  }));

                                }

                              }}

                              className="px-3 py-2 text-sm bg-gray-700 hover:bg-gray-600 rounded disabled:opacity-50"

                            >

                              Send

                            </button>

                          </div>

                        </div>

                      )}

                    </div>

                  )}

                </div>

              );

            })}

          </div>

        </div>



        {/* Full-Screen Image Viewer */}

        {fullScreenImage && (

          <div

            className="fixed inset-0 z-[10000] bg-black bg-opacity-95 flex items-center justify-center p-4"

            onClick={() => setFullScreenImage(null)}

            style={{ zIndex: 10000 }}

          >

            {/* Close Button - Top Right */}

            <button

              onClick={(e) => {

                e.stopPropagation();

                setFullScreenImage(null);

              }}

              className="absolute top-4 right-4 z-10 p-3 bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full text-white transition-all duration-200 hover:scale-110"

              aria-label="Close full screen image"

            >

              <X className="w-6 h-6" />

            </button>



            {/* Full-Screen Image */}

            <div

              className="relative max-w-full max-h-full w-full h-full flex items-center justify-center"

              onClick={(e) => e.stopPropagation()}

            >

              <img

                src={fullScreenImage}

                alt="Full screen post image"

                className="max-w-full max-h-full object-contain"

                onError={(e) => {

                  // Try fallbacks if main image fails

                  const img = e.currentTarget as HTMLImageElement & { dataset: any };

                  const currentPost = userPosts.find(p => {

                    const { src } = getMediaSource(p);

                    return src === fullScreenImage;

                  });



                  if (currentPost) {

                    const { pathUrlPrimary, queryUrlFallback, pathUrlFallback } = getMediaSource(currentPost);

                    if (!img.dataset.fallback1 && pathUrlPrimary && pathUrlPrimary !== fullScreenImage) {

                      img.dataset.fallback1 = "1";

                      img.src = pathUrlPrimary;

                      return;

                    }

                    if (!img.dataset.fallback2 && queryUrlFallback && queryUrlFallback !== fullScreenImage) {

                      img.dataset.fallback2 = "1";

                      img.src = queryUrlFallback;

                      return;

                    }

                    if (!img.dataset.fallback3 && pathUrlFallback && pathUrlFallback !== fullScreenImage) {

                      img.dataset.fallback3 = "1";

                      img.src = pathUrlFallback;

                    }

                  }

                }}

              />

            </div>

          </div>

        )}

      </div>

    );

  };



  // Profile Picture Modal Component

  const ProfilePictureModal = () => {

    if (!showProfilePictureModal) return null;



    return (

      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-90 p-4" style={{ zIndex: 9999 }}>

        <div className="relative max-w-4xl w-full max-h-[90vh] flex flex-col">

          {/* Close Button */}

          <button

            onClick={() => setShowProfilePictureModal(false)}

            className="absolute -top-12 right-0 z-10 p-2 text-white hover:text-gray-300 transition-colors"

          >

            <X className="w-8 h-8" />

          </button>



          {/* Profile Picture */}

          <div className="relative w-full h-full flex items-center justify-center">

            <div className="relative w-full max-w-md h-96 flex items-center justify-center">

              {(() => {

                const profileImage = photolink || avatarSrc;

                const userName = `${firstname || ""} ${lastname || ""}`.trim();

                const initials = userName.split(/\s+/).map(n => n[0]).join('').toUpperCase().slice(0, 2) || "?";





                if (profileImage && profileImage.trim() && profileImage !== "null" && profileImage !== "undefined") {

                  // Check if it's a base64 image

                  const isBase64 = profileImage.startsWith('data:image/');



                  if (isBase64) {

                    return (

                      <img

                        alt="Profile Picture"

                        src={profileImage}

                        className="max-w-full max-h-full object-contain rounded-lg"

                      />

                    );

                  } else {

                    const imageSource = getImageSource(profileImage, 'profile');

                    return (

                      <Image

                        alt="Profile Picture"

                        src={imageSource.src}

                        width={400}

                        height={400}

                        className="object-contain rounded-lg"

                      />

                    );

                  }

                }



                return (

                  <div className="w-full h-full rounded-lg bg-gray-600 flex items-center justify-center text-white text-6xl font-bold">

                    {initials}

                  </div>

                );

              })()}



              {/* VIP Lion Badge */}

              {profileOwnerVipStatus && <VIPBadge size="xl" className="absolute top-2 right-2" isVip={profileOwnerVipStatus} vipEndDate={vipStatus?.vipEndDate} />}

            </div>

          </div>



          {/* User Info */}

          <div className="mt-4 text-center">

            <p className="text-white text-xl font-bold">

              {firstname} {lastname}

            </p>

            <p className="text-gray-300">{username}</p>

          </div>

        </div>

      </div>

    );

  };



  // Exclusive Post Modal component

  const ExclusivePostModal = () => {

    const [modalUi, setModalUi] = React.useState<Record<string, any>>({});

    const scrollContainerRef = React.useRef<HTMLDivElement>(null);

    const [fullScreenImage, setFullScreenImage] = React.useState<string | null>(null);

    const [fullScreenImageOriginal, setFullScreenImageOriginal] = React.useState<string | null>(null);
    // Track image loading state per post
    const imageLoadingStatesRef = React.useRef<Map<string, { loading: boolean; error: boolean }>>(new Map());
    // Preserve scroll when image load state updates cause re-render
    const scrollPositionRef = React.useRef<number | null>(null);
    const flushScheduledRef = React.useRef(false);
    // Track dropdown open state per post
    const [openDropdowns, setOpenDropdowns] = React.useState<Set<string>>(new Set());
    const [deletingPostId, setDeletingPostId] = React.useState<string | null>(null);

    // Batched image-load update: update ref, save scroll, schedule single re-render so scroll doesn't jump
    const scheduleImageLoadUpdate = React.useCallback((postId: string, loading: boolean, error: boolean) => {
      imageLoadingStatesRef.current.set(String(postId), { loading, error });
      scrollPositionRef.current = scrollContainerRef.current?.scrollTop ?? 0;
      if (!flushScheduledRef.current) {
        flushScheduledRef.current = true;
        requestAnimationFrame(() => {
          setModalUi(prev => ({ ...prev, _tick: (prev._tick ?? 0) + 1 }));
          flushScheduledRef.current = false;
        });
      }
    }, []);

    // Restore scroll position after re-render from image load updates (keeps user from being jumped back)
    React.useLayoutEffect(() => {
      if (scrollPositionRef.current != null && scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = scrollPositionRef.current;
        scrollPositionRef.current = null;
      }
    }, [modalUi._tick]);

    // Handle Escape key to close full-screen image

    React.useEffect(() => {

      const handleEscape = (e: KeyboardEvent) => {

        if (e.key === 'Escape' && fullScreenImage) {

          setFullScreenImage(null);

        }

      };



      if (fullScreenImage) {

        window.addEventListener('keydown', handleEscape);

        document.body.style.overflow = 'hidden';

      } else {

        document.body.style.overflow = '';

      }



      return () => {

        window.removeEventListener('keydown', handleEscape);

        document.body.style.overflow = '';

      };

    }, [fullScreenImage]);



    // Scroll to clicked post when modal opens

    React.useEffect(() => {

      if (clickedExclusivePostId && scrollContainerRef.current && showExclusivePostModal) {

        const timer = setTimeout(() => {

          const postElement = scrollContainerRef.current?.querySelector(`[data-post-id="${clickedExclusivePostId}"]`);

          if (postElement) {

            postElement.scrollIntoView({

              behavior: 'smooth',

              block: 'start',

              inline: 'nearest'

            });

          }

        }, 100);



        return () => clearTimeout(timer);

      }

    }, [clickedExclusivePostId, showExclusivePostModal]);

    // Toggle dropdown for a specific post
    const toggleDropdown = React.useCallback((postId: string) => {
      setOpenDropdowns(prev => {
        const newSet = new Set(prev);
        if (newSet.has(postId)) {
          newSet.delete(postId);
        } else {
          newSet.add(postId);
        }
        return newSet;
      });
    }, []);

    // Close all dropdowns
    const closeAllDropdowns = React.useCallback(() => {
      setOpenDropdowns(new Set());
    }, []);

    // Reset clicked post ID when modal closes

    React.useEffect(() => {

      if (!showExclusivePostModal) {

        setClickedExclusivePostId(null);

        setFullScreenImage(null);

        setFullScreenImageOriginal(null);
        // Reset image loading states when modal closes
        imageLoadingStatesRef.current.clear();
        // Close all dropdowns when modal closes
        closeAllDropdowns();
      }

    }, [showExclusivePostModal, closeAllDropdowns]);



    // Check purchase status for all posts when modal opens

    React.useEffect(() => {

      if (showExclusivePostModal && loggedInUserId && exclusivePosts.length > 0) {

        exclusivePosts.forEach((post) => {

          const postId = post._id || post.postid || post.id;

          const postUserId = post.userid || post.user?.userid || post.user?._id;

          const isPostOwner = String(postUserId) === String(loggedInUserId || localUserid);

          if (!isPostOwner && postId && !purchasedPostIds.has(String(postId))) {

            checkPostPurchase(String(postId));

          }

        });

      }

    }, [showExclusivePostModal, loggedInUserId, exclusivePosts, purchasedPostIds, checkPostPurchase, localUserid]);

    // Handle delete exclusive post
    const handleDeletePost = React.useCallback(async (post: any) => {
      const postId = post._id || post.postid || post.id;

      if (!postId || !token) {
        toast.error("Unable to delete post. Please log in and try again.");
        return;
      }

      // Confirmation dialog
      const confirmed = await new Promise<boolean>((resolve) => {
        toast.info(
          <div className="flex flex-col gap-3 bg-red-900 p-4 rounded-lg">
            <div className="text-white">
              Are you sure you want to delete this exclusive Content? This action cannot be undone.
            </div>
            <div className="flex gap-2 justify-end">
              <button
                className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                onClick={() => {
                  toast.dismiss();
                  resolve(true);
                }}
              >
                Delete
              </button>
              <button
                className="px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700 text-sm"
                onClick={() => {
                  toast.dismiss();
                  resolve(false);
                }}
              >
                Cancel
              </button>
            </div>
          </div>,
          {
            position: "top-center",
            autoClose: false,
            closeOnClick: false,
            draggable: false,
            className: "toast-confirmation"
          }
        );
      });

      if (!confirmed) {
        return;
      }

      setDeletingPostId(postId);
      closeAllDropdowns();

      try {
        const response = await axios.patch(`${API_URL}/exclusive`, {
          id: postId
        }, {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          }
        });

        if (response.data?.ok) {
          toast.success("Exclusive post deleted successfully!");
          // Remove from local state
          setExclusivePosts(prev => prev.filter(p => {
            const pId = p._id || p.postid || p.id;
            return String(pId) !== String(postId);
          }));

          // Refresh the exclusive posts list to ensure consistency
          if (targetUserId) {
            // Small delay to ensure backend has processed the deletion
            setTimeout(() => {
              fetchExclusivePosts(String(targetUserId));
            }, 500);
          }
        } else {
          toast.error(response.data?.message || "Failed to delete post");
        }
      } catch (error: any) {
        console.error("Error deleting exclusive post:", error);

        // Provide more detailed error messages
        if (error.response) {
          const errorMessage = error.response.data?.message || error.response.statusText || "Failed to delete post";
          toast.error(errorMessage);
        } else if (error.request) {
          toast.error("Network error. Please check your connection and try again.");
        } else {
          toast.error("Failed to delete post. Please try again.");
        }
      } finally {
        setDeletingPostId(null);
      }
    }, [token, closeAllDropdowns, targetUserId, fetchExclusivePosts]);

    // Handle share exclusive post
    const handleSharePost = React.useCallback(async (post: any) => {
      const postId = post._id || post.postid || post.id;
      if (!postId) return;

      const postUrl = `${window.location.origin}/${profileSlugForUrl}?exclusive=${postId}`;

      closeAllDropdowns();

      try {
        // Try native share API first
        if (navigator.share) {
          await navigator.share({
            title: `${isViewingOwnProfile ? firstname : profileData?.firstname || ""}'s exclusive post`,
            text: post?.content?.slice(0, 100) + (post?.content?.length > 100 ? '...' : '') || "Check out this exclusive content!",
            url: postUrl
          });
        } else {
          // Fallback to clipboard
          await navigator.clipboard.writeText(postUrl);
          toast.success("Link copied to clipboard!");
        }
      } catch (error: any) {
        // If user cancels share, don't show error
        if (error.name !== 'AbortError') {
          // Fallback to clipboard
          try {
            await navigator.clipboard.writeText(postUrl);
            toast.success("Link copied to clipboard!");
          } catch (clipboardError) {
            toast.error("Failed to share post");
          }
        }
      }
    }, [viewingUserId, isViewingOwnProfile, firstname, profileData, closeAllDropdowns]);

    // Close dropdowns when clicking outside
    React.useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        const target = event.target as HTMLElement;
        if (!target.closest('.exclusive-post-dropdown')) {
          closeAllDropdowns();
        }
      };

      if (openDropdowns.size > 0) {
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
      }
    }, [openDropdowns, closeAllDropdowns]);

    const handleEditPost = React.useCallback((post: any) => {
      const postId = post._id || post.postid || post.id;
      setShowExclusivePostModal(false);
      // Navigate to upload-exclusive page with post ID for editing
      router.push(`/${profileSlugForUrl}/upload-exclusive?postId=${postId}`);
    }, [viewingUserId, router]);

    if (!exclusivePosts || exclusivePosts.length === 0) return null;



    return (

      <>
        <div className="fixed inset-0 z-[100] bg-[#080b14]">

          {/* Header */}

          <div className="sticky top-0 z-10 bg-[#080b14] border-b border-gray-800 p-4 flex justify-between items-center">

            <div className="flex items-center gap-3">

              <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gray-700">

                {(() => {

                  const profileImage = isViewingOwnProfile ? photolink : profileData?.photolink;

                  const userName = isViewingOwnProfile ? `${firstname} ${lastname}`.trim() :

                    `${profileData?.firstname || ""} ${profileData?.lastname || ""}`.trim();

                  const initials = userName.split(/\s+/).map(n => n[0]).join('').toUpperCase().slice(0, 2) || "?";



                  if (profileImage && profileImage.trim() && profileImage !== "null" && profileImage !== "undefined") {

                    const imageSource = getImageSource(profileImage, 'profile');

                    return (

                      <Image

                        src={imageSource.src}

                        alt="Profile"

                        width={40}

                        height={40}

                        className="object-cover w-full h-full"

                      />

                    );

                  }



                  return (

                    <div className="w-full h-full bg-gray-600 flex items-center justify-center text-white text-sm font-semibold">

                      {initials}

                    </div>

                  );

                })()}

              </div>

              <div>

                <h2 className="text-white font-semibold text-lg">

                  {isViewingOwnProfile ? `${firstname} ${lastname}`.trim() :

                    `${profileData?.firstname || ""} ${profileData?.lastname || ""}`.trim()}

                </h2>

                <p className="text-gray-400 text-sm">

                  {exclusivePosts.length} {exclusivePosts.length === 1 ? 'exclusive post' : 'exclusive posts'}

                </p>

              </div>

            </div>

            <button

              onClick={() => setShowExclusivePostModal(false)}

              className="text-gray-400 hover:text-white transition-colors p-2"

            >

              <X className="w-6 h-6" />

            </button>

          </div>



          {/* Posts Content */}

          <div ref={scrollContainerRef} className="h-[calc(100vh-80px)] overflow-y-auto">

            <div className="max-w-2xl mx-auto p-4 space-y-6">

              {exclusivePosts.map((post, index) => {

                const postId = post._id || post.postid || post.id;
                const { src, postType, asString, pathUrlPrimary, queryUrlFallback, pathUrlFallback, posterSource } = getMediaSource(post);
                const postUserId = post.userid || post.user?.userid || post.user?._id;

                const isPostOwner = String(postUserId) === String(loggedInUserId || localUserid);

                const isPurchased = purchasedPostIds.has(String(postId));

                const canView = isPostOwner || isPurchased;


                // Get or initialize loading state for this post
                if (!imageLoadingStatesRef.current.has(String(postId))) {
                  imageLoadingStatesRef.current.set(String(postId), { loading: true, error: false });
                }
                const imageState = imageLoadingStatesRef.current.get(String(postId)) || { loading: true, error: false };
                const isImageLoading = imageState.loading;
                const imageError = imageState.error;


                return (

                  <div

                    key={post._id || post.postid || index}

                    data-post-id={post._id || post.postid || post.id}

                   className="mx-auto max-w-[30rem] w-full bg-[#111624] rounded-2xl p-3.5"

                  >

                    {/* Post Header with Edit Button */}

                    <div className="flex items-center justify-between mb-2">

                      <div className="flex items-center gap-2.5">

                        <div className="relative">

                          <div className="size-8 rounded-full overflow-hidden bg-gray-700">

                            {(() => {

                              const profileImage = isViewingOwnProfile ? photolink : profileData?.photolink;

                              const userName = isViewingOwnProfile ? `${firstname} ${lastname}`.trim() :

                                `${profileData?.firstname || ""} ${profileData?.lastname || ""}`.trim();

                              const initials = userName.split(/\s+/).map(n => n[0]).join('').toUpperCase().slice(0, 2) || "?";



                              if (profileImage && profileImage.trim() && profileImage !== "null" && profileImage !== "undefined") {

                                const imageSource = getImageSource(profileImage, 'profile');

                                return (

                                  <Image

                                    src={imageSource.src}

                                   alt="Profile"

                                    width={32}

                                    height={32}

                                    className="object-cover w-full h-full"

                                  />

                                );

                              }



                              return (

                                <div className="w-full h-full bg-gray-600 flex items-center justify-center text-white text-sm font-semibold">

                                  {initials}

                                </div>

                              );

                            })()}

                          </div>

                        </div>

                        <div className="flex-1 cursor-pointer">

                          <div className="flex items-center gap-1.5 flex-wrap">

                            <p className="font-semibold text-white flex items-center gap-1 text-[14.5px] leading-tight">

                              {isViewingOwnProfile ? firstname : (profileData?.firstname || "")}

                            </p>

                            <span className="text-gray-500 text-[13px]">

                              {isViewingOwnProfile ? username : profileData?.username || ""}

                            </span>

                          </div>

                        </div>

                      </div>

                      {/* Dropdown Menu - Moved to top right */}
                      <div className="relative exclusive-post-dropdown">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleDropdown(String(postId));
                          }}
                          className="text-gray-400 hover:text-white transition-colors p-2"
                          title="More options"
                        >
                          <MoreHorizontal className="w-5 h-5" />
                        </button>
                        {openDropdowns.has(String(postId)) && (
                          <div
                            className="absolute right-0 top-full mt-2 w-48 rounded-md shadow-lg bg-[#111624] ring-1 ring-gray-600 ring-opacity-5 focus:outline-none z-50"
                            role="menu"
                            aria-orientation="vertical"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="py-1" role="none">
                              {/* Edit - Only show for post owner */}
                              {isPostOwner && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    closeAllDropdowns();
                                    handleEditPost(post);
                                  }}
                                  className="text-white block w-full text-left px-4 py-2 text-sm hover:bg-gray-700 transition-colors flex items-center gap-2"
                                  role="menuitem"
                                >
                                  <BiPencil className="w-4 h-4" />
                                  Edit
                                </button>
                              )}
                              {/* Share - Show for everyone */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSharePost(post);
                                }}
                                className="text-white block w-full text-left px-4 py-2 text-sm hover:bg-gray-700 transition-colors flex items-center gap-2"
                                role="menuitem"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                                </svg>
                                Share
                              </button>
                              {/* Delete - Only show for post owner */}
                              {isPostOwner && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeletePost(post);
                                  }}
                                  disabled={deletingPostId === String(postId)}
                                  className="text-red-400 block w-full text-left px-4 py-2 text-sm hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                  role="menuitem"
                                >
                                  {deletingPostId === String(postId) ? (
                                    <div className="flex items-center gap-2">
                                      <div className="w-3 h-3 border border-red-400 border-t-transparent rounded-full animate-spin"></div>
                                      Deleting...
                                    </div>
                                  ) : (
                                    <>
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                      </svg>
                                      Delete
                                    </>
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                    </div>



                    {/* Price Badge */}

                    {
                      post.price && (

                        <div className="mb-2 inline-flex items-center gap-1 bg-white text-gray-900 px-2 py-1 rounded text-xs font-semibold shadow-lg">

                          <span>🪙</span>

                          {parseFloat(post.price).toFixed(2)}

                        </div>

                      )
                    }



                    {/* Post Content */}

                    {
                      post?.content && (

                        <div className="my-2">

                          <p className="text-white">{post.content}</p>

                        </div>

                      )
                    }



                    {/* Post Media - Similar to PostModal */}

                    {
                      postType === "image" && src && (

                        <div className="w-full aspect-[4/5] relative rounded-xl overflow-hidden bg-black">
                     {isImageLoading && !imageError && (
  <div className="absolute inset-0 bg-gray-700 animate-pulse z-10 rounded-xl" />
)}
                          <img
                            key={`modal-exclusive-img-${postId}`}
                            src={src}

                            alt={post?.content || "exclusive post image"}

                            className={`w-full h-full object-cover transition-opacity duration-200 ${isImageLoading ? 'opacity-0 absolute inset-0' : 'opacity-100 relative'} ${canView ? 'cursor-pointer hover:opacity-90' : 'cursor-pointer blur-xl brightness-50'}`}
                            onLoad={() => {
                              scheduleImageLoadUpdate(String(postId), false, false);
                            }}
                            onLoadStart={() => {
                              imageLoadingStatesRef.current.set(String(postId), { loading: true, error: false });
                            }}
                            ref={(img) => {
                              if (img && img.complete && img.naturalHeight !== 0) {
                                const currentState = imageLoadingStatesRef.current.get(String(postId));
                                if (currentState?.loading) {
                                  scheduleImageLoadUpdate(String(postId), false, false);
                                }
                              }
                            }}
                            onClick={(e) => {
                              if (!canView) {
                                e.stopPropagation();
                                // Trigger purchase flow
                                handlePurchasePost(post, e);
                                return;
                              }
                              // For viewable images, allow full-screen view
                              e.preventDefault();
                              e.stopPropagation();
                              // Use the processed src first, then fallbacks
                              // The src from getMediaSource should already be processed by getImageSource
                              let imageSrc = src;

                              // Check if src is a valid URL format
                              const isValidUrl = imageSrc && (
                                imageSrc.startsWith('http://') ||
                                imageSrc.startsWith('https://') ||
                                imageSrc.startsWith('/') ||
                                imageSrc.startsWith('blob:') ||
                                imageSrc.startsWith('data:')
                              );

                              // If src is not a valid URL, use the fallback URLs
                              if (!isValidUrl) {
                                imageSrc = pathUrlPrimary || queryUrlFallback || pathUrlFallback || src || '';
                              }

                              console.log("Image clicked, setting full-screen:", {
                                imageSrc,
                                src,
                                isValidUrl,
                                pathUrlPrimary,
                                queryUrlFallback,
                                pathUrlFallback,
                                canView,
                                postId
                              });

                              if (imageSrc) {

                                setFullScreenImage(imageSrc);

                                // Store the original media reference for fallback handling
                                setFullScreenImageOriginal(asString || '');
                              } else {

                                console.warn("No image source available for full-screen view");
                              }

                            }}

                            onError={(e) => {

                              const img = e.currentTarget as HTMLImageElement & { dataset: any };

                              if (!img.dataset.fallback1 && pathUrlPrimary) {

                                img.dataset.fallback1 = "1";

                                img.src = pathUrlPrimary;

                                return;

                              }

                              if (!img.dataset.fallback2 && queryUrlFallback) {

                                img.dataset.fallback2 = "1";

                                img.src = queryUrlFallback;

                                return;

                              }

                              if (!img.dataset.fallback3 && pathUrlFallback) {

                                img.dataset.fallback3 = "1";

                                img.src = pathUrlFallback;

                                return;
                              }

                              // If all fallbacks fail, show error state
                              scheduleImageLoadUpdate(String(postId), false, true);
                            }}

                          />

                          {/* Lock overlay for visitors - clickable to purchase */}

                          {!canView && (

                            <div

                              className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center cursor-pointer hover:bg-opacity-50 transition-opacity z-10"
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePurchasePost(post, e);
                              }}
                            >

                              <div className="text-center">

                                <Lock className="w-8 h-8 text-white mx-auto mb-2" />

                                <p className="text-white text-sm font-semibold">Click to unlock</p>

                                {post.price && (

                                  <p className="text-yellow-400 mt-1 text-xs font-semibold flex items-center justify-center gap-1">

                                    <span>🪙</span>

                                    {parseFloat(post.price).toFixed(2)}

                                  </p>

                                )}

                              </div>

                            </div>

                          )}

                        </div>

                      )
                    }



                    {
                      postType === "video" && src && (

                        <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-black">

                          {/* VideoComponent has its own built-in skeleton loader */}
                          <div

                            className={`w-full h-full ${canView ? '' : 'pointer-events-none blur-xl brightness-50'}`}

                            onClick={(e) => {

                              if (!canView) {

                                e.stopPropagation();

                                handlePurchasePost(post);

                              }

                            }}

                          >

                            <VideoComponent

                              post={post}

                              src={src}

                              pathUrlPrimary={getMediaSource(post).pathUrlPrimary}

                              queryUrlFallback={getMediaSource(post).queryUrlFallback}

                              pathUrlFallback={getMediaSource(post).pathUrlFallback}

                              posterSource={getMediaSource(post).posterSource}

                              className="w-full h-full object-cover"

                            />

                          </div>

                          {/* Lock overlay for visitors - clickable to purchase */}

                          {!canView && (

                            <div

                              className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center rounded-xl cursor-pointer hover:bg-opacity-50 transition-opacity z-10"
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePurchasePost(post, e);
                              }}
                            >

                              <div className="text-center">

                                <Lock className="w-8 h-8 text-white mx-auto mb-2" />

                                <p className="text-white text-sm font-semibold">Click to unlock</p>

                                {post.price && (

                                  <p className="text-yellow-400 mt-1 text-xs font-semibold flex items-center justify-center gap-1">

                                    <span>🪙</span>

                                    {parseFloat(post.price).toFixed(2)}

                                  </p>

                                )}

                              </div>

                            </div>

                          )}

                        </div>

                      )
                    }



                    {/* Post Actions */}





                    {/* Comments Section */}

                    {
                      modalUi[post._id || post.postid || post.id]?.open && (

                        <div className="mt-2 border-t border-gray-700 pt-2">

                          <div className="space-y-2">

                            <p className="text-sm text-gray-500">Comments feature coming soon...</p>

                          </div>

                        </div>

                      )
                    }

                  </div>

                );

              })}

            </div>

          </div>



        </div >

        {/* Full-Screen Image Viewer - Outside modal for proper z-index */}
        {
          fullScreenImage && (

            <div

              className="fixed inset-0 z-[99999] bg-black bg-opacity-95 flex items-center justify-center p-4"
              onClick={() => setFullScreenImage(null)}

              style={{ zIndex: 99999 }}
            >

              <button

                onClick={(e) => {

                  e.stopPropagation();

                  setFullScreenImage(null);

                }}

                className="absolute top-4 right-4 z-10 p-3 bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full text-white transition-all duration-200 hover:scale-110"

                aria-label="Close full screen image"
              >

                <X className="w-6 h-6" />

              </button>

              <div

                className="relative max-w-full max-h-full w-full h-full flex items-center justify-center"

                onClick={(e) => e.stopPropagation()}

              >

                {/* Skeleton loader for full-screen image */}
                <div className="fullscreen-skeleton absolute inset-0 flex items-center justify-center bg-[#080b14] animate-pulse">
                  <SkeletonTheme baseColor="#202020" highlightColor="#444">
                    <Skeleton height="80vh" width="80vw" className="rounded" />
                  </SkeletonTheme>
                </div>
                <img
                  src={fullScreenImage || ''}
                  alt="Full screen post image"

                  className="max-w-full max-h-full object-contain relative z-10"
                  onLoad={(e) => {
                    // Hide skeleton when image loads
                    const skeleton = (e.currentTarget as HTMLElement).parentElement?.querySelector('.fullscreen-skeleton');
                    if (skeleton) {
                      (skeleton as HTMLElement).style.display = 'none';
                    }
                    console.log("Full-screen image loaded successfully:", fullScreenImage);
                  }}
                  onError={(e) => {
                    const img = e.currentTarget as HTMLImageElement & { dataset: any };
                    const originalRef = fullScreenImageOriginal || fullScreenImage;

                    // If current URL is path-based and failed, try query parameter format
                    if (fullScreenImage && fullScreenImage.includes('/api/image/view/') && !fullScreenImage.includes('?publicId=')) {
                      if (!img.dataset.fallback1) {
                        img.dataset.fallback1 = "1";
                        // Extract the filename from the path URL
                        const filename = fullScreenImage.split('/api/image/view/')[1];
                        const queryUrl = `${API_URL}/api/image/view?publicId=${encodeURIComponent(filename)}`;
                        console.log("Path format failed, trying query format:", queryUrl);
                        img.src = queryUrl;
                        return;
                      }
                    }

                    // If current URL is query-based and failed, try path format
                    if (fullScreenImage && fullScreenImage.includes('?publicId=')) {
                      if (!img.dataset.fallback2) {
                        img.dataset.fallback2 = "1";
                        // Extract the publicId from the query URL
                        const urlParams = new URLSearchParams(fullScreenImage.split('?')[1]);
                        const publicId = urlParams.get('publicId');
                        if (publicId) {
                          const pathUrl = `${API_URL}/api/image/view/${encodeURIComponent(publicId)}`;
                          console.log("Query format failed, trying path format:", pathUrl);
                          img.src = pathUrl;
                          return;
                        }
                      }
                    }

                    // If it's just a filename, try both formats
                    if (originalRef && !originalRef.startsWith('http') && !originalRef.startsWith('/') && !originalRef.startsWith('blob:') && !originalRef.startsWith('data:')) {
                      if (!img.dataset.fallback3) {
                        img.dataset.fallback3 = "1";
                        const queryUrl = `${API_URL}/api/image/view?publicId=${encodeURIComponent(originalRef)}`;
                        console.log("Trying query format from filename:", queryUrl);
                        img.src = queryUrl;
                        return;
                      }

                      if (!img.dataset.fallback4) {
                        img.dataset.fallback4 = "1";
                        const pathUrl = `${API_URL}/api/image/view/${encodeURIComponent(originalRef)}`;
                        console.log("Trying path format from filename:", pathUrl);
                        img.src = pathUrl;
                        return;
                      }
                    }

                    // Only log error if all fallback attempts have been exhausted
                    console.error("All fallback attempts failed for image:", { fullScreenImage, originalRef });
                    img.style.display = 'none';
                  }}
                />

              </div>

            </div>

          )
        }

      </>
    );

  };



  return (
    <>
      <div style={{ position: "fixed", inset: 0, background: "var(--background)", zIndex: -1 }} />
      <ProfileTopNav
        name={`${firstname || ""} ${lastname || ""}`.trim() || username || "Profile"}
        handle={username || ""}
        isOwnProfile={Boolean(isViewingOwnProfile)}
        profileSlugForUrl={profileSlugForUrl}
        viewingUserId={viewingUserId}
        loggedInUserId={loggedInUserId}
      />
   <div
      className="w-screen mx-auto md:max-w-[520px]"
      style={{ background: "var(--background)", minHeight: "100vh" }}
    >
    
    
      {/* VIP Celebration Animation */}
      {showVipCelebration && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black bg-opacity-50 pointer-events-none">
          <div className="relative w-64 h-64 md:w-96 md:h-96">
            <Image src="/lion.gif" alt="VIP Celebration" fill className="object-contain" priority />
          </div>
        </div>
      )}

      {/* Post Modal */}
      {showPostModal && <PostModal />}
      {/* Exclusive Post Modal */}
      {showExclusivePostModal && <ExclusivePostModal />}

      {/* Fullscreen lightbox for exclusive content grid — matches FirstPost's media viewer */}
      {exclusiveLightboxPost && (
        <div
          className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4"
          onClick={() => setExclusiveLightboxPost(null)}
        >
          <button
            type="button"
            onClick={() => setExclusiveLightboxPost(null)}
            className="absolute top-16 right-1/3 bg-black hover:bg-opacity-30 text-white text-2xl font-bold w-10 h-10 rounded-full flex items-center justify-center hover:scale-110 transition-all duration-200 z-10"
            aria-label="Close"
          >
            ✕
          </button>

          <div className="relative max-w-full max-h-full lg:max-w-[33.333%] lg:max-h-[80vh]" onClick={(e) => e.stopPropagation()}>
            {exclusiveLightboxPost.posttype === "video" ? (
              <video
                src={exclusiveLightboxPost.postfilelink}
                className="max-w-full max-h-full object-contain rounded-lg"
                controls
                autoPlay
                playsInline
              />
            ) : (
              <img
                src={exclusiveLightboxPost.postfilelink}
                alt="Exclusive content"
                className="max-w-full max-h-full object-contain rounded-lg"
              />
            )}
          </div>
        </div>
      )}
      {/* Profile Picture Modal */}
      {showProfilePictureModal && <ProfilePictureModal />}

      <div className="w-full mx-auto text-white md:mr-auto md:ml-0">
        <div className="pb-6">

          {(status === "loading" || status === "idle") && fallback}

          {(status === "loading" || status === "idle") && !fallback && (
            <SkeletonTheme baseColor="#111624" highlightColor="#1c2338">
              <div className="flex flex-col gap-6 px-2">
                {/* Profile header skeleton */}
                <div className="relative w-full flex items-center justify-between">
                  <div className="flex items-center justify-center w-1/3">
                    <div className="w-24 h-24 rounded-full p-1">
                      <Skeleton circle width={96} height={96} />
                    </div>
                  </div>
                  <div className="flex flex-col items-start pl-7 gap-2 w-2/3">
                    <Skeleton width={120} height={24} className="rounded-md" />
                    <div className="flex justify-start gap-4 w-full">
                      <Skeleton width={60} height={20} />
                      <Skeleton width={60} height={20} />
                      <Skeleton width={60} height={20} />
                    </div>
                  </div>
                </div>
                {/* Bio and username skeleton */}
                <div className="mt-3 ml-6">
                  <Skeleton width={80} height={18} />
                  <Skeleton width={180} height={16} />
                </div>
                {/* Follow grid skeleton */}
                <div className="grid grid-cols-2 gap-1 md:gap-2">
                  <Skeleton width={180} height={18} />
                  <Skeleton width={180} height={18} />
                </div>
              </div>
            </SkeletonTheme>
          )}

          {status === "failed" && (
            <div className="w-full px-4 py-10 text-center">
              <div className="mb-4 text-sm text-red-400">
                {error || "Failed to load profile."}
              </div>
              <button
                onClick={() => viewingUserId && dispatch(getprofile({ userid: viewingUserId, token } as any))}
                className="px-5 py-2 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] text-white shadow-[0_10px_24px_-8px_rgba(108,99,255,0.5)] hover:-translate-y-0.5 transition-all"
              >
                Retry
              </button>
            </div>
          )}

          {(status === "succeeded" || (!isViewingOwnProfile && (viewingProfile?.userId || (viewingProfile as any)?.firstname))) && (
            <div className="flex flex-col">
          
                

                <div className="relative w-full">
                <div className="w-full px-2">

                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center justify-center w-1/3">
                      <div className="relative">
                        <div
                          onClick={() => setShowProfilePictureModal(true)}
                          className="w-24 h-24 rounded-full p-[3px] cursor-pointer hover:scale-105 transition-transform"
                          style={{ background: "linear-gradient(135deg, #6c63ff, #9b59f5)", boxShadow: "0 12px 30px -10px rgba(108,99,255,0.5)" }}
                        >
                          <div className="w-full h-full rounded-full overflow-hidden bg-[#080b14] p-[2px]">
                            {(() => {
                              const profileImage = photolink || avatarSrc;
                              const userName = `${firstname || ""} ${lastname || ""}`.trim();
                              const initials = userName.split(/\s+/).map(n => n[0]).join('').toUpperCase().slice(0, 2) || "?";

                              if (profileImage && profileImage.trim() && profileImage !== "null" && profileImage !== "undefined") {
                                const imageSource = getImageSource(profileImage, 'profile');
                                return (
                                  <Image
                                    alt="profile picture"
                                    src={imageSource.src}
                                    width={128}
                                    height={128}
                                    className="object-cover w-full h-full rounded-full"
                                  />
                                );
                              }

                              return (
                                <div className="w-full h-full rounded-full bg-gradient-to-br from-[#1a1f35] to-[#111624] flex items-center justify-center text-white text-2xl font-bold">
                                  {initials}
                                </div>
                              );
                            })()}
                          </div>
                        </div>

                        {/* VIP Lion Badge */}
                        {(() => {
                          return profileOwnerVipStatus && <VIPBadge size="xl" className="absolute -top-3 -right-3 pointer-events-none z-[60]" isVip={profileOwnerVipStatus} vipEndDate={vipStatus?.vipEndDate} />;
                        })()}
                      </div>
                    </div>

                    <div className="flex flex-col items-start pl-7 gap-2 w-2/3">
                      <p className="pt-2 text-base sm:text-xl font-bold text-white flex items-center gap-1">
                        {firstname} {lastname}
                        {/* Fan Verified Badge */}
                        {isFanVerified && (
                          <>
                            <span
                              title="Fan Verified"
                              className="inline-flex items-center justify-center ml-1 cursor-pointer"
                              style={{ flexShrink: 0 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowFanVerifiedModal(true);
                              }}
                            >
                              <svg viewBox="0 0 24 24" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <defs>
                                  <linearGradient id="fanBadgeGrad" x1="4" y1="2" x2="20" y2="21" gradientUnits="userSpaceOnUse">
                                    <stop offset="0%" stopColor="#7C3AED" />
                                    <stop offset="100%" stopColor="#4F46E5" />
                                  </linearGradient>
                                </defs>
                                <path d="M12 1L3 5V11C3 15.836 6.978 20.489 12 22C17.022 20.489 21 15.836 21 11V5L12 1Z" fill="white" />
                                <path d="M12 2.8L4.5 6V11C4.5 15.2 7.9 19.4 12 20.6C16.1 19.4 19.5 15.2 19.5 11V6L12 2.8Z" fill="url(#fanBadgeGrad)" />
                                <path d="M12 7l1.2 2.4 2.6.4-1.9 1.85.45 2.6L12 13.1l-2.35 1.15.45-2.6L8.2 9.8l2.6-.4L12 7z" fill="white" />
                              </svg>
                            </span>

                            {/* Fan Verified Modal */}
                            {showFanVerifiedModal && (
                              <div
                                className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-75 p-4"
                                onClick={() => setShowFanVerifiedModal(false)}
                              >
                                <div
                                  className="relative max-w-sm w-full rounded-2xl overflow-hidden"
                                  style={{ background: "#111624", border: "1px solid rgba(255,255,255,0.07)", fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {/* Top gradient bar */}
                                  <div style={{ height: 3, background: "linear-gradient(90deg,#6c63ff,#9b59f5,#2dd4bf)" }} />

                                  <div className="p-6 flex flex-col items-center text-center">
                                    {/* Big shield badge */}
                                    <div className="mb-4">
                                      <svg viewBox="0 0 24 24" width="72" height="72" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <defs>
                                          <linearGradient id="fanModalGrad" x1="4" y1="2" x2="20" y2="21" gradientUnits="userSpaceOnUse">
                                            <stop offset="0%" stopColor="#7C3AED" />
                                            <stop offset="100%" stopColor="#4F46E5" />
                                          </linearGradient>
                                        </defs>
                                        <path d="M12 1L3 5V11C3 15.836 6.978 20.489 12 22C17.022 20.489 21 15.836 21 11V5L12 1Z" fill="white" />
                                        <path d="M12 2.8L4.5 6V11C4.5 15.2 7.9 19.4 12 20.6C16.1 19.4 19.5 15.2 19.5 11V6L12 2.8Z" fill="url(#fanModalGrad)" />
                                        <path d="M12 7l1.2 2.4 2.6.4-1.9 1.85.45 2.6L12 13.1l-2.35 1.15.45-2.6L8.2 9.8l2.6-.4L12 7z" fill="white" />
                                      </svg>
                                    </div>

                                    <h2 style={{ fontSize: 20, fontWeight: 800, color: "#f1f5f9", marginBottom: 6, letterSpacing: "-0.02em" }}>
                                      Verified Fan
                                    </h2>

                                    <p style={{ fontSize: 13, color: "#94a3b8", marginBottom: 16 }}>
                                      {isViewingOwnProfile ? username : profileData?.username || ""}
                                    </p>

                                    <div style={{ width: "100%", height: 1, background: "rgba(255,255,255,0.07)", marginBottom: 16 }} />

                                    <div className="w-full space-y-3 mb-6">
                                      {[
                                        { icon: "⚡", text: "Priority access to creator requests" },
                                        { icon: "📈", text: "2× more likely to be accepted" },
                                        { icon: "✅", text: "Trusted & verified identity" },
                                        { icon: "🔓", text: "Access to exclusive creators" },
                                      ].map((b) => (
                                        <div key={b.text} className="flex items-center gap-3 text-left">
                                          <div style={{ width: 30, height: 30, borderRadius: 8, background: "rgba(108,99,255,0.12)", border: "1px solid rgba(108,99,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>
                                            {b.icon}
                                          </div>
                                          <span style={{ fontSize: 13, color: "#cbd5e1" }}>{b.text}</span>
                                        </div>
                                      ))}
                                    </div>

                                    <div style={{ background: "rgba(108,99,255,0.08)", border: "1px solid rgba(108,99,255,0.18)", borderRadius: 10, padding: "10px 14px", fontSize: 12, color: "#94a3b8", lineHeight: 1.55, marginBottom: 20, width: "100%" }}>
                                      🛡 This user has verified their identity with a government-issued ID. Their identity is confirmed by mmeko.
                                    </div>

                                    <button
                                      onClick={() => setShowFanVerifiedModal(false)}
                                      style={{ width: "100%", padding: "12px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#6c63ff,#9b59f5)", color: "white", fontSize: 14, fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}
                                    >
                                      Got it
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </p>

                      <div className="flex justify-start gap-5 w-full mt-1">
                        <div className="flex flex-col items-center">
                          <span className="font-bold text-lg text-white">{formatter.format(profileStats.totalLikes)}</span>
                          <span className="text-[11px] font-medium tracking-wide text-gray-500 uppercase">Likes</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <span className="font-bold text-lg text-white">{profileStats.followersCount}</span>
                          <span className="text-[11px] font-medium tracking-wide text-gray-500 uppercase">Fans</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <span className="font-bold text-lg text-white">{profileStats.followingCount}</span>
                          <span className="text-[11px] font-medium tracking-wide text-gray-500 uppercase">Following</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div className="mt-4 ml-6">
                  <p className="flex items-center gap-1.5 text-[#9b59f5] font-medium">
                    {username}
                    {(creator_verified || isFanVerified) && <BadgeCheck className="w-5 h-5 text-white" fill="#6c63ff" />}
                  </p>

                  {(profile as any).creator_portfolio && (
                    <button className="mt-3 px-4 py-1.5 rounded-full text-xs font-semibold text-[#f5c451] bg-[#f5c451]/10 border border-[#f5c451]/30">
                      Request {(profile as any).creatortDype}
                    </button>
                  )}

                  {/* Bio */}
                  <div className="w-full overflow-x-hidden mt-2.5">
                    <p className="text-gray-400 break-words leading-relaxed text-sm">{bio || "No bio yet"}</p>
                  </div>

                  <div className="w-full -ml-2 flex items-center justify-center">
                    {viewingUserId !== loggedInUserId ? (
                      <div className="flex flex-row-reverse w-full gap-2 mt-4">
                        {/* Message Button */}
                        <button
                          className="flex-1 bg-white/[0.04] border border-white/10 cursor-pointer py-2 px-3 rounded-xl hover:bg-white/[0.08] transition-colors text-center text-sm font-medium"
                          onClick={() => {
                            if (!token) {
                              toast.error("Please login to message");
                              return;
                            }
                            const targetUserId = viewingUserId;
                            router.push(`/message/${targetUserId}`);
                          }}
                        >
                          Message
                        </button>

                        {/* Fan Meet Button - Only show if user has a creator portfolio */}
                        {(() => {
                          const creatorPortfolioFlag = (profileData as any)?.creator_portfolio === true ||
                            (profileData as any)?.creator === true;
                          const creatorPortfolioId = (profileData as any)?.creator_portfolio_id;

                          const hasCreatorPortfolio = profileData && creatorPortfolioFlag &&
                            creatorPortfolioId &&
                            String(creatorPortfolioId).trim() !== "";

                          if (!hasCreatorPortfolio) {
                            return null;
                          }

                          const hostType = (profileData as any)?.hosttype || "Fan meet";

                          const creator_portfolio_id = (profileData as any)?.creator_portfolio_id ||
                            (profileData as any)?.creator_id ||
                            (profileData as any)?._id ||
                            viewingUserId;

                          return (
                            <button
                              className="flex-1 bg-white/[0.04] border border-white/10 cursor-pointer py-2 px-3 rounded-xl hover:bg-white/[0.08] transition-all duration-200 text-center text-sm font-medium"
                              onClick={() => {
                                router.push(`/creators/${creator_portfolio_id}`);
                              }}
                            >
                              {hostType}
                            </button>
                          );
                        })()}

                        {/* Follow Button */}
                        {!isViewingOwnProfile && (
                          <button
                            onClick={onFollowClick}
                            disabled={isProcessing || !token}
                            className={`flex-1 flex justify-center gap-x-1.5 items-center py-2 px-3 rounded-xl cursor-pointer transition-all duration-200 text-sm font-semibold ${
                              isFollowing
                                ? "bg-white/[0.06] border border-white/10 text-white"
                                : "bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] text-white shadow-[0_10px_24px_-8px_rgba(108,99,255,0.5)]"
                            } ${isProcessing || !token ? "opacity-70 cursor-not-allowed" : "hover:-translate-y-0.5"}`}
                          >
                            <FollowStatusIcon following={isFollowing} />
                            <span>
                              {isProcessing ? "..." : isFollowing === true ? "Following" : "Follow"}
                            </span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2.5 mt-4">
                        {!isFanVerified && !creator_verified && !isCreatorPending && (
                          <button
                            className="py-2 px-3.5 flex items-center justify-center gap-x-1.5 bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] text-white text-center text-sm font-medium rounded-xl shadow-[0_10px_24px_-8px_rgba(108,99,255,0.5)] hover:-translate-y-0.5 transition-all"
                            onClick={() => router.push(`/${profileSlugForUrl}/fan-verification`)}
                          >
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <defs>
                                <linearGradient id="fanBtnGrad2" x1="4" y1="2" x2="20" y2="21" gradientUnits="userSpaceOnUse">
                                  <stop offset="0%" stopColor="#c4b5fd" />
                                  <stop offset="100%" stopColor="#a5b4fc" />
                                </linearGradient>
                              </defs>
                              <path d="M12 1L3 5V11C3 15.836 6.978 20.489 12 22C17.022 20.489 21 15.836 21 11V5L12 1Z" fill="white" opacity="0.3" />
                              <path d="M12 2.8L4.5 6V11C4.5 15.2 7.9 19.4 12 20.6C16.1 19.4 19.5 15.2 19.5 11V6L12 2.8Z" fill="url(#fanBtnGrad)" />
                              <path d="M12 7l1.2 2.4 2.6.4-1.9 1.85.45 2.6L12 13.1l-2.35 1.15.45-2.6L8.2 9.8l2.6-.4L12 7z" fill="white" />
                            </svg>
                            Fan Verification
                          </button>
                        )}

                        <button
                          className="py-2 px-3.5 flex items-center justify-center gap-x-1.5 bg-white/[0.04] border border-white/10 text-white text-center text-sm font-medium rounded-xl hover:bg-white/[0.08] transition-colors"
                          onClick={() => router.push(`/${profileSlugForUrl}/editprofile`)}
                        >
                          <BiPencil />
                          Edit Profile
                        </button>

                        {(() => {
                          const myPortfolioId = (profileData as any)?.creator_portfolio_id;

                          // State 1: already has a portfolio → "My Portfolio"
                          if (myPortfolioId) {
                            return (
                              <button
                                className="py-2 px-3.5 flex items-center justify-center gap-x-1.5 bg-gradient-to-r from-[#6c63ff]/15 to-[#9b59f5]/15 border border-[#9b59f5]/30 text-[#c4b5fd] text-center text-sm font-semibold rounded-xl hover:from-[#6c63ff]/25 hover:to-[#9b59f5]/25 hover:border-[#9b59f5]/50 transition-all duration-200"
                                onClick={() => router.push(`/creators/${myPortfolioId}`)}
                              >
                                <Film className="w-4 h-4" />
                                My Portfolio
                              </button>
                            );
                          }

                          // State 2: creator-verified but hasn't set up a portfolio yet → "Create Portfolio"
                          if (creator_verified) {
                            return (
                              <button
                                className="py-2 px-3.5 flex items-center justify-center gap-x-1.5 bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] text-white text-center text-sm font-semibold rounded-xl shadow-[0_10px_24px_-8px_rgba(108,99,255,0.5)] hover:-translate-y-0.5 transition-all duration-200"
                                onClick={() => router.push("/creator/create")}
                              >
                                <Plus className="w-4 h-4" />
                                Create Portfolio
                              </button>
                            );
                          }

                   // State 3: hasn't applied yet, and no conflicting fan application → "Become a Creator"
                          if (!isFanVerified && !isFanPending) {
                            return (
                              <button
                                className="group py-2 px-3.5 flex items-center justify-center gap-x-1.5 bg-gradient-to-r from-amber-500/10 to-yellow-500/10 border border-amber-400/30 text-amber-300 text-center text-sm font-semibold rounded-xl hover:from-amber-500/20 hover:to-yellow-500/20 hover:border-amber-400/50 hover:-translate-y-0.5 transition-all duration-200"
                                onClick={() => router.push("/be-a-creator/apply")}
                              >
                                <Sparkles className="w-4 h-4" />
                                Become a Creator
                                <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -ml-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-200" />
                              </button>
                            );
                          }

                          // State 4: fan-verified (or fan-pending), not yet creator-verified, no portfolio → nothing to show
                          return null;
                        })()}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mx-4 sm:max-w-xl">
        <Tabs



         tabs={[
            {
              id: "posts",
              icon: ({ className }) => (
                <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              ),
              count: postsTotal || userPosts.length,
              content: (
                <div>
                  {/* 🔒 SAFETY: Only show posts belonging to the specific user being viewed */}
                  {isLoadingPosts || (fallback && status !== "succeeded") ? (
                    <div className="grid grid-cols-3 gap-1.5 md:gap-2">
                      {Array.from({ length: 9 }).map((_, index) => (
                        <div key={index} className="aspect-square bg-[#111624] rounded-lg animate-pulse">
                          <SkeletonTheme baseColor="#111624" highlightColor="#1c2338">
                            <Skeleton height="100%" className="rounded-lg" />
                          </SkeletonTheme>
                        </div>
                      ))}
                    </div>
                  ) : userPosts.length === 0 ? (
                    <div className="col-span-3 text-center py-16 px-4">
                      <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mx-auto mb-4">
                        <svg className="w-7 h-7 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <p className="text-gray-400 font-medium">No posts yet</p>
                      {viewingUserId === loggedInUserId ? (
                        <div className="mt-2">
                          <p className="text-sm text-gray-600 mb-4">Share your first post with your fans</p>
                          <button
                            onClick={() => router.push('/upload')}
                            className="px-5 py-2 bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] text-white rounded-xl text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(108,99,255,0.5)] hover:-translate-y-0.5 transition-all"
                          >
                            Create Post
                          </button>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-600 mt-2">Posts will appear here when created</p>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-1.5 md:gap-2">
                      {userPosts.map((post) => {
                        const { src, postType, pathUrlPrimary, queryUrlFallback, pathUrlFallback, posterSource } = getMediaSource(post);
                        const mediaItemsArr = Array.isArray(post?.mediaItems) ? post.mediaItems.filter((m: any) => m && m.url) : [];
                        const firstMediaItem = mediaItemsArr[0];
                        const thumbSrc = firstMediaItem ? firstMediaItem.url : src;
                        const thumbType = firstMediaItem ? firstMediaItem.type : postType;

                        return (
                          <div
                            key={post._id}
                            className="relative aspect-square group cursor-pointer rounded-lg overflow-hidden bg-[#111624] border border-white/[0.05]"
                            onClick={() => {
                              const postId = post._id || post.postid || post.id;
                              setClickedPostId(postId);
                              setShowPostModal(true);
                            }}
                          >
                            {/* Image Post */}
                            {thumbType === "image" && thumbSrc && (
                              <img
                                src={thumbSrc}
                                alt={post?.content || "post image"}
                                className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                onError={(e) => {
                                  const img = e.currentTarget as HTMLImageElement & { dataset: any };
                                  if (!img.dataset.fallback1 && pathUrlPrimary) {
                                    img.dataset.fallback1 = "1";
                                    img.src = pathUrlPrimary;
                                    return;
                                  }
                                  if (!img.dataset.fallback2 && queryUrlFallback) {
                                    img.dataset.fallback2 = "1";
                                    img.src = queryUrlFallback;
                                    return;
                                  }
                                  if (!img.dataset.fallback3 && pathUrlFallback) {
                                    img.dataset.fallback3 = "1";
                                    img.src = pathUrlFallback;
                                  }
                                }}
                              />
                            )}

                            {/* Video Post */}
                            {thumbType === "video" && thumbSrc && (
                              <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-[#080b14]">
                                <video
                                  src={thumbSrc}
                                  poster={posterSource}
                                  preload="auto"
                                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                  muted
                                  onError={(e) => {
                                    const video = e.currentTarget as HTMLVideoElement & { dataset: any };
                                    if (!video.dataset.fallback1 && pathUrlPrimary) {
                                      video.dataset.fallback1 = "1";
                                      video.src = pathUrlPrimary;
                                      video.load();
                                      return;
                                    }
                                    if (!video.dataset.fallback2 && queryUrlFallback) {
                                      video.dataset.fallback2 = "1";
                                      video.src = queryUrlFallback;
                                      video.load();
                                      return;
                                    }
                                    if (!video.dataset.fallback3 && pathUrlFallback) {
                                      video.dataset.fallback3 = "1";
                                      video.src = pathUrlFallback;
                                      video.load();
                                    }
                                  }}
                                />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                                  <div className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center">
                                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                                      <path d="M8 5v14l11-7z" />
                                    </svg>
                                  </div>
                                </div>
                              </div>
                            )}

                            {mediaItemsArr.length > 1 && (
                              <div className="absolute top-1.5 right-1.5 bg-black/60 backdrop-blur-sm rounded-full p-1">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="white"><rect x="3" y="3" width="14" height="14" rx="2" /><path d="M7 7h14v14H7z" fillOpacity="0.5" /></svg>
                              </div>
                            )}

                            {/* Text Post or No Media */}
                            {(!src || postType === "text") && (
                              <div className="absolute inset-0 flex items-center justify-center p-3 bg-gradient-to-br from-[#1a1f35] to-[#0d1120]">
                                <span className="text-center text-white text-sm font-medium line-clamp-3">{post.content}</span>
                              </div>
                            )}

                            {/* Hover overlay */}
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />

                            {/* Content overlay */}
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <div className="text-white text-center p-2">
                                <div className="flex items-center justify-center gap-4 mb-2">
                                  <div className="flex items-center gap-1">
                                    <Heart className="w-4 h-4" fill="white" />
                                    <span className="text-sm font-semibold">{formatNumber(post.totalLikes || post.likeCount || post.likes?.length || 0)}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <MessageCircle className="w-4 h-4" fill="white" />
                                    <span className="text-sm font-semibold">{formatNumber(post.commentCount || post.comments?.length || 0)}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                 </div>
                  )}
                  {postsHasMore && !isLoadingPosts && (
                    <div className="flex justify-center py-6">
                      <button
                        onClick={() => fetchUserPosts(String(targetUserId), postsPage + 1)}
                        disabled={isLoadingMorePosts}
                        className="px-6 py-2.5 text-sm font-semibold rounded-xl bg-white/[0.06] border border-white/[0.1] text-white hover:bg-white/[0.1] transition disabled:opacity-60"
                      >
                        {isLoadingMorePosts ? "Loading..." : "Load more posts"}
                      </button>
                    </div>
                  )}
                </div>
              ),
            },
          {
              id: "exclusive",
              icon: ({ className }) => (
                <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              ),
              count: exclusiveTotal || exclusivePosts.length,
              content: (
                <div>
                  {isLoadingExclusivePosts ? (
                    <div className="grid grid-cols-3 gap-1.5 md:gap-2">
                      {Array.from({ length: 9 }).map((_, index) => (
                        <div key={index} className="aspect-square bg-[#111624] rounded-lg animate-pulse">
                          <SkeletonTheme baseColor="#111624" highlightColor="#1c2338">
                            <Skeleton height="100%" className="rounded-lg" />
                          </SkeletonTheme>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-1.5 md:gap-2">
                      {/* Plus button for verified creators viewing their own profile */}
                      {isViewingOwnProfile && (profileData as any)?.creator_verified === true && (
                        <div
                          className="relative aspect-square group cursor-pointer rounded-lg overflow-hidden bg-white/[0.02] border-2 border-dashed border-white/10 hover:border-[#6c63ff] hover:bg-[#6c63ff]/5 transition-colors flex items-center justify-center"
                          onClick={() => router.push(`/${profileSlugForUrl}/upload-exclusive`)}
                        >
                          <div className="text-center">
                            <Plus className="w-10 h-10 mx-auto mb-2 text-gray-500 group-hover:text-[#9b59f5] transition-colors" />
                            <p className="text-xs text-gray-500 group-hover:text-[#9b59f5] transition-colors font-medium">Upload</p>
                          </div>
                        </div>
                      )}

                    {/* Exclusive Posts — direct children of the outer 3-col grid (alongside the Upload tile), opens a fullscreen lightbox on tap */}
                      {exclusivePosts.map((post) => {
                          const postId = post._id || post.postid || post.id;
                          const postUserId = post.userid || post.user?.userid || post.user?._id;
                          const isPostOwner = String(postUserId) === String(loggedInUserId || localUserid);
                          const isPurchased = purchasedPostIds.has(String(postId));
                          const canView = isPostOwner || isPurchased;
                          const src = post.postfilelink;

                         return (
                            <div key={`exclusive-post-${postId}`} className="flex flex-col gap-1 min-w-0">
                            <div
                              role="button"
                              tabIndex={0}
                              onClick={(e) => {
                                if (canView) {
                                  setExclusiveLightboxPost(post);
                                } else {
                                  handlePurchasePost(post, e);
                                }
                              }}
                              className="relative aspect-square rounded-lg overflow-hidden bg-black border border-white/10 cursor-pointer"
                            >
                            
                              {post.posttype === "video" ? (
                                <video
                                  src={src}
                                  className={`w-full h-full object-cover ${!canView ? "blur-md scale-110 opacity-60" : ""}`}
                                  muted
                                />
                              ) : (
                                <img
                                  src={src}
                                  alt=""
                                  className={`w-full h-full object-cover ${!canView ? "blur-md scale-110 opacity-60" : ""}`}
                                />
                              )}

                              {!canView && (
                                <>
                                  <div className="absolute inset-0 bg-black/40" />
                                  <div className="absolute top-2 left-2 flex items-center gap-1 bg-[#f5c451] rounded-full px-2.5 py-1">
                                    <span className="text-[12px]">🪙</span>
                                    <span className="text-black text-[12px] font-bold">{parseFloat(post.price || 0).toFixed(2)}</span>
                                  </div>
                                  <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center">
                                      <Lock className="w-4 h-4 text-white" />
                                    </div>
                                  </div>
                                </>
                              )}

                              {canView && (
                                <div className="absolute top-2 left-2 flex items-center gap-1 bg-[#f5c451] rounded-full px-2.5 py-1">
                                  <span className="text-[12px]">🪙</span>
                                  <span className="text-black text-[12px] font-bold">{parseFloat(post.price || 0).toFixed(2)}</span>
                                </div>
                              )}

                              {/* Owner-only 3-dot menu — Edit / Delete */}
                              {isPostOwner && (
                                <div className="absolute top-1.5 right-1.5 z-10">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenGridMenuPostId((prev) => (prev === String(postId) ? null : String(postId)));
                                    }}
                                    className="w-6 h-6 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/80 transition-colors"
                                    aria-label="More options"
                                  >
                                    <MoreHorizontal className="w-3.5 h-3.5" />
                                  </button>

                                  {openGridMenuPostId === String(postId) && (
                                    <div
                                      className="absolute right-0 top-full mt-1 w-32 rounded-lg shadow-lg bg-[#111624] ring-1 ring-white/10 z-50 overflow-hidden"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <button
                                        type="button"
                                        onClick={() => handleEditExclusiveGridPost(post)}
                                        className="text-white w-full text-left px-3 py-2 text-[12.5px] hover:bg-white/10 transition-colors flex items-center gap-2"
                                      >
                                        <BiPencil className="w-3.5 h-3.5" />
                                        Edit
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteExclusiveGridPost(post)}
                                        disabled={deletingGridPostId === String(postId)}
                                        className="text-red-400 w-full text-left px-3 py-2 text-[12.5px] hover:bg-white/10 transition-colors disabled:opacity-50 flex items-center gap-2"
                                      >
                                        {deletingGridPostId === String(postId) ? (
                                          <>
                                            <div className="w-3 h-3 border border-red-400 border-t-transparent rounded-full animate-spin" />
                                            Deleting...
                                          </>
                                    ) : (
                                          <>
                                            <Trash2 className="w-3.5 h-3.5" />
                                            Delete
                                          </>
                                        )}
                                      </button>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                            {!!post.content && (
                              <p className="text-[12px] leading-snug text-gray-300 truncate w-full px-0.5">
                                {post.content}
                              </p>
                            )}
                            </div>
                          );
                        })}

                      {/* Empty state - only show if no posts and user is not verified or not viewing own profile */}
                      {exclusivePosts.length === 0 && !(isViewingOwnProfile && (profileData as any)?.creator_verified === true) && (
                        <div className="col-span-3 text-center py-16 px-4">
                          <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mx-auto mb-4">
                            <svg className="w-7 h-7 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                          </div>
                          <p className="text-gray-400 font-medium">No exclusive content yet</p>
                          <p className="text-sm text-gray-600 mt-1">Exclusive content will appear here</p>
                        </div>
                      )}
                    </div>
                  )}
                  {exclusiveHasMore && !isLoadingExclusivePosts && (
                    <div className="flex justify-center py-6">
                      <button
                        onClick={() => fetchExclusivePosts(String(targetUserId), exclusivePage + 1)}
                        disabled={isLoadingMoreExclusive}
                        className="px-6 py-2.5 text-sm font-semibold rounded-xl bg-white/[0.06] border border-white/[0.1] text-white hover:bg-white/[0.1] transition disabled:opacity-60"
                      >
                        {isLoadingMoreExclusive ? "Loading..." : "Load more exclusive content"}
                      </button>
                    </div>
                  )}
                </div>
              ),
            },
            {
              id: "rituals",
              icon: ({ className }: { className?: string }) => (
                <svg className={className} viewBox="0 0 512 512" fill="none">
                  <rect x="60" y="310" width="392" height="60" rx="30" fill="currentColor" opacity=".6"/>
                  <rect x="60" y="390" width="392" height="60" rx="30" fill="currentColor"/>
                  <path d="M256 50C256 50 196 130 196 200C196 234 224 262 256 262C288 262 316 234 316 200C316 130 256 50 256 50Z" fill="currentColor"/>
                </svg>
              ),
              count: ritualCount,
              content: (
                <ProfileRitualsTab userId={String(targetUserId || "")} />
              ),
            },
            // Show reviews tab for all users (both creator and fan ratings)

           {
              id: "reviews",
              icon: ({ className }: { className?: string }) => (
                <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              ),
            count: reviewsLocked ? (
                <svg className="w-3.5 h-3.5 inline-block text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-label="VIP only">
                  <rect x="4" y="11" width="16" height="10" rx="2" />
                  <path d="M8 11V7a4 4 0 018 0v4" />
                </svg>
             ) : (
                (totalRatings + totalFanRatings) > 0 ? totalRatings + totalFanRatings : "🌱"
              ),
              content: reviewsLocked ? (
                <div className="py-10 px-4 text-center">
                  <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-center text-3xl">🔒</div>
                  <p className="text-lg font-extrabold text-slate-100 mb-1">Upgrade to VIP to access</p>
                  <p className="text-sm text-slate-400 mb-5">Read what fans are saying.</p>
                  <button
                     onClick={() => router.push(vipPath)}
                    className="px-6 py-3 rounded-2xl text-sm font-extrabold text-white"
                    style={{ background: "linear-gradient(135deg,#f59e0b,#ec4899)" }}
                  >
                    Upgrade to VIP
                  </button>
                </div>
              ) : (
                <div className="space-y-4 py-4">
                  {/* Combined Rating Summary */}
                  {(totalRatings > 0 || totalFanRatings > 0) && (
                    <div className="bg-[#111624] border border-white/[0.06] rounded-2xl p-5 mb-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <div className="text-4xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                            {((totalRatings * averageRating + totalFanRatings * averageFanRating) / (totalRatings + totalFanRatings)).toFixed(1)}
                          </div>
                          <div>
                            <div className="flex items-center gap-1">
                              {[...Array(5)].map((_, i) => {
                                const combinedAverage = (totalRatings * averageRating + totalFanRatings * averageFanRating) / (totalRatings + totalFanRatings);
                                return (
                                  <svg
                                    key={i}
                                    className={`w-5 h-5 ${i < Math.floor(combinedAverage) ? "text-[#f5c451]" : "text-gray-700"}`}
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                  </svg>
                                );
                              })}
                            </div>
                            <p className="text-gray-500 text-sm mt-1">Based on {totalRatings + totalFanRatings} review{(totalRatings + totalFanRatings) !== 1 ? 's' : ''}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* All Reviews List - Combined */}
                  {(ratings_stats === "loading" || fanRatings_stats === "loading") ? (
                    <div className="space-y-4">
                      {Array.from({ length: 3 }).map((_, index) => (
                        <div key={index} className="bg-[#111624] border border-white/[0.06] rounded-2xl p-4 animate-pulse">
                          <div className="flex items-center mb-3">
                            <div className="w-10 h-10 bg-white/[0.06] rounded-full mr-3" />
                            <div className="flex-1">
                              <div className="h-4 bg-white/[0.06] rounded w-24 mb-2" />
                              <div className="h-3 bg-white/[0.06] rounded w-16" />
                            </div>
                          </div>
                          <div className="h-4 bg-white/[0.06] rounded w-full mb-2" />
                          <div className="h-4 bg-white/[0.06] rounded w-3/4" />
                        </div>
                      ))}
                    </div>
                  ) : (ratings.length === 0 && fanRatings.length === 0) ? (
                    <div className="text-center py-16 px-4">
                      <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mx-auto mb-4">
                        <svg className="w-7 h-7 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                        </svg>
                      </div>
                     <p className="text-gray-300 font-semibold text-lg">New to booking</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Fan-to-Creator Ratings */}
                      {ratings.slice(0, reviewsShown).map((review) => (
                        <div key={`fan-to-creator-${review._id || review.requestId}`} className="bg-[#111624] border border-white/[0.06] rounded-2xl p-4 flex flex-col relative">
                          {/* VIP Badge for fan reviewer - on main container */}
                          {review.fanIsVip && (
                            <VIPBadge
                              size="lg"
                              className="absolute top-3 left-9 z-[1]"
                              isVip={review.fanIsVip}
                              vipEndDate={review.fanVipEndDate}
                            />
                          )}
                          <div className="flex items-center mb-3">
                            <div className="relative w-10 h-10 rounded-full overflow-hidden mr-3 p-[2px]" style={{ background: "linear-gradient(135deg, #6c63ff, #9b59f5)" }}>
                              <div className="w-full h-full rounded-full overflow-hidden bg-[#080b14]">
                                {(() => {
                                  const profileImage = review.fanPhoto;
                                  const userName = review.fanName;
                                  const initials = userName.split(/\s+/).map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || "?";

                                  if (profileImage && profileImage.trim() && profileImage !== "null" && profileImage !== "undefined") {
                                    return (
                                      <Image
                                        src={profileImage}
                                        alt={review.fanName}
                                        width={40}
                                        height={40}
                                        className="w-full h-full object-cover"
                                      />
                                    );
                                  }

                                  return (
                                    <div className="w-full h-full bg-gradient-to-br from-[#1a1f35] to-[#111624] flex items-center justify-center text-white text-sm font-semibold">
                                      {initials}
                                    </div>
                                  );
                                })()}
                              </div>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                {review.fanUsername && (
                                  <p className="text-gray-300 text-sm font-medium">{review.fanUsername}</p>
                                )}
                                <span className="text-[10px] font-semibold uppercase tracking-wide bg-[#6c63ff]/15 text-[#c9c4ff] border border-[#6c63ff]/25 px-2 py-0.5 rounded-full">Fan</span>
                              </div>
                              <div className="flex items-center gap-1 mt-1">
                                {[...Array(5)].map((_, i) => (
                                  <svg
                                    key={i}
                                    className={`w-4 h-4 ${i < review.rating ? "text-[#f5c451]" : "text-gray-700"}`}
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                  </svg>
                                ))}
                                <span className="text-gray-500 text-xs flex items-center gap-1 ml-2">
                                  {review.hostType} • {new Date(review.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </div>
                          <p className="text-gray-300 leading-relaxed text-sm">{review.feedback}</p>
                        </div>
                      ))}

                      {/* Creator-to-Fan Ratings */}
                      {fanRatings.slice(0, reviewsShown).map((rating) => (
                        <div key={`creator-to-fan-${rating._id || rating.requestId}`} className="bg-[#111624] border border-white/[0.06] rounded-2xl p-4 flex flex-col relative">
                          {/* VIP Badge for creator reviewer - on main container */}
                          {rating.creatorIsVip && (
                            <VIPBadge
                              size="lg"
                              className="absolute top-2 left-9 z-[1]"
                              isVip={rating.creatorIsVip}
                              vipEndDate={rating.creatorVipEndDate}
                            />
                          )}
                          <div className="flex items-center mb-3">
                            <div className="relative w-10 h-10 rounded-full overflow-hidden mr-3 p-[2px]" style={{ background: "linear-gradient(135deg, #2dd4bf, #14b8a6)" }}>
                              <div className="w-full h-full rounded-full overflow-hidden bg-[#080b14]">
                                {(() => {
                                  const profileImage = rating.creatorPhoto;
                                  const userName = rating.creatorName;
                                  const initials = userName.split(/\s+/).map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || "?";

                                  if (profileImage && profileImage.trim() && profileImage !== "null" && profileImage !== "undefined") {
                                    return (
                                      <Image
                                        src={profileImage}
                                        alt={rating.creatorName}
                                        width={40}
                                        height={40}
                                        className="w-full h-full object-cover"
                                      />
                                    );
                                  }

                                  return (
                                    <div className="w-full h-full bg-gradient-to-br from-[#1a1f35] to-[#111624] flex items-center justify-center text-white text-sm font-semibold">
                                      {initials}
                                    </div>
                                  );
                                })()}
                              </div>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                {rating.creatorUsername && (
                                  <p className="text-gray-300 text-sm font-medium">{rating.creatorUsername}</p>
                                )}
                                <span className="text-[10px] font-semibold uppercase tracking-wide bg-[#2dd4bf]/15 text-[#5eead4] border border-[#2dd4bf]/25 px-2 py-0.5 rounded-full">Creator</span>
                              </div>
                              <div className="flex items-center gap-1 mt-1">
                                {[...Array(5)].map((_, i) => (
                                  <svg
                                    key={i}
                                    className={`w-4 h-4 ${i < rating.rating ? "text-[#f5c451]" : "text-gray-700"}`}
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                  </svg>
                                ))}
                                <span className="text-gray-500 text-xs flex items-center gap-1 ml-2">
                                  {rating.hostType} • {new Date(rating.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </div>
                          <p className="text-gray-300 leading-relaxed text-sm">{rating.feedback}</p>
                        </div>
                      ))}

                     {(ratings.length > reviewsShown || fanRatings.length > reviewsShown) && (
                        <div className="flex justify-center pt-2">
                          <button
                            onClick={() => setReviewsShown((n) => n + 20)}
                            className="px-6 py-2.5 text-sm font-semibold rounded-xl bg-white/[0.06] border border-white/[0.1] text-white hover:bg-white/[0.1] transition"
                          >
                            Show more reviews
                          </button>
                        </div>
                      )}

                    </div>
                  )}
                </div>
              ),
            }
          ]}
        />
      </div>

   {/* Purchase Confirmation Modal */}
      {showPurchaseModal && purchasePost && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <Notifybuy
            price={parseFloat(purchasePost.price || 0)}
            buy={confirmPurchase}
            cancel={() => {
              setShowPurchaseModal(false);
              setPurchasePost(null);
            }}
            isProcessing={isPurchasing}
            insufficientBalance={userBalance < parseFloat(purchasePost.price || 0)}
            currentBalance={userBalance}
            onBuyGold={() => {
              setShowPurchaseModal(false);
              setPurchasePost(null);
              router.push('/buy-gold');
            }}
          />
        </div>
      )}


      {/* Edit Exclusive Post Modal */}

      {showEditExclusiveModal && editingExclusivePost && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4">

          <div className="bg-[#080b14] dark:bg-[#111624] rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">

            <div className="sticky top-0 bg-[#080b14] dark:bg-[#111624] border-b border-gray-700 px-6 py-4 flex items-center justify-between">

              <h2 className="text-xl font-semibold text-white">Edit Exclusive Content</h2>

              <button

                onClick={() => {

                  setShowEditExclusiveModal(false);

                  setEditingExclusivePost(null);

                  setEditExclusiveContent("");

                  setEditExclusivePrice("");

                  setEditExclusiveFile(null);

                  setEditExclusivePreview(null);

                }}

                className="text-gray-400 hover:text-white transition-colors"

              >

                <X className="w-6 h-6" />

              </button>

            </div>



            <div className="p-6 space-y-6">

              {/* Current Media Preview */}

              {!editExclusivePreview && editingExclusivePost?.postfilelink && (

                <div>

                  <label className="block text-sm font-medium text-gray-300 mb-2">

                    Current Media

                  </label>

                  <div className="border border-gray-600 rounded-lg p-4">

                    {editingExclusivePost.posttype === "image" ? (

                      <img

                        src={editingExclusivePost.postfilelink}

                        alt="Current content"

                        className="max-h-64 mx-auto rounded-lg"

                      />

                    ) : editingExclusivePost.posttype === "video" ? (

                      <div className="w-full">
                        <VideoComponent
                          post={editingExclusivePost}
                          src={editingExclusivePost.postfilelink}
                          pathUrlPrimary=""
                          queryUrlFallback=""
                          pathUrlFallback=""
                        />
                      </div>

                    ) : null}

                  </div>

                </div>

              )}



              {/* File Upload Area - Optional (only if user wants to change media) */}

              <div>

                <label className="block text-sm font-medium text-gray-300 mb-2">

                  Change Media (Optional)

                </label>

                <div

                  className="border-2 border-dashed border-gray-600 dark:border-gray-500 rounded-lg p-8 text-center cursor-pointer hover:border-orange-500 dark:hover:border-orange-500 transition-colors"

                  onClick={() => {

                    const input = document.createElement('input');

                    input.type = 'file';

                    input.accept = 'image/*,video/*';

                    input.onchange = (e) => {

                      const file = (e.target as HTMLInputElement).files?.[0];

                      if (file) {

                        const maxImageSize = 10 * 1024 * 1024; // 10MB
                        const maxVideoSize = 50 * 1024 * 1024; // 50MB

                        if (file.type.startsWith('image/') && file.size > maxImageSize) {
                          toast.error("Image too large. Max size is 10 MB.");
                          return;
                        }
                        if (file.type.startsWith('video/') && file.size > maxVideoSize) {
                          toast.error("Video too large. Max size is 50 MB.");
                          return;
                        }

                        setEditExclusiveFile(file);

                        const reader = new FileReader();

                        reader.onloadend = () => {

                          setEditExclusivePreview(reader.result as string);

                        };

                        if (file.type.startsWith('image/')) {

                          reader.readAsDataURL(file);

                        } else if (file.type.startsWith('video/')) {

                          reader.readAsDataURL(file);

                        }

                      }

                    };

                    input.click();

                  }}

                >

                  {editExclusivePreview ? (

                    <div className="space-y-4">

                      {editExclusiveFile?.type.startsWith('image/') ? (

                        <img

                          src={editExclusivePreview}

                          alt="Preview"

                          className="max-h-64 mx-auto rounded-lg"

                        />

                      ) : editExclusiveFile?.type.startsWith('video/') ? (

                        <div className="w-full">
                          <VideoComponent
                            post={{
                              _id: 'edit-preview',
                              postid: 'edit-preview',
                              id: 'edit-preview'
                            }}
                            src={editExclusivePreview}
                            pathUrlPrimary=""
                            queryUrlFallback=""
                            pathUrlFallback=""
                          />
                        </div>

                      ) : null}

                      <p className="text-sm text-gray-400">{editExclusiveFile?.name}</p>

                      <button

                        type="button"

                        onClick={(e) => {

                          e.stopPropagation();

                          setEditExclusiveFile(null);

                          setEditExclusivePreview(null);

                        }}

                        className="text-sm text-orange-500 hover:text-orange-600"

                      >

                        Remove

                      </button>

                    </div>

                  ) : (

                    <div>

                      <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />

                      <p className="text-gray-400 mb-2">Click to upload new media</p>

                      <p className="text-sm text-gray-500">Leave empty to keep current media</p>

                    </div>

                  )}

                </div>

              </div>



              {/* Content/Description Input */}

              <div>

                <label className="block text-sm font-medium text-gray-300 mb-2">

                  Description

                </label>

                <textarea

                  value={editExclusiveContent}

                  onChange={(e) => setEditExclusiveContent(e.target.value)}

                  placeholder="Add a description for your exclusive content..."

                  rows={3}

                  className="w-full px-4 py-2 bg-[#111624] dark:bg-gray-700 border border-gray-600 dark:border-gray-500 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"

                />

              </div>



              {/* Price Input */}

              <div>

                <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">

                  Price

                  <span className="text-yellow-400 text-lg">🪙</span>

                </label>

                <input

                  type="number"

                  min="0"

                  step="0.01"

                  value={editExclusivePrice}

                  onChange={(e) => setEditExclusivePrice(e.target.value)}

                  placeholder="0.00"

                  className="w-full px-4 py-2 bg-[#111624] dark:bg-gray-700 border border-gray-600 dark:border-gray-500 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500"

                />

                <p className="text-xs text-gray-500 mt-1">Set the price for this exclusive content</p>

              </div>



              {/* Submit Button */}

              <div className="flex gap-3">

                <button

                  onClick={() => {

                    setShowEditExclusiveModal(false);

                    setEditingExclusivePost(null);

                    setEditExclusiveContent("");

                    setEditExclusivePrice("");

                    setEditExclusiveFile(null);

                    setEditExclusivePreview(null);

                  }}

                  className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"

                >

                  Cancel

                </button>

                <button

                  onClick={async () => {

                    if (!editExclusivePrice || parseFloat(editExclusivePrice) <= 0) {

                      toast.error("Please enter a valid price");

                      return;

                    }



                    setIsUpdatingExclusive(true);



                    try {

                      const userid = loggedInUserId || localUserid;

                      const authToken = token;



                      if (!userid || !editingExclusivePost?._id) {

                        toast.error("Missing required information");

                        setIsUpdatingExclusive(false);

                        return;

                      }



                      // Create FormData

                      const formData = new FormData();

                      if (editExclusiveFile) {

                        formData.append("file", editExclusiveFile);

                      }

                      formData.append("data", JSON.stringify({

                        postid: editingExclusivePost._id,

                        userid,

                        content: editExclusiveContent || "",

                        price: parseFloat(editExclusivePrice),

                      }));



                      // Update post

                      const response = await axios.put(`${API_URL}/updateExclusivePost`, formData, {

                        headers: {

                          "Content-Type": "multipart/form-data",

                          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),

                        },

                      });



                      if (response.data.ok) {

                        toast.success("Exclusive post updated successfully!");

                        setShowEditExclusiveModal(false);

                        setEditingExclusivePost(null);

                        setEditExclusiveContent("");

                        setEditExclusivePrice("");

                        setEditExclusiveFile(null);

                        setEditExclusivePreview(null);

                        // Refresh exclusive posts

                        if (targetUserId) {

                          fetchExclusivePosts(String(targetUserId));

                        }

                      } else {

                        toast.error(response.data.message || "Update failed");

                      }

                    } catch (error: any) {

                      console.error("Update error:", error);

                      const errorMessage = error.response?.data?.message || error.message || "Update failed. Please try again.";

                      toast.error(errorMessage);

                    } finally {

                      setIsUpdatingExclusive(false);

                    }

                  }}

                  disabled={isUpdatingExclusive}

                  className="flex-1 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"

                >

                  {isUpdatingExclusive ? "Updating..." : "Update"}

                </button>

              </div>

            </div>

          </div>

        </div>

      )}

    </div>
    </>

  );

};



export default Profile;