import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  CATEGORY_STYLE,
  POSTS,
  SITE,
  formatDate,
  getPost,
  relatedPosts,
  slugifyHeading,
} from "@/lib/blog/posts";

type Params = { slug: string };

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "Post not found" };
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: `/blog/${post.slug}`,
      publishedTime: post.date,
      authors: ["Mmeko"],
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.description },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const s = CATEGORY_STYLE[post.category];
  const headings = post.blocks.filter((b) => b.t === "h2") as { t: "h2"; v: string }[];
  const related = relatedPosts(post, 3);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      dateModified: post.date,
      mainEntityOfPage: `${SITE}/blog/${post.slug}`,
      author: { "@type": "Organization", name: "Mmeko", url: SITE },
      publisher: { "@type": "Organization", name: "Mmeko", url: SITE },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE}/blog` },
        { "@type": "ListItem", position: 3, name: post.title, item: `${SITE}/blog/${post.slug}` },
      ],
    },
  ];

  const cta =
    post.audience === "creators"
      ? { title: "Ready to start earning?", text: "Apply to become a verified creator and keep 100% of what you earn.", label: "Become a creator", href: "/be-a-creator" }
      : post.audience === "fans"
        ? { title: "Ready to meet a creator?", text: "Verify once with the Universal Passport and book any creator on Mmeko.", label: "Browse creators", href: "/creators" }
        : { title: "Join Mmeko", text: "A safer way for fans and creators to meet, with payments protected until it is done.", label: "Create your account", href: "/auth/register" };

  return (
    <div className="min-h-screen bg-[#080b14] text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 md:px-6">
        <Link href="/" className="text-lg font-extrabold tracking-tight text-white">
          Mmeko
        </Link>
        <Link
          href="/auth/register"
          className="rounded-full bg-gradient-to-r from-purple-600 to-pink-500 px-4 py-2 text-sm font-semibold text-white"
        >
          Join Mmeko
        </Link>
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-20 md:px-6">
        {/* Breadcrumb */}
        <div role="navigation" aria-label="Breadcrumb" className="mb-6 text-sm text-slate-500">
          <Link href="/blog" className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#161b2e] px-3 py-1.5 text-slate-300 hover:text-white">
          ← All articles
          </Link>
        </div>

        {/* Header */}
        <article>
          <header className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#6c63ff]/[0.16] via-[#0d1220] to-[#0d1220] px-6 py-8 md:px-10 md:py-10">
            <div className="pointer-events-none absolute -right-14 -top-14 h-52 w-52 rounded-full bg-[#6c63ff]/20 blur-3xl" />
            <span
              className="relative inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold"
              style={{ color: s.text, borderColor: s.border, background: s.bg }}
            >
              {post.category}
            </span>
            <h1 className="relative mt-4 text-3xl font-extrabold leading-tight md:text-4xl">{post.title}</h1>
            <p className="relative mt-3 text-base leading-relaxed text-slate-300">{post.excerpt}</p>
            <div className="relative mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span>By the Mmeko team</span>
              <span>{formatDate(post.date)}</span>
              <span>{post.readMinutes} min read</span>
            </div>
          </header>

          {/* In this article */}
          {headings.length > 2 && (
            <div role="navigation" aria-label="In this article" className="mt-6 rounded-3xl border border-white/[0.08] bg-[#0d1220] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">In this article</p>
              <ul className="mt-3 space-y-1.5 text-sm">
                {headings.map((h) => (
                  <li key={h.v}>
                    <a href={`#${slugifyHeading(h.v)}`} className="text-slate-300 hover:text-[#c9c4ff]">
                      {h.v}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Body */}
          <div className="mt-8">
            {post.blocks.map((b, i) => {
              switch (b.t) {
                case "h2":
                  return (
                    <h2 key={i} id={slugifyHeading(b.v)} className="mt-10 scroll-mt-24 text-2xl font-bold text-white">
                      {b.v}
                    </h2>
                  );
                case "p":
                  return (
                    <p key={i} className="mt-4 text-[17px] leading-8 text-slate-300">
                      {b.v}
                    </p>
                  );
                case "ul":
                  return (
                    <ul key={i} className="mt-4 space-y-2.5">
                      {b.v.map((li) => (
                        <li key={li} className="flex gap-3 text-[17px] leading-7 text-slate-300">
                          <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6c63ff]" />
                          <span>{li}</span>
                        </li>
                      ))}
                    </ul>
                  );
                case "ol":
                  return (
                    <ol key={i} className="mt-4 space-y-3">
                      {b.v.map((li, n) => (
                        <li key={li} className="flex gap-3 text-[17px] leading-7 text-slate-300">
                          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1a1838] text-sm font-bold text-[#c9c4ff]">
                            {n + 1}
                          </span>
                          <span>{li}</span>
                        </li>
                      ))}
                    </ol>
                  );
                case "note":
                  return (
                    <aside key={i} className="mt-6 rounded-3xl border border-[#6c63ff]/25 bg-[#6c63ff]/[0.08] p-5 text-[15px] leading-7 text-slate-200">
                      {b.v}
                    </aside>
                  );
                case "links":
                  return (
                    <div key={i} className="mt-10 rounded-3xl border border-white/[0.08] bg-[#0d1220] p-5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Related pages</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {b.v.map((l) => (
                          <Link key={l.href} href={l.href} className="rounded-full border border-white/10 bg-[#161b2e] px-4 py-2 text-sm font-semibold text-slate-200 hover:text-white">
                            {l.label} →
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                default:
                  return null;
              }
            })}
          </div>
        </article>

        {/* CTA */}
        <section className="relative mt-14 overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#f5c451]/[0.14] via-[#0d1220] to-[#0d1220] p-8 text-center">
          <h2 className="text-2xl font-extrabold">{cta.title}</h2>
          <p className="mx-auto mt-2 max-w-md text-slate-300">{cta.text}</p>
          <Link href={cta.href} className="mt-5 inline-block rounded-full bg-gradient-to-r from-purple-600 to-pink-500 px-6 py-3 font-semibold text-white">
            {cta.label}
          </Link>
        </section>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="text-xl font-bold">Keep reading</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/blog/${r.slug}`}
                  className="rounded-3xl border border-white/[0.08] bg-[#0d1220] p-5 transition-colors [@media(hover:hover)]:hover:border-[#6c63ff]/40"
                >
                  <p className="text-[11px] font-semibold" style={{ color: CATEGORY_STYLE[r.category].text }}>
                    {r.category}
                  </p>
                  <p className="mt-2 text-sm font-bold leading-snug text-white">{r.title}</p>
                  <p className="mt-3 text-xs text-slate-500">{r.readMinutes} min read</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-white/[0.06] py-8 text-center text-xs text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-2 px-4">
          <Link href="/blog" className="hover:text-slate-300">Blog</Link>
          <Link href="/about" className="hover:text-slate-300">About</Link>
          <Link href="/support" className="hover:text-slate-300">Support</Link>
          <Link href="/guidelines" className="hover:text-slate-300">Guidelines</Link>
          <Link href="/T_%26_C" className="hover:text-slate-300">Terms</Link>
          <Link href="/privacy-policy" className="hover:text-slate-300">Privacy</Link>
        </div>
        <p className="mt-4">© {new Date().getFullYear()} Mmeko</p>
      </footer>
    </div>
  );
}