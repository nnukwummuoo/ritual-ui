import type { Metadata } from "next";
import Link from "next/link";
import CreatorPage from "./CreatorsClient";
import { getPublicCreators } from "@/lib/publicCreators";

const SITE = "https://mmeko.com";
const PAGE_SIZE = 24;

type SP = Promise<{ page?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const { page } = await searchParams;
  const p = Math.max(1, parseInt(page || "1", 10) || 1);
  const title = p > 1 ? `Browse Verified Creators – Page ${p} | Mmeko` : "Browse Verified Creators | Mmeko";
  const description =
    "Browse verified creators on Mmeko and book a Fan Call, Fan Meet or Fan Date. View portfolios, rates and availability.";
  const url = p > 1 ? `${SITE}/creators?page=${p}` : `${SITE}/creators`;

  // Same cached fetch the page uses, so this adds no extra request.
  const { creators } = await getPublicCreators(p, PAGE_SIZE);
  const image = creators.find((c) => c.photo)?.photo || `${SITE}/postfall.jpg`;

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: { title, description, url, type: "website", siteName: "Mmeko", images: [{ url: image }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function Page({ searchParams }: { searchParams: SP }) {
  const { page } = await searchParams;
  const p = Math.max(1, parseInt(page || "1", 10) || 1);
  const { creators, total } = await getPublicCreators(p, PAGE_SIZE);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Verified creators on Mmeko",
    numberOfItems: total,
    itemListElement: creators.map((c, i) => ({
      "@type": "ListItem",
      position: (p - 1) * PAGE_SIZE + i + 1,
      url: `${SITE}/portfolio/${c.username}`,
      name: c.name,
    })),
  };

  const fallback = creators.length ? (
    <section className="w-full px-1 py-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <h1 className="mb-3 text-lg font-bold text-white">Verified creators on Mmeko</h1>
      <p className="mb-4 text-[13px] text-slate-400">
        Browse verified creators and book a Fan Call, Fan Meet or Fan Date.
      </p>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        {creators.map((c) => (
          <li key={c.username} className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#111624]">
            <Link href={`/portfolio/${c.username}`} className="block">
              {c.photo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.photo} alt={`${c.name} on Mmeko`} loading="lazy" className="h-56 w-full object-cover sm:h-72" />
              )}
              <div className="p-3">
                <h2 className="text-[14px] font-bold text-white">{c.name}</h2>
                <p className="text-[12px] text-slate-400">
                  {[c.hosttype, c.location].filter(Boolean).join(" · ")}
                </p>
                {c.price && (
                  <p className="mt-1 text-[12px] font-semibold text-[#f5c451]">
                    {c.price} Gold{c.hosttype?.toLowerCase() === "fan call" ? " per minute" : ""}
                  </p>
                )}
                {c.description && <p className="mt-1 line-clamp-2 text-[12px] text-slate-500">{c.description}</p>}
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {pages > 1 && (
        <div role="navigation" aria-label="Creators pages" className="mt-6 flex items-center justify-center gap-4 text-[13px]">
          {p > 1 && <Link className="text-indigo-300 underline" href={p - 1 === 1 ? "/creators" : `/creators?page=${p - 1}`}>← Previous</Link>}
          <span className="text-slate-400">Page {p} of {pages}</span>
          {p < pages && <Link className="text-indigo-300 underline" href={`/creators?page=${p + 1}`}>Next →</Link>}
        </div>
      )}
    </section>
  ) : undefined;

  return <CreatorPage fallback={fallback} />;
}