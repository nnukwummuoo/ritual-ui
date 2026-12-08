import type { Metadata } from "next";
import RitualListClient from "./RitualListClient";
import RitualList from "@/components/seo/RitualList";
import Pager from "@/components/seo/Pager";
import { getPublicRituals } from "@/lib/publicFeed";

const SITE = "https://mmeko.com";
const PER_PAGE = 30;

type Props = { searchParams: Promise<{ page?: string }> };
const pageOf = async (sp: Props["searchParams"]) => Math.max(parseInt((await sp)?.page || "1") || 1, 1);

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = await pageOf(searchParams);
  return {
    title: page > 1 ? `Rituals from Mmeko creators (page ${page})` : "Rituals from Mmeko creators",
    description:
      "Browse Rituals, 15-photo stories with songs, posted by verified creators on Mmeko. Follow creators and book a Fan Call, Fan Meet or Fan Date.",
    alternates: { canonical: page > 1 ? `${SITE}/ritual?page=${page}` : `${SITE}/ritual` },
    robots: { index: true, follow: true },
  };
}

export default async function Page({ searchParams }: Props) {
  const page = await pageOf(searchParams);
  const { rituals, total } = await getPublicRituals(page, PER_PAGE);
  const lastPage = Math.max(Math.ceil(total / PER_PAGE), 1);

  const summary = (
    <main className="mx-auto w-full max-w-2xl px-4 py-8 text-white">
      <h1 className="text-2xl font-bold">Rituals from Mmeko creators</h1>
      <p className="mt-2 text-sm text-slate-400">
        Rituals are 15-photo stories with a song, posted by verified creators.
      </p>
      <RitualList rituals={rituals} />
      <Pager
        page={page}
        lastPage={lastPage}
        label="Ritual pages"
        prevHref={page === 2 ? "/ritual" : `/ritual?page=${page - 1}`}
        nextHref={`/ritual?page=${page + 1}`}
      />
    </main>
  );

  return <RitualListClient fallback={summary} />;
}