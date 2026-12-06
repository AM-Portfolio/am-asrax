import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';

/** Client-side 404. nginx also returns a real 404 status for unknown paths. */
export default function NotFound() {
  return (
    <>
      <Helmet>
        <title>Page not found | ASRAX</title>
        <meta name="robots" content="noindex, follow" />
      </Helmet>
      <section className="mx-auto flex min-h-[60vh] w-full max-w-3xl flex-col items-start justify-center px-6 pb-16 pt-28 sm:px-10">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-electric-sky">Error 404</p>
        <h1 className="mt-3 text-4xl font-bold text-white sm:text-5xl">This page doesn&apos;t exist</h1>
        <p className="mt-4 max-w-xl leading-7 text-slate-300">
          The link may be old or mistyped. Head back to the ASRAX home page or explore what AM Investment can do.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/" className="rounded-full bg-electric-sky px-6 py-3 font-semibold text-on-accent transition hover:bg-soft-cyan">
            Go to home
          </Link>
          <Link to="/features" className="rounded-full border border-white/15 px-6 py-3 text-slate-300 transition hover:border-electric-sky hover:text-white">
            View features
          </Link>
        </div>
      </section>
      <Footer />
    </>
  );
}
