import Link from "next/link";
import type { Metadata } from "next";
import { CATEGORY_STYLE, SITE, formatDate, sortedPosts, type Category, type Post } from "@/lib/blog/posts";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Guides for fans and creators on Mmeko: how fan meets stay safe, how payments and Gold work, how creators get paid and how to protect your account.",
  alternates: { canonical: "/blog" },
  openGraph: {
    type: "website",
    title: "Mmeko Blog",
    description: "Guides for fans and creators: safety, payments, Gold, rankings and account security.",
    url: "/blog",
  },
};

const GROUPS: { category: Category; blurb: string }[] = [
  { category: "Safety & Trust", blurb: "How Mmeko protects fans, creators and payments." },
  { category: "For Creators", blurb: "Getting verified, getting paid and growing your profile." },
  { category: "For Fans", blurb: "Booking, Gold and verification explained." },
  { category: "Account & Rules", blurb: "Keep your account secure and know the rules." },
];

function CategoryPill({ category }: { category: Category }) {
  const s = CATEGORY_STYLE[category];
  return (
    <span
      className="inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold"
      style={{ color: s.text, borderColor: s.border, background: s.bg }}
    >
      {category}
    </span>
  );
}

function PostCard({ post }: { post: Post }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex h-full flex-col rounded-3xl border border-white/[0.08] bg-[#0d1220] p-6 transition-colors [@media(hover:hover)]:hover:border-[#6c63ff]/40 [@media(hover:hover)]:hover:bg-[#111830]"
    >
      <CategoryPill category={post.category} />
      <h3 className="mt-4 text-lg font-bold leading-snug text-white">{post.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">{post.excerpt}</p>
      <div className="mt-5 flex items-center justify-between text-xs text-slate-500">
        <span>
          {formatDate(post.date)} · {post.readMinutes} min read
        </span>
        <span className="font-semibold text-[#c9c4ff] transition-transform group-hover:translate-x-0.5">Read →</span>
      </div>
    </Link>
  );
}

export default function BlogPage() {
  const posts = sortedPosts();
  const featured = posts.find((p) => p.featured) || posts[0];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Mmeko Blog",
    url: `${SITE}/blog`,
    description: "Guides for fans and creators on Mmeko.",
    publisher: { "@type": "Organization", name: "Mmeko", url: SITE },
    blogPost: posts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: `${SITE}/blog/${p.slug}`,
      datePublished: p.date,
    })),
  };

  return (
    <div className="min-h-screen bg-[#080b14] text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Top bar */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 md:px-6">
        <Link href="/" className="text-lg font-extrabold tracking-tight text-white">
          Mmeko
        </Link>
        <div role="navigation" aria-label="Main" className="flex items-center gap-2 text-sm">
          <Link href="/creators" className="hidden rounded-full px-3 py-2 text-slate-400 hover:text-white sm:block">
            Creators
          </Link>
          <Link href="/support" className="hidden rounded-full px-3 py-2 text-slate-400 hover:text-white sm:block">
            Support
          </Link>
          <Link
            href="/auth/register"
            className="rounded-full bg-gradient-to-r from-purple-600 to-pink-500 px-4 py-2 font-semibold text-white"
          >
            Join Mmeko
          </Link>
       </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-20 md:px-6">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#6c63ff]/[0.18] via-[#0d1220] to-[#0d1220] px-6 py-12 md:px-12 md:py-16">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#6c63ff]/25 blur-3xl" />
          <span className="relative inline-flex rounded-full border border-[#6c63ff]/30 bg-[#1a1838] px-3 py-1 text-[11px] font-semibold text-[#c9c4ff]">
            The Mmeko Blog
          </span>
          <h1 className="relative mt-5 max-w-2xl text-3xl font-extrabold leading-tight md:text-5xl">
            Guides for fans and{" "}
            <span className="bg-gradient-to-r from-[#8b85ff] to-[#f0abfc] bg-clip-text text-transparent">creators</span>
          </h1>
          <p className="relative mt-4 max-w-xl text-base leading-relaxed text-slate-300 md:text-lg">
            Clear answers on safety, payments, Gold, rankings and account security, so you always know how Mmeko works
            and how you are protected.
          </p>
        </section>

        {/* Featured */}
        {featured && (
          <section className="mt-8">
            <Link
              href={`/blog/${featured.slug}`}
              className="group relative grid overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#f5c451]/[0.12] via-[#0d1220] to-[#0d1220] p-6 transition-colors md:grid-cols-[1.4fr_1fr] md:gap-8 md:p-10 [@media(hover:hover)]:hover:border-[#f5c451]/30"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-300">
                    Featured
                  </span>
                  <CategoryPill category={featured.category} />
                </div>
                <h2 className="mt-4 text-2xl font-extrabold leading-tight md:text-3xl">{featured.title}</h2>
                <p className="mt-3 text-slate-300">{featured.excerpt}</p>
                <div className="mt-6 flex items-center gap-4 text-sm">
                  <span className="font-semibold text-[#f5c451] transition-transform group-hover:translate-x-0.5">
                    Read the guide →
                  </span>
                  <span className="text-slate-500">{featured.readMinutes} min read</span>
                </div>
              </div>
              <ul className="mt-8 space-y-3 text-sm text-slate-300 md:mt-0 md:self-center">
                {["Verified creators and fans", "Public venues, strict time limits", "Payments held until it is done", "A chat record that protects you"].map((t) => (
                  <li key={t} className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#0d1220]/80 px-4 py-3">
                    <span className="text-[#f5c451]">✓</span>
                    {t}
                  </li>
                ))}
              </ul>
            </Link>
          </section>
        )}

        {/* Groups */}
        {GROUPS.map((g) => {
          const items = posts.filter((p) => p.category === g.category);
          if (!items.length) return null;
          return (
            <section key={g.category} className="mt-14">
              <div className="mb-5">
                <h2 className="text-xl font-bold md:text-2xl">{g.category}</h2>
                <p className="mt-1 text-sm text-slate-400">{g.blurb}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((p) => (
                  <PostCard key={p.slug} post={p} />
                ))}
              </div>
            </section>
          );
        })}

        {/* CTA */}
        <section className="relative mt-16 overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#6c63ff]/[0.18] via-[#0d1220] to-[#0d1220] p-8 text-center md:p-12">
          <div className="pointer-events-none absolute -left-10 -bottom-10 h-48 w-48 rounded-full bg-pink-500/15 blur-3xl" />
          <h2 className="relative text-2xl font-extrabold md:text-3xl">Ready to meet on your terms?</h2>
          <p className="relative mx-auto mt-3 max-w-md text-slate-300">
            Join Mmeko as a fan, or become a verified creator and keep 100% of what you earn.
          </p>
          <div className="relative mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/auth/register" className="rounded-full bg-gradient-to-r from-purple-600 to-pink-500 px-6 py-3 font-semibold text-white">
              Create your account
            </Link>
            <Link href="/be-a-creator" className="rounded-full border border-white/15 bg-[#161b2e] px-6 py-3 font-semibold text-slate-200">
              Become a creator
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.06] py-8 text-center text-xs text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-2 px-4">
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