import { Link } from 'react-router-dom';
import { ArrowRight, Eye, Target } from 'lucide-react';
import Collapsible from '../components/Collapsible';
import Footer from '../components/Footer';
import PageSeo from '../components/PageSeo';
import FeatureArt, { FA_CSS } from '../components/FeatureArt';
import { Reveal, Stagger, StaggerItem } from '../components/motionKit';
import { featurePath } from '../landing/content/featureShowcase';

const IND = '#4f46e5', GRN = '#0eb58a', AMB = '#f59e0b', SKY = '#3b82f6', LN = '#d9dce8', INK = '#171a2b';

/** Hub scene: the AM Investment workspace with its four tool areas around it. */
function HubScene() {
  const nodes: { x: number; y: number; c: string; t: string; d: string }[] = [
    { x: 70, y: 52, c: IND, t: 'Portfolio', d: '0s' },
    { x: 330, y: 52, c: GRN, t: 'Market', d: '.6s' },
    { x: 70, y: 188, c: AMB, t: 'Journal', d: '1.2s' },
    { x: 330, y: 188, c: SKY, t: 'Paper trading', d: '1.8s' },
  ];
  return (
    <svg viewBox="0 0 400 240" role="img" aria-label="AM Investment at the centre, connected to portfolio, market, journal and paper trading" className="fa h-full w-full" fontFamily="inherit">
      {nodes.map((n) => (
        <path key={n.t} className="fa-draw" pathLength={1} d={`M200 120 L${n.x} ${n.y}`} stroke={n.c} strokeWidth="2.2" strokeLinecap="round" fill="none" strokeDasharray="1" />
      ))}
      <circle className="fa-pulse" cx="200" cy="120" r="46" fill={IND} opacity=".12" />
      <circle cx="200" cy="120" r="34" fill={IND} />
      <text x="200" y="126" textAnchor="middle" fontSize="17" fontWeight="800" fill="#ffffff">AM</text>
      {nodes.map((n) => (
        <g key={n.t} className="fa-float" style={{ animationDelay: n.d }}>
          <circle cx={n.x} cy={n.y} r="24" fill="#ffffff" stroke={n.c} strokeWidth="2.4" />
          <circle cx={n.x} cy={n.y} r="9" fill={n.c} />
          <text x={n.x} y={n.y + 42} textAnchor="middle" fontSize="11" fontWeight="700" fill={INK}>{n.t}</text>
        </g>
      ))}
    </svg>
  );
}

const BUILD: { id: Parameters<typeof featurePath>[0]; name: string }[] = [
  { id: 'portfolio-overview', name: 'Portfolio tracking' },
  { id: 'market-dashboard', name: 'Market dashboard' },
  { id: 'paper-trading', name: 'Paper trading' },
  { id: 'trade-journal', name: 'Trade journal' },
];

const PEOPLE = [
  { name: 'Abhimanyou Kumar', initials: 'AK', c: IND },
  { name: 'Shikha Swarup Devanshi', initials: 'SD', c: GRN },
];

export default function About() {
  return (
    <>
      <PageSeo
        path="/about"
        title="About ASRAX — Financial intelligence"
        description="Learn about ASRAX: a calm financial intelligence workspace that helps you see everything, understand what you own, and ask in plain language."
      />
      <style>{FA_CSS}</style>
      <main id="main" className="bg-[#ffffff] text-[#101426]">
        <section aria-labelledby="about-h" className="px-4 pb-14 pt-28 sm:px-6 lg:px-10 lg:pt-36">
          <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2">
            <Reveal>
              <p className="inline-flex rounded-full border border-[#e6e8ee] px-4 py-1.5 text-sm font-semibold text-[#4f46e5]">About us</p>
              <h1 id="about-h" className="mt-5 font-display text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.4rem]">
                We make money information <span className="text-[#4f46e5]">easy to see.</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-8 text-[#5a6078]">ASRAX Technologies builds AM Investment, a calm workspace for individual investors.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/features" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#4f46e5] px-7 text-base font-semibold text-[#ffffff] shadow-[0_8px_20px_rgba(79,70,229,0.28)] transition hover:-translate-y-0.5 hover:bg-[#4338ca] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                  See what we build <ArrowRight className="h-5 w-5" aria-hidden />
                </Link>
                <Link to="/careers" className="inline-flex min-h-12 items-center rounded-xl border border-[#e6e8ee] px-6 text-base font-semibold text-[#101426] hover:border-[#4f46e5] hover:text-[#4f46e5]">Careers</Link>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="rounded-3xl border border-[#e6e8ee] bg-[#f7f8fc] p-4 sm:p-6"><HubScene /></div>
            </Reveal>
          </div>
        </section>

        <section aria-labelledby="about-why" className="px-4 py-14 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <h2 id="about-why" className="sr-only">Mission and vision</h2>
            <Stagger className="grid gap-6 md:grid-cols-2">
              <StaggerItem>
                <div className="h-full rounded-2xl border border-[#e6e8ee] bg-[#ffffff] p-7">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#eeedff] text-[#4f46e5]"><Target className="h-6 w-6" aria-hidden /></span>
                  <h3 className="mt-5 font-display text-2xl font-bold">Our mission</h3>
                  <p className="mt-2 text-base leading-7 text-[#5a6078]">Put advanced financial tools in more people's hands, built to be secure and simple.</p>
                </div>
              </StaggerItem>
              <StaggerItem>
                <div className="h-full rounded-2xl border border-[#e6e8ee] bg-[#ffffff] p-7">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#e6f8f1] text-[#0eb58a]"><Eye className="h-6 w-6" aria-hidden /></span>
                  <h3 className="mt-5 font-display text-2xl font-bold">Our vision</h3>
                  <p className="mt-2 text-base leading-7 text-[#5a6078]">Financial tools that are seamless, transparent and open to everyone.</p>
                </div>
              </StaggerItem>
            </Stagger>
          </div>
        </section>

        <section aria-labelledby="what-we-build" className="bg-[#f6f7fa] px-4 py-16 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <Reveal><h2 id="what-we-build" className="font-display text-2xl font-bold tracking-tight sm:text-3xl">What ASRAX builds</h2></Reveal>
            <Stagger className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {BUILD.map((b) => (
                <StaggerItem key={b.id}>
                  <Link to={featurePath(b.id)} className="group block overflow-hidden rounded-2xl border border-[#e6e8ee] bg-[#ffffff] transition duration-200 hover:-translate-y-1 hover:border-[#c7c3fb] hover:shadow-[0_18px_40px_rgba(16,20,38,0.10)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                    <div className="aspect-[440/200] border-b border-[#eef0f4]"><FeatureArt id={b.id} label={`${b.name}: illustration`} /></div>
                    <p className="px-5 py-4 font-display text-base font-bold">{b.name}</p>
                  </Link>
                </StaggerItem>
              ))}
            </Stagger>
            <div className="mt-8">
              <Collapsible label="Read more about what we build">
                <p>ASRAX Technologies builds financial technology with one product in focus today: AM Investment, a workspace where individual investors can track portfolios, explore market information and keep a journal of their trades. The aim is to make financial information easier to see and understand, not to tell anyone what to buy.</p>
                <p>The product is designed around a simple idea: people make better decisions when their holdings, market context and own past decisions sit in one place. That is why portfolio tracking, market dashboards, paper trading and a trade journal live together instead of in separate tools.</p>
                <p>ASRAX provides informational and record-keeping tools. It is not a broker, does not hold customer assets and does not provide personalised investment advice. You can read how we handle data in the Privacy Policy and the Terms of Service linked in the footer, or write to admin@asrax.in with questions.</p>
              </Collapsible>
            </div>
          </div>
        </section>

        <section aria-labelledby="leadership" className="px-4 py-16 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <Reveal><h2 id="leadership" className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Leadership</h2></Reveal>
            <Stagger className="mt-8 grid gap-6 sm:grid-cols-2 lg:max-w-3xl">
              {PEOPLE.map((p) => (
                <StaggerItem key={p.name}>
                  <div className="flex items-center gap-4 rounded-2xl border border-[#e6e8ee] bg-[#ffffff] p-5">
                    <svg viewBox="0 0 64 64" className="h-16 w-16 shrink-0" role="img" aria-label={`${p.name} initials`}>
                      <circle cx="32" cy="32" r="30" fill={p.c} opacity=".12" />
                      <circle cx="32" cy="32" r="30" fill="none" stroke={p.c} strokeWidth="2" />
                      <text x="32" y="38" textAnchor="middle" fontSize="18" fontWeight="800" fill={p.c}>{p.initials}</text>
                    </svg>
                    <div>
                      <p className="font-display text-lg font-bold">{p.name}</p>
                      <p className="text-sm font-semibold text-[#4f46e5]">Director</p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        <section aria-labelledby="about-cta" className="px-4 pb-20 sm:px-6 lg:px-10">
          <Reveal>
            <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 rounded-3xl bg-[#4f46e5] px-8 py-10 text-[#ffffff] sm:flex-row sm:items-center">
              <div>
                <h2 id="about-cta" className="font-display text-2xl font-bold sm:text-3xl">Questions? Write to us.</h2>
                <p className="mt-1 text-[#e0defc]">admin@asrax.in</p>
              </div>
              <a href="mailto:admin@asrax.in" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#ffffff] px-6 text-base font-semibold text-[#4f46e5] transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffffff] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                Email us <ArrowRight className="h-5 w-5" aria-hidden />
              </a>
            </div>
          </Reveal>
        </section>
      </main>
      <Footer />
    </>
  );
}
