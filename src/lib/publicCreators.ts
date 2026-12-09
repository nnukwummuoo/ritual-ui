export type PublicCreator = {
  username: string;
  name: string;
  hosttype: string;
  price: string;
  location: string;
  description: string;
  photo: string | null;
};

export async function getPublicCreators(page = 1, limit = 24): Promise<{ creators: PublicCreator[]; total: number }> {
  const api = process.env.NEXT_PUBLIC_API;
  if (!api) return { creators: [], total: 0 };
  try {
    const res = await fetch(`${api}/public-creators?page=${page}&limit=${limit}`, { next: { revalidate: 300 } });
    if (!res.ok) return { creators: [], total: 0 };
    const data = await res.json();
    return { creators: Array.isArray(data?.creators) ? data.creators : [], total: Number(data?.total) || 0 };
  } catch {
    return { creators: [], total: 0 };
  }
}