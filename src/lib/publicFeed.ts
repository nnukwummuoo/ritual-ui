export type PublicComment = { content: string; createdAt: string };

export type PublicPost = {
  id: string;
  content: string;
  createdAt: string;
  username: string;
  name: string;
  likeCount: number;
  commentCount: number;
  image?: string | null;
  comments?: PublicComment[];
};

export const cleanPostId = (raw: string): string => {
  const s = decodeURIComponent(raw || "");
  const m = s.match(/^[a-f\d]{24}/i);
  return m ? m[0] : s;
};

export async function getPublicFeed(
  page = 1,
  limit = 30
): Promise<{ posts: PublicPost[]; total: number }> {
  const api = process.env.NEXT_PUBLIC_API;
  if (!api) return { posts: [], total: 0 };
  try {
    const res = await fetch(`${api}/public-feed?page=${page}&limit=${limit}`, { next: { revalidate: 300 } });
    if (!res.ok) return { posts: [], total: 0 };
    const data = await res.json();
    return { posts: Array.isArray(data?.posts) ? data.posts : [], total: Number(data?.total) || 0 };
  } catch {
    return { posts: [], total: 0 };
  }
}

export async function getPublicPost(id: string): Promise<PublicPost | null> {
  const api = process.env.NEXT_PUBLIC_API;
  const clean = cleanPostId(id);
  if (!api || !/^[a-f\d]{24}$/i.test(clean)) return null;
  try {
    const res = await fetch(`${api}/public-feed/${clean}`, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.post || null;
  } catch {
    return null;
  }
}

export async function getUserPublicPosts(
  username: string,
  page = 1,
  limit = 20
): Promise<{ posts: PublicPost[]; total: number }> {
  const api = process.env.NEXT_PUBLIC_API;
  const clean = String(username || "").replace(/^@/, "");
  if (!api || !/^[A-Za-z0-9._-]+$/.test(clean)) return { posts: [], total: 0 };
  try {
    const res = await fetch(`${api}/public-feed/user/${encodeURIComponent(clean)}?page=${page}&limit=${limit}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return { posts: [], total: 0 };
    const data = await res.json();
    return { posts: Array.isArray(data?.posts) ? data.posts : [], total: Number(data?.total) || 0 };
  } catch {
    return { posts: [], total: 0 };
  }
}

export type PublicRitual = {
  id: string;
  title: string;
  cover?: string | null;
  subtitles: string[];
  createdAt: string;
  isExpired: boolean;
  likeCount: number;
  commentCount: number;
  views: number;
  username: string;
  name: string;
  comments?: PublicComment[];
};

const apiBase = () => process.env.NEXT_PUBLIC_API || "";

export async function getPublicRituals(page = 1, limit = 30): Promise<{ rituals: PublicRitual[]; total: number }> {
  if (!apiBase()) return { rituals: [], total: 0 };
  try {
    const res = await fetch(`${apiBase()}/public-feed/rituals?page=${page}&limit=${limit}`, { next: { revalidate: 300 } });
    if (!res.ok) return { rituals: [], total: 0 };
    const data = await res.json();
    return { rituals: Array.isArray(data?.rituals) ? data.rituals : [], total: Number(data?.total) || 0 };
  } catch {
    return { rituals: [], total: 0 };
  }
}

export async function getUserPublicRituals(
  username: string,
  page = 1,
  limit = 20
): Promise<{ rituals: PublicRitual[]; total: number }> {
  const clean = String(username || "").replace(/^@/, "");
  if (!apiBase() || !/^[A-Za-z0-9._-]+$/.test(clean)) return { rituals: [], total: 0 };
  try {
    const res = await fetch(
      `${apiBase()}/public-feed/rituals/user/${encodeURIComponent(clean)}?page=${page}&limit=${limit}`,
      { next: { revalidate: 300 } }
    );
    if (!res.ok) return { rituals: [], total: 0 };
    const data = await res.json();
    return { rituals: Array.isArray(data?.rituals) ? data.rituals : [], total: Number(data?.total) || 0 };
  } catch {
    return { rituals: [], total: 0 };
  }
}

export async function getPublicRitual(id: string): Promise<PublicRitual | null> {
  const clean = cleanPostId(id);
  if (!apiBase() || !/^[a-f\d]{24}$/i.test(clean)) return null;
  try {
    const res = await fetch(`${apiBase()}/public-feed/ritual/${clean}`, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.ritual || null;
  } catch {
    return null;
  }
}