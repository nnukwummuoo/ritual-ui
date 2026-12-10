"use client";

import React, { useState, useMemo } from "react";
import {
  FaAngleLeft,
  FaQuestionCircle,
  FaFacebook,
  FaInstagram,
  FaEnvelope,
  FaClock,
  FaSearch,
  FaChevronDown,
  FaCrown,
  FaHeart,
  FaGlobeAmericas,
  FaHeadset,
} from "react-icons/fa";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSelector } from "react-redux";
import { SupportForm } from "../../components/support/SupportForm";

import type { RootState } from "@/store/store";

// ── Types ─────────────────────────────────────────────────────────────────

import { FAQ_DATA, type FAQItem, type CategoryKey } from "./faqData";

// ── FAQ data ──────────────────────────────────────────────────────────────



const CATEGORY_META: Record<CategoryKey, { label: string; icon: React.ReactNode; blurb: string }> = {
  general: { label: "General", icon: <FaGlobeAmericas />, blurb: "Account basics, Gold, safety & rules" },
  fans: { label: "For Fans", icon: <FaHeart />, blurb: "Booking, rates, Fan Meet, Fan Date & Fan Call" },
  creators: { label: "For Creators", icon: <FaCrown />, blurb: "Applying, protection, PPV, payouts" },
};

// ── Accordion item ───────────────────────────────────────────────────────

const FAQRow: React.FC<{ item: FAQItem; isOpen: boolean; onToggle: () => void }> = ({
  item,
  isOpen,
  onToggle,
}) => (
  <div className="border border-white/[0.06] rounded-xl bg-[#0d1120] overflow-hidden transition-colors hover:border-white/[0.12]">
    <button
      onClick={onToggle}
      className="w-full flex items-center justify-between gap-4 text-left px-5 py-4"
    >
      <span className="font-medium text-[15px] text-white">{item.question}</span>
      <FaChevronDown
        className={`shrink-0 w-3.5 h-3.5 text-gray-500 transition-transform duration-300 ${
          isOpen ? "rotate-180 text-[#9b59f5]" : ""
        }`}
      />
    </button>
    <div
      className={`grid transition-all duration-300 ease-in-out ${
        isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      }`}
    >
      <div className="overflow-hidden">
        <p className="px-5 pb-5 text-sm leading-relaxed text-gray-400 whitespace-pre-line">
          {item.answer}
        </p>
      </div>
    </div>
  </div>
);

// ── Page ──────────────────────────────────────────────────────────────────

const SupportPage: React.FC = () => {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<CategoryKey>("general");
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const reduxUserid = useSelector((state: RootState) => state.register.userID);
  const profileUsername = useSelector((state: RootState) => state.profile?.username);

  const getCurrentUserId = () => {
    let currentUserId = reduxUserid;
    if (!currentUserId) {
      try {
        const stored = localStorage.getItem("login");
        if (stored) {
          const data = JSON.parse(stored);
          currentUserId = data?.userID || data?.userid || data?.id || "";
        }
      } catch (error) {
        console.error("Error getting userid from localStorage:", error);
      }
    }
    return currentUserId;
  };

  const handleFormSubmit = async (data: { category: string; email: string; message: string }) => {
    setIsSubmitting(true);

    const fullMessage = `📧 Support Request Details:
Category: ${data.category}
Email: ${data.email}
Message: ${data.message}
Timestamp: ${new Date().toLocaleString()}`;

    localStorage.setItem("supportMessage", fullMessage);
    window.location.href = "/message/supportchat";

    setIsSubmitting(false);
  };

  // Flattened search across every category, tagged with its origin tab
  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return null;

    const results: { category: CategoryKey; sectionTitle: string; icon: string; item: FAQItem }[] = [];
    (Object.keys(FAQ_DATA) as CategoryKey[]).forEach((cat) => {
      FAQ_DATA[cat].forEach((section) => {
        section.items.forEach((item) => {
          if (
            item.question.toLowerCase().includes(q) ||
            item.answer.toLowerCase().includes(q)
          ) {
            results.push({ category: cat, sectionTitle: section.title, icon: section.icon, item });
          }
        });
      });
    });
    return results;
  }, [search]);


  return (
    <div className="min-h-screen mb-24 bg-[#080b14] text-white">
      <div className="w-full max-w-5xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-[#111624] rounded-full transition-colors"
          >
            <FaAngleLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              Support Center
            </h1>
            <p className="text-gray-500 text-sm">Answers, protection details, and help — organized for you</p>
          </div>
        </div>

        {/* Hero banner */}
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-gradient-to-br from-[#161226] via-[#12162a] to-[#0d1120] px-6 py-8 mb-8">
          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#6c63ff]/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-[#9b59f5]/10 blur-3xl pointer-events-none" />
          <div className="relative">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#a89cff] mb-3">
              <FaHeadset className="w-3.5 h-3.5" />
              We&apos;re here 24/7
            </div>
            <h2 className="text-xl md:text-2xl font-semibold mb-4">
              How can we help you today?
            </h2>
            <div className="relative max-w-xl">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search FAQs — e.g. withdrawal, refund, PPV..."
                className="w-full bg-[#0a0d18] border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm placeholder:text-gray-600 focus:outline-none focus:border-[#6c63ff]/60 focus:ring-1 focus:ring-[#6c63ff]/40 transition-colors"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1 order-2 lg:order-1">
            <div className="bg-[#111624] border border-white/[0.06] rounded-xl p-6 mb-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <FaEnvelope className="w-4 h-4 text-[#9b59f5]" />
                Contact Us
              </h2>
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <FaInstagram className="w-4 h-4 text-gray-500" />
                  mmeko_platform
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <FaFacebook className="w-4 h-4 text-gray-500" />
                  mmeko_platform
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <FaClock className="w-4 h-4 text-gray-500" />
                  24/7 Support · replies within an hour
                </div>
              </div>
            </div>

            <div className="bg-[#111624] border border-white/[0.06] rounded-xl p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <FaQuestionCircle className="w-4 h-4 text-[#2dd4bf]" />
                Quick Actions
              </h2>
              <div className="space-y-2.5">
                <button
                  onClick={() => {
                    const currentUserId = getCurrentUserId();
                    if (currentUserId || profileUsername) {
                      router.push(profileUsername ? `/${profileUsername}` : `/${currentUserId}`);
                    } else {
                      router.push("/");
                    }
                  }}
                  className="w-full text-left px-4 py-3 bg-[#0d1120] border border-white/[0.06] rounded-lg hover:border-[#6c63ff]/40 hover:bg-[#0f1424] transition-colors text-sm"
                >
                  View My Profile
                </button>
                <button
                  onClick={() => router.push("/settings")}
                  className="w-full text-left px-4 py-3 bg-[#0d1120] border border-white/[0.06] rounded-lg hover:border-[#6c63ff]/40 hover:bg-[#0f1424] transition-colors text-sm"
                >
                  Account Settings
                </button>
                <button
                  onClick={() => router.push("/message/supportchat")}
                  className="w-full text-left px-4 py-3 bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] rounded-lg hover:opacity-90 transition-opacity text-sm font-medium"
                >
                  Chat with Mmeko Support
                </button>
              </div>
            </div>
          </div>

          {/* Main content */}
          <div className="lg:col-span-2 order-1 lg:order-2">
            {/* Search results view */}
            {searchResults ? (
              <div className="bg-[#111624] border border-white/[0.06] rounded-xl p-6 mb-6">
                <h2 className="text-lg font-semibold mb-1">
                  {searchResults.length} result{searchResults.length !== 1 ? "s" : ""} for &quot;{search}&quot;
                </h2>
                <p className="text-gray-500 text-sm mb-5">Clear the search to browse by category instead.</p>
                {searchResults.length === 0 ? (
                  <p className="text-gray-500 text-sm py-6 text-center">
                    No matches. Try a different word, or open a support ticket below.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {searchResults.map((r, i) => {
                      const key = `search-${i}`;
                      return (
                        <div key={key}>
                          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5 ml-1">
                            <span>{CATEGORY_META[r.category].icon}</span>
                            {CATEGORY_META[r.category].label} · {r.sectionTitle}
                          </div>
                          <FAQRow
                            item={r.item}
                            isOpen={openKey === key}
                            onToggle={() => setOpenKey(openKey === key ? null : key)}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Category tabs */}
                <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar">
                  {(Object.keys(FAQ_DATA) as CategoryKey[]).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        setActiveTab(cat);
                        setOpenKey(null);
                      }}
                      className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border transition-all ${
                        activeTab === cat
                          ? "bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] border-transparent text-white shadow-lg shadow-[#6c63ff]/20"
                          : "bg-[#111624] border-white/[0.06] text-gray-400 hover:text-gray-200 hover:border-white/[0.12]"
                      }`}
                    >
                      {CATEGORY_META[cat].icon}
                      {CATEGORY_META[cat].label}
                    </button>
                  ))}
                </div>
                <p className="text-gray-500 text-sm mb-2 px-1">{CATEGORY_META[activeTab].blurb}</p>
                <p className="text-xs text-gray-600 mb-6 px-1">
                  Open as a page:{" "}
                  {(Object.keys(FAQ_DATA) as CategoryKey[]).map((c, i) => (
                    <React.Fragment key={c}>
                      {i > 0 && " · "}
                      <Link href={`/support/${c}`} className="text-[#a89cff] underline">
                        {CATEGORY_META[c].label}
                      </Link>
                    </React.Fragment>
                  ))}
                </p>

               {/* FAQ sections: every category is rendered so crawlers and AI tools can read
                    all of them; only the active tab is visible. */}
                {(Object.keys(FAQ_DATA) as CategoryKey[]).map((cat) => (
                  <div key={cat} className={`space-y-8 ${cat === activeTab ? "" : "hidden"}`}>
                    {FAQ_DATA[cat].map((section, sIdx) => (
                      <div key={sIdx}>
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-lg">{section.icon}</span>
                          <h3 className="text-base font-semibold text-[#a89cff]">{section.title}</h3>
                        </div>
                        <div className="space-y-2.5">
                          {section.items.map((item, iIdx) => {
                            const key = `${cat}-${sIdx}-${iIdx}`;
                            return (
                              <FAQRow
                                key={key}
                                item={item}
                                isOpen={openKey === key}
                                onToggle={() => setOpenKey(openKey === key ? null : key)}
                              />
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </>
            )}

            {/* Support Form */}
            <div className="mt-8">
              <SupportForm onSubmit={handleFormSubmit} isSubmitting={isSubmitting} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupportPage;