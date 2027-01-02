/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { usePathname, useRouter } from "next/navigation";
import useClientAuth from "@/hooks/useClientAuth";
import { ReactNode, useState, useEffect, useRef } from "react";
import Sidebar from "@/components/sidebar";
import Navbar from "@/components/navbar";
import BottomNavBar from "@/components/bottom-navbar";
import ShouldRenderPopUp from "@/components/ShouldRenderPopUp";
import CreatorCards from "@/components/home/CreatorCards";
import RitualsCard from "@/components/home/RitualsCard";
import UnauthenticatedPromoModal from "@/components/UnauthenticatedPromoModal";
import { FaSignInAlt } from "react-icons/fa";

interface ConditionalLayoutProps {
  children: ReactNode;
  isAuthenticated: boolean;
}

export default function ConditionalLayout({ children, isAuthenticated }: ConditionalLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [showNavbar, setShowNavbar] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [showPromo, setShowPromo] = useState(false);
  const [isDesktopScreen, setIsDesktopScreen] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setIsDesktopScreen(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Check if it's a QuickChat [userid] route
  const isQuickChatRoute = pathname.includes('/message/') && pathname.split('/').length > 2;

  // Check if it's an admin route
  const isAdminRoute = pathname.includes('/mmeko/admin');

  // Check if it's an ritual route (story viewer)
  const isRitualRoute = pathname.startsWith('/ritual');

  // Check if it's the home route
  const isHomeRoute = pathname === '/';

  // Check if it's the message list route
  const isMessageRoute = pathname === '/message';

  // PPV pages hide the mobile bottom nav (desktop layout is unchanged)
  const isPpvRoute = pathname.startsWith('/settings/ppv');

 // Check if it's the notifications route
  const isNotificationsRoute = pathname.startsWith('/notifications');

  // Check if it's a creator page route (view/create/edit) — these pages
  // ship their own top nav, so the global topbar should not also render
  const isCreatorPageIdRoute =
    pathname.startsWith('/creators/') && pathname !== '/creators/editcreatorpage' && pathname.split('/').length === 3;
  const isEditCreatorPageRoute = pathname === '/creators/editcreatorpage';

  const isCreateCreatorPageRoute = pathname === '/creator/create';
  const isPageUsernameRoute =
    pathname.startsWith('/page/') && pathname.split('/').length === 3;
 // Check if it's a user profile route (e.g. /username) — this page ships its
  // own dedicated top nav (ProfileTopNav) and gets the same full-takeover
  // treatment as the creator pages: no sidebar, no bottom nav.
  // Profile pages live at the root (e.g. /johnsmith), so we detect them as any
  // single-segment path that isn't one of the other known top-level routes.
  const STATIC_TOP_LEVEL_ROUTES = new Set([
    'T_&_C', 'about', 'auth', 'banned', 'be-a-creator', 'blog', 'buy-gold', 'change-log',
    'collections', 'createcreator', 'creator', 'creators', 'discover', 'explorer', 'fans',
    'feed', 'feedback', 'following', 'gold', 'goldstat', 'guidelines', 'learn-more', 'login',
    'message', 'mmeko', 'notifications', 'offline', 'page', 'portfolio', 'post', 'quickchat',
    'privacy-policy', 'refer-and-earn', 'ritual', 'search', 'settings', 'support', 'test-middleware', 'upload',
    'upload-ritual', 'verify-creators', 'vip', 'whats-new',
  ]);
  const pathSegments = pathname.split('/').filter(Boolean);
  const isProfileSlugRoute = pathSegments.length === 1 && !STATIC_TOP_LEVEL_ROUTES.has(pathSegments[0]);

  const hasOwnTopbar =
    isCreatorPageIdRoute ||
    isEditCreatorPageRoute ||
    isCreateCreatorPageRoute ||
    isPageUsernameRoute ||
    isProfileSlugRoute;
    
  // Set mounted to true after component mounts (client-side only)
  useEffect(() => {
    setMounted(true);
  }, []);

  // Show promo modal after 5 seconds
  useEffect(() => {
    if (!isAuthenticated && isHomeRoute) {
      const timer = setTimeout(() => {
        setShowPromo(true);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, isHomeRoute]);

  // Reset scroll position when navigating to specific routes
  // Home page preserves scroll for better UX when browsing posts
  // All other pages start at top when navigated to
  useEffect(() => {
    if (pathname !== '/' && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [pathname]);

  // Optimized scroll handler with throttling for smooth performance
  // DISABLED: Navbar should stay fixed and visible at all times
  /*
  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const currentScrollY = scrollContainer.scrollTop;
          const reachedBottom =
            scrollContainer.scrollTop + scrollContainer.clientHeight >=
            scrollContainer.scrollHeight - 8;

          // Only handle on mobile screens
          if (window.innerWidth >= 768) {
            setShowNavbar(true);
            ticking = false;
            return;
          }

          // Show navbar when scrolling up, hide when scrolling down
          if (currentScrollY < lastScrollY && !reachedBottom) {
            // Scrolling up
            setShowNavbar(true);
          } else if (currentScrollY > lastScrollY && currentScrollY > 100) {
            // Scrolling down and past 100px
            setShowNavbar(false);
          } else if (reachedBottom) {
            // Keep navbar hidden when the user is pushing against the bottom
            setShowNavbar(false);
          }

          // Always show navbar at the top
          if (currentScrollY < 10) {
            setShowNavbar(true);
          }

          setLastScrollY(currentScrollY);
          ticking = false;
        });
        ticking = true;
      }
    };

    scrollContainer.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      scrollContainer.removeEventListener('scroll', handleScroll);
    };
  }, [lastScrollY]);

  // Apply transform to navbar's fixed div (client-side only) - only for mobile/tablet
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Check if we're on md or larger screen - if so, don't apply transform
    if (window.innerWidth >= 768) {
      // Ensure navbar is visible on md+ screens
      const navbarElement = document.querySelector('.top-bar-visibility') as HTMLElement;
      if (navbarElement) {
        navbarElement.classList.remove('navbar-hidden');
        navbarElement.classList.add('navbar-visible');
      }
      return;
    }

    const navbarElement = document.querySelector('.top-bar-visibility') as HTMLElement;
    if (navbarElement) {
      if (showNavbar) {
        navbarElement.classList.remove('navbar-hidden');
        navbarElement.classList.add('navbar-visible');
      } else {
        navbarElement.classList.remove('navbar-visible');
        navbarElement.classList.add('navbar-hidden');
      }
    }
  }, [showNavbar]);
  */

 // Profile pages keep their own top nav but still get the bottom nav on mobile
  if (isProfileSlugRoute && isAuthenticated && !isDesktopScreen) {
    return (
      <>
        {children}
        {/* spacer so the last content isn't hidden behind the fixed bottom bar */}
        <div className="h-24 md:hidden" />
       {/* solid backing under the bar so nothing shows through behind it */}
        <div
          className="fixed bottom-0 left-0 right-0 h-24 z-[49] md:hidden pointer-events-none"
          style={{ background: "#080b14" }}
        />
        <div className="md:hidden">
          <BottomNavBar />
        </div>
      </>
    );
  }

 // If it's a QuickChat [userid] route, admin route, ritual route, or a page with
  // its own top nav (creator pages), render without main layout
  const isDesktopMessage = isDesktopScreen && pathname.startsWith('/message');
  // On desktop, logged-in users get the normal layout (sidebar, nav card, side cards)
  // around ritual, profile and creator-page screens too.
  const wrapOnDesktop = isDesktopScreen && isAuthenticated;
  if (isQuickChatRoute || isAdminRoute || isDesktopMessage || ((isRitualRoute || hasOwnTopbar) && !wrapOnDesktop)) {
    return <>{children}</>;
  }

  // Unauthenticated home — render landing page with NO layout chrome
if (!isAuthenticated && isHomeRoute) {
  return (
    <>
      <Navbar isAuthenticated={false} />
      {children}
    </>
  );
}

  // Otherwise, render with main layout
  return (
  <main className="flex overflow-hidden h-screen relative" style={{ background: "#080b14" }}>
      {/* Sidebar - only shown when authenticated */}
      {isAuthenticated && (
        <>
          {/* Sidebar Container - Hidden on mobile, visible on sm and up */}
          <div className="hidden sm:block md:p-4 h-full overflow-hidden flex items-center sm:w-1/4 flex-shrink-0">
            <div className="h-full w-full">
              <Sidebar />
            </div>
          </div>

          {/* Mobile Sidebar - Only visible on mobile, positioned fixed */}
          <div className="sm:hidden">
            <Sidebar />
          </div>
        </>
      )}

      {/* Navbar - Hidden on md devices and up, and on pages with their own top nav */}
      {!hasOwnTopbar && (
        <div className="md:hidden">
          <Navbar isAuthenticated={isAuthenticated} />
        </div>
      )}

      {/* Login Button - Only shown on md devices and up, when not authenticated */}
      {!isAuthenticated && (
        <button
          onClick={() => router.push('/auth/login')}
          className="hidden md:flex fixed top-4 right-4 z-[1000] bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:text-white active:text-white focus:outline-none rounded-full items-center"
          style={{
            padding: "8px 12px",
            borderRadius: 20,
          }}
        >
          <FaSignInAlt size={18} className="text-gray-900" />
        </button>
      )}

     

      <div className={`flex-1 flex flex-col overflow-hidden transition-all duration-300 min-w-0 min-h-0 md:mt-0 mt-12`}>
        <div
          ref={scrollContainerRef}
          key={isMessageRoute ? 'message-scroll' : 'scroll-container'} // Keep the key to ensure state reset on route change
          className="flex-1 scrollbar overflow-y-auto overflow-x-hidden w-full min-w-0"
          style={{ background: "#080b14", minHeight: 0 }}
        >
          <div className="grid grid-cols-[60fr_40fr] max-[1200px]:grid-cols-[75fr_25fr] max-[600px]:grid-cols-1 gap-4 min-h-0">
            <div className="w-full max-w-full min-w-0 overflow-x-hidden">
              {children}
            </div>
            {/* Show CreatorCards only on home route when authenticated */}
            {isAuthenticated && !isMessageRoute && (
             <div className="w-full h-full hidden md:block pt-28">
                <div id="desktop-rail" className="sticky top-28 self-start -mr-16 space-y-4">
                  <div className="w-[25rem] mx-auto max-[600px]:w-[90%] rounded-2xl px-4 pt-4 pb-2 bg-[#080b14]">
                    <CreatorCards />
                  </div>
                  <div className="w-[25rem] mx-auto max-[600px]:w-[90%] rounded-2xl px-4 pt-4 pb-2 bg-[#080b14]">
                    <RitualsCard />
                  </div>
                </div>
              </div>
            )}
          </div>
          {isAuthenticated && !isMessageRoute && !isPpvRoute && <div className="h-24 md:h-0"></div>}
        </div>
       {isAuthenticated && !isPpvRoute && <BottomNavBar />}
      </div>
    </main>
  );
}