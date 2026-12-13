import { Link, useLocation } from 'react-router-dom';
import Footer from '../components/Footer';
import PageSeo from '../components/PageSeo';
import ArticleCard from './ArticleCard';
import { formatDay, readEmbedded, type ArticleData, type GoneData } from './embedded';
import { CATEGORY_LABELS, SECTION_LABELS, listHref, type SectionId } from './list-query';

function Message({ title, section }: { title: string; section: SectionId }) {
  return (
    <>
      <main id="main" className="min-h-[60vh] bg-[#ffffff] px-4 py-24 text-center text-[#101426]">
        <h1 className="text-3xl font-extrabold">{title}</h1>
        <p className="mt-4"><Link to={listHref(section, {})} className="font-semibold text-[#4f46e5]">Back to {SECTION_LABELS[section]}</Link></p>
      </main>
      <Footer />
    </>
  );
}

export default function ArticlePage({ section }: { section: SectionId }) {
  const { pathname, search } = useLocation();
  const key = pathname + search;
  const data = readEmbedded<ArticleData>(key);
  const gone = readEmbedded<GoneData>(key);

  if (gone && gone.kind === 'gone') return <Message title="This article has been removed" section={section} />;
  if (!data || data.kind !== 'article') return <Message title="This article is not available" section={section} />;

  const { article: a, related } = data;
  return (
    <>
      <PageSeo path={`/${a.section}/${a.slug}`} title={`${a.title} | ASRAX`} description={a.description} image={a.cover ? `${window.location.origin}/content-media/${a.cover}` : undefined} />
      <main id="main" className="bg-[#ffffff] text-[#101426]">
        <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <nav aria-label="Breadcrumb" className="text-sm text-[#7a8099]">
            <Link to={listHref(a.section, {})} className="hover:text-[#4f46e5]">{SECTION_LABELS[a.section]}</Link>
            <span aria-hidden="true"> / </span>
            <Link to={listHref(a.section, { category: a.category })} className="hover:text-[#4f46e5]">{CATEGORY_LABELS[a.category]}</Link>
          </nav>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{a.title}</h1>
          <p className="mt-4 text-lg text-[#5a6078]">{a.description}</p>
          <p className="mt-4 text-sm text-[#7a8099]">
            By {a.author} · <time dateTime={new Date(a.publishedAt * 1000).toISOString()}>{formatDay(a.publishedAt)}</time> · {a.readingMinutes} min read
            {a.reviewedBy ? ` · Reviewed by ${a.reviewedBy}` : ''}
          </p>

          {a.cover && <img src={`/content-media/${a.cover}`} alt={a.alt} width={1600} height={900} className="mt-8 aspect-video w-full rounded-2xl object-cover" />}

          {a.takeaways.length > 0 && (
            <aside className="mt-8 rounded-2xl border border-[#e3e6f0] bg-[#f7f8fc] p-5">
              <h2 className="text-sm font-bold uppercase tracking-wide text-[#4f46e5]">Key takeaways</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5">{a.takeaways.map((t) => <li key={t}>{t}</li>)}</ul>
            </aside>
          )}

          <div className="mt-8 space-y-4 text-[1.05rem] leading-relaxed text-[#2a2f45]">
            {a.body.map((b, i) =>
              b.type === 'h2' ? <h2 key={i} className="pt-4 text-2xl font-bold text-[#101426]">{b.text}</h2>
              : b.type === 'ul' ? <ul key={i} className="list-disc space-y-1.5 pl-6">{b.items.map((item) => <li key={item}>{item}</li>)}</ul>
              : <p key={i}>{b.text}</p>,
            )}
          </div>

          {a.reel && <video className="mt-8 w-full rounded-2xl" controls preload="none" poster={a.cover ? `/content-media/${a.cover}` : undefined} src={`/content-media/${a.reel}`} />}
          {a.note && <p className="mt-6 rounded-xl bg-[#fff8e6] p-4 text-sm text-[#7a5b00]">{a.note}</p>}

          <section className="mt-10 border-t border-[#e3e6f0] pt-6">
            <h2 className="text-lg font-bold">Sources</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {a.sources.map((s) => (
                <li key={s.url}><a href={s.url} target="_blank" rel="nofollow noopener noreferrer" className="font-medium text-[#4f46e5] hover:underline">{s.title || s.publisher}</a> <span className="text-[#7a8099]">({s.publisher})</span></li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-[#7a8099]">General information, not investment advice.</p>
          </section>
        </article>

        {related.length > 0 && (
          <section className="border-t border-[#e3e6f0] bg-[#f7f8fc] py-12">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <h2 className="text-xl font-bold">More in {CATEGORY_LABELS[a.category]}</h2>
              <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{related.map((r) => <li key={r.id}><ArticleCard a={r} /></li>)}</ul>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
