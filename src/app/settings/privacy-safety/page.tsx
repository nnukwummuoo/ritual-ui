"use client"
import React, { useEffect, useState } from "react";
import { LiaUserSlashSolid } from "react-icons/lia";
import { Search } from "lucide-react";
import Head from "../../../components/Head";
import { useRouter } from "next/navigation";
import { FaAngleRight } from "react-icons/fa";
import Switch from "../_components/Switch";

const readLogin = () => {
  try {
    const raw = localStorage.getItem("login");
    if (!raw) return { verified: false, token: "" };
    const data = JSON.parse(raw);
    const user = data.user || data;
    return { verified: user?.creator_verified === true, token: data.accesstoken || user?.accesstoken || "" };
  } catch {
    return { verified: false, token: "" };
  }
};

const PrivacySafetyPage = () => {
  const router = useRouter()
  const [isCreator, setIsCreator] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const { verified, token } = readLogin();
    setIsCreator(verified);
    if (!verified || !token) return;
    fetch("/api/proxy/creator-search-visibility", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => { if (d?.ok) setHidden(d.hidden === true); })
      .catch(() => {});
  }, []);

  const toggle = async () => {
    if (saving) return;
    const { token } = readLogin();
    const next = !hidden;
    setSaving(true);
    setError("");
    setHidden(next); // optimistic
    try {
      const res = await fetch("/api/proxy/creator-search-visibility", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ hidden: next }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) throw new Error(data?.message || "Failed");
    } catch {
      setHidden(!next);
      setError("Could not save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-screen mx-auto text-white sm:w-11/12 md:w-10/12 lg:w-9/12 xl:w-8/12">
    
    <div className='flex flex-col w-full px-4 md:px-0 '>
    <Head heading="PRIVACY & SAFETY" />
      <p className="py-4 text-sm text-slate-400">
        See information about your account, change Password or learn more about
        your account deactivation
      </p>
      <div className="pt-4" onClick={()=>router.push("/settings/privacy-safety/blocked-users")}>
        <div className="flex items-center justify-between mb-6 ">
          <div className="flex items-center gap-2">
            <LiaUserSlashSolid color="white" size={30} />
            <h4 className="text-lg font-semibold text-white">Blocked users</h4>
          </div>
          <div>
            <FaAngleRight color="white" />
          </div>
        </div>
      </div>

      {isCreator && (
        <div className="mt-2 rounded-3xl border border-white/[0.08] bg-[#0d1220] p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10">
                <Search size={18} className="text-white" />
              </div>
              <div>
                <h4 className="text-base font-semibold text-white">Hide from search engines</h4>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                  Ask Google and other search engines not to list your profile and portfolio pages.
                </p>
              </div>
            </div>
            <Switch isOn={hidden} handleToggle={toggle} />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            {hidden
              ? "Your pages are removed from our sitemap and marked \"noindex\". Search engines may take days or weeks to drop them. Your profile can still be opened by anyone with your link, and fans can still find you inside Mmeko."
              : "Your username, name, public photos, bio and general location can appear in search engines. Private chats, bookings, ID documents and exclusive content are never listed."}
          </p>
          {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
        </div>
      )}
    </div>
    </div>
  );
};


export default PrivacySafetyPage