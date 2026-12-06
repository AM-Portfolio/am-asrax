import FeaturesSection from '../landing/sections/FeaturesSection';
import Footer from '../components/Footer';
import PageSeo from '../components/PageSeo';
import { Link } from 'react-router-dom';
import { P0_INTENTS } from '../landing/content/intentPages';

export default function Features() {
  return (
    <>
      <PageSeo
        path="/features"
        title="ASRAX Features — Portfolio, market, journal, AI"
        description="Explore ASRAX features: portfolio tracking, market insights, paper trading, dashboard overview, and AI-assisted financial clarity."
      />
      <FeaturesSection asPage />
      <section className="mx-auto max-w-7xl px-6 pb-20 sm:px-10" aria-labelledby="capability-pages">
        <div className="border-t border-white/10 pt-16">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-electric-sky">Explore by intent</p>
          <h2 id="capability-pages" className="mt-3 text-3xl font-bold text-white sm:text-5xl">Tools for the way you invest</h2>
          <p className="mt-4 max-w-2xl leading-7 text-slate-300">Learn what each AM Investment capability does, how access works, and where to find it in the workspace.</p>
          <p className="mt-4"><Link to="/portfolio-tracker-app-guide" className="text-electric-sky underline">Choosing a portfolio tracker app? Read the checklist →</Link></p>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {P0_INTENTS.map((page) => <Link key={page.path} to={page.path} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition hover:-translate-y-1 hover:border-electric-sky/50"><p className="text-xs font-semibold uppercase tracking-wider text-electric-sky">P0 capability</p><h2 className="mt-3 text-xl font-semibold text-white">{page.h1}</h2><p className="mt-3 text-sm leading-6 text-slate-400">{page.description}</p></Link>)}
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
