import Link from "next/link";
import type { CreatorSeo } from "@/lib/creatorSeo";

const fmt = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return "";
  }
};

export default function PortfolioSummary({ seo }: { seo: CreatorSeo }) {
  const days = seo.days || [];
  const hours = seo.hours || [];
  const tours = seo.tours || [];

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10 text-white">
      <article className="rounded-3xl border border-white/[0.08] bg-[#0d1220] p-6">
        <h1 className="text-2xl font-bold">
          {seo.name} <span className="text-base font-normal text-slate-400">@{seo.username}</span>
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Verified creator on Mmeko{seo.location ? ` · ${seo.location}` : ""}
        </p>

        {seo.description && (
          <p className="mt-4 whitespace-pre-line break-words text-sm leading-relaxed text-slate-200">
            {seo.description}
          </p>
        )}

        <dl className="mt-5 space-y-3 text-sm">
         {seo.hosttype && (
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">Offers</dt>
              <dd className="text-slate-200">{seo.hosttype}</dd>
            </div>
          )}
          {seo.price && (
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">Price</dt>
              <dd className="text-slate-200">
                {seo.price} Gold / {/call/i.test(seo.hosttype || "") ? "min" : /date/i.test(seo.hosttype || "") ? "date" : "meet"}
              </dd>
            </div>
          )}
          {days.length > 0 && (
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">Available days</dt>
              <dd className="text-slate-200">{days.join(", ")}</dd>
            </div>
          )}
          {hours.length > 0 && (
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">Available hours</dt>
              <dd className="text-slate-200">{hours.join(", ")}</dd>
            </div>
          )}
          {tours.length > 0 && (
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">Upcoming tour dates</dt>
              <dd className="text-slate-200">
                <ul className="space-y-0.5">
                  {tours.map((t, i) => (
                    <li key={i}>
                      {[t.city, t.state].filter(Boolean).join(", ")} · {fmt(t.startDate)} – {fmt(t.endDate)}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          )}
        </dl>

        <p className="mt-6 text-xs text-slate-500">
          <Link href="/auth/login" className="text-purple-400 underline">Sign in</Link> or{" "}
          <Link href="/auth/register" className="text-purple-400 underline">sign up</Link> to book {seo.name} for a Fan Call, Fan Meet or Fan Date.
        </p>
        <p className="mt-3 text-xs text-slate-600" aria-live="polite">Loading full profile…</p>
      </article>
    </main>
  );
}