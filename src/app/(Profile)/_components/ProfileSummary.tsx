import Link from "next/link";
import type { CreatorSeo } from "@/lib/creatorSeo";
import type { PublicPost, PublicRitual } from "@/lib/publicFeed";
import RitualList from "@/components/seo/RitualList";
import Pager from "@/components/seo/Pager";

const fmt = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return "";
  }
};

type Props = {
  seo: CreatorSeo;
  posts: PublicPost[];
  total: number;
  page: number;
  perPage: number;
  rituals: PublicRitual[];
  ritualTotal: number;
  ritualPage: number;
};

export default function ProfileSummary({ seo, posts, total, page, perPage, rituals, ritualTotal, ritualPage }: Props) {
  const lastPage = Math.max(Math.ceil(total / perPage), 1);
  const ritualLast = Math.max(Math.ceil(ritualTotal / perPage), 1);
  const base = `/${seo.username}`;
  const href = (p: number, rp: number) => {
    const q: string[] = [];
    if (p > 1) q.push(`page=${p}`);
    if (rp > 1) q.push(`rpage=${rp}`);
    return q.length ? `${base}?${q.join("&")}` : base;
  };

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-6 text-white">
      <header>
        <h1 className="text-2xl font-bold">
          {seo.name} <span className="text-base font-normal text-slate-400">@{seo.username}</span>
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Verified creator on Mmeko{seo.location ? ` · ${seo.location}` : ""}
          {" · "}{seo.followerCount ?? 0} followers · {seo.followingCount ?? 0} following
        </p>
        {seo.bio && (
          <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-slate-200">{seo.bio}</p>
        )}
        <p className="mt-3 text-sm text-slate-300">
          {seo.hosttype ? `${seo.hosttype}` : "Bookings"}
          {seo.price ? ` · ${seo.price} Gold / ${/call/i.test(seo.hosttype || "") ? "min" : /date/i.test(seo.hosttype || "") ? "date" : "meet"}` : ""}
          {" · "}
          <Link href={`/portfolio/${seo.username}`} className="text-purple-400 underline">View booking portfolio</Link>
        </p>
      </header>

      <h2 className="mt-8 text-lg font-semibold">Posts by {seo.name}</h2>
      <div className="mt-3 space-y-3">
        {posts.length === 0 && <p className="text-sm text-slate-500">No public text posts yet.</p>}
        {posts.map((p) => (
          <article key={p.id} className="rounded-2xl border border-white/[0.08] bg-[#0d1220] p-4">
            <time dateTime={p.createdAt} className="text-xs text-slate-500">{fmt(p.createdAt)}</time>
            <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-slate-200">{p.content}</p>
            <footer className="mt-3 flex items-center gap-4 text-xs text-slate-400">
              <span>{p.likeCount} {p.likeCount === 1 ? "like" : "likes"}</span>
              <span>{p.commentCount} {p.commentCount === 1 ? "comment" : "comments"}</span>
              <Link href={`/post/${p.id}`} className="ml-auto font-semibold text-purple-400 hover:underline">View post</Link>
            </footer>
          </article>
        ))}
      </div>
      <Pager
        page={page}
        lastPage={lastPage}
        label="Post pages"
        prevHref={href(page - 1, ritualPage)}
        nextHref={href(page + 1, ritualPage)}
      />

      <h2 className="mt-10 text-lg font-semibold">Rituals by {seo.name}</h2>
      <RitualList rituals={rituals} showAuthor={false} empty="No public rituals yet." />
      <Pager
        page={ritualPage}
        lastPage={ritualLast}
        label="Ritual pages"
        prevHref={href(page, ritualPage - 1)}
        nextHref={href(page, ritualPage + 1)}
      />
    </section>
  );
}