"use client";
import React from 'react';
import { Mainpost } from './Mainpost';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { loginAuthUser } from '@/store/registerSlice';

function Upload() {
  const loggedInFromStore = useSelector((state: any) => state?.register?.logedin);
  const dispatch = useDispatch();
  const [login, setLogin] = useState<boolean>(false);
  const [ready, setReady] = useState<boolean>(false);

  useEffect(() => {
    (async () => {
      // 1) If Redux already knows user is logged in, trust it
      if (typeof loggedInFromStore === 'boolean' && loggedInFromStore) {
        setLogin(true);
        setReady(true);
        return;
      }

      // 2) Ask server using cookie-based session check
      try {
        const res = await fetch('/api/auth/status', { credentials: 'include' });
        if (res.ok) {
          const data = await res.json().catch(() => ({ loggedIn: false }));
          if (data?.loggedIn) {
            setLogin(true);
            setReady(true);
            return;
          }
        }
      } catch {}

      // 3) Fallback to localStorage validation
      try {
        const ls = typeof window !== 'undefined' ? localStorage.getItem('login') : null;
        if (ls) {
          try {
            const parsed = JSON.parse(ls);
            const valid = !!(parsed?.accesstoken || parsed?.token || parsed?.userID);
            if (valid) {
              // Hydrate Redux so rest of the app is aware
              try { dispatch(loginAuthUser(parsed)); } catch {}
              setLogin(true);
            } else { setLogin(false); }
          } catch {
            setLogin(true);
          }
        } else {
          // 4) Finally, look for common auth cookies
          const cookieNames = ['session=', 'accessToken=', 'accesstoken=', 'token=', 'refreshToken='];
          const hasAuthCookie = typeof document !== 'undefined' && document.cookie.split('; ').some(c => cookieNames.some(n => c.startsWith(n)));
          setLogin(hasAuthCookie);
        }
      } finally {
        setReady(true);
      }
    })();
  }, [loggedInFromStore, dispatch]);

  // const handleRedirect = () => {
  //   navigate('/');
  // };

  return (
    <div className="px-4 pb-10 pt-6 md:pt-10">
      {ready && !login && (
       <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div className="flex w-full max-w-sm flex-col items-center gap-4 rounded-3xl border border-white/10 bg-gradient-to-b from-[#0f1324] to-[#0a0d1a] p-8 text-center shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)]">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#6c63ff]/15 text-2xl">🔐</div>
            <div>
              <p className="text-lg font-extrabold text-white">Please log in to continue</p>
              <p className="mt-1 text-sm text-slate-400">You need an account to share a post.</p>
            </div>
            <Link
              href={"/auth/login"}
              className="w-full rounded-xl px-4 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
              style={{ background: "linear-gradient(135deg,#6c63ff,#9b59f5)" }}
            >
              Log in
            </Link>
          </div>
        </div>
      )}
      {ready && login && <Mainpost />}
      {!ready && (
      <div className="flex w-full items-center justify-center gap-3 py-16 text-sm text-slate-400">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-600 border-t-[#a89cff]" />
          Checking your account…
        </div>
      )}
    </div>
  );
}

export default Upload;
