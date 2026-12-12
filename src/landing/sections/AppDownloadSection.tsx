import StoreBadges from '../../components/StoreBadges';

/** "Get the app" strip for the home page — states availability factually and links to both stores. */
export default function AppDownloadSection() {
  return (
    <section id="get-the-app" aria-labelledby="get-the-app-heading" className="scroll-mt-20 border-t border-white/5 bg-navy-950 text-white">
      <div className="mx-auto max-w-4xl px-4 py-10 text-center sm:px-6 sm:py-16 lg:px-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-electric-sky">Mobile apps</p>
        <h2 id="get-the-app-heading" className="font-display text-3xl font-bold sm:text-4xl">
          Get AM Investment on your phone
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-slate-300">
          AM Investment is available on Google Play for Android and on the App Store for iPhone, alongside the web app at am.asrax.in.
        </p>
        <StoreBadges location="home_section" className="mt-8 justify-center" />
      </div>
    </section>
  );
}
