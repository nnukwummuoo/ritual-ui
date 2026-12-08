import type { Metadata } from "next";
import PortfolioClient from "./PortfolioClient";
import PortfolioSummary from "./PortfolioSummary";
import { getCreatorSeo, creatorMetadata, creatorJsonLd } from "@/lib/creatorSeo";

type Props = { params: Promise<{ username: string }> };

const cleanName = (raw: string) => decodeURIComponent(raw || "").split(",")[0];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const name = cleanName(username);
  return creatorMetadata(await getCreatorSeo(name), name, "portfolio");
}

export default async function Page({ params }: Props) {
  const { username } = await params;
  const seo = await getCreatorSeo(cleanName(username));
  return (
    <>
      {seo && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: creatorJsonLd(seo, "portfolio") }}
        />
      )}
      <PortfolioClient fallback={seo ? <PortfolioSummary seo={seo} /> : undefined} />
    </>
  );
}