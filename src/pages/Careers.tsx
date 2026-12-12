import { Link } from 'react-router-dom';
import { ArrowRight, PenLine, Rocket, ShieldCheck, Users } from 'lucide-react';
import Collapsible from '../components/Collapsible';
import Footer from '../components/Footer';
import PageSeo from '../components/PageSeo';
import { FA_CSS } from '../components/FeatureArt';
import { Reveal, Stagger, StaggerItem } from '../components/motionKit';
import { APP_URL } from '../landing/content/products';

const IND = '#4f46e5', GRN = '#0eb58a', AMB = '#f59e0b', SK = '#eceef6', LN = '#d9dce8', INK = '#171a2b';

/** Envelope with a soft pulse for the empty open-roles state. */
function MailScene() {
  return (
    <svg viewBox="0 0 120 90" role="img" aria-label="An envelope" className="fa h-24 w-32">
      <circle className="fa-pulse" cx="60" cy="45" r="40" fill={IND} opacity=".1" />
      <g className="fa-float">
        <rect x="26" y="26" width="68" height="46" rx="8" fill="#ffffff" stroke={IND} strokeWidth="2.4" />
        <path d="M28 30 L60 54 L92 30" fill="none" stroke={IND} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
      </g>
    </svg>
  );
}

const VALUES = [
  { icon: Rocket, c: '#4f46e5', bg: '#eeedff', t: 'Ship to users', d: 'Small team. Your work reaches users fast.' },
  { icon: ShieldCheck, c: '#0eb58a', bg: '#e6f8f1', t: 'Accuracy first', d: 'Careful engineering for financial data.' },
  { icon: PenLine, c: '#f59e0b', bg: '#fff3dc', t: 'Clear writing', d: 'Plain words, honest communication.' },
  { icon: Users, c: '#3b82f6', bg: '#e6f0ff', t: 'Own what you build', d: 'You see it through, end to end.' },
];

const STEPS = [
  { n: "1", t: 'Try the product', d: 'Open AM Investment and explore it.' },
  { n: "2", t: 'Write a short note', d: 'What you built and want to work on.' },
  { n: "3", t: 'Email us', d: 'admin@asrax.in' },
];

export default function Careers() {
  return (
    <>
      <PageSeo
        path="/careers"
        title="Careers at ASRAX — Build Fintech and Financial Intelligence"
        description="Join ASRAX — growth, ownership, and building financial intelligence tools. See open roles or send your resume to admin@asrax.in."
      />
      <style>{FA_CSS}</style>
      <main id="main" className="bg-[#ffffff] text-[#101426]">
        <section aria-labelledby="careers-h" className="px-4 pb-14 pt-28 sm:px-6 lg:px-10 lg:pt-36">
          <div className="mx-auto max-w-7xl">
            <Reveal>
              <p className="inline-flex rounded-full border border-[#e6e8ee] px-4 py-1.5 text-sm font-semibold text-[#4f46e5]">Careers</p>
              <h1 id="careers-h" className="mt-5 max-w-3xl font-display text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.8rem]">
                Build the future of <span className="text-[#4f46e5]">finance</span> with us.
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-8 text-[#5a6078]">We're a small team making money information clearer. No open roles right now.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href="mailto:admin@asrax.in" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#4f46e5] px-7 text-base font-semibold text-[#ffffff] shadow-[0_8px_20px_rgba(79,70,229,0.28)] transition hover:-translate-y-0.5 hover:bg-[#4338ca] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                  Send your resume <ArrowRight className="h-5 w-5" aria-hidden />
                </a>
                <Link to="/about" className="inline-flex min-h-12 items-center rounded-xl border border-[#e6e8ee] px-6 text-base font-semibold hover:border-[#4f46e5] hover:text-[#4f46e5]">About us</Link>
              </div>
            </Reveal>
          </div>
        </section>

        <section aria-labelledby="how-we-work" className="bg-[#f6f7fa] px-4 py-16 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <Reveal><h2 id="how-we-work" className="font-display text-2xl font-bold tracking-tight sm:text-3xl">How we work</h2></Reveal>
            <Stagger className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {VALUES.map((v) => (
                <StaggerItem key={v.t}>
                  <div className="h-full rounded-2xl border border-[#e6e8ee] bg-[#ffffff] p-6 transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(16,20,38,0.08)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                    <span className="grid h-12 w-12 place-items-center rounded-xl" style={{ background: v.bg, color: v.c }}><v.icon className="h-6 w-6" aria-hidden /></span>
                    <h3 className="mt-5 font-display text-lg font-bold">{v.t}</h3>
                    <p className="mt-1 text-sm leading-6 text-[#5a6078]">{v.d}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
            <div className="mt-8">
              <Collapsible label="Read more about how we work">
                <p>We are a small team, so people here see their work reach users quickly and own what they ship. We value clear writing, careful engineering and honest communication, especially because our product deals with financial information where accuracy and clarity matter.</p>
                <p>There are no open roles listed right now, and openings change. If you think you could help, send a short note about what you have built and what you would like to work on to admin@asrax.in.</p>
                <p>To understand the product before you write, open AM Investment and try the portfolio, market and journal tools, or read the features page for screenshots of each one.</p>
              </Collapsible>
            </div>
          </div>
        </section>

        <section aria-labelledby="open-roles" className="px-4 py-16 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <Reveal><h2 id="open-roles" className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Open roles</h2></Reveal>
            <Reveal delay={0.05}>
              <div className="mt-8 flex flex-col items-center gap-3 rounded-3xl border border-dashed border-[#c7c3fb] bg-[#fafaff] px-6 py-12 text-center">
                <MailScene />
                <p className="font-display text-xl font-bold">No openings at the moment</p>
                <p className="text-[#5a6078]">Send a note and we'll reach out when there's a fit.</p>
                <a href="mailto:admin@asrax.in" className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#4f46e5] px-5 font-semibold text-[#4f46e5] hover:bg-[#4f46e5] hover:text-[#ffffff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5]">
                  admin@asrax.in <ArrowRight className="h-4 w-4" aria-hidden />
                </a>
              </div>
            </Reveal>
          </div>
        </section>

        <section aria-labelledby="reach-us" className="px-4 pb-20 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <Reveal><h2 id="reach-us" className="font-display text-2xl font-bold tracking-tight sm:text-3xl">How to reach us</h2></Reveal>
            <Stagger className="mt-8 grid gap-6 md:grid-cols-3">
              {STEPS.map((s) => (
                <StaggerItem key={s.n}>
                  <div className="h-full rounded-2xl border border-[#e6e8ee] bg-[#ffffff] p-6">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-[#4f46e5] text-sm font-bold text-[#ffffff]">{s.n}</span>
                    <h3 className="mt-4 font-display text-lg font-bold">{s.t}</h3>
                    <p className="mt-1 text-sm text-[#5a6078]">{s.d}</p>
                    {s.n === "1" && (
                      <a href={APP_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4f46e5]">Open AM Investment <ArrowRight className="h-4 w-4" aria-hidden /></a>
                    )}
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
