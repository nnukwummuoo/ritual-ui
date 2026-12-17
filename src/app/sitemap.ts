import type { MetadataRoute } from "next";
import { POSTS } from "@/lib/blog/posts";

const SITE = "https://mmeko.com";

export const revalidate = 3600; // rebuild the sitemap at most once an hour

async function fetchCreators(): Promise<{ username: string; updatedAt?: string }[]> {
  const api = process.env.NEXT_PUBLIC_API;
  if (!api) return [];
  try {
    const res = await fetch(`${api}/sitemap-creators`, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.creators) ? data.creators : [];
  } catch {
    return [];
  }
}

async function fetchPostIds(): Promise<{ id: string; createdAt?: string }[]> {
  const api = process.env.NEXT_PUBLIC_API;
  if (!api) return [];
  try {
    const res = await fetch(`${api}/public-feed?limit=5000`, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.posts) ? data.posts : [];
  } catch {
    return [];
  }
}

async function fetchRitualIds(): Promise<{ id: string; createdAt?: string }[]> {
  const api = process.env.NEXT_PUBLIC_API;
  if (!api) return [];
  const BATCH = 5000;
  const all: { id: string; createdAt?: string }[] = [];
  try {
    for (let page = 1; ; page++) {
      const res = await fetch(`${api}/public-feed/rituals?ids=1&page=${page}&limit=${BATCH}`, {
        next: { revalidate: 3600 },
      });
      if (!res.ok) break;
      const data = await res.json();
      const batch = Array.isArray(data?.rituals) ? data.rituals : [];
      all.push(...batch);
      if (batch.length < BATCH || all.length >= (Number(data?.total) || 0)) break;
    }
  } catch {
    // return whatever was collected
  }
  return all;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages: { path: string; priority: number; freq: "daily" | "weekly" | "monthly" }[] = [
    { path: "", priority: 1, freq: "daily" },
    { path: "/creators", priority: 0.9, freq: "daily" },
    { path: "/discover", priority: 0.7, freq: "daily" },
    { path: "/feed", priority: 0.7, freq: "daily" },
    { path: "/ritual", priority: 0.6, freq: "daily" },
    { path: "/be-a-creator", priority: 0.8, freq: "monthly" },
    { path: "/learn-more", priority: 0.7, freq: "monthly" },
    { path: "/vip", priority: 0.6, freq: "monthly" },
     { path: "/vip/creator", priority: 0.6, freq: "monthly" },
    { path: "/about", priority: 0.6, freq: "monthly" },
    { path: "/support", priority: 0.6, freq: "weekly" },
    { path: "/support/general", priority: 0.5, freq: "weekly" },
    { path: "/support/fans", priority: 0.5, freq: "weekly" },
    { path: "/support/creators", priority: 0.5, freq: "weekly" },
    { path: "/guidelines", priority: 0.5, freq: "monthly" },
    { path: "/T_%26_C", priority: 0.5, freq: "monthly" },
    { path: "/privacy-policy", priority: 0.5, freq: "monthly" },
    { path: "/whats-new", priority: 0.4, freq: "weekly" },
    { path: "/change-log", priority: 0.3, freq: "weekly" },
    { path: "/blog", priority: 0.4, freq: "weekly" },
  ];

  const staticEntries = pages.map((p) => ({
    url: `${SITE}${p.path}`,
    lastModified: now,
    changeFrequency: p.freq,
    priority: p.priority,
  }));

  const blogEntries = POSTS.map((post) => ({
    url: `${SITE}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const creators = await fetchCreators();
  const creatorEntries = creators.flatMap((c) => {
    const lastModified = c.updatedAt ? new Date(c.updatedAt) : now;
    const name = encodeURIComponent(c.username);
    return [
      { url: `${SITE}/${name}`, lastModified, changeFrequency: "daily" as const, priority: 0.7 },
      { url: `${SITE}/portfolio/${name}`, lastModified, changeFrequency: "daily" as const, priority: 0.8 },
      
    ];
  });

  const posts = await fetchPostIds();
  const postEntries = posts.map((p) => ({
    url: `${SITE}/post/${p.id}`,
    lastModified: p.createdAt ? new Date(p.createdAt) : now,
    changeFrequency: "weekly" as const,
    priority: 0.5,
  }));

  const rituals = await fetchRitualIds();
  const ritualEntries = rituals.map((r) => ({
    url: `${SITE}/ritual/${r.id}?type=creator`,
    lastModified: r.createdAt ? new Date(r.createdAt) : now,
    changeFrequency: "weekly" as const,
    priority: 0.5,
  }));

  return [...staticEntries, ...blogEntries, ...creatorEntries, ...postEntries, ...ritualEntries].slice(0, 50000);
}