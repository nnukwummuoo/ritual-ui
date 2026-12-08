import type { Metadata } from "next";
import Link from "next/link";
import { getPublicFeed } from "@/lib/publicFeed";

const SITE = "https://mmeko.com";
const PER_PAGE = 30;

type Props = { searchParams: Promise<{ page?: string }> };

const pageNumber = async (searchParams: Props["searchParams"]) => {
  const sp = await searchParams;
  return Math.max(parseInt(sp?.page || "1") || 1, 1);
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = await pageNumber(searchParams);
  const { posts } = await getPublicFeed(page, PER_PAGE);
  const image = posts.find((p) => p.image)?.image || null;
  const title = page > 1 ? `Latest posts from Mmeko creators (page ${page})` : "Latest posts from Mmeko creators";
  const description =
    "Read the latest public posts from verified creators on Mmeko. Follow creators, then book a Fan Call, Fan Meet or Fan Date.";
  const url = page > 1 ? `${SITE}/feed?page=${page}` : `${SITE}/feed`;
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: {
      title, description, url, type: "website", siteName: "Mmeko",
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title, description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

const fmt = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return "";
  }
};

export default async function PublicFeedPage({ searchParams }: Props) {
  const page = await pageNumber(searchParams);
  const { posts, total } = await getPublicFeed(page, PER_PAGE);
  const lastPage = Math.max(Math.ceil(total / PER_PAGE), 1);

  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Latest posts from Mmeko creators",
    itemListElement: posts.map((p, i) => ({
      "@type": "ListItem",
      position: (page - 1) * PER_PAGE + i + 1,
      url: `${SITE}/post/${p.id}`,
    })),
  }).replace(/</g, "\\u003c");

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-8 text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <h1 className="text-2xl font-bold">Latest from Mmeko creators</h1>
      <p className="mt-2 text-sm text-slate-400">
        Public posts from verified creators. <Link href="/login" className="text-purple-400 underline">Sign in</Link> to
        like, comment, follow and book.
      </p>

      <div className="mt-6 space-y-4">
        {posts.length === 0 && <p className="text-sm text-slate-500">No public posts yet. Check back soon.</p>}
        {posts.map((p) => (
          <article key={p.id} className="rounded-3xl border border-white/[0.08] bg-[#0d1220] p-4">
            <header className="flex items-center justify-between gap-3">
              <Link href={`/portfolio/${p.username}`} className="text-sm font-semibold text-white hover:underline">
                {p.name} <span className="font-normal text-slate-400">@{p.username}</span>
              </Link>
              <time dateTime={p.createdAt} className="text-xs text-slate-500">{fmt(p.createdAt)}</time>
            </header>
            <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-slate-200">{p.content}</p>
            <footer className="mt-3 flex items-center gap-4 text-xs text-slate-400">
              <span>{p.likeCount} {p.likeCount === 1 ? "like" : "likes"}</span>
              <span>{p.commentCount} {p.commentCount === 1 ? "comment" : "comments"}</span>
              <Link href={`/post/${p.id}`} className="ml-auto font-semibold text-purple-400 hover:underline">
                View post
              </Link>
            </footer>
          </article>
        ))}
      </div>

      {lastPage > 1 && (
        <div role="navigation" aria-label="Feed pages" className="mt-8 flex items-center justify-between text-sm">
          {page > 1 ? (
            <Link href={page === 2 ? "/feed" : `/feed?page=${page - 1}`} className="text-purple-400 hover:underline">
              ← Newer posts
            </Link>
          ) : <span />}
          <span className="text-slate-500">Page {page} of {lastPage}</span>
          {page < lastPage ? (
            <Link href={`/feed?page=${page + 1}`} className="text-purple-400 hover:underline">
              Older posts →
            </Link>
          ) : <span />}
        </div>
      )}
    </main>
  );
}