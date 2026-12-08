import Link from "next/link";

export default function Pager({
  page, lastPage, prevHref, nextHref, label,
}: { page: number; lastPage: number; prevHref: string; nextHref: string; label: string }) {
  if (lastPage <= 1) return null;
  return (
    <div role="navigation" aria-label={label} className="mt-6 flex items-center justify-between text-sm">
      {page > 1 ? <Link href={prevHref} className="text-purple-400 hover:underline">← Newer</Link> : <span />}
      <span className="text-slate-500">Page {page} of {lastPage}</span>
      {page < lastPage ? <Link href={nextHref} className="text-purple-400 hover:underline">Older →</Link> : <span />}
    </div>
  );
}