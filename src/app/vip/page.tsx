import type { Metadata } from "next";
import VIPPage from "./VipClient";

const SITE = "https://mmeko.com";

export const metadata: Metadata = {
  title: "VIP for Fans | Mmeko",
  description:
    "Upgrade to Mmeko VIP: a lion badge, priority chats, creator reliability insights, access to reviews and 1-on-1 support concierge. 150 Gold a month, cancel anytime.",
  alternates: { canonical: `${SITE}/vip` },
  robots: { index: true, follow: true },
  openGraph: {
    title: "VIP for Fans | Mmeko",
    description: "Priority chats, creator reliability insights, reviews and a real person in your corner for every booking.",
    url: `${SITE}/vip`,
    type: "website",
    siteName: "Mmeko",
  },
};

export default function Page() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Mmeko VIP for Fans",
    url: `${SITE}/vip`,
    description: "VIP membership for fans on Mmeko: 150 Gold per month, cancel anytime.",
    isPartOf: { "@type": "WebSite", name: "Mmeko", url: SITE },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <VIPPage />
    </>
  );
}