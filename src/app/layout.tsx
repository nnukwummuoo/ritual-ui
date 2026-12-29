import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import { cookies } from "next/headers";
import 'react-loading-skeleton/dist/skeleton.css';
import ServiceWorkerProvider from "@/components/ServiceWorkerProvider";
import StorageCleanup from "@/components/StorageCleanup";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";
import ConditionalLayoutWrapper from "@/components/ConditionalLayoutWrapper";
import { VideoProvider } from "@/contexts/VideoContext";
import GlobalBanChecker from "@/components/GlobalBanChecker";
import ReduxHydrator from "@/components/ReduxHydrator";
import ScrollToTopAdvanced from "@/components/ScrollToTopAdvanced";
import GlobalVisitorTracker from "@/components/GlobalVisitorTracker";
import { ContentFilterProvider } from "@/lib/context/content-filter-context";
import MaintenanceBanner from "@/components/MaintenanceBanner";
import ReferralTracker from "@/components/ReferralTracker";
import UpdateNotification from "@/components/UpdateNotification";
import BiometricSetupPrompt from "@/components/BiometricSetupPrompt";
import GlobalLoader from "@/components/GlobalLoader";
import ChunkErrorHandler from "@/components/ChunkErrorHandler";

const inter = Inter({
  weight: ["100", "300", "400", "500", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#080b14",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: {
    template: "Mmeko | %s",
    default: "Mmeko",
  },
  description: "The platform where fans meet creators safely. Structured fan meets, calls, PPV content and exclusive sales. You keep 100%. Always.",
 metadataBase: new URL("https://mmeko.com"),
  alternates: {
    canonical: "./", // each page points to itself, not the homepage
  },
  openGraph: {
    type: "website",
    siteName: "Mmeko",
    title: "Mmeko",
    description: "The platform where fans meet creators safely. Structured fan meets, calls, PPV content and exclusive sales. You keep 100%. Always.",
    url: "/",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
  manifest: "/manifest.json",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const authToken = cookieStore.get('session')?.value;
  const isAuthenticated = !!authToken?.length;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var r=localStorage.getItem("login");if(r&&r.indexOf("creator_portfolio")>-1){localStorage.setItem("login",r.split("creator_portfolio_id").join("creator_page_id").split("creator_portfolio").join("creator_page"))}}catch(e){}`,
          }}
        />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Mmeko" />
      </head>
      <body className={`${inter.className} antialiased bg-background`}>
        <GlobalLoader /> {/* ← ADD — shows on every route change + offline */}
        <ChunkErrorHandler />
        <ServiceWorkerProvider />
        <StorageCleanup />
        <PWAInstallPrompt />
        <Providers>
          <ContentFilterProvider>
            <VideoProvider>
              <ReduxHydrator />
              <GlobalBanChecker />
              <ScrollToTopAdvanced
                smooth={true}
                delay={100}
                preserveScrollRoutes={[
                  "/message",
                  "/settings",
                  "/profile"
                ]}
                />
                
              <ScrollToTopAdvanced
                smooth={true}
                delay={100}
                preserveScrollRoutes={[
                  "/message",
                  "/settings",
                  "/profile"
                ]}
                scrollOnSearchChange={false}
                debug={process.env.NODE_ENV === "development"}
              />
              <GlobalVisitorTracker />
              <ReferralTracker />
              <UpdateNotification />
                <BiometricSetupPrompt />
              <MaintenanceBanner />
              <ConditionalLayoutWrapper ssrAuth={isAuthenticated}>
                {children}
              </ConditionalLayoutWrapper>
            </VideoProvider>
          </ContentFilterProvider>
        </Providers>
      </body>
    </html>
  );
}