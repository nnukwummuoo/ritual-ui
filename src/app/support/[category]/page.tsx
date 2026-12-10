import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FAQ_DATA, CATEGORY_KEYS, CATEGORY_LABELS, type CategoryKey } from "../faqData";

const SITE = "https://mmeko.com";

type Params = Promise<{ category: string }>;

export const dynamicParams = false; // anything other than the 3 categories is a 404

export function generateStaticParams() {
  return CATEGORY_KEYS.map((category) => ({ category }));
}

const isCategory = (c: string): c is CategoryKey => (CATEGORY_KEYS as string[]).includes(c);

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { category } = await params;
  if (!isCategory(category)) return {};
  const meta = CATEGORY_LABELS[category];
  const title = `${meta.heading} | Mmeko Support`;
  const url = `${SITE}/support/${category}`;
  return {
    title,
    description: meta.blurb,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: { title, description: meta.blurb, url, type: "website", siteName: "Mmeko" },
    twitter: { card: "summary", title, description: meta.blurb },
  };
}

export default async function SupportCategoryPage({ params }: { params: Params }) {
  const { category } = await params;
  if (!isCategory(category)) notFound();

  const meta = CATEGORY_LABELS[category];
  const sections = FAQ_DATA[category];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: sections.flatMap((s) =>
      s.items.map((i) => ({
        "@type": "Question",
        name: i.question,
        acceptedAnswer: { "@type": "Answer", text: i.answer },
      }))
    ),
  };

  return (
    <div className="min-h-screen bg-[#080b14] pb-24 text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="mx-auto w-full max-w-3xl px-4 py-8">
        <Link href="/support" className="text-sm text-[#a89cff] underline">
          ← Support Center
        </Link>

        <h1 className="mt-4 text-3xl font-bold">{meta.heading}</h1>
        <p className="mt-1 text-sm text-gray-400">{meta.blurb}</p>

        <div role="navigation" aria-label="Support categories" className="mt-5 flex flex-wrap gap-2">
          {CATEGORY_KEYS.map((c) => (
            <Link
              key={c}
              href={`/support/${c}`}
              className={`rounded-full border px-4 py-1.5 text-sm ${
                c === category
                  ? "border-transparent bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] text-white"
                  : "border-white/10 bg-[#111624] text-gray-300"
              }`}
            >
              {CATEGORY_LABELS[c].label}
            </Link>
          ))}
        </div>

        <div className="mt-8 space-y-10">
          {sections.map((section, sIdx) => (
            <section key={sIdx}>
              <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-[#a89cff]">
                <span>{section.icon}</span>
                {section.title}
              </h2>
              <div className="space-y-3">
                {section.items.map((item, iIdx) => (
                  <div key={iIdx} className="rounded-xl border border-white/[0.06] bg-[#0d1120] p-5">
                    <h3 className="text-[15px] font-medium text-white">{item.question}</h3>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-400">{item.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <p className="mt-10 text-sm text-gray-500">
          Still need help?{" "}
          <Link href="/support" className="text-[#a89cff] underline">
            Contact Mmeko Support
          </Link>
        </p>
      </div>
    </div>
  );
}