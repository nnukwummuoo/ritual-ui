"use client"
import React, { useEffect, useState } from 'react'
import { FaChevronLeft, FaCoins, FaLock, FaPen } from 'react-icons/fa'
import { useSelector } from 'react-redux'
import { RootState } from '@/store/store'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import { URL } from '@/api/config'
import { toast } from 'react-toastify'

const DEFAULT_PPV_PRICE = 100;
const GOLD_TO_USD = 0.04;
const PRESETS = [50, 100, 200, 500];

export default function PPVSettingsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [enabled, setEnabled] = useState(false);
    const [price, setPrice] = useState<number | "">("");
    const [isSaving, setIsSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    const reduxUserId = useSelector((state: RootState) => state.register.userID);
    const reduxToken = useSelector((state: RootState) => state.register.accesstoken);
    const [user, setUser] = useState<any>(null);

    const fetchProfile = async (userId: string) => {
        setLoading(true);
        try {
            const res = await axios.post(`${URL}/getprofilebyid`, { userid: userId });
            if (res.data.ok) {
                const userData = res.data.user || res.data.profile;
                setUser(userData);
                setEnabled(userData.ppvEnabled || false);
                setPrice(userData.ppvPrice || DEFAULT_PPV_PRICE);

                // Update localStorage to keep it fresh
                const raw = localStorage.getItem("login");
                if (raw) {
                    const data = JSON.parse(raw);
                    if (data.user) {
                        data.user.ppvEnabled = userData.ppvEnabled;
                        data.user.ppvPrice = userData.ppvPrice;
                    } else {
                        data.ppvEnabled = userData.ppvEnabled;
                        data.ppvPrice = userData.ppvPrice;
                    }
                    localStorage.setItem("login", JSON.stringify(data));
                }
            }
        } catch (error) {
            console.error("PPV Settings - Error fetching profile:", error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (typeof window !== "undefined") {
            const raw = localStorage.getItem("login");

            let userIdFromStorage = "";
            if (raw) {
                try {
                    const data = JSON.parse(raw);
                    const userData = data.user || data;
                    userIdFromStorage = userData?._id || userData?.userID;

                    setUser(userData);
                    setEnabled(userData.ppvEnabled || false);
                    setPrice(userData.ppvPrice || DEFAULT_PPV_PRICE);
                } catch (e) {
                    console.error("PPV Settings - Failed to parse login data", e);
                }
            }

            const finalUserId = userIdFromStorage || reduxUserId;
            if (finalUserId) {
                fetchProfile(finalUserId);
            }
        }
    }, [reduxUserId]);

    const handleSave = async () => {
        if (price === "" || Number(price) < 1) {
            toast.error("Please enter a valid price (minimum 1 Gold).");
            return;
        }

        const userId = user?._id || user?.userID || reduxUserId;

        if (!userId) {
            toast.error("User session not found. Please log in again.");
            return;
        }

        const payload = {
            userid: userId,
            enabled,
            price: Number(price)
        };

        setIsSaving(true);
        try {
            let token = reduxToken || "";
            if (!token) {
                try {
                    const raw = localStorage.getItem("login");
                    if (raw) {
                        const d = JSON.parse(raw);
                        token = d?.accesstoken || d?.user?.accesstoken || "";
                    }
                } catch {}
            }
            if (!token) {
                toast.error("Session expired. Please log in again.");
                setIsSaving(false);
                return;
            }

            const res = await axios.put(`${URL}/api/ppv/settings`, payload, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (res.data.ok) {
                await fetchProfile(userId);
                toast.success("Settings saved successfully!");
                setIsEditing(false);
            } else {
                toast.error(res.data.message || "Failed to save settings.");
            }
        } catch (error: any) {
            console.error("PPV Settings - Error during save:", error);
            toast.error(error.response?.data?.message || "Failed to save settings.");
        } finally {
            setIsSaving(false);
        }
    }

    const handleCancel = () => {
        setIsEditing(false);
        const raw = localStorage.getItem("login");
        if (raw) {
            try {
                const data = JSON.parse(raw);
                const userData = data.user || data;
                setEnabled(userData.ppvEnabled || false);
                setPrice(userData.ppvPrice || DEFAULT_PPV_PRICE);
            } catch (e) {
                console.error("PPV Settings - Failed to parse login data on cancel", e);
            }
        }
    }

    const usd = (Number(price) * GOLD_TO_USD).toFixed(2);

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#05070f] text-white">
            {/* soft glows */}
            <div className="pointer-events-none absolute -top-28 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#6c63ff]/25 blur-[110px]" />
            <div className="pointer-events-none absolute bottom-10 -right-24 h-64 w-64 rounded-full bg-[#9b59f5]/15 blur-[110px]" />

            <div className="relative z-10 mx-auto flex min-h-screen max-w-md flex-col px-5 pb-32 pt-5">
                {/* header */}
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => router.back()}
                        aria-label="Back"
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] backdrop-blur transition hover:bg-white/10"
                    >
                        <FaChevronLeft size={14} />
                    </button>
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#a89cff]">Pay-Per-View</p>
                        <h1 className="text-xl font-extrabold leading-tight">Settings</h1>
                    </div>
                </div>

                {/* hero summary */}
                <div className="relative mt-6 overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-[#1a1740] via-[#12122b] to-[#0b0d1a] p-6 shadow-[0_24px_60px_-24px_rgba(108,99,255,0.55)]">
                    <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#6c63ff]/30 blur-3xl" />
                    <div className="relative flex items-start justify-between">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6c63ff] to-[#9b59f5] shadow-lg shadow-[#6c63ff]/40">
                            <FaLock size={18} />
                        </div>
                        <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                                enabled
                                    ? 'border border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
                                    : 'border border-white/10 bg-white/5 text-slate-400'
                            }`}
                        >
                            <span className={`h-1.5 w-1.5 rounded-full ${enabled ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                            {enabled ? 'Active' : 'Off'}
                        </span>
                    </div>

                    <p className="relative mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                        Price per message
                    </p>
                    {loading && !price ? (
                        <div className="mt-2 h-12 w-40 animate-pulse rounded-xl bg-white/10" />
                    ) : price ? (
                        <>
                            <div className="relative mt-1 flex items-baseline gap-2">
                                <span className="text-5xl font-black tracking-tight text-yellow-300">{price}</span>
                                <span className="text-lg font-bold text-yellow-300/70">Gold</span>
                            </div>
                            <p className="relative mt-1 text-sm text-slate-400">≈ ${usd} USD · 1 Gold = $0.04</p>
                        </>
                    ) : (
                        <p className="relative mt-2 text-lg text-slate-500">No price set</p>
                    )}
                </div>

                {/* edit mode controls */}
                {isEditing && (
                    <div className="mt-5 space-y-4">
                        {/* switch */}
                        <div className="flex items-center justify-between rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur">
                            <div>
                                <h3 className="font-bold">Accept PPV messages</h3>
                                <p className="mt-0.5 text-sm text-slate-400">
                                    {enabled ? 'Fans can unlock your PPV messages' : 'PPV is turned off'}
                                </p>
                            </div>
                            <button
                                type="button"
                                role="switch"
                                aria-checked={enabled}
                                onClick={() => setEnabled((v) => !v)}
                                className={`relative h-8 w-14 flex-shrink-0 rounded-full transition-colors ${
                                    enabled ? 'bg-gradient-to-r from-[#6c63ff] to-[#9b59f5]' : 'bg-white/15'
                                }`}
                            >
                                <span
                                    className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${
                                        enabled ? 'left-7' : 'left-1'
                                    }`}
                                />
                            </button>
                        </div>

                        {/* price */}
                        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur">
                            <div className="mb-3 flex items-center gap-2">
                                <FaCoins className="text-yellow-400" />
                                <h3 className="font-bold">Set your price</h3>
                            </div>

                            <div className="relative">
                                <input
                                    type="number"
                                    inputMode="numeric"
                                    value={price}
                                    onChange={(e) => setPrice(e.target.value === "" ? "" : Number(e.target.value))}
                                    placeholder="0"
                                    min="1"
                                    className="w-full rounded-2xl border border-white/10 bg-black/30 py-4 pl-4 pr-20 text-center text-2xl font-black text-yellow-300 outline-none transition placeholder:text-slate-600 focus:border-[#6c63ff]"
                                />
                                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-500">
                                    Gold
                                </span>
                            </div>

                            <div className="mt-3 grid grid-cols-4 gap-2">
                                {PRESETS.map((p) => (
                                    <button
                                        key={p}
                                        type="button"
                                        onClick={() => setPrice(p)}
                                        className={`rounded-xl py-2 text-sm font-bold transition ${
                                            Number(price) === p
                                                ? 'bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] text-white'
                                                : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                                        }`}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>

                            <p className="mt-4 text-center text-sm text-slate-400">
                                {Number(price) > 0 ? (
                                    <>You earn <span className="font-bold text-yellow-300">${usd}</span> for each unlock</>
                                ) : (
                                    "Enter an amount to see the USD value"
                                )}
                            </p>
                        </div>
                    </div>
                )}

                {!isEditing && (
                    <p className="mt-5 px-2 text-center text-sm leading-relaxed text-slate-500">
                        Fans pay this price in Gold to unlock each PPV message you send.
                    </p>
                )}
            </div>

            {/* sticky action bar */}
            <div className="fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-[#05070f]/90 px-5 pb-6 pt-4 backdrop-blur-xl">
                <div className="mx-auto max-w-md">
                    {isEditing ? (
                        <div className="flex gap-3">
                            <button
                                onClick={handleCancel}
                                className="flex-1 rounded-2xl border border-white/10 bg-white/5 py-4 font-bold text-slate-200 transition hover:bg-white/10"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={isSaving}
                                className="flex-[2] rounded-2xl bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] py-4 font-extrabold text-white shadow-[0_14px_34px_-10px_rgba(108,99,255,0.7)] transition active:scale-[0.99] disabled:opacity-50"
                            >
                                {isSaving ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] py-4 font-extrabold text-white shadow-[0_14px_34px_-10px_rgba(108,99,255,0.7)] transition active:scale-[0.99]"
                        >
                            <FaPen size={13} />
                            Edit Settings
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}