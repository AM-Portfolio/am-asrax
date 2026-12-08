import AboutSection from '../landing/sections/AboutSection';
import Footer from '../components/Footer';
import PageSeo from '../components/PageSeo';

export default function About() {
  return (
    <>
      <PageSeo
        path="/about"
        title="About ASRAX — Financial intelligence"
        description="Learn about ASRAX: a calm financial intelligence workspace that helps you see everything, understand what you own, and ask in plain language."
      />
      <AboutSection asPage />
      <section className="mx-auto max-w-3xl px-6 pb-20 sm:px-10" aria-labelledby="what-we-build">
        <h2 id="what-we-build" className="text-2xl font-semibold text-white">What ASRAX builds</h2>
        <div className="mt-4 space-y-4 leading-7 text-slate-300">
          <p>ASRAX Technologies builds financial technology with one product in focus today: AM Investment, a workspace where individual investors can track portfolios, explore market information and keep a journal of their trades. The aim is to make financial information easier to see and understand, not to tell anyone what to buy.</p>
          <p>The product is designed around a simple idea: people make better decisions when their holdings, market context and own past decisions sit in one place. That is why portfolio tracking, market dashboards, paper trading and a trade journal live together instead of in separate tools.</p>
          <p>ASRAX provides informational and record-keeping tools. It is not a broker, does not hold customer assets and does not provide personalised investment advice. You can read how we handle data in the Privacy Policy and the Terms of Service linked in the footer, or write to admin@asrax.in with questions.</p>
        </div>
      </section>
      <Footer />
    </>
  );
}
