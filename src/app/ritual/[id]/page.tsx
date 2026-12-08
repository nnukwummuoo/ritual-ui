import type { Metadata } from "next";
import Link from "next/link";
import RitualClient from "./RitualClient";
import { getPublicRitual } from "@/lib/publicFeed";
import { getImageSource } from "@/lib/imageUtils";

// Set to false to keep ritual images out of link previews and Google Images
const INCLUDE_COVER = true;

const coverUrl = (cover?: string | null) => {
  if (!INCLUDE_COVER || !cover) return "";
  const src = getImageSource(cover, "stories").src;
  return /^https?:\/\//.test(src) ? src : "";
};

const SITE = "https://mmeko.com";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const r = await getPublicRitual(id);
  if (!r) return { title: "Mmeko", robots: { index: false, follow: false } };

  const title = `${r.title} | Ritual by ${r.name} (@${r.username}) on Mmeko`;
  const description = (r.subtitles.join(" · ") || `A Ritual by ${r.name} on Mmeko.`).slice(0, 300);
  const url = `${SITE}/ritual/${r.id}?type=creator`;
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: {
      title, description, url, type: "article", siteName: "Mmeko",
      ...(coverUrl(r.cover) ? { images: [{ url: coverUrl(r.cover) }] } : {}),
    },
    twitter: {
      card: coverUrl(r.cover) ? "summary_large_image" : "summary",
      title, description,
      ...(coverUrl(r.cover) ? { images: [coverUrl(r.cover)] } : {}),
    },
  };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const r = await getPublicRitual(id);

  const jsonLd = r
    ? JSON.stringify({
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        name: r.title,
        url: `${SITE}/ritual/${r.id}?type=creator`,
        text: r.subtitles.join("\n"),
        ...(coverUrl(r.cover) ? { image: coverUrl(r.cover) } : {}),
        datePublished: r.createdAt,
        author: {
          "@type": "Person",
          name: r.name,
          alternateName: `@${r.username}`,
          url: `${SITE}/portfolio/${r.username}`,
        },
        interactionStatistic: [
          { "@type": "InteractionCounter", interactionType: "https://schema.org/LikeAction", userInteractionCount: r.likeCount },
          { "@type": "InteractionCounter", interactionType: "https://schema.org/CommentAction", userInteractionCount: r.commentCount },
        ],
        comment: (r.comments || []).map((c) => ({ "@type": "Comment", text: c.content, dateCreated: c.createdAt })),
      }).replace(/</g, "\\u003c")
    : null;

  const summary = r ? (
    <main className="mx-auto w-full max-w-2xl px-4 py-8 text-white">
      <article className="rounded-3xl border border-white/[0.08] bg-[#0d1220] p-6">
        <h1 className="text-2xl font-bold">{r.title}</h1>
        <p className="mt-1 text-sm text-slate-400">
          A Ritual by{" "}
          <Link href={`/portfolio/${r.username}`} className="text-purple-400 hover:underline">
            {r.name} @{r.username}
          </Link>
        </p>
        {r.subtitles.length > 0 && (
          <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-slate-200">
            {r.subtitles.map((s, i) => <li key={i}>{s}</li>)}
          </ol>
        )}
        <p className="mt-4 text-xs text-slate-400">
          {r.likeCount} {r.likeCount === 1 ? "like" : "likes"} · {r.commentCount} {r.commentCount === 1 ? "comment" : "comments"}
        </p>
        {(r.comments || []).length > 0 && (
          <ul className="mt-3 space-y-1.5 text-sm text-slate-300">
            {(r.comments || []).map((c, i) => <li key={i}>“{c.content}”</li>)}
          </ul>
        )}
        <p className="mt-6 text-xs text-slate-500">Loading the full ritual…</p>
      </article>
    </main>
  ) : undefined;

  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />}
      <RitualClient fallback={summary} />
    </>
  );
}