"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Country, State, City } from "country-state-city";
import { IoClose, IoSearch, IoLocationSharp, IoChevronDown, IoCheckmark } from "react-icons/io5";

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: FilterState) => void;
  onClear: () => void;
  totalCreators: number;
  filteredCount: number;
 initialFilters?: FilterState;
  creators?: any[];
  canUseVipSorts?: boolean;
}

export interface FilterState {
  sortBy: string;
  gender: string | null;
  country: string | null;
  state: string | null;
  city: string | null;
  ageMin: number | null;
  ageMax: number | null;
  searchQuery: string;
}

/* ───────── searchable dropdown ───────── */
interface ComboProps {
  step: number;
  label: string;
  value: string | null;
  placeholder: string;
  options: string[];
  disabled?: boolean;
  onSelect: (v: string) => void;
  onClear: () => void;
}

const Combo: React.FC<ComboProps> = ({ step, label, value, placeholder, options, disabled, onSelect, onClear }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? options.filter((o) => o.toLowerCase().includes(q)) : options;
    return list.slice(0, 80);
  }, [options, query]);

  return (
    <div ref={wrapRef} className="relative">
      <div className="mb-1.5 flex items-center gap-2">
        <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-extrabold ${value ? "bg-emerald-500 text-white" : "bg-white/10 text-slate-400"}`}>
          {value ? <IoCheckmark className="h-3 w-3" /> : step}
        </span>
        <span className="text-xs font-semibold text-slate-400">{label}</span>
      </div>

      <div className={`relative ${disabled ? "opacity-45" : ""}`}>
        <input
          value={open ? query : value || ""}
          disabled={disabled}
          placeholder={placeholder}
          autoComplete="off"
          onFocus={() => { setQuery(""); setOpen(true); }}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-3 pl-3.5 pr-16 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#6c63ff] focus:bg-white/[0.06] disabled:cursor-not-allowed"
        />
        <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
          {value && !disabled && (
            <button
              type="button"
              onClick={() => { onClear(); setQuery(""); }}
              className="flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-white/10 hover:text-white"
              aria-label={`Clear ${label}`}
            >
              <IoClose className="h-4 w-4" />
            </button>
          )}
          <IoChevronDown className="h-4 w-4 text-slate-500" />
        </div>
      </div>

      {open && !disabled && (
        <div className="absolute z-30 mt-1.5 max-h-56 w-full overflow-y-auto rounded-xl border border-white/10 bg-[#111729] shadow-2xl">
          {results.length === 0 ? (
            <div className="px-3.5 py-3 text-sm text-slate-500">No matches</div>
          ) : (
            results.map((o) => (
              <button
                type="button"
                key={o}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => { onSelect(o); setOpen(false); setQuery(""); }}
                className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-sm transition hover:bg-white/[0.06] ${o === value ? "text-[#a89cff]" : "text-slate-200"}`}
              >
                {o}
                {o === value && <IoCheckmark className="h-4 w-4" />}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

/* ───────── small pieces ───────── */
const Section: React.FC<{ title: string; icon?: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
  <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
    <div className="mb-3 flex items-center gap-2">
      {icon}
      <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">{title}</h3>
    </div>
    {children}
  </div>
);

const Chip: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`rounded-full border px-3.5 py-2 text-[13px] font-semibold transition ${
      active
        ? "border-transparent bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] text-white shadow-lg shadow-[#6c63ff]/25"
        : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]"
    }`}
  >
    {children}
  </button>
);

/* ───────── modal ───────── */
const FilterModal: React.FC<FilterModalProps> = ({
  isOpen,
  onClose,
  onApply,
  onClear,
  canUseVipSorts = false,
  totalCreators,
  initialFilters,
  creators = [],
}) => {
  const [sortBy, setSortBy] = useState(initialFilters?.sortBy || "");
  const [gender, setGender] = useState<string | null>(initialFilters?.gender || null);
  const [country, setCountry] = useState<string | null>(initialFilters?.country || null);
  const [state, setState] = useState<string | null>(initialFilters?.state || null);
  const [city, setCity] = useState<string | null>(initialFilters?.city || null);
  const [ageMin, setAgeMin] = useState<number | null>(initialFilters?.ageMin || null);
  const [ageMax, setAgeMax] = useState<number | null>(initialFilters?.ageMax || null);
  const [searchQuery, setSearchQuery] = useState(initialFilters?.searchQuery || "");
  const [suggestions, setSuggestions] = useState<string[]>([]);

  // Same data source as the create-portfolio form
  const allCountries = useMemo(() => Country.getAllCountries(), []);
  const countryCode = useMemo(() => allCountries.find((c) => c.name === country)?.isoCode || "", [allCountries, country]);
  const states = useMemo(() => (countryCode ? State.getStatesOfCountry(countryCode) : []), [countryCode]);
  const stateCode = useMemo(() => states.find((s) => s.name === state)?.isoCode || "", [states, state]);
  const cities = useMemo(
    () => (countryCode && stateCode ? City.getCitiesOfState(countryCode, stateCode) : []),
    [countryCode, stateCode]
  );

  const countryNames = useMemo(() => allCountries.map((c) => c.name), [allCountries]);
  const stateNames = useMemo(() => states.map((s) => s.name), [states]);
  const cityNames = useMemo(() => Array.from(new Set(cities.map((c) => c.name))), [cities]);

  // A location search needs country, state and city (where the country has them)
  const locError = useMemo(() => {
    if (!country) return "";
    if (states.length > 0 && !state) return "Choose a state / province to search this country.";
    if (state && cities.length > 0 && !city) return "Choose a city to finish your location.";
    return "";
  }, [country, state, city, states.length, cities.length]);

  const activeCount =
    (sortBy ? 1 : 0) + (gender ? 1 : 0) + (country ? 1 : 0) + (ageMin || ageMax ? 1 : 0) + (searchQuery ? 1 : 0);

  const handleClearAll = () => {
    setSortBy("");
    setGender(null);
    setCountry(null);
    setState(null);
    setCity(null);
    setAgeMin(null);
    setAgeMax(null);
    setSearchQuery("");
    setSuggestions([]);
    onClear();
  };

  const handleApply = () => {
    if (locError) return;
    onApply({ sortBy, gender, country, state, city, ageMin, ageMax, searchQuery });
    onClose();
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setSearchQuery(q);
    if (!q) return setSuggestions([]);
    const found = creators
      .map((c) => c.name || c.fullName || "")
      .filter((n: string) => n.toLowerCase().includes(q.toLowerCase()))
      .slice(0, 5);
    setSuggestions(Array.from(new Set(found)));
  };

  const sortOptions = ["New Creators", "Most Booked", "Fastest Replies", "Online Now"];
  const genderOptions = [
    { label: "Women", value: "Female" },
    { label: "Men", value: "Male" },
    { label: "Trans", value: "Trans" },
    { label: "Couples", value: "Couple" },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="flex h-full w-full max-w-md flex-col overflow-hidden bg-[#0a0e1a] sm:h-[92vh] sm:rounded-3xl sm:border sm:border-white/10 sm:shadow-2xl">
        {/* Header */}
        <div className="relative flex items-center justify-between border-b border-white/[0.07] bg-gradient-to-r from-[#6c63ff]/15 via-transparent to-[#ec4899]/10 px-5 py-4">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-white">Filters</h2>
            <p className="text-xs text-slate-500">
              {activeCount > 0 ? `${activeCount} ${activeCount === 1 ? "filter" : "filters"} selected` : `${totalCreators} creators available`}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close filters"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06] text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <IoClose className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4">
          {/* Location */}
          <Section title="Location" icon={<IoLocationSharp className="h-4 w-4 text-[#a89cff]" />}>
            <div className="space-y-3">
              <Combo
                step={1}
                label="Country"
                value={country}
                placeholder="Search country…"
                options={countryNames}
                onSelect={(v) => { setCountry(v); setState(null); setCity(null); }}
                onClear={() => { setCountry(null); setState(null); setCity(null); }}
              />
              <Combo
                step={2}
                label="State / Province"
                value={state}
                placeholder={country ? "Search state…" : "Choose a country first"}
                options={stateNames}
                disabled={!country || states.length === 0}
                onSelect={(v) => { setState(v); setCity(null); }}
                onClear={() => { setState(null); setCity(null); }}
              />
              <Combo
                step={3}
                label="City"
                value={city}
                placeholder={state ? "Search city…" : "Choose a state first"}
                options={cityNames}
                disabled={!state || cities.length === 0}
                onSelect={(v) => setCity(v)}
                onClear={() => setCity(null)}
              />
            </div>
            {locError ? (
              <p className="mt-3 rounded-lg border border-amber-400/25 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">{locError}</p>
            ) : (
              <p className="mt-3 text-xs text-slate-500">Pick a country, state and city to find creators there.</p>
            )}
          </Section>

          {/* Sort */}
          <Section title="Sort by">
            <div className="flex flex-wrap gap-2">
             {sortOptions.map((o) => {
                const locked = (o === "Most Booked" || o === "Fastest Replies") && !canUseVipSorts;
                if (locked) {
                  return (
                    <span
                      key={o}
                      title="Available to VIP members"
                      className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-white/[0.06] bg-white/[0.02] px-3.5 py-2 text-[13px] font-semibold text-slate-600"
                    >
                      {o}
                      <span className="rounded-full bg-gradient-to-r from-[#f59e0b] to-[#ec4899] px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-white">
                        VIP
                      </span>
                    </span>
                  );
                }
                return (
                  <Chip key={o} active={sortBy === o} onClick={() => setSortBy(sortBy === o ? "" : o)}>
                    {o}
                  </Chip>
                );
              })}
            </div>
          </Section>

          {/* Gender */}
          <Section title="Gender">
            <div className="flex flex-wrap gap-2">
              {genderOptions.map((o) => (
                <Chip key={o.value} active={gender === o.value} onClick={() => setGender(gender === o.value ? null : o.value)}>
                  {o.label}
                </Chip>
              ))}
            </div>
          </Section>

          {/* Age */}
          <Section title="Age">
            <div className="flex items-center gap-3">
              <input
                type="number"
                inputMode="numeric"
                placeholder="Min"
                min={18}
                max={100}
                value={ageMin || ""}
                onChange={(e) => setAgeMin(e.target.value ? parseInt(e.target.value) : null)}
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-sm text-white placeholder-slate-500 outline-none focus:border-[#6c63ff]"
              />
              <span className="text-sm text-slate-500">to</span>
              <input
                type="number"
                inputMode="numeric"
                placeholder="Max"
                min={18}
                max={100}
                value={ageMax || ""}
                onChange={(e) => setAgeMax(e.target.value ? parseInt(e.target.value) : null)}
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-sm text-white placeholder-slate-500 outline-none focus:border-[#6c63ff]"
              />
            </div>
          </Section>

          {/* Name search */}
          <Section title="Search by name" icon={<IoSearch className="h-4 w-4 text-[#a89cff]" />}>
            <div className="relative">
              <input
                type="text"
                placeholder="Search creators…"
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-sm text-white placeholder-slate-500 outline-none focus:border-[#6c63ff]"
              />
              {suggestions.length > 0 && (
                <div className="absolute z-20 mt-1.5 w-full overflow-hidden rounded-xl border border-white/10 bg-[#111729] shadow-2xl">
                  {suggestions.map((s) => (
                    <button
                      type="button"
                      key={s}
                      onClick={() => { setSearchQuery(s); setSuggestions([]); }}
                      className="block w-full px-3.5 py-2.5 text-left text-sm text-slate-200 hover:bg-white/[0.06]"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Section>
        </div>

        {/* Footer */}
        <div className="flex gap-3 border-t border-white/[0.07] bg-[#0a0e1a] px-4 py-3.5">
          <button
            onClick={handleClearAll}
            className="flex-1 rounded-xl border border-white/10 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/[0.06]"
          >
            Clear all
          </button>
          <button
            onClick={handleApply}
            disabled={!!locError}
            className="flex-[1.6] rounded-xl bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] py-3 text-sm font-bold text-white shadow-lg shadow-[#6c63ff]/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Show creators
          </button>
        </div>
      </div>
    </div>
  );
};

export default FilterModal;