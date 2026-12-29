"use client"
import React, { useEffect, useState } from 'react'
import { FaChevronLeft, FaLock, FaCoins } from 'react-icons/fa'
import { useRouter } from 'next/navigation'

export default function PPVInfoPage() {
    const router = useRouter();
    const [isCreatorVerified, setIsCreatorVerified] = useState<boolean | null>(null);

    useEffect(() => {
        try {
            const raw = localStorage.getItem("login");
            if (raw) {
                const data = JSON.parse(raw);
                const userData = data.user || data;
                setIsCreatorVerified(userData.creator_verified === true);
                return;
            }
        } catch (e) {
            console.error("PPV - Failed to read login data", e);
        }
        setIsCreatorVerified(false);
    }, []);

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#05070f] text-white">
            {/* soft glows */}
            <div className="pointer-events-none absolute -top-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-[#6c63ff]/30 blur-[110px]" />
            <div className="pointer-events-none absolute bottom-0 -right-24 h-72 w-72 rounded-full bg-[#9b59f5]/20 blur-[110px]" />

            <div className="relative z-10 mx-auto flex min-h-screen max-w-md flex-col px-5 pb-10 pt-5">
                <button
                    onClick={() => router.back()}
                    aria-label="Back"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] backdrop-blur transition hover:bg-white/10"
                >
                    <FaChevronLeft size={14} />
                </button>

                <div className="flex flex-1 flex-col justify-center">
                    {/* icon */}
                    <div className="mx-auto mb-7 flex h-24 w-24 items-center justify-center rounded-[28px] bg-gradient-to-br from-[#6c63ff] to-[#9b59f5] shadow-[0_20px_50px_-12px_rgba(108,99,255,0.7)]">
                        <FaLock size={34} className="text-white" />
                    </div>

                    <p className="text-center text-[11px] font-bold uppercase tracking-[0.2em] text-[#a89cff]">
                        Pay-Per-View
                    </p>
                    <h1 className="mt-2 text-center text-3xl font-black tracking-tight">
                        Get paid for your messages
                    </h1>

                    {/* simple explanation */}
                    <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur">
                        <p className="text-center text-[15px] leading-relaxed text-slate-300">
                            A PPV message arrives blurred, and fans pay in Gold to unlock it.
                            Every Gold they pay goes to your earnings.
                            Set your price once in settings, then switch PPV on or off whenever you like.
                        </p>
                        <div className="mt-4 flex items-center justify-center gap-2 border-t border-white/10 pt-4 text-sm">
                            <FaCoins className="text-yellow-400" />
                            <span className="font-bold text-yellow-400">1 Gold = $0.04</span>
                        </div>
                    </div>
                </div>

                {/* action */}
                <div className="mt-8">
                    {isCreatorVerified === null ? null : isCreatorVerified ? (
                        <button
                            onClick={() => router.push("/settings/ppv/settings")}
                            className="w-full rounded-2xl bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] py-4 text-base font-extrabold text-white shadow-[0_14px_34px_-10px_rgba(108,99,255,0.7)] transition active:scale-[0.99]"
                        >
                            Open PPV Settings
                        </button>
                    ) : (
                        <div className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-4 text-center text-sm text-slate-300">
                            Pay-Per-View is available to verified creators only.
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}