import type { Card } from '../../server/content/head';
import { CATEGORY_LABELS } from './list-query';
import { formatDay } from './embedded';

/** A plain link: opening an article is a full page load, so it arrives with its text already in it. */
export default function ArticleCard({ a }: { a: Card }) {
  return (
    <a
      href={`/${a.section}/${a.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#e3e6f0] bg-[#ffffff] text-[#101426] shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5]"
    >
      {a.cover ? (
        <img src={`/content-media/${a.cover}`} alt={a.alt} width={1600} height={900} loading="lazy" className="aspect-video w-full object-cover" />
      ) : (
        <div className="aspect-video w-full bg-gradient-to-br from-[#4f46e5] via-[#6366f1] to-[#0eb58a]" aria-hidden="true" />
      )}
      <div className="flex flex-1 flex-col gap-2 p-5">
        <span className="text-xs font-semibold uppercase tracking-wide text-[#4f46e5]">{CATEGORY_LABELS[a.category]}</span>
        <h3 className="text-lg font-bold leading-snug group-hover:text-[#4f46e5]">{a.title}</h3>
        <p className="line-clamp-3 text-sm text-[#5a6078]">{a.description}</p>
        <p className="mt-auto pt-2 text-xs text-[#7a8099]">
          {formatDay(a.publishedAt)} · {a.readingMinutes} min read
        </p>
      </div>
    </a>
  );
}
