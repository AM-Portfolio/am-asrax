import CareersSection from '../landing/sections/CareersSection';
import Footer from '../components/Footer';
import PageSeo from '../components/PageSeo';

export default function Careers() {
  return (
    <>
      <PageSeo
        path="/careers"
        title="Careers at ASRAX — Build Fintech and Financial Intelligence"
        description="Join ASRAX — growth, ownership, and building financial intelligence tools. See open roles or send your resume to admin@asrax.in."
      />
      <CareersSection asPage />
      <section className="mx-auto max-w-3xl px-6 pb-20 sm:px-10" aria-labelledby="how-we-work">
        <h2 id="how-we-work" className="text-2xl font-semibold text-white">How we work</h2>
        <div className="mt-4 space-y-4 leading-7 text-slate-300">
          <p>We are a small team, so people here see their work reach users quickly and own what they ship. We value clear writing, careful engineering and honest communication, especially because our product deals with financial information where accuracy and clarity matter.</p>
          <p>There are no open roles listed right now, and openings change. If you think you could help, send a short note about what you have built and what you would like to work on to admin@asrax.in.</p>
          <p>To understand the product before you write, open AM Investment and try the portfolio, market and journal tools, or read the features page for screenshots of each one.</p>
        </div>
      </section>
      <Footer />
    </>
  );
}
