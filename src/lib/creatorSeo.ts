import type { Metadata } from "next";

const SITE = "https://mmeko.com";

export type CreatorSeo = {
  username: string;
  name: string;
  description: string;
 location: string;
  photo: string | null;
  hosttype?: string;
  price?: string;
  bio?: string;
  followerCount?: number;
  followingCount?: number;
  days?: string[];
  hours?: string[];
  tours?: { city: string; state: string; startDate: string; endDate: string }[];
};

export async function getCreatorSeo(username: string): Promise<CreatorSeo | null> {
  const api = process.env.NEXT_PUBLIC_API;
  const clean = String(username || "").replace(/^@/, "");
  if (!api || !/^[A-Za-z0-9._-]+$/.test(clean)) return null;
  try {
    const res = await fetch(`${api}/creator-seo/${encodeURIComponent(clean)}`, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.indexable && data?.creator ? (data.creator as CreatorSeo) : null;
  } catch {
    return null;
  }
}

export function creatorMetadata(seo: CreatorSeo | null, username: string, kind: "portfolio" | "profile"): Metadata {
  // Not a verified, opted-in creator: keep it out of search engines
  if (!seo) {
    return {
      title: "Mmeko",
      robots: { index: false, follow: false },
    };
  }
  const path = kind === "portfolio" ? `/portfolio/${seo.username}` : `/${seo.username}`;
  const title =
    kind === "portfolio"
      ? `${seo.name} (@${seo.username}) | Book on Mmeko`
      : `${seo.name} (@${seo.username}) | Mmeko`;
  const description =
    ((kind === "profile" && seo.bio) || seo.description || "").replace(/\s+/g, " ").trim().slice(0, 300) ||
    `${seo.name} is a verified creator on Mmeko${seo.location ? ` in ${seo.location}` : ""}. View the portfolio and book a Fan Call, Fan Meet or Fan Date.`;

  return {
    title,
    description,
    alternates: { canonical: `${SITE}${path}` },
    robots: { index: true, follow: true },
    openGraph: {
      title,
      description,
      url: `${SITE}${path}`,
      type: "profile",
      siteName: "Mmeko",
      ...(seo.photo ? { images: [{ url: seo.photo }] } : {}),
    },
    twitter: {
      card: seo.photo ? "summary_large_image" : "summary",
      title,
      description,
      ...(seo.photo ? { images: [seo.photo] } : {}),
    },
  };
}

export function creatorJsonLd(seo: CreatorSeo, kind: "portfolio" | "profile") {
  const path = kind === "portfolio" ? `/portfolio/${seo.username}` : `/${seo.username}`;
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE}${path}`,
    mainEntity: {
      "@type": "Person",
      name: seo.name,
      alternateName: `@${seo.username}`,
      description: seo.description || undefined,
      image: seo.photo || undefined,
      address: seo.location ? { "@type": "PostalAddress", addressLocality: seo.location } : undefined,
    },
  }).replace(/</g, "\\u003c");
}