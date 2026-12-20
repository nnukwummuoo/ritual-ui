/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import PacmanLoader from "react-spinners/PacmanLoader";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import "material-react-toastify/dist/ReactToastify.css";
import { useAuthToken } from "@/lib/hooks/useAuthToken";
import { useUserId } from "@/lib/hooks/useUserId";
import { createCreatorMultipart, checkUserPortfolio } from "@/api/creator";
import { useAuth } from "@/lib/context/auth-context";
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "@/store/store";
import { getprofile } from "@/store/profile";
import { countryList } from "@/components/CountrySelect/countryList";
import { Country, State, City } from "country-state-city";
import { formatTourDateRange } from "@/utils/tourFormat";
import { X } from "lucide-react";
import ExclusiveContentSection from "@/app/creator/ExclusiveContentSection";
import { URL as API_BASE_URL } from "@/api/config"; 
import { useVipPath } from "@/hooks/useVipPath";

const DAY_OPTIONS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

const CATEGORY_OPTIONS = [
   {
    value: "Fan date",
    title: "Fan Date",
    description: "An exclusive in-person date experience",
    icon: "❤️",
    iconBg: "rgba(244,114,182,.1)",
  },
  {
    value: "Fan meet",
    title: "Fan Meet & Greet",
    description: "In-person meet",
    icon: "🤝",
    iconBg: "rgba(108,99,255,.12)",
  },
  {
    value: "Fan call",
    title: "Fan Call",
    description: "One-on-one video or voice call with your fan",
    icon: "📱",
    iconBg: "rgba(45,212,191,.1)",
  },
];

const MAX_PHOTOS = 9;

// ── AM / PM hour lists matching the HTML exactly ──────────────────────────
const AM_HOURS = [
  "12:00AM","1:00AM","2:00AM","3:00AM","4:00AM","5:00AM",
  "6:00AM","7:00AM","8:00AM","9:00AM","10:00AM","11:00AM",
];
const PM_HOURS = [
  "12:00PM","1:00PM","2:00PM","3:00PM","4:00PM","5:00PM",
  "6:00PM","7:00PM","8:00PM","9:00PM","10:00PM","11:00PM",
];

type CreateCreatorPortfolioProps = {
  adminMode?: boolean;
  targetUserId?: string;
  targetUserName?: string;
  adminToken?: string;
  onSuccess?: (portfolioId: string) => void;
  onCancel?: () => void;
};

export default function CreateCreatorPortfolio({
  adminMode = false,
  targetUserId,
  targetUserName,
  adminToken,
  onSuccess,
  onCancel,
}: CreateCreatorPortfolioProps) {
  const { session } = useAuth();
  const sessionUserId = session?._id ?? useUserId();
  const userid = adminMode && targetUserId ? targetUserId : sessionUserId;
  const authToken = useAuthToken();
  const token = adminToken || authToken || session?.token;
  const vipPath = useVipPath();

  // Schedule Tour is VIP-only (admins creating on someone's behalf are allowed)
  const [canAddTour, setCanAddTour] = useState(false);
  useEffect(() => {
    if (!userid || !token) return;
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch(`${API_BASE_URL}/vip/status`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ userid }),
        });
        const j = await r.json();
        const s = j?.vipStatus;
        if (!cancelled && s) setCanAddTour(!!(s.canViewVipContent ?? s.isVip) || adminMode);
      } catch {}
    })();
    return () => { cancelled = true; };
  }, [userid, token, adminMode]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const profile = useSelector((state: RootState) => state.profile);
  const reduxUserId = useSelector((state: RootState) => state.register.userID);
  const isCreatorVerified = useSelector((state: RootState) => state.profile.creator_verified);

  // ── Draft persistence: survives navigating away (e.g. to upload exclusive content) and back ──
  const DRAFT_KEY = adminMode
    ? `mmeko_admin_create_portfolio_draft_${targetUserId}`
    : "mmeko_create_portfolio_draft";
  const readDraft = (): any => {
    if (typeof window === "undefined") return {};
    try {
      return JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "{}");
    } catch {
      return {};
    }
  };

  const [loading, setLoading] = useState(false);
  const [showFileSizeModal, setShowFileSizeModal] = useState(false);
  const [name, setname] = useState(() => readDraft().name ?? "");
  const [location, setlocation] = useState(() => readDraft().location ?? "");
  const [countryQuery, setCountryQuery] = useState(() => readDraft().countryQuery ?? "");
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [gender, setgender] = useState(() => readDraft().gender ?? "");
  const [pm, setpm] = useState<"AM" | "PM">("PM");
  // ── CHANGED: default duration 30, step 5, min 5 ──
  const [duration, setduration] = useState(() => readDraft().duration ?? "30");
  const [price, setprice] = useState(() => readDraft().price ?? "");
  const [priceValue, setPriceValue] = useState<number | null>(() => readDraft().priceValue ?? null);
  const [discription, setdiscription] = useState(() => readDraft().discription ?? "");
  const [exclusiveEnabled, setExclusiveEnabled] = useState(() => readDraft().exclusiveEnabled ?? true);
  const [disablebut, setdisablebut] = useState(false);
  const [hosttype, sethosttype] = useState(() => readDraft().hosttype ?? "Fan date");
  const [preferredLocation, setPreferredLocation] = useState(() => readDraft().preferredLocation ?? "");
   const [locationFixed, setLocationFixed] = useState<boolean>(() => readDraft().locationFixed ?? false);
  const [imglist, setimglist] = useState<string[]>([]);
  const [photolink, setphotolink] = useState<File[]>([]);
  // ── CHANGED: popover instead of modal ──
  const [showRatesPopover, setShowRatesPopover] = useState(false);
  const [hasOpenedRatesInfo, setHasOpenedRatesInfo] = useState(false);
  const [isShakingRatesBtn, setIsShakingRatesBtn] = useState(false);

  // Periodically shake the Gold-conversion "?" button until the creator
  // actually opens it once — stops nagging the moment they've engaged with it.
  useEffect(() => {
    if (hasOpenedRatesInfo) return;

    const triggerShake = () => {
      setIsShakingRatesBtn(true);
      setTimeout(() => setIsShakingRatesBtn(false), 820);
    };

    const kickoff = setTimeout(triggerShake, 1200);
    const interval = setInterval(triggerShake, 4000);

    return () => {
      clearTimeout(kickoff);
      clearInterval(interval);
    };
  }, [hasOpenedRatesInfo]);
  const [selectedTimes, setSelectedTimes] = useState<string[]>(() => readDraft().selectedTimes ?? []);
  const [selectedDays, setSelectedDays] = useState<string[]>(() => readDraft().selectedDays ?? []);

  // State/Province + country
  const [selectedCountryCode, setSelectedCountryCode] = useState(() => readDraft().selectedCountryCode ?? "");
const [stateQuery, setStateQuery] = useState(() => readDraft().stateQuery ?? "");
const [showStateDropdown, setShowStateDropdown] = useState(false);
const [selectedState, setSelectedState] = useState(() => readDraft().selectedState ?? "");
const [selectedStateCode, setSelectedStateCode] = useState(() => readDraft().selectedStateCode ?? "");
const [cityQuery, setCityQuery] = useState(() => readDraft().cityQuery ?? "");
const [showCityDropdown, setShowCityDropdown] = useState(false);
const [selectedCity, setSelectedCity] = useState(() => readDraft().selectedCity ?? "");


 const allCountries = useMemo(() => Country.getAllCountries(), []);

const filteredCountries = useMemo(() => {
  const query = countryQuery.trim().toLowerCase();
  const names = allCountries.map((c) => c.name);
  if (!query) return names.slice(0, 12);
  return names.filter((c) => c.toLowerCase().includes(query)).slice(0, 12);
}, [countryQuery, allCountries]);

const availableStates = useMemo(() => {
  if (!selectedCountryCode) return [];
  return State.getStatesOfCountry(selectedCountryCode);
}, [selectedCountryCode]);

const availableCities = useMemo(() => {
  if (!selectedCountryCode || !selectedStateCode) return [];
  return City.getCitiesOfState(selectedCountryCode, selectedStateCode);
}, [selectedCountryCode, selectedStateCode]);

const filteredStates = useMemo(() => {
  const query = stateQuery.trim().toLowerCase();
  const list = availableStates.map((s) => s.name);
  if (!query) return list.slice(0, 12);
  return list.filter((s) => s.toLowerCase().includes(query)).slice(0, 12);
}, [stateQuery, availableStates]);

const filteredCities = useMemo(() => {
  const query = cityQuery.trim().toLowerCase();
  const list = availableCities.map((c) => c.name);
  if (!query) return list.slice(0, 12);
  return list.filter((c) => c.toLowerCase().includes(query)).slice(0, 12);
}, [cityQuery, availableCities]);

// Tour scheduling (optional, multiple allowed)
type Tour = { city: string; stateCode: string; state: string; countryCode: string; startDate: string; endDate: string };
const [tours, setTours] = useState<Tour[]>(() => readDraft().tours ?? []);

// Persist the form as a draft so it survives navigating away (e.g. to upload
// exclusive content) and back. Note: uploaded photo Files are intentionally
// NOT persisted here — browser File objects can't survive a route change.
useEffect(() => {
  try {
    sessionStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({
        name,
        location,
        countryQuery,
        gender,
        duration,
        price,
        priceValue,
        discription,
       exclusiveEnabled,
        hosttype,
        preferredLocation,
        locationFixed,
        selectedTimes,
        selectedDays,
        selectedCountryCode,
        stateQuery,
        selectedState,
        selectedStateCode,
        cityQuery,
        selectedCity,
        tours,
      })
    );
  } catch {}
}, [
  name, location, countryQuery, gender, duration, price, priceValue,
  discription, exclusiveEnabled, hosttype, preferredLocation, locationFixed, selectedTimes, selectedDays,
  selectedCountryCode, stateQuery, selectedState, selectedStateCode,
  cityQuery, selectedCity, tours,
]);
const [tourCountryCode, setTourCountryCode] = useState("");
const [tourStateQuery, setTourStateQuery] = useState("");
const [showTourStateDropdown, setShowTourStateDropdown] = useState(false);
const [tourSelectedState, setTourSelectedState] = useState("");
const [tourStartDate, setTourStartDate] = useState("");
const [tourEndDate, setTourEndDate] = useState("");
const [showTourDates, setShowTourDates] = useState(false);
const [tourSelectedStateCode, setTourSelectedStateCode] = useState("");
const [tourCityQuery, setTourCityQuery] = useState("");
const [showTourCityDropdown, setShowTourCityDropdown] = useState(false);
const [tourSelectedCity, setTourSelectedCity] = useState("");

const tourAvailableCities = useMemo(() => {
  if (!tourCountryCode || !tourSelectedStateCode) return [];
  return City.getCitiesOfState(tourCountryCode, tourSelectedStateCode);
}, [tourCountryCode, tourSelectedStateCode]);

const tourAvailableStates = useMemo(() => {
  if (!tourCountryCode) return [];
  return State.getStatesOfCountry(tourCountryCode);
}, [tourCountryCode]);

const filteredTourCities = useMemo(() => {
  const query = tourCityQuery.trim().toLowerCase();
  const list = tourAvailableCities.map((c) => c.name);
  if (!query) return list.slice(0, 12);
  return list.filter((c) => c.toLowerCase().includes(query)).slice(0, 12);
}, [tourCityQuery, tourAvailableCities]);

const filteredTourStates = useMemo(() => {
  const query = tourStateQuery.trim().toLowerCase();
  const list = tourAvailableStates.map((s) => s.name);
  if (!query) return list.slice(0, 12);
  return list.filter((s) => s.toLowerCase().includes(query)).slice(0, 12);
}, [tourStateQuery, tourAvailableStates]);

// Dates unlock once the country (plus state/city where the country has them) is chosen
const tourDatesReady =
  !!tourCountryCode &&
  (tourAvailableStates.length === 0 ||
    (!!tourSelectedState && (tourAvailableCities.length === 0 || !!tourSelectedCity)));

const addTour = () => {
  if (!canAddTour) {
    toast.error("Schedule Tour is a VIP feature");
    return;
  }
  if (!tourDatesReady || !tourStartDate || !tourEndDate) {
    toast.error("Complete the tour location and both dates to add a tour");
    return;
  }
  if (new Date(tourEndDate) < new Date(tourStartDate)) {
    toast.error("End date must be after start date");
    return;
  }
  setTours((prev) => [...prev, { city: tourSelectedCity, stateCode: tourSelectedStateCode, state: tourSelectedState, countryCode: tourCountryCode, startDate: tourStartDate, endDate: tourEndDate }]);
  setTourSelectedCity("");
  setTourCityQuery("");
  setTourSelectedState("");
  setTourSelectedStateCode("");
  setTourStateQuery("");
  setTourCountryCode("");
  setTourStartDate("");
  setTourEndDate("");
  setShowTourDates(false);
};

const removeTour = (index: number) => {
  setTours((prev) => prev.filter((_, i) => i !== index));
};


  const durationValue = hosttype === "Fan date" ? 60 : 30;

  useEffect(() => {
    setduration(String(durationValue));
  }, [durationValue]);

  const hourValues = pm === "AM" ? AM_HOURS : PM_HOURS;

  const displayedSlots = useMemo(() => {
    return Array.from({ length: MAX_PHOTOS }, (_, i) => imglist[i] || null);
  }, [imglist]);

 // 1 Gold = $0.04 — live USD equivalent of whatever the creator types
  const GOLD_TO_USD = 0.04;
  const rateUsdText = ((priceValue ?? 0) * GOLD_TO_USD).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const rateUnit =
    hosttype === "Fan call" ? "per minute" : hosttype === "Fan date" ? "per date" : "per meet";

  const ratePriceLabel =
    hosttype === "Fan call"
      ? "Enter your call rate per minute"
      : hosttype === "Fan date"
        ? "Enter rate for the Date in GOLD"
        : "Enter rate for the Meet in GOLD";

  // ── Autofill full name from user profile ────────────────────────────────
  useEffect(() => {
    if (adminMode) {
      if (targetUserName && (!name || name.trim() === "")) setname(targetUserName);
      return;
    }
    const currentUserId = reduxUserId || userid;
    if (currentUserId && (!profile.firstname || profile.status === "idle")) {
      let currentToken: string | undefined;
      try {
        const raw = localStorage.getItem("login");
        if (raw) {
          const data = JSON.parse(raw);
          currentToken = data?.accesstoken || data?.refreshtoken;
        }
      } catch {}
      if (currentToken) dispatch(getprofile({ userid: currentUserId, token: currentToken }));
    }
    if (profile?.firstname && profile.userId === currentUserId) {
      const fullName = `${profile.firstname} ${profile.lastname || ""}`.trim();
      if (fullName && (!name || name.trim() === "")) setname(fullName);
    } else {
      try {
        if (typeof window !== "undefined") {
          const raw = localStorage.getItem("login");
          if (raw) {
            const data = JSON.parse(raw);
            if (data?.firstname && data?.userID === currentUserId) {
              const fullName = `${data.firstname} ${data.lastname || ""}`.trim();
              if (fullName && (!name || name.trim() === "")) setname(fullName);
            }
          }
        }
      } catch {}
    }
  }, [profile, reduxUserId, userid, dispatch, name, adminMode, targetUserName]);

  // ── Check if user already has a portfolio ────────────────────────────────
  useEffect(() => {
    const checkExistingPortfolio = async () => {
      const currentUserId = adminMode ? userid : (reduxUserId || userid);
      if (!currentUserId || !token) return;
      try {
        const response = await checkUserPortfolio({ userid: currentUserId, token });
        if (response.ok && response.hasPortfolio) {
          toast.error("Portfolio already exists", { autoClose: false });
          setdisablebut(true);
        }
      } catch {}
    };
    checkExistingPortfolio();
  }, [reduxUserId, userid, token]);

  // ── CHANGED: step 5, min 5 ───────────────────────────────────────────────
  const updateDuration = (nextValue: number) => {
    const bounded = Math.max(5, Math.min(30, nextValue));
    setduration(String(bounded));
  };

  const updateHostType = (value: string) => sethosttype(value);

  const updatePriceValue = (rawValue: string) => {
    if (hosttype === "Fan call") {
      setprice(`${rawValue} GOLDper minute`);
    } else {
      setprice(`${rawValue} GOLD`);
    }
    const num = Number(rawValue || "");
    setPriceValue(Number.isFinite(num) && num > 0 ? num : null);
  };

  const checkuserInput = async () => {
    if (disablebut || loading) return;
    if (!name || name.trim() === "") return toast.error("Full name is required");
    if (!hosttype) return toast.error("Select host type");
    if (photolink.length <= 0) return toast.error("Please upload at least one image");
    if (!location) return toast.error("Location is required");
    if (availableStates.length > 0 && !selectedState) return toast.error("State / Province is required");
    if (availableCities.length > 0 && !selectedCity) return toast.error("City is required");
    if (!priceValue) return toast.error("Price is required");
    if (!discription) return toast.error("Write your description");
    if (!userid) return toast.error("Missing user, please login again");
    if (!token) return toast.error("Missing token");

    try {
      setdisablebut(true);
      setLoading(true);

      const hosttypeNormalized = hosttype.charAt(0).toUpperCase() + hosttype.slice(1).toLowerCase();

      const data = {
        userid,
        name: name.trim(),
        location: location.trim(),
         state: selectedState,
         city: selectedCity,
  tours: JSON.stringify(tours),
        price: priceValue != null ? String(priceValue) : "",
        displayPrice: price,
        duration,
        description: discription.trim(),
        gender,
        timeava: selectedTimes,
        daysava: selectedDays,
         hosttype: hosttypeNormalized,
        preferredLocation: hosttypeNormalized === "Fan call" ? "" : preferredLocation.trim(),
        locationFixed: hosttypeNormalized !== "Fan call" && preferredLocation.trim() !== "" && locationFixed,
        exclusiveContentEnabled: String(exclusiveEnabled),
      };

      // ── CHANGED: capture response to get hostid for redirect ────────────
      const response = await createCreatorMultipart({ token, userid, data, photolink });
      const hostid = response?.hostid || response?.data?.hostid || response?._id || response?.id || response?.data?._id;

      toast.success("Portfolio created successfully", { autoClose: 3000 });
      try { sessionStorage.removeItem(DRAFT_KEY); } catch {}
      if (adminMode) {
        setLoading(false);
        onSuccess?.(String(hostid || ""));
        return;
      }
      router.push(`/creators/${hostid}`);
    // window.location.href = "/creators";

    } catch (err: any) {
      const status = err?.response?.status;
      const data = err?.response?.data;
      const serverMsg = data?.message || data?.msg || data?.error || err?.message;
      const detail = typeof data === "object" ? JSON.stringify(data).slice(0, 400) : String(data || "");
      const msg = serverMsg ? String(serverMsg) : "Failed to create portfolio";
      toast.error(`${status ? `[${status}]` : ""}${msg}${detail && serverMsg !== detail ? `\n${detail}` : ""}`, { autoClose: 6000 });
      setdisablebut(false);
      setLoading(false);
    }
  };

  const handleImageUpload = (files: FileList) => {
    const selected: File[] = Array.from(files).filter((f) => f.type.startsWith("image/"));
    const oversizedFiles = selected.filter((f) => f.size > 10 * 1024 * 1024);
    if (oversizedFiles.length > 0) { setShowFileSizeModal(true); return; }
    const remaining = Math.max(0, MAX_PHOTOS - photolink.length);
    const slice = selected.slice(0, remaining);
    const previewUrls = slice.map((f) => URL.createObjectURL(f));
    setimglist((prev) => [...prev, ...previewUrls]);
    setphotolink((prev) => [...prev, ...slice]);
  };

  const removeImage = (index: number) => {
    setimglist((prev) => prev.filter((_, i) => i !== index));
    setphotolink((prev) => prev.filter((_, i) => i !== index));
  };

  if (!adminMode && !isCreatorVerified) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080b14]">
        <p className="text-xl text-white">You are not verified yet</p>
      </div>
    );
  }

  // Duration is always shown as its category's fixed maximum, so the bar is always full
  const durFillPct = 100;

  return (
    <div
      className={`${adminMode ? "rounded-xl" : "min-h-screen"} bg-[#080b14] text-slate-100`}
      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
      onClick={() => setShowRatesPopover(false)}
    > 

      {/* ── NAV ── */}
       {!adminMode && (
      <nav
        className="sticky top-0 z-40 mx-auto flex h-14 max-w-[520px] items-center justify-between border-b border-white/10 px-5"
        style={{ background: "rgba(8,11,20,.97)", backdropFilter: "blur(20px)" }}
      >
      
        <button
          type="button"
          onClick={() => router.back()}
          className="flex items-center gap-1 text-sm font-semibold text-slate-400 transition hover:text-white"
        >
          ← Back
        </button>
        <a href="#" className="flex items-center gap-2 no-underline">
          <div className="flex h-7 w-7 items-center justify-center rounded-[7px] bg-gradient-to-br from-[#6c63ff] to-[#9b59f5] text-xs font-black text-white">
            M
          </div>
          <span className="text-[15px] font-bold text-white">mmeko</span>
        </a>
        <div style={{ width: 60 }} />
      </nav>
       )}

      <div className="mx-auto max-w-[520px] px-5 pb-20 pt-7">

        {/* ── PAGE HEADER ── */}
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#6c63ff]/20 bg-[#6c63ff]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-[#a89cff]">
          ✦ Creator Portfolio
        </div>
        <h1 className="mb-1.5 text-[22px] font-extrabold tracking-tight text-white">
  {adminMode ? `Create Portfolio for ${targetUserName || "User"}` : "Create Your Portfolio"}
</h1>
        <p className="mb-8 text-[13px] leading-relaxed text-slate-400">
          Set up your creator profile so fans can discover and book a meet &amp; greet with you.
        </p>

        {/* ── PERSONAL INFO ── */}
        <SectionLabel>Personal Info</SectionLabel>

        <div className="mb-[18px]">
          <FieldLabel required>Full Name</FieldLabel>
          <input
            value={name}
            readOnly
            className="fi w-full rounded-[10px] border border-white/7 bg-[#111624] px-[14px] py-[13px] text-[13.5px] text-slate-200 outline-none opacity-80"
          />
        </div>

        <div className="mb-[18px]">
          <FieldLabel required>Gender</FieldLabel>
          {/* ── CHANGED: "Couples" option added, order matches HTML ── */}
          <select
            value={gender}
            onChange={(e) => setgender(e.currentTarget.value)}
            className="fi w-full appearance-none rounded-[10px] border border-white/7 bg-[#111624] px-[14px] py-[13px] text-[13.5px] text-slate-100 outline-none"
          >
            <option value="">Select gender</option>
            <option value="Man">Man</option>
            <option value="Woman">Woman</option>
            <option value="Couples">Couples</option>
            <option value="Trans">Trans</option>
          </select>
        </div>

        <div className="relative mb-[18px]">
          <FieldLabel required>Country</FieldLabel>
          <input
            value={countryQuery}
            onFocus={() => setShowCountryDropdown(true)}
            onBlur={() => {
  setTimeout(() => {
    setShowCountryDropdown(false);
    const match = countryList.find(
      (c) => c.toLowerCase() === countryQuery.trim().toLowerCase()
    );
    if (!match) {
      setCountryQuery("");
      setlocation("");
      setSelectedCountryCode("");
      setSelectedState("");
      setStateQuery("");
      setSelectedStateCode("");
      setSelectedCity("");
      setCityQuery("");
      toast.error("Please select a country from the list");
    }
  }, 150);
}}
            onChange={(e) => {
              setCountryQuery(e.currentTarget.value);
              setlocation(e.currentTarget.value.trim());
            }}
            placeholder="Search country..."
            className="w-full rounded-[10px] border border-white/7 bg-[#111624] px-[14px] py-[13px] text-[13.5px] text-slate-100 outline-none focus:border-[#6c63ff]/40"
          />
          {showCountryDropdown && filteredCountries.length > 0 && (
            <div className="absolute z-30 mt-2 max-h-56 w-full overflow-y-auto rounded-xl border border-white/10 bg-[#111624] shadow-2xl">
              {filteredCountries.map((country) => (
                <button
                  key={country}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                   setCountryQuery(country);
setlocation(country);
setShowCountryDropdown(false);
const matched = allCountries.find((c) => c.name === country);
setSelectedCountryCode(matched?.isoCode || "");
setSelectedState("");
setStateQuery("");
                  }}
                  className="block w-full border-b border-white/5 px-4 py-2.5 text-left text-sm text-slate-200 hover:bg-white/5"
                >
                  {country}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative mb-[18px]">
  <FieldLabel required>State / Province</FieldLabel>
  <input
    value={stateQuery}
    disabled={!selectedCountryCode}
    onFocus={() => setShowStateDropdown(true)}
    onBlur={() => {
  setTimeout(() => {
    setShowStateDropdown(false);
    const match = availableStates.find(
      (s) => s.name.toLowerCase() === stateQuery.trim().toLowerCase()
    );
    if (!match) {
      setStateQuery("");
      setSelectedState("");
      setSelectedStateCode("");
      setSelectedCity("");
      setCityQuery("");
      if (stateQuery.trim()) {
        toast.error("Please select a state/province from the list");
      }
    }
  }, 150);
}}
    onChange={(e) => setStateQuery(e.currentTarget.value)}
    placeholder={selectedCountryCode ? "Search state/province..." : "Select a country first"}
    className="w-full rounded-[10px] border border-white/7 bg-[#111624] px-[14px] py-[13px] text-[13.5px] text-slate-100 outline-none focus:border-[#6c63ff]/40 disabled:opacity-40"
  />
  {showStateDropdown && filteredStates.length > 0 && (
    <div className="absolute z-30 mt-2 max-h-56 w-full overflow-y-auto rounded-xl border border-white/10 bg-[#111624] shadow-2xl">
      {filteredStates.map((stateName) => (
        <button
          key={stateName}
          type="button"
          onMouseDown={(e) => {
  e.preventDefault();
  setStateQuery(stateName);
  setSelectedState(stateName);
  const matchedState = availableStates.find((s) => s.name === stateName);
  setSelectedStateCode(matchedState?.isoCode || "");
  setShowStateDropdown(false);
  setSelectedCity("");
  setCityQuery("");
}}
          className="block w-full border-b border-white/5 px-4 py-2.5 text-left text-sm text-slate-200 hover:bg-white/5"
        >
          {stateName}
        </button>
      ))}
    </div>
  )}
</div>

<div className="mb-[18px]">
  <FieldLabel required>City</FieldLabel>
  <div className="relative">
    <input
      value={cityQuery}
      disabled={!selectedStateCode}
      onFocus={() => setShowCityDropdown(true)}
      onBlur={() => {
  setTimeout(() => {
    setShowCityDropdown(false);
    const match = availableCities.find(
      (c) => c.name.toLowerCase() === cityQuery.trim().toLowerCase()
    );
    if (!match) {
      setCityQuery("");
      setSelectedCity("");
      if (cityQuery.trim()) {
        toast.error("Please select a city from the list");
      }
    }
  }, 150);
}}
      onChange={(e) => setCityQuery(e.currentTarget.value)}
      placeholder={selectedStateCode ? "Search city..." : "Select a state first"}
      className="w-full rounded-[10px] border border-white/7 bg-[#111624] px-[14px] py-[13px] text-[13.5px] text-slate-100 outline-none focus:border-[#6c63ff]/40 disabled:opacity-40"
    />
    {showCityDropdown && filteredCities.length > 0 && (
      <div className="absolute z-30 mt-2 max-h-56 w-full overflow-y-auto rounded-xl border border-white/10 bg-[#111624] shadow-2xl">
        {filteredCities.map((cityName) => (
          <button
            key={cityName}
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              setCityQuery(cityName);
              setSelectedCity(cityName);
              setShowCityDropdown(false);
            }}
            className="block w-full border-b border-white/5 px-4 py-2.5 text-left text-sm text-slate-200 hover:bg-white/5"
          >
            {cityName}
          </button>
        ))}
      </div>
    )}
  </div>
</div>

        <Divider />



        {/* ── AVAILABLE DAYS ── */}
        <SectionLabel>Available Days</SectionLabel>
        <div className="mb-6 flex flex-wrap gap-[7px]">
          {DAY_OPTIONS.map((day) => {
            const sel = selectedDays.includes(day);
            return (
              <button
                key={day}
                type="button"
                onClick={() =>
                  setSelectedDays((prev) =>
                    prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
                  )
                }
                style={{
                  width: 52, height: 48, borderRadius: 10,
                  fontSize: 10, fontWeight: 700, letterSpacing: ".03em",
                  border: sel ? "1px solid rgba(34,197,94,.25)" : "1px solid rgba(255,255,255,.07)",
                  background: sel ? "rgba(34,197,94,.08)" : "#111624",
                  color: sel ? "#22c55e" : "#475569",
                  cursor: "pointer", transition: "all .2s",
                }}
              >
                {day}
              </button>
            );
          })}
        </div>

        {/* ── AVAILABLE HOURS ── */}
        <SectionLabel>Available Hours</SectionLabel>
        <div className="mb-6 overflow-hidden rounded-xl border border-white/7 bg-[#111624]">
          {/* AM / PM tabs */}
          <div className="grid grid-cols-2 border-b border-white/7">
            {(["AM", "PM"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setpm(tab)}
                className="flex items-center justify-center gap-1.5 py-3 text-sm font-bold transition"
                style={{ background: pm === tab ? "rgba(108,99,255,.1)" : "transparent", color: pm === tab ? "#a89cff" : "#475569" }}
              >
                <span>{tab === "AM" ? "🌞" : "🌙"}</span>
                <span>{tab}</span>
              </button>
            ))}
          </div>
          {/* Hour chips */}
          <div className="grid grid-cols-3 gap-2 p-[14px]">
            {hourValues.map((h) => {
              const sel = selectedTimes.includes(h);
              return (
                <button
                  key={h}
                  type="button"
                  onClick={() =>
                    setSelectedTimes((prev) =>
                      prev.includes(h) ? prev.filter((t) => t !== h) : [...prev, h]
                    )
                  }
                  style={{
                    padding: "9px 8px", borderRadius: 8, fontSize: 12, fontWeight: 600,
                    textAlign: "center", cursor: "pointer", transition: "all .2s",
                    background: sel ? "rgba(108,99,255,.14)" : "#0e1220",
                    border: sel ? "1px solid rgba(108,99,255,.35)" : "1px solid rgba(255,255,255,.04)",
                    color: sel ? "#a89cff" : "#94a3b8",
                  }}
                >
                  {h}
                </button>
              );
            })}
          </div>
        </div>

        <Divider />

          <SectionLabel>Schedule Tour (optional)</SectionLabel>
<div className="mb-6">
  <p className="mb-3 text-[12.5px] leading-relaxed text-slate-500">
    Old tour dates that have passed won&apos;t be seen by fans in that city.
  </p>
  {!canAddTour && (
    <div className="mb-3 flex items-center justify-between gap-3 rounded-[10px] border border-amber-400/25 bg-amber-400/10 px-3.5 py-2.5 text-[12.5px] text-amber-200">
      <span><span className="mr-1.5 rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-extrabold tracking-wider">👑 VIP</span>Upgrade to VIP to schedule tours and reach fans in new cities.</span>
      <button type="button" onClick={() => router.push(vipPath)} className="shrink-0 font-bold text-amber-300 underline">Upgrade</button>
    </div>
  )}
  {tours.map((tour, i) => (
    <div key={i} className="flex items-center justify-between rounded-[10px] border border-white/7 bg-[#111624] px-[14px] py-[10px] mb-2 text-[13.5px] text-slate-100">
      <span>{[tour.city, tour.state, tour.countryCode].filter(Boolean).join(", ")}. {formatTourDateRange(tour.startDate, tour.endDate)}</span>
      <button type="button" onClick={() => removeTour(i)} className="text-red-400 hover:text-red-300">✕</button>
    </div>
  ))}

 <div style={!canAddTour ? { opacity: 0.4, pointerEvents: "none", filter: "grayscale(1)" } : undefined}>
  <select
    value={tourCountryCode}
    onChange={(e) => {
      setTourCountryCode(e.target.value);
      setTourSelectedState("");
      setTourSelectedStateCode("");
      setTourStateQuery("");
      setTourSelectedCity("");
      setTourCityQuery("");
      setShowTourDates(false);
    }}
    className="fi w-full appearance-none rounded-[10px] border border-white/7 bg-[#111624] px-[14px] py-[13px] text-[13.5px] text-slate-100 outline-none mb-2"
  >
    <option value="">Select country for tour</option>
    {allCountries.map((c) => (
      <option key={c.isoCode} value={c.isoCode}>{c.name}</option>
    ))}
  </select>

  {tourCountryCode && tourAvailableStates.length > 0 && (
    <div className="relative mb-2">
      <input
        value={tourStateQuery}
        onFocus={() => setShowTourStateDropdown(true)}
        onBlur={() => setTimeout(() => setShowTourStateDropdown(false), 150)}
        onChange={(e) => setTourStateQuery(e.currentTarget.value)}
        placeholder="Search state/province for tour..."
        className="w-full rounded-[10px] border border-white/7 bg-[#111624] px-[14px] py-[13px] text-[13.5px] text-slate-100 outline-none focus:border-[#6c63ff]/40"
      />
      {showTourStateDropdown && filteredTourStates.length > 0 && (
        <div className="absolute z-30 mt-2 max-h-56 w-full overflow-y-auto rounded-xl border border-white/10 bg-[#111624] shadow-2xl">
          {filteredTourStates.map((stateName) => (
            <button
              key={stateName}
              type="button"
              onMouseDown={(e) => {
  e.preventDefault();
  setTourStateQuery(stateName);
  setTourSelectedState(stateName);
  const matchedState = tourAvailableStates.find((s) => s.name === stateName);
  setTourSelectedStateCode(matchedState?.isoCode || "");
  setShowTourStateDropdown(false);
  setTourSelectedCity("");
  setTourCityQuery("");
}}
              className="block w-full border-b border-white/5 px-4 py-2.5 text-left text-sm text-slate-200 hover:bg-white/5"
            >
              {stateName}
            </button>
          ))}
        </div>
      )}
    </div>
  )}

  {tourSelectedStateCode && tourAvailableCities.length > 0 && (
  <div style={{ position: "relative", marginBottom: 8 }}>
    <input
      type="text"
      className="fi"
      value={tourCityQuery}
      onFocus={() => setShowTourCityDropdown(true)}
      onBlur={() => {
        setTimeout(() => {
          setShowTourCityDropdown(false);
          const match = tourAvailableCities.find(
            (c) => c.name.toLowerCase() === tourCityQuery.trim().toLowerCase()
          );
          if (!match) {
            setTourCityQuery("");
            setTourSelectedCity("");
            setShowTourDates(false);
            if (tourCityQuery.trim()) {
              toast.error("Please select a city from the list");
            }
          }
        }, 150);
      }}
      onChange={(e) => setTourCityQuery(e.currentTarget.value)}
      placeholder="Search city for tour..."
    />
    {showTourCityDropdown && filteredTourCities.length > 0 && (
      <div className="dropdown-panel">
        {filteredTourCities.map((cityName) => (
          <button
            key={cityName}
            type="button"
            className="dropdown-item"
            onMouseDown={(e) => {
              e.preventDefault();
              setTourCityQuery(cityName);
              setTourSelectedCity(cityName);
              setShowTourCityDropdown(false);
              setShowTourDates(true);
            }}
          >
            {cityName}
          </button>
        ))}
      </div>
    )}
  </div>
)}

  {tourDatesReady && (
    <div className="flex flex-wrap items-center gap-2">
      <input type="date" value={tourStartDate} onChange={(e) => setTourStartDate(e.target.value)} className="rounded-[10px] border border-white/7 bg-[#111624] px-[14px] py-[10px] text-[13.5px] text-slate-100 outline-none" />
      <span className="text-slate-400 text-sm">to</span>
      <input type="date" value={tourEndDate} onChange={(e) => setTourEndDate(e.target.value)} className="rounded-[10px] border border-white/7 bg-[#111624] px-[14px] py-[10px] text-[13.5px] text-slate-100 outline-none" />
      <button type="button" onClick={addTour} className="rounded-[10px] bg-[#6c63ff] px-4 py-[10px] text-[13.5px] font-medium text-white hover:bg-[#6c63ff]/90">
       Add Tour
      </button>
    </div>
  )}
  </div>
</div>

        <Divider />

        {/* ── CATEGORY ── */}
        <SectionLabel>Choose Category</SectionLabel>
        <div className="mb-6 flex flex-col gap-[10px]">
          {CATEGORY_OPTIONS.map((opt) => {
            const sel = hosttype === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => updateHostType(opt.value)}
                style={{
                  display: "flex", alignItems: "center", gap: 14, borderRadius: 12,
                  padding: "16px", textAlign: "left", cursor: "pointer", transition: "all .2s",
                  background: sel ? "rgba(108,99,255,.06)" : "#111624",
                  border: sel ? "1.5px solid rgba(108,99,255,.45)" : "1.5px solid rgba(255,255,255,.07)",
                }}
              >
                <div style={{ width: 40, height: 40, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0, background: opt.iconBg }}>
                  {opt.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9", marginBottom: 3 }}>{opt.title}</div>
                  <div style={{ fontSize: 11.5, color: "#94a3b8", lineHeight: 1.4 }}>{opt.description}</div>
                </div>
                <div style={{
                  width: 20, height: 20, borderRadius: "50%", flexShrink: 0, transition: "all .2s",
                  border: sel ? "2px solid #6c63ff" : "2px solid rgba(255,255,255,.15)",
                  background: sel ? "#6c63ff" : "transparent",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  {sel && <div style={{ width: 8, height: 8, borderRadius: "50%", background: "white" }} />}
                </div>
              </button>
            );
          })}
        </div>

       {/* ── PREFERRED MEET-UP LOCATION (not for Fan call) ── */}
        {hosttype !== "Fan call" && (
          <>
            <SectionLabel>Preferred Meet-up Location</SectionLabel>
            <div className="mb-6">
              <label className="mb-1.5 flex items-center gap-2 text-[12.5px] font-semibold text-slate-400">
                Enter your preferred meet up location
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10.5px] font-semibold text-slate-400">
                  Optional
                </span>
              </label>
              <input
                type="text"
                value={preferredLocation}
                onChange={(e) => {
                  setPreferredLocation(e.target.value);
                  if (!e.target.value.trim()) setLocationFixed(false);
                }}
                placeholder="e.g. Starbucks, Times Square, NYC"
                className="w-full rounded-[10px] border border-white/7 bg-[#111624] px-[14px] py-[13px] text-[13.5px] text-slate-100 outline-none focus:border-[#6c63ff]/40"
              />
             <p className="mt-2 text-[11.5px] leading-[1.5] text-slate-500">
                {locationFixed
                  ? "Fans can't change this location. They can only send a booking request for this exact spot."
                  : "Fans can change your preferred location to their own preferred location when sending a booking request."}
              </p>

              <div className="mt-3 flex items-center justify-between gap-3 rounded-[10px] border border-white/7 bg-[#111624] px-[14px] py-3">
                <div>
                  <div className="text-[13px] font-semibold text-slate-100">Fixed location</div>
                  <div className="text-[11.5px] text-slate-500">Only accept meetups at this location</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={locationFixed}
                  onClick={() => {
                    if (!locationFixed && !preferredLocation.trim()) {
                      toast.error("Enter a location first");
                      return;
                    }
                    setLocationFixed((v) => !v);
                  }}
                  style={{
                    width: 44, height: 24, borderRadius: 999, flexShrink: 0, position: "relative", cursor: "pointer",
                    border: "none", transition: "background .2s",
                    background: locationFixed ? "#6c63ff" : "rgba(255,255,255,.15)",
                  }}
                >
                  <span style={{
                    position: "absolute", top: 3, left: locationFixed ? 23 : 3, width: 18, height: 18,
                    borderRadius: "50%", background: "#fff", transition: "left .2s",
                  }} />
                </button>
              </div>
            </div>
          </>
        )}

        {/* ── YOUR RATE ── */}
        <SectionLabel>Your Rate</SectionLabel>
        <div className="relative mb-1.5">
          <FieldLabel required>{ratePriceLabel}</FieldLabel>
          <div className="flex items-start gap-[10px]">
            <div className="flex-1">
              <input
                className="w-full rounded-[10px] border border-white/7 bg-[#111624] px-[14px] py-[13px] text-[13.5px] text-slate-100 outline-none focus:border-[#6c63ff]/40"
                type="number"
                value={priceValue ?? ""}
                placeholder="e.g. 10000"
                min="0"
                onChange={(e) => updatePriceValue(e.currentTarget.value)}
              />
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="rounded-full border border-[#f5c451]/25 bg-[#f5c451]/[0.06] px-2.5 py-1 text-[12px] font-semibold text-[#f5c451]">
                  1 Gold = $0.04
                </span>
                {priceValue ? (
                  <span className="text-[13px] font-semibold text-emerald-400">
                    ≈ ${rateUsdText} USD {rateUnit}
                  </span>
                ) : (
                  <span className="text-[12px] text-slate-500">Enter an amount to see the USD value</span>
                )}
              </div>
            </div>

 {/* ── Gold conversion info button — shakes + glows until clicked once ── */}
            <div onClick={(e) => e.stopPropagation()} style={{ position: "relative", flexShrink: 0, width: 36, height: 36 }}>
              {!hasOpenedRatesInfo && (
                <span className="rates-btn-pulse-ring" />
              )}
              <button
                type="button"
                onClick={() => { setShowRatesPopover(true); setHasOpenedRatesInfo(true); }}
                title="Gold conversion info — click me!"
                className={isShakingRatesBtn ? "rates-btn-shake" : ""}
                style={{
                  position: "relative",
                  width: 36, height: 36, borderRadius: "50%",
                  background: hasOpenedRatesInfo ? "rgba(108,99,255,.12)" : "#6c63ff",
                  border: hasOpenedRatesInfo ? "1px solid rgba(108,99,255,.2)" : "1px solid rgba(155,89,245,.6)",
                  color: hasOpenedRatesInfo ? "#a89cff" : "#ffffff",
                  fontSize: 15, fontWeight: 800, cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: hasOpenedRatesInfo ? "none" : "0 0 0 0 rgba(108,99,255,.5)",
                  transition: "background .3s, border-color .3s, color .3s",
                }}
              >
                ?
              </button>
            </div>
          </div>
        </div>

        {/* Gold Conversion Modal */}
        {showRatesPopover && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4">
            <div className="bg-[#111624] rounded-2xl max-w-md w-full border border-white/[0.06] shadow-[0_30px_70px_-25px_rgba(0,0,0,0.7)]">
              <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
                <div className="flex items-center gap-3">
                  <svg viewBox="0 0 24 24" width="36" height="36" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                    <circle cx="12" cy="12" r="10" fill="#F5C451" />
                    <circle cx="12" cy="12" r="10" fill="none" stroke="#B8860B" strokeWidth="1.2" />
                    <circle cx="12" cy="12" r="7" fill="none" stroke="#B8860B" strokeWidth="0.8" opacity="0.45" />
                    <path d="M12 7.3l1.1 2.6 2.7.3-2 1.8.5 2.7-2.3-1.4-2.3 1.4.5-2.7-2-1.8 2.7-.3L12 7.3z" fill="#B8860B" opacity="0.55" />
                  </svg>
                  <h3 className="text-lg font-bold text-white">Gold Conversion</h3>
                </div>
                <button
                  onClick={() => setShowRatesPopover(false)}
                  className="text-gray-500 hover:text-white transition-colors"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6">
                <p className="text-sm text-gray-300 leading-relaxed">
                  Prices on mmeko are set in <span className="text-[#f5c451] font-semibold">Gold</span>, the platform's currency.
                </p>
                <div className="mt-4 bg-[#f5c451]/[0.06] border border-[#f5c451]/25 rounded-xl px-4 py-3 flex items-center justify-center gap-2">
                  <span className="text-[#f5c451] text-lg">🪙</span>
                  <span className="text-white font-bold text-base">1 Gold = $0.04</span>
                </div>
               <p className="text-xs text-gray-600 mt-3 leading-relaxed">
                 Enter your price in Gold.
                 </p>
                 <p className="text-xs text-gray-600 leading-relaxed">  
Example: If you want to charge $2 USD, enter 50 Gold.
</p>
<p className="text-xs text-gray-600 mt-3 leading-relaxed">
When a fan pays 50 Gold, it will show as $2 USD in your earnings.  
When you request a payout, you receive the full $2 USD.
                </p>
              </div>
              <div className="p-6 pt-0">
                <button
                  onClick={() => setShowRatesPopover(false)}
                  className="w-full px-4 py-3 bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] text-white rounded-xl font-semibold shadow-[0_10px_24px_-8px_rgba(108,99,255,0.5)] hover:-translate-y-0.5 transition-all"
                >
                  Got it
                </button>
              </div>
            </div>
          </div>
        )}
          

        <Divider />

        {/* ── DURATION (hidden for Fan Call) ── */}
 {hosttype !== "Fan call" && (
  <section className="mb-8">
    <SectionLabel>Duration</SectionLabel>

    <p className="text-gray-600 leading-relaxed text-xs sm:text-sm" style={{ marginTop: 6, marginBottom: 12 }}>
      {hosttype === "Fan date"
        ? "Fan Date is fixed at 1 hour for every booking — this keeps things fair and consistent for both you and your fans."
        : "Fan Meet is fixed at 30 minutes for every booking — this keeps things fair and consistent for both you and your fans."}
    </p>

    <div className="dur-wrap">
      <div className="dur-display">{hosttype === "Fan date" ? "1 hour" : `${durationValue} min`}</div>
    </div>
    <div className="dur-bar"><div className="dur-fill" style={{ width: `${durFillPct}%` }} /></div>
    <div className="dur-note">
      Fixed at {hosttype === "Fan date" ? "1 hour" : `${durationValue} minutes`} per {hosttype === "Fan date" ? "date" : "meet"}
    </div>
    <Divider />
  </section>
)}


       {!adminMode && (
          <>
            <ExclusiveContentSection
              userid={String(userid || "")}
              username={profile?.username || ""}
              token={String(token || "")}
              enabled={exclusiveEnabled}
              onToggleEnabled={setExclusiveEnabled}
            />
            <Divider />
          </>
        )}

        {/* ── ABOUT ME ── */}
        <SectionLabel>About Me</SectionLabel>
        <div className="mb-8">
          <FieldLabel required>Tell fans about yourself</FieldLabel>
          <textarea
            value={discription}
            onChange={(e) => setdiscription(e.currentTarget.value)}
            rows={4}
            placeholder="e.g. Laid back and fun to be around. I love good conversations and genuine connections..."
            className="w-full resize-none rounded-[10px] border border-white/7 bg-[#111624] px-[14px] py-[13px] text-[13.5px] leading-relaxed text-slate-100 outline-none focus:border-[#6c63ff]/40"
          />
        </div>

        <Divider />

        {/* ── PORTFOLIO PHOTOS ── */}
        <SectionLabel>Portfolio Photos</SectionLabel>
        <div className="mb-3 grid grid-cols-3 gap-[10px]">
          {displayedSlots.map((slot, index) => {
            if (!slot) {
              return (
                <button
                  key={`empty-${index}`}
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    aspectRatio: "1", borderRadius: 12, background: "#111624",
                    border: "1.5px dashed rgba(108,99,255,.25)",
                    display: "flex", flexDirection: "column", alignItems: "center",
                    justifyContent: "center", gap: 6, cursor: "pointer", transition: "all .2s",
                  }}
                >
                  <span style={{ fontSize: 24, opacity: .4 }}>📷</span>
                  <span style={{ fontSize: 10, color: "#475569", fontWeight: 600 }}>Add Photo</span>
                </button>
              );
            }
            return (
              <div
                key={`photo-${index}`}
                style={{ aspectRatio: "1", borderRadius: 12, overflow: "hidden", position: "relative", border: "1.5px solid rgba(108,99,255,.3)", background: "#111624" }}
              >
                <Image width={300} height={300} alt={`uploaded-${index}`} src={slot} className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  style={{
                    position: "absolute", top: 6, right: 6, width: 22, height: 22,
                    borderRadius: "50%", background: "rgba(0,0,0,.7)", border: "1px solid rgba(255,255,255,.15)",
                    color: "white", fontSize: 12, display: "flex", alignItems: "center",
                    justifyContent: "center", cursor: "pointer", zIndex: 5,
                  }}
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>

        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept="image/*"
          multiple
          onChange={(e) => { if (e.currentTarget.files?.length) handleImageUpload(e.currentTarget.files); }}
        />

        <p className="mb-8 text-[11.5px] leading-relaxed text-slate-500">
          Upload up to 9 photos. Choose clear, high-quality images that represent you well. Photos are reviewed before going live.
        </p>

        <Divider />

        {/* ── SUBMIT ── */}
        <button
          disabled={disablebut || loading}
          onClick={() => { if (!disablebut && !loading) checkuserInput(); }}
          style={{
            width: "100%", padding: 16, borderRadius: 14, marginBottom: 12,
            background: "linear-gradient(135deg,#6c63ff,#9b59f5)", border: "none",
            color: "white", fontSize: 15, fontWeight: 800, cursor: disablebut || loading ? "not-allowed" : "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            boxShadow: "0 6px 28px rgba(108,99,255,.4)", transition: "all .25s",
            opacity: disablebut || loading ? .4 : 1,
          }}
        >
          {loading ? "Creating Portfolio..." : "Create Portfolio →"}
        </button>

        <button
          type="button"
          onClick={() => (adminMode && onCancel ? onCancel() : router.back())}
          style={{
            width: "100%", padding: 14, borderRadius: 12, background: "transparent",
            border: "1px solid rgba(255,255,255,.07)", color: "#94a3b8",
            fontSize: 14, fontWeight: 600, cursor: "pointer", transition: "all .2s",
          }}
        >
          Cancel
        </button>

        <div className="mt-4 flex justify-between overflow-hidden">
          <PacmanLoader color="#9b59f5" loading={loading} size={12} />
          <PacmanLoader color="#9b59f5" loading={loading} size={12} />
          <PacmanLoader color="#9b59f5" loading={loading} size={12} />
        </div>
      </div>

      {/* ── FILE SIZE MODAL ── */}
      {showFileSizeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-md rounded-2xl bg-[#111624] p-5">
            <h3 className="mb-3 text-lg font-bold text-red-400">File Too Large</h3>
            <p className="mb-4 text-sm text-slate-200">Max size is 10 MB. Please trim or compress before uploading.</p>
            <button
              type="button"
              onClick={() => setShowFileSizeModal(false)}
              className="w-full rounded-xl bg-[#6c63ff] px-4 py-2.5 font-semibold text-white hover:bg-[#5d55ea]"
            >
              OK
            </button>
          </div>
        </div>
      )}

<style jsx global>{`
        @media (min-width: 768px) {
          html, body {
            overflow: auto !important;
            height: auto !important;
            background: #080b14 !important;
          }
        }
      `}</style>

      <style jsx>{`
  .dur-wrap{display:flex;align-items:center;gap:12px;}
  .dur-btn{width:38px;height:38px;border-radius:50%;background:#111624;border:1px solid rgba(255,255,255,.07);color:#94a3b8;font-size:20px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .2s;font-family:inherit;line-height:1;}
  .dur-btn:hover{border-color:rgba(108,99,255,.35);color:#a89cff;background:rgba(108,99,255,.08);}
  .dur-display{flex:1;background:#111624;border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:13px;text-align:center;font-size:16px;font-weight:800;letter-spacing:-.01em;}
  .dur-note{font-size:11px;color:#475569;text-align:center;margin-top:6px;}
  .dur-bar{height:4px;background:rgba(255,255,255,.04);border-radius:2px;margin-top:10px;overflow:hidden;}
  .dur-fill{height:100%;background:linear-gradient(90deg,#6c63ff,#9b59f5);border-radius:2px;transition:width .3s;}

  .rates-btn-shake{
    animation: rates-shake .82s cubic-bezier(.36,.07,.19,.97) both;
  }
  @keyframes rates-shake{
    10%, 90% { transform: translateX(-1px) rotate(-3deg); }
    20%, 80% { transform: translateX(2px) rotate(4deg); }
    30%, 50%, 70% { transform: translateX(-4px) rotate(-6deg) scale(1.06); }
    40%, 60% { transform: translateX(4px) rotate(6deg) scale(1.06); }
  }
  .rates-btn-pulse-ring{
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: rgba(108,99,255,.55);
    animation: rates-pulse-ring 1.8s cubic-bezier(.4,0,.6,1) infinite;
    pointer-events: none;
  }
  @keyframes rates-pulse-ring{
    0%   { transform: scale(1);    opacity: .65; }
    70%  { transform: scale(1.9);  opacity: 0;   }
    100% { transform: scale(1.9);  opacity: 0;   }
  }
`}</style>


    </div>


  );
}

// ── Small shared sub-components ──────────────────────────────────────────────
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-slate-500">
      <span style={{ display: "block", width: 16, height: 2, background: "#6c63ff", borderRadius: 2 }} />
      {children}
    </div>
  );
}

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="mb-1.5 block text-[12.5px] font-semibold text-slate-400">
      {children}{" "}
      {required && <span className="text-[11px] text-red-400">*</span>}
    </label>
  );
}

function Divider() {
  return <div style={{ height: 1, background: "rgba(255,255,255,.07)", margin: "28px 0" }} />;
}