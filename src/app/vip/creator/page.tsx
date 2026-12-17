import type { Metadata } from "next";
import CreatorVIPPage from "./CreatorVipClient";

const SITE = "https://mmeko.com";

export const metadata: Metadata = {
  title: "VIP for Creators | Mmeko",
  description:
    "Mmeko VIP for verified creators: see your response and completion rates, read every review, get a lion badge and 1-on-1 support. VIP never changes your ranking: no paid boost, no ads.",
  alternates: { canonical: `${SITE}/vip/creator` },
  robots: { index: true, follow: true },
  openGraph: {
    title: "VIP for Creators | Mmeko",
    description: "Know your numbers and own your craft. VIP never changes how you rank.",
    url: `${SITE}/vip/creator`,
    type: "website",
    siteName: "Mmeko",
  },
};

export default function Page() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Mmeko VIP for Creators",
    url: `${SITE}/vip/creator`,
    description: "VIP membership for verified creators on Mmeko. It does not affect rankings.",
    isPartOf: { "@type": "WebSite", name: "Mmeko", url: SITE },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CreatorVIPPage />
    </>
  );
}