import Link from "next/link";
import type { PublicRitual } from "@/lib/publicFeed";

const fmt = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return "";
  }
};

export default function RitualList({
  rituals,
  showAuthor = true,
  empty = "No public rituals yet.",
}: {
  rituals: PublicRitual[];
  showAuthor?: boolean;
  empty?: string;
}) {
  return (
    <div className="mt-3 space-y-3">
      {rituals.length === 0 && <p className="text-sm text-slate-500">{empty}</p>}
      {rituals.map((r) => (
        <article key={r.id} className="rounded-2xl border border-white/[0.08] bg-[#0d1220] p-4">
          <header className="flex items-start justify-between gap-3">
            <h3 className="text-sm font-semibold text-white">{r.title}</h3>
            <time dateTime={r.createdAt} className="shrink-0 text-xs text-slate-500">{fmt(r.createdAt)}</time>
          </header>
          {showAuthor && (
            <p className="mt-1 text-xs text-slate-400">
              by{" "}
              <Link href={`/portfolio/${r.username}`} className="hover:underline">
                {r.name} @{r.username}
              </Link>
            </p>
          )}
          {r.subtitles.length > 0 && (
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{r.subtitles.slice(0, 2).join(" · ")}</p>
          )}
          <footer className="mt-3 flex items-center gap-4 text-xs text-slate-400">
            <span>{r.likeCount} {r.likeCount === 1 ? "like" : "likes"}</span>
            <span>{r.commentCount} {r.commentCount === 1 ? "comment" : "comments"}</span>
            <Link href={`/ritual/${r.id}?type=creator`} className="ml-auto font-semibold text-purple-400 hover:underline">
              View ritual
            </Link>
          </footer>
        </article>
      ))}
    </div>
  );
}