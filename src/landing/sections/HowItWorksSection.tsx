import GetStartedButtons from '../../components/GetStartedButtons';
import { YMYL_DISCLAIMER } from '../content/intentPages';

const STEPS = [
  {
    title: 'Sign in',
    body: 'Create your account at am.asrax.in on the web, or use the Android and iPhone apps.',
  },
  {
    title: 'Bring in your holdings, or practise first',
    body: 'Track your portfolio in one place, or try paper trading with simulated cash before you rely on real decisions.',
  },
  {
    title: 'Ask in plain language',
    body: 'See portfolio, market, and trade journal together, and ask the AI assistant questions. It is informational, not investment advice.',
  },
];

/** Three-step explainer with a get-started band; mentions the Free plan factually. */
export default function HowItWorksSection() {
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-heading" className="scroll-mt-20 border-t border-white/5 bg-navy-950 text-white">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-electric-sky">How it works</p>
        <h2 id="how-it-works-heading" className="font-display text-3xl font-bold sm:text-4xl">
          From sign-in to clarity in three steps
        </h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-electric-sky font-bold text-on-accent">{i + 1}</span>
              <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 leading-7 text-slate-300">{step.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 rounded-2xl border border-electric-sky/30 bg-electric-sky/5 p-6 sm:p-8">
          <p className="text-lg font-semibold">A Free plan is available.</p>
          <p className="mt-1 text-slate-300">Start for free and compare the Free and Pro plans whenever you are ready.</p>
          <GetStartedButtons location="how_it_works" className="mt-5" />
        </div>
        <p className="mt-6 text-sm leading-6 text-slate-400">{YMYL_DISCLAIMER}</p>
      </div>
    </section>
  );
}
