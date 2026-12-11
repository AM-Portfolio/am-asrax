import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useInView, useReducedMotion } from 'motion/react';
import { ArrowRight, RotateCcw, SkipForward } from 'lucide-react';
import { FEATURE_GROUPS, SHOWCASE_FEATURES, featurePath, featureSummary } from '../landing/content/featureShowcase';

type Msg = { text: string; to?: string; cta?: string };

const RG_CSS = `
@keyframes rg-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes rg-wave{0%,100%{transform:rotate(0)}30%{transform:rotate(-24deg)}60%{transform:rotate(8deg)}}
@keyframes rg-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes rg-ping{0%{r:3;opacity:.9}100%{r:10;opacity:0}}
@keyframes rg-dot{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}
@keyframes rg-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.rg-bob{animation:rg-bob 4s ease-in-out infinite}
.rg-eye{transform-box:fill-box;transform-origin:center;animation:rg-blink 5s infinite}
.rg-hand{transform-box:fill-box;transform-origin:20% 90%;animation:rg-wave 2.6s ease-in-out infinite}
.rg-ping{animation:rg-ping 2s ease-out infinite}
.rg-msg{animation:rg-in .35s cubic-bezier(.22,1,.36,1) both}
.rg-d{display:inline-block;width:6px;height:6px;border-radius:50%;background:#7c8194;animation:rg-dot 1s infinite}
@media (prefers-reduced-motion:reduce){.rg-bob,.rg-eye,.rg-hand,.rg-ping,.rg-msg,.rg-d{animation:none}}
`;

/** Flat friendly robot. Decorative: the conversation next to it carries the content. */
export function Robot({ className = '', head = false }: { className?: string; head?: boolean }) {
  return (
    <svg viewBox={head ? '24 0 152 140' : '0 0 200 220'} className={className} aria-hidden>
      <g className="rg-bob">
        {/* antenna */}
        <line x1="100" y1="22" x2="100" y2="44" stroke="#4f46e5" strokeWidth="5" strokeLinecap="round" />
        <circle cx="100" cy="16" r="3" fill="#0eb58a" className="rg-ping" />
        <circle cx="100" cy="16" r="7" fill="#0eb58a" />
        {/* head */}
        <rect x="40" y="44" width="120" height="92" rx="30" fill="#4f46e5" />
        <rect x="52" y="56" width="96" height="68" rx="22" fill="#ffffff" />
        <ellipse className="rg-eye" cx="80" cy="88" rx="9" ry="11" fill="#171a2b" />
        <ellipse className="rg-eye" cx="120" cy="88" rx="9" ry="11" fill="#171a2b" />
        <circle cx="83" cy="84" r="3" fill="#ffffff" />
        <circle cx="123" cy="84" r="3" fill="#ffffff" />
        <path d="M88 108 Q100 118 112 108" fill="none" stroke="#0eb58a" strokeWidth="5" strokeLinecap="round" />
        <circle cx="64" cy="106" r="6" fill="#ffd9d9" />
        <circle cx="136" cy="106" r="6" fill="#ffd9d9" />
        {/* ears */}
        <rect x="30" y="76" width="12" height="28" rx="6" fill="#3b32b8" />
        <rect x="158" y="76" width="12" height="28" rx="6" fill="#3b32b8" />
        {/* body */}
        <rect x="58" y="144" width="84" height="62" rx="24" fill="#4f46e5" />
        <rect x="76" y="160" width="48" height="28" rx="10" fill="#ffffff" />
        <path d="M84 178 L94 170 L102 175 L116 164" fill="none" stroke="#0eb58a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {/* arms */}
        <rect x="40" y="154" width="16" height="40" rx="8" fill="#3b32b8" />
        <g className="rg-hand"><rect x="144" y="132" width="16" height="44" rx="8" fill="#3b32b8" /><circle cx="152" cy="130" r="10" fill="#4f46e5" /></g>
      </g>
    </svg>
  );
}

/** Scripted introduction to every feature, built from the shared feature data so it never drifts from the page. */
function script(): Msg[] {
  const out: Msg[] = [
    { text: "Hi, I'm Ami, the ASRAX guide. Let me walk you through everything AM Investment can do." },
    { text: `There are ${SHOWCASE_FEATURES.length} tools in ${FEATURE_GROUPS.length} areas. All figures you will see here are sample data.` },
  ];
  for (const g of FEATURE_GROUPS) {
    const fs = SHOWCASE_FEATURES.filter((f) => f.group === g.id);
    out.push({ text: `${g.label}: ${fs.length} ${fs.length === 1 ? 'tool' : 'tools'}.` });
    for (const f of fs) out.push({ text: `${f.name}. ${featureSummary(f)}`, to: featurePath(f.id), cta: `Open ${f.name}` });
  }
  out.push({ text: 'That is the tour. Everything here is informational, not investment advice. Ready to try it?' });
  return out;
}

/** Robot that "talks" through every feature in a chat. Plays once when scrolled into view; Skip shows it all, Replay restarts. */
export default function RobotGuide({ appUrl }: { appUrl: string }) {
  const msgs = useMemo(script, []);
  const reduce = useReducedMotion();
  const holder = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(holder, { once: true, margin: '0px 0px -20% 0px' });
  const [shown, setShown] = useState(reduce ? msgs.length : 0);
  const [typing, setTyping] = useState(false);
  const [run, setRun] = useState(0);
  const done = shown >= msgs.length;

  useEffect(() => {
    if (reduce || !inView || done) return;
    setTyping(true);
    const t = setTimeout(() => { setTyping(false); setShown((n) => n + 1); }, shown === 0 ? 700 : 1100);
    return () => clearTimeout(t);
  }, [inView, shown, done, reduce, run]);

  // Scroll only the chat box, never the page.
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight, behavior: reduce ? 'auto' : 'smooth' }); }, [shown, typing, reduce]);

  const replay = useCallback(() => { setShown(0); setTyping(false); setRun((r) => r + 1); }, []);

  return (
    <section ref={holder} aria-labelledby="robot-guide" className="rounded-3xl border border-[#e6e8ee] bg-[#ffffff] p-5 shadow-[0_1px_2px_rgba(16,20,38,0.04),0_18px_44px_rgba(16,20,38,0.07)] sm:p-8">
      <style>{RG_CSS}</style>
      <div className="grid items-center gap-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10">
        <div className="mx-auto w-40 lg:w-full">
          <Robot className="h-auto w-full" />
        </div>
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="robot-guide" className="font-display text-2xl font-bold tracking-tight text-[#101426]">Meet Ami, your feature guide</h2>
              <p className="text-sm text-[#5a6078]">A scripted tour, not a live AI chat. It covers every tool below.</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setShown(msgs.length)} disabled={done} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#d8dbea] px-4 text-sm font-semibold text-[#101426] hover:border-[#4f46e5] hover:text-[#4f46e5] disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5]">
                <SkipForward className="h-4 w-4" aria-hidden /> Show all
              </button>
              <button type="button" onClick={replay} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#d8dbea] px-4 text-sm font-semibold text-[#101426] hover:border-[#4f46e5] hover:text-[#4f46e5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5]">
                <RotateCcw className="h-4 w-4" aria-hidden /> Replay
              </button>
            </div>
          </div>

          <div ref={box} role="log" aria-live="polite" aria-label="Feature tour conversation" className="mt-5 h-[22rem] space-y-3 overflow-y-auto rounded-2xl bg-[#f6f7fa] p-4 sm:p-5">
            {msgs.slice(0, shown).map((m, i) => (
              <div key={`${run}-${i}`} className="rg-msg flex max-w-[92%] flex-col items-start gap-1.5 sm:max-w-[80%]">
                <p className="rounded-2xl rounded-tl-md bg-[#ffffff] px-4 py-2.5 text-sm leading-6 text-[#2e3248] shadow-[0_1px_2px_rgba(16,20,38,0.06)]">{m.text}</p>
                {m.to && (
                  <Link to={m.to} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#eeedff] px-3.5 text-xs font-semibold text-[#4338ca] hover:bg-[#e2e0ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4f46e5]">
                    {m.cta} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                )}
              </div>
            ))}
            {typing && !reduce && (
              <div className="rg-msg inline-flex gap-1 rounded-2xl rounded-tl-md bg-[#ffffff] px-4 py-3 shadow-[0_1px_2px_rgba(16,20,38,0.06)]" aria-hidden>
                <span className="rg-d" /><span className="rg-d" style={{ animationDelay: '.15s' }} /><span className="rg-d" style={{ animationDelay: '.3s' }} />
              </div>
            )}
            {done && (
              <a href={appUrl} target="_blank" rel="noopener noreferrer" className="rg-msg inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#4f46e5] px-5 text-sm font-semibold text-[#ffffff] hover:bg-[#4338ca] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5]">
                Open AM Investment <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
