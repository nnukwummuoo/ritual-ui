export type PublicComment = { content: string; createdAt: string };

export type PublicPost = {
  id: string;
  content: string;
  createdAt: string;
  username: string;
  name: string;
  likeCount: number;
  commentCount: number;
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