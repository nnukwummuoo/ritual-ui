"use client";

import React, { useState, useEffect, useMemo } from "react";
// import { useSelector, useDispatch } from "react-redux";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import Modal from "@/components/modals";
import { useAuth } from "@/lib/context/auth-context";
import { countryList } from "@/components/CountrySelect/countryList";
import { CreatorCard, CreatorCardProps } from "./_components/card";
import CategoryButtonComponent from "./_components/CategoryButton";
import { getMyCreator, getAllCreators } from "@/api/creator";
import VIPBadge from "@/components/VIPBadge";
import FilterModal, { FilterState } from "./_components/FilterModal";
import { Pagination } from "./_components/Pagination"
 import { Country } from "country-state-city";
 import { URL as API_BASE } from "@/api/config";

export default function CreatorPage({ fallback }: { fallback?: React.ReactNode }) {
  // const login = useSelector((state: any) => state.register.logedin);
  // const mycreatorstatus = useSelector((state: any) => state.creator.mycreatorstatus);
  // const message = useSelector((state: any) => state.creator.message);
  // const mycreator = useSelector((state: any) => state.creator.mycreator);
  // const userid = useSelector((state: any) => state.register.userID);
  // const token = useSelector((state: any) => state.register.refreshtoken);
  // const ListofVerihost = useSelector(
  //   (state: any) => state.creator.ListofLivehost
  // );
  // const Listofhoststatus = useSelector(
  //   (state: any) => state.creator.Listofhoststatus
  // );

  const [searchQuery, setSearchQuery] = useState("");
  const [nameSearchQuery, setNameSearchQuery] = useState("");
  const [hosttypeSearchQuery, setHosttypeSearchQuery] = useState("");
  const [locationSearchQuery, setLocationSearchQuery] = useState("");
  const [genderSearchQuery, setGenderSearchQuery] = useState<string | null>(
    null
  );

  const [requestclick, setrequestclick] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [showCountries, setShowCountries] = useState(false);
  const [countries, setCountries] = useState<any[]>([]);
  const [displayedCountries, setDisplayedCountries] = useState<any[]>([]);
  const [manualCountries, setManualCountries] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;
  const [loading, setLoading] = useState(true);
  const [loading1, setLoading1] = useState(true);
  const [myCreators, setMyCreators] = useState<any[]>([]);
  const [showmycreator, setshowmycreator] = useState(false);
  const [showhost, setshowhost] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);
  const [categoryButton, setCategoryButton] = useState("All");
  const [regionFilter, setRegionFilter] = useState<string | null>(null);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filterState, setFilterState] = useState<FilterState>({
    sortBy: "",
    gender: null,
    country: null,
    state: null,
    city: null,
    ageMin: null,
    ageMax: null,
    searchQuery: "",
  });

  const buttonData = [
    { label: "All", value: "All" },
    { label: "Fan call", value: "fan call" },
    { label: "Fan meet", value: "fan meet" },
    { label: "Fan date", value: "fan date" },
  ];


  const toggleModal = () => setShowCountries((prev) => !prev);
  const handleCategorybutton = (value: string) => {
    setCategoryButton(value);
    // If "All" is selected, clear the filter (empty string shows all)
    setHosttypeSearchQuery(value === "All" ? "" : value);
  };

  const handleRegionFilter = (value: string) => {
    setRegionFilter(value === "All" ? null : value);
  };

  const handleFilterApply = (filters: FilterState) => {
   setFilterState(filters);
    setGenderSearchQuery(filters.gender);
    setNameSearchQuery(filters.searchQuery);
  };

  const handleFilterClear = () => {
    setFilterState({
      sortBy: "",
      gender: null,
       country: null,
      state: null,
      city: null,
      ageMin: null,
      ageMax: null,
      searchQuery: "",
    });
    setRegionFilter(null);
    setGenderSearchQuery(null);
    setNameSearchQuery("");
  };

  

  // ── Remember the filters (and host-type tab) until the user clears them ──
  const FILTER_STORAGE_KEY = "mmeko_creators_filters_v1";
  const [filtersLoaded, setFiltersLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(FILTER_STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved?.filterState) {
          setFilterState((prev) => ({ ...prev, ...saved.filterState }));
          setGenderSearchQuery(saved.filterState.gender ?? null);
          setNameSearchQuery(saved.filterState.searchQuery ?? "");
        }
        if (saved?.categoryButton) {
          setCategoryButton(saved.categoryButton);
          setHosttypeSearchQuery(saved.categoryButton === "All" ? "" : saved.categoryButton);
        }
      }
    } catch {}
    setFiltersLoaded(true);
  }, []);

  useEffect(() => {
    if (!filtersLoaded) return;
    try {
      localStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify({ filterState, categoryButton }));
    } catch {}
  }, [filterState, categoryButton, filtersLoaded]);

  const toggleFullPageModal = () => setModalOpen(!isModalOpen);

  const filteredCountries = displayedCountries.filter((country) =>
    country.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredManualCountries = manualCountries.filter((country) =>
    country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // const filterCreators = ListofVerihost.filter((creator: any) => {
  //   const matchesName = nameSearchQuery
  //     ? creator.name.toLowerCase().includes(nameSearchQuery.toLowerCase())
  //     : true;
  //   const matchesHostType = hosttypeSearchQuery
  //     ? creator.hosttype.toLowerCase().includes(hosttypeSearchQuery.toLowerCase())
  //     : true;
  //   const matchesGender = genderSearchQuery
  //     ? creator.gender.includes(genderSearchQuery)
  //     : true;
  //   const matchesLocation = locationSearchQuery
  //     ? creator.location.toLowerCase().includes(locationSearchQuery.toLowerCase())
  //     : true;
  //   return matchesName && matchesLocation && matchesHostType && matchesGender;
  // });

  useEffect(() => {
    const countriesWithAll = ["All", ...countryList];
    setManualCountries(countriesWithAll);
  }, []);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        // Use the fields parameter to get only needed data
        const response = await fetch("https://restcountries.com/v3.1/all?fields=name,flags");
        const data = await response.json();

        // Check if data is an array
        if (!Array.isArray(data)) {
          throw new Error("Invalid data format from countries API");
        }

        const formattedCountries = data.map((country: any) => ({
          name: country.name?.common || country.name || "Unknown",
          flag: country.flags?.svg || "../../icons/Mappamondo.svg",
        }));

        const countriesWithAll = [
          { name: "All", flag: "../../icons/Mappamondo.svg" },
          ...formattedCountries,
        ];

        setDisplayedCountries(countriesWithAll);
        setCountries(countriesWithAll);
      } catch (error) {
        // Use fallback to local country list
        const fallbackCountries = ["All", ...countryList].map((country) => ({
          name: country,
          flag: "../../icons/Mappamondo.svg",
        }));
        setDisplayedCountries(fallbackCountries);
        setCountries(fallbackCountries);
      }
    };

    fetchCountries();
  }, []);

  const user = useAuth();

  // Who may use the VIP-only sorts (active VIP or admin)
  const [canUseVipSorts, setCanUseVipSorts] = useState(false);
  useEffect(() => {
    const uid = user?.session?._id;
    if (!uid) { setCanUseVipSorts(false); return; }
    let cancelled = false;
    (async () => {
      try {
        let token = "";
        try { token = JSON.parse(localStorage.getItem("login") || "{}")?.accesstoken || ""; } catch {}
        const r = await fetch(`${API_BASE}/vip/status`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ userid: uid }),
        });
        const j = await r.json();
        const s = j?.vipStatus;
        if (!cancelled) setCanUseVipSorts(!!(s?.canViewVipContent ?? s?.isVip));
      } catch {
        if (!cancelled) setCanUseVipSorts(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user?.session?._id]);

  // A saved VIP sort is only applied while the user can actually use it
  const isVipSort = filterState.sortBy === "Most Booked" || filterState.sortBy === "Fastest Replies";
  const activeSortBy = isVipSort && !canUseVipSorts ? "" : filterState.sortBy;

  // VIP status is now included directly from backend, no need for separate API calls

  // VIP status is now included directly from backend, no need for separate API calls

  // Fetch creators based on authentication status
  useEffect(() => {
    const run = async () => {
      try {
        setLoading(true);

        if (user?.session?._id) {
          // User is authenticated - fetch their own creators
          const res = await getMyCreator({ userid: user.session._id, token: user.session.token });

          // Handle different response formats
          const list = Array.isArray(res?.host) ? [...res.host] :
            Array.isArray(res) ? [...res] :
              Array.isArray(res?.data) ? [...res.data] : [];

          setMyCreators(list);
        } else {
          // User is not authenticated - fetch all creators
          const res = await getAllCreators();

          // Handle different response formats
          const list = Array.isArray(res?.host) ? [...res.host] :
            Array.isArray(res) ? [...res] :
              Array.isArray(res?.data) ? [...res.data] : [];

          setMyCreators(list);
        }
      } catch (e: any) {
        setMyCreators([]);
      } finally {
        setLoading(false);
      }
    };
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.session?._id]);

  // useEffect(() => {
  //   if (mycreatorstatus !== "loading") {
  //     dispatch(getmycreator({ userid: "", token: "" }));
  //   }
  //   if (Listofhoststatus !== "loading") {
  //     dispatch(getverifyhost({ token }));
  //   }
  // }, []);

  // useEffect(() => {
  //   if (mycreatorstatus === "succeeded") {
  //     dispatch(changecreatorstatus("idle"));
  //     setLoading(false);
  //     if (mycreator.length > 0) setshowmycreator(true);
  //   }
  //   if (mycreatorstatus === "failed") dispatch(changecreatorstatus("idle"));
  //   if (Listofhoststatus === "succeeded") {
  //     dispatch(changecreatorstatus("idle"));
  //     setLoading1(false);
  //     setshowhost(true);
  //   }
  //   if (Listofhoststatus === "failed") dispatch(changecreatorstatus("idle"));
  // }, [mycreatorstatus, Listofhoststatus]);



  const mapToCard = (m: any): CreatorCardProps => {
    // Helper: pick first valid string from array or single value
    const pickValidPhoto = (value: any) => {
      if (!value) return null;
      if (Array.isArray(value)) {
        for (const v of value) {
          if (typeof v === "string" && v.trim() !== "") return v;
        }
        return null;
      }
      if (typeof value === "string" && value.trim() !== "") return value;
      return null;
    };

    // Try multiple fields in order - prioritize new backend structure
    const rawPhoto =
      // New backend structure: creatorfiles array
      (Array.isArray(m.creatorfiles) && m.creatorfiles.length > 0
        ? pickValidPhoto(m.creatorfiles[0]?.creatorfilelink)
        : null) ||
      // Legacy fields for backward compatibility
      pickValidPhoto(m.photolink) ||
      pickValidPhoto(m.photo) ||
      pickValidPhoto(m.image) ||
      pickValidPhoto(m.images) ||
      pickValidPhoto(m.photos);

    // If relative path (starts with "./" or no protocol), prepend base URL
    const photo =
      rawPhoto && !rawPhoto.startsWith("http")
        ? `${process.env.NEXT_PUBLIC_BASE_URL || ""}${rawPhoto.replace(/^\.?\//, "/")}`
        : rawPhoto;

    // Parse amount
    const amountVal = m.price ?? m.amount ?? 0;
    let amountNum = 0;
    if (typeof amountVal === "string") {
      const digits = amountVal.replace(/[^0-9]/g, "");
      amountNum = digits ? parseInt(digits, 10) : 0;
    } else if (typeof amountVal === "number") {
      amountNum = amountVal;
    }



    const cardData = {
      photolink: photo,
      hosttype: m.hosttype || m.category || "",
      name: m.name || m.fullName || "",
      age: Number(m.age || 0),
      gender: m.gender || "",
      location: m.location || "",
      state: m.state || "",
      city: m.city || "",
      tours: m.tours || [],
      interest: m.interestedin || m.interests || [],
      amount: amountNum,
      creator_portfolio_id: m.hostid || m._id || m.id || m.creator_portfolio_id || "",
      userid: m.userid || m.hostid || m.ownerId || "",
      createdAt: m.createdAt || m.created_at || "",
      hostid: m.hostid,
      // VIP status comes directly from backend
      isVip: m.isVip || false,
      vipEndDate: m.vipEndDate || null,
      // View count and online status for sorting - now provided by backend
      views: m.views || m.viewCount || m.view_count || m.totalViews || m.total_views || m.portfolioViews || m.portfolio_views || 0,
      isOnline: m.isOnline || m.online || m.is_online || m.onlineStatus || m.online_status || m.status === 'online' || false,
    // Following status for ranking - now provided by backend
      isFollowing: m.isFollowing || m.following || m.followingUser || m.is_following || m.following_status || m.followedBy || m.followed_by || false,
      // "New" badge — permanent, server-computed, tied to first-ever portfolio
      isNew: m.isNew || false,
      rankScore: Number(m.rankScore || 0),
      rankStats: m.rankStats || {},
    };

    return cardData;
  };



  // Step 1: Map raw data to card format
  const list: CreatorCardProps[] = useMemo(() => {
    return myCreators.map((m) => {
      const card = mapToCard(m);
      return {
        ...card,
        photolink: card.photolink || "/images/default-placeholder.png",
      };
    });
  }, [myCreators]);



  // Step 3: Filter creators based on user selections (uses defaultSortedList to preserve backend order)
  const filteredList = useMemo(() => {
    // Region to countries mapping - moved inside useMemo to avoid dependency issues
    const regionCountriesMap: Record<string, string[]> = {
      "Asia": [
        "Afghanistan", "Armenia", "Azerbaijan", "Bahrain", "Bangladesh", "Bhutan", "Brunei", "Cambodia", "China",
        "Cyprus", "Georgia", "India", "Indonesia", "Iran", "Iraq", "Israel", "Japan", "Jordan", "Kazakhstan",
        "Kuwait", "Kyrgyzstan", "Laos", "Lebanon", "Malaysia", "Maldives", "Mongolia", "Myanmar", "Nepal",
        "North Korea", "Oman", "Pakistan", "Palestine", "Philippines", "Qatar", "Russia", "Saudi Arabia",
        "Singapore", "South Korea", "Sri Lanka", "Syria", "Taiwan", "Tajikistan", "Thailand", "Timor-Leste",
        "Turkey", "Turkmenistan", "United Arab Emirates", "Uzbekistan", "Vietnam", "Yemen"
      ],
      "Europe": [
        "Albania", "Andorra", "Austria", "Belarus", "Belgium", "Bosnia and Herzegovina", "Bulgaria", "Croatia",
        "Cyprus", "Czech Republic", "Denmark", "Estonia", "Finland", "France", "Germany", "Greece", "Hungary",
        "Iceland", "Ireland", "Italy", "Kosovo", "Latvia", "Liechtenstein", "Lithuania", "Luxembourg", "Malta",
        "Moldova", "Monaco", "Montenegro", "Netherlands", "North Macedonia", "Norway", "Poland", "Portugal",
        "Romania", "Russia", "San Marino", "Serbia", "Slovakia", "Slovenia", "Spain", "Sweden", "Switzerland",
        "Ukraine", "United Kingdom", "Vatican City"
      ],
      "Africa": [
        "Algeria", "Angola", "Benin", "Botswana", "Burkina Faso", "Burundi", "Cabo Verde", "Cameroon",
        "Central African Republic", "Chad", "Comoros", "Congo", "Côte d'Ivoire", "Djibouti", "Egypt",
        "Equatorial Guinea", "Eritrea", "Eswatini", "Ethiopia", "Gabon", "Gambia", "Ghana", "Guinea",
        "Guinea-Bissau", "Kenya", "Lesotho", "Liberia", "Libya", "Madagascar", "Malawi", "Mali", "Mauritania",
        "Mauritius", "Morocco", "Mozambique", "Namibia", "Niger", "Nigeria", "Rwanda", "São Tomé and Príncipe",
        "Senegal", "Seychelles", "Sierra Leone", "Somalia", "South Africa", "South Sudan", "Sudan", "Tanzania",
        "Togo", "Tunisia", "Uganda", "Zambia", "Zimbabwe"
      ],
      "Americas": [
        "Antigua and Barbuda", "Argentina", "Bahamas", "Barbados", "Belize", "Bolivia", "Brazil", "Canada",
        "Chile", "Colombia", "Costa Rica", "Cuba", "Dominica", "Dominican Republic", "Ecuador", "El Salvador",
        "Grenada", "Guatemala", "Guyana", "Haiti", "Honduras", "Jamaica", "Mexico", "Nicaragua", "Panama",
        "Paraguay", "Peru", "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines",
        "Suriname", "Trinidad and Tobago", "United States", "Uruguay", "Venezuela"
      ],
      "Oceania": [
        "Australia", "Fiji", "Kiribati", "Marshall Islands", "Micronesia", "Nauru", "New Zealand", "Palau",
        "Papua New Guinea", "Samoa", "Solomon Islands", "Tonga", "Tuvalu", "Vanuatu"
      ]
    };

   const selectedCountryIso =
      Country.getAllCountries().find((c) => c.name === filterState.country)?.isoCode || "";
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return list.filter((creator) => {
      // Filter by category (host type)
      let matchesCategory = true;
      if (categoryButton !== "All") {
        const creatorHostType = (creator.hosttype || "").toLowerCase().trim();
        const selectedCategory = categoryButton.toLowerCase().trim();
        matchesCategory = creatorHostType === selectedCategory;
      }

     // Filter by location: creators based there, OR touring there (current/upcoming tours)
      let matchesRegion = true;
      if (filterState.country) {
        const fold = (v: any) =>
          String(v || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();

        const countryParts = String(creator.location || "").split(",").map((p) => fold(p));
       let homeMatch = countryParts.includes(fold(filterState.country));
        // State/city were picked: the creator must have that exact state/city saved
        if (homeMatch && filterState.state) {
          homeMatch = !!creator.state && fold(creator.state) === fold(filterState.state);
        }
        if (homeMatch && filterState.city) {
          homeMatch = !!creator.city && fold(creator.city) === fold(filterState.city);
        }

        const tourMatch = (creator.tours || []).some((t: any) => {
          if (!selectedCountryIso || String(t.countryCode || "").toUpperCase() !== selectedCountryIso) return false;
          if (t.endDate && new Date(t.endDate) < today) return false;
          if (filterState.state && fold(t.state) !== fold(filterState.state)) return false;
          if (filterState.city && fold(t.city) !== fold(filterState.city)) return false;
          return true;
        });
        matchesRegion = homeMatch || tourMatch;
      }

      // Filter by gender
      let matchesGender = true;
      const activeGenderFilter = filterState.gender || genderSearchQuery;
      if (activeGenderFilter) {
        const creatorGender = (creator.gender || "").trim().toLowerCase();
        const filterGender = activeGenderFilter.toLowerCase();
        // Handle different gender value formats
        if (filterGender === "female") {
          matchesGender = creatorGender === "female" || creatorGender === "woman" || creatorGender === "women";
        } else if (filterGender === "male") {
          matchesGender = creatorGender === "male" || creatorGender === "man" || creatorGender === "men";
        } else if (filterGender === "trans") {
          matchesGender = creatorGender === "trans" || creatorGender === "transgender" || creatorGender === "transsexual";
        } else if (filterGender === "couple") {
          matchesGender = creatorGender === "couple" || creatorGender === "couples";
        } else {
          // Fallback to simple includes check
          matchesGender = creatorGender.includes(filterGender) || filterGender.includes(creatorGender);
        }
      }

      // Filter by age
      let matchesAge = true;
      if (filterState.ageMin !== null || filterState.ageMax !== null) {
        const creatorAge = creator.age || 0;
        const age = typeof creatorAge === 'number' ? creatorAge : parseInt(String(creatorAge), 10) || 0;
        if (filterState.ageMin !== null && age < filterState.ageMin) {
          matchesAge = false;
        }
        if (filterState.ageMax !== null && age > filterState.ageMax) {
          matchesAge = false;
        }
      }

      // Filter by search query (name)
      let matchesSearch = true;
      const activeSearchQuery = filterState.searchQuery || nameSearchQuery;
      if (activeSearchQuery) {
        const creatorName = (creator.name || "").toLowerCase();
        matchesSearch = creatorName.includes(activeSearchQuery.toLowerCase());
      }

      const sortBy = activeSortBy;
      const stats: any = (creator as any).rankStats || {};
      const matchesSort =
        sortBy === "New Creators" ? creator.isNew === true
        : sortBy === "Most Booked" ? (stats.completed || 0) > 0
        : sortBy === "Fastest Replies" ? (stats.replySample || 0) >= 5
        : sortBy === "Online Now" ? creator.isOnline === true
        : true;

      return matchesCategory && matchesRegion && matchesGender && matchesAge && matchesSearch && matchesSort;
    });
  }, [list, categoryButton, filterState, activeSortBy, regionFilter, genderSearchQuery, nameSearchQuery]);

  // Step 4: Sort creators based on USER'S selected sort option (final sorting)
  const sortedList = useMemo(() => {
    // If no sort option is selected, return the default sorted list (preserves backend order)
   if (!activeSortBy) {
      return filteredList;
    }

    // Create a copy to avoid mutating the original array
    const sorted = [...filteredList];

    return sorted.sort((a, b) => {
      const sortByOption = activeSortBy;

      switch (sortByOption) {
        case "Most Booked": {
          const ca = (a as any).rankStats?.completed || 0;
          const cb = (b as any).rankStats?.completed || 0;
          return cb - ca || ((b as any).rankScore || 0) - ((a as any).rankScore || 0);
        }

        case "Fastest Replies": {
          const ra = (a as any).rankStats?.responsiveness || 0;
          const rb = (b as any).rankStats?.responsiveness || 0;
          return rb - ra || ((b as any).rankScore || 0) - ((a as any).rankScore || 0);
        }

        case "Online Now":
          return ((b as any).rankScore || 0) - ((a as any).rankScore || 0);

        case "New Creators": {
          const defaultDateA = new Date(a.createdAt || 0).getTime();
          const defaultDateB = new Date(b.createdAt || 0).getTime();
          return defaultDateB - defaultDateA;
        }
        default:
          // Default: Return as-is (preserves backend order)
          return 0;
      }
    });
  }, [filteredList, activeSortBy]);
  const paginatedList = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedList.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedList, currentPage]);

  const totalPages = Math.ceil(sortedList.length / itemsPerPage);
  // const renderCreators = () => {
  //   if (loading) {
  //     return (
  //       <SkeletonTheme baseColor="#202020" highlightColor="#444">
  //         <div className="w-full p-4 space-y-4">
  //           <div className="grid grid-cols-2 gap-2 mt-4 mb-12 md:grid-cols-3">
  //             {Array(8)
  //               .fill(0)
  //               .map((_, index) => (
  //                 <div
  //                   key={index}
  //                   className="relative overflow-hidden rounded"
  //                 >
  //                   <Skeleton
  //                     width="100%"
  //                     height={256}
  //                     className="rounded h-64 sm:h-80 md:h-96"
  //                   />
  //                   <div className="absolute bottom-1 left-1 space-y-1">
  //                     <Skeleton width={60} height={20} className="rounded-lg" />
  //                     <Skeleton width={80} height={20} className="rounded-lg" />
  //                     <Skeleton width={50} height={20} className="rounded-lg" />
  //                   </div>
  //                 </div>
  //               ))}
  //           </div>
  //         </div>
  //       </SkeletonTheme>
  //     );
  //   }

  //   if (!list.length) {
  //     return (
  //       <div className="mt-6 text-sm text-slate-400">
  //         {user?.session?._id ? "No portfolio yet." : "No creators found."}
  //       </div>
  //     );
  //   }

  //   if (!sortedList.length && list.length > 0) {
  //     return (
  //       <div className="mt-6 text-sm text-slate-400">
  //         No creators found for {categoryButton !== "All" ? `"${categoryButton}" category` : ""} {regionFilter && regionFilter !== "All" ? `in "${regionFilter}" region` : ""}.
  //       </div>
  //     );
  //   }

  //   return (
  //     <ul className="grid grid-cols-2 gap-2 mt-4 mb-12 md:grid-cols-3">
  //       {sortedList.map((value: CreatorCardProps) => (
  //         <li key={value.creator_portfolio_id || Math.random().toString(36)} className="relative">
  //           <CreatorCard {...value} />
  //           {/* VIP Badge - positioned at page level on top of verified creators */}
  //           {value.isVip && (
  //             <div className="absolute -top-1 left-20 ">
  //               <VIPBadge size="xxl" isVip={value.isVip} vipEndDate={value.vipEndDate} />
  //             </div>
  //           )}
  //         </li>
  //       ))}
  //     </ul>
  //   );
  // };





 const renderCreators = () => {
    if (loading) {
      // Server-rendered creator list: this is what crawlers and AI tools see,
      // and it's shown to people only while the real list loads.
      if (fallback) return <>{fallback}</>;
      return (
        <SkeletonTheme baseColor="#202020" highlightColor="#444">
          <div className="w-full p-4 space-y-4">
            <div className="grid grid-cols-2 gap-2 mt-4 mb-12 md:grid-cols-3">
              {Array(8)
                .fill(0)
                .map((_, index) => (
                  <div
                    key={index}
                    className="relative overflow-hidden rounded"
                  >
                    <Skeleton
                      width="100%"
                      height={256}
                      className="rounded h-64 sm:h-80 md:h-96"
                    />
                    <div className="absolute bottom-1 left-1 space-y-1">
                      <Skeleton width={60} height={20} className="rounded-lg" />
                      <Skeleton width={80} height={20} className="rounded-lg" />
                      <Skeleton width={50} height={20} className="rounded-lg" />
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </SkeletonTheme>
      );
    }

    if (!list.length) {
      return (
        <div className="mt-8 flex flex-col items-center rounded-3xl border border-white/[0.07] bg-gradient-to-b from-white/[0.04] to-white/[0.01] px-6 py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#6c63ff]/15 text-2xl">✨</div>
          <p className="text-lg font-bold text-white">
            {user?.session?._id ? "No portfolio yet" : "No creators found"}
          </p>
          <p className="mt-1 max-w-xs text-sm text-slate-400">
            {user?.session?._id ? "Create your portfolio to start appearing here." : "Check back soon, new creators join every day."}
          </p>
        </div>
      );
    }

    if (!sortedList.length && list.length > 0) {
      const place = [filterState.city, filterState.state, filterState.country].filter(Boolean).join(", ");
      const parts: string[] = [];
      if (categoryButton !== "All") parts.push(`${categoryButton}`);
      if (place) parts.push(`in ${place}`);
      if (filterState.gender) parts.push(`${filterState.gender}`);
      if (filterState.searchQuery) parts.push(`"${filterState.searchQuery}"`);
      return (
        <div className="mt-8 flex flex-col items-center rounded-3xl border border-white/[0.07] bg-gradient-to-b from-white/[0.04] to-white/[0.01] px-6 py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#6c63ff]/15 text-2xl">🔍</div>
          <p className="text-lg font-bold text-white">No creators found</p>
          <p className="mt-1 max-w-sm text-sm leading-relaxed text-slate-400">
            {parts.length > 0
              ? `Nothing matches ${parts.join(" · ")}. Try a different location or clear a filter.`
              : "Try changing your filters."}
          </p>
        </div>
      );
    }

    return (
      <ul className="mb-14 mt-6 grid grid-cols-2 gap-3.5 sm:gap-4 md:mt-8 md:grid-cols-3 md:gap-6">
        {/* CRITICAL FIX: Use paginatedList instead of sortedList */}
        {paginatedList.map((value: CreatorCardProps) => (
          <li key={value.creator_portfolio_id || Math.random().toString(36)} className="relative">
            <CreatorCard {...value} />
            {/* VIP Badge - positioned at page level on top of verified creators */}
          {value.isVip && (
              <div
                className={`pointer-events-none absolute right-1 transition-all duration-300 ${
                  value.isNew ? "bottom-1" : "top-1"
                }`}
              >
                <VIPBadge size="lg" isVip={value.isVip} vipEndDate={value.vipEndDate} />
              </div>
            )}
          </li>
        ))}
      </ul>
    );
  };



 return (
    <div className="relative mx-auto w-full max-w-6xl px-4 pb-24 pt-8 sm:px-6 md:pt-14">
      {/* Soft ambient glow behind the header */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-10 -z-10 h-72 opacity-70"
        style={{
          background:
            "radial-gradient(60% 60% at 25% 0%, rgba(108,99,255,0.22) 0%, transparent 70%), radial-gradient(40% 50% at 85% 10%, rgba(236,72,153,0.12) 0%, transparent 70%)",
        }}
      />

      {/* Filter button */}
      <button
        onClick={() => setShowFilterModal(true)}
        className="fixed bottom-28 right-4 z-50 flex items-center gap-2 rounded-full border border-white/15 bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] px-5 py-3.5 text-sm font-bold text-white shadow-[0_14px_34px_-10px_rgba(108,99,255,0.8)] transition-all duration-200 hover:scale-105 hover:brightness-110 active:scale-95 md:right-8"
        aria-label="Open filter"
      >
        <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.2}
            d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
          />
        </svg>
        Filter
      </button>

      <div className="text-slate-200">
        {/* Page header */}
        <header className="mb-7 md:mb-10">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#a89cff]">Discover</p>
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <h1 className="text-[2.6rem] font-extrabold leading-none tracking-tight text-white sm:text-5xl md:text-6xl">
              Creators
            </h1>
            {!loading && sortedList.length > 0 && (
              <span className="mb-1 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[12.5px] font-semibold text-slate-300 backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                {sortedList.length} {sortedList.length === 1 ? "creator" : "creators"}
              </span>
            )}
          </div>
          <p className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-slate-400 md:text-base">
            Book a call, a meet or a date with verified creators.
          </p>
        </header>

<CategoryButtonComponent
          buttons={buttonData}
          selected={categoryButton}
          onButtonClick={handleCategorybutton}
        />

        {(() => {
          const labels = [
           activeSortBy,
            filterState.gender,
            [filterState.city, filterState.state, filterState.country].filter(Boolean).join(", "),
            filterState.ageMin !== null || filterState.ageMax !== null ? "Age range" : "",
            filterState.searchQuery ? `"${filterState.searchQuery}"` : "",
          ].filter(Boolean) as string[];
          if (labels.length === 0) return null;
          return (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {labels.map((l) => (
                <span key={l} className="rounded-full border border-[#6c63ff]/30 bg-[#6c63ff]/10 px-3 py-1 text-[12px] font-semibold text-[#c9c4ff]">
                  {l}
                </span>
              ))}
              <button
                type="button"
                onClick={handleFilterClear}
                className="rounded-full border border-white/10 px-3 py-1 text-[12px] font-semibold text-slate-400 hover:text-white"
              >
                Clear filters
              </button>
            </div>
          );
        })()}

        <div className="pt-2">
          {renderCreators()}

          {/* Pagination Controls */}
          {!loading && sortedList.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={(page) => setCurrentPage(page)}
            />
          )}
        </div>
      </div>

      {/* Filter Modal */}
      <FilterModal
        isOpen={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        onApply={handleFilterApply}
        onClear={handleFilterClear}
        totalCreators={myCreators.length}
        filteredCount={filteredList.length}
        initialFilters={filterState}
       creators={myCreators}
        canUseVipSorts={canUseVipSorts}
      />

      <Modal
        isOpen={isModalOpen}
        title="All Countries"
        onClose={toggleFullPageModal}
      >
        <input
          placeholder="Search countries.."
          className="w-full px-2 py-2 text-black border rounded-lg border-slate-200 placeholder:px-2"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <div className="pt-4 overflow-y-scroll h-80">
          <div className="flex flex-wrap gap-4">
            {filteredManualCountries.map((country, index) => (
              <button
                key={index}
                className="flex items-center gap-2 p-2 bg-white border rounded-full border-slate-300 hover:bg-slate-200 hover:text-white focus:bg-black focus:text-white"
                onClick={() => {
                  setLocationSearchQuery(country === "All" ? "" : country);
                  toggleFullPageModal();
                  toggleModal();
                  setSearchQuery("");
                }}
              >
                <span className="text-sm text-black">{country}</span>
              </button>
            ))}

            {filteredManualCountries.length === 0 && searchQuery && (
              <div className="text-center text-gray-500 mt-4">
                No countries found matching &ldquo;{searchQuery}&quot;
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}