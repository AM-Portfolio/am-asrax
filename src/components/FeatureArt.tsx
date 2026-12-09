/**
 * Hand-built animated SVG scenes for the /features page (light "clay" theme).
 * Everything is abstract: skeleton text, placeholder shapes and made-up curves. No names, balances or real data.
 * Motion is CSS-only and switches off for prefers-reduced-motion.
 */
import type { CSSProperties, ReactNode } from 'react';

export const FA_CSS = `
.fa-grow,.fa-growx,.fa-spin,.fa-float,.fa-slide{transform-box:fill-box}
.fa-draw{stroke-dasharray:1;stroke-dashoffset:1;animation:fa-draw 6s ease-in-out infinite}
.fa-grow{transform-origin:50% 100%;animation:fa-grow 5s ease-in-out infinite}
.fa-growx{transform-origin:0 50%;animation:fa-growx 5s ease-in-out infinite}
.fa-pulse{animation:fa-pulse 3s ease-in-out infinite}
.fa-float{animation:fa-float 3.6s ease-in-out infinite}
.fa-slide{animation:fa-slide 6s ease-in-out infinite}
.fa-ring{animation:fa-ring 6s ease-in-out infinite}
.fa-spin{transform-origin:50% 50%;animation:fa-spin 40s linear infinite}
.fa-blink{animation:fa-blink 1.2s steps(2,start) infinite}
@keyframes fa-draw{0%{stroke-dashoffset:1}40%,88%{stroke-dashoffset:0}100%{stroke-dashoffset:-1}}
@keyframes fa-grow{0%,8%{transform:scaleY(.12)}40%,88%{transform:scaleY(1)}100%{transform:scaleY(.12)}}
@keyframes fa-growx{0%,8%{transform:scaleX(.08)}40%,88%{transform:scaleX(1)}100%{transform:scaleX(.08)}}
@keyframes fa-pulse{0%,100%{opacity:.62}50%{opacity:1}}
@keyframes fa-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@keyframes fa-slide{0%,6%{opacity:0;transform:translateX(-10px)}22%,86%{opacity:1;transform:none}100%{opacity:0}}
@keyframes fa-ring{0%,6%{stroke-dasharray:0 100}45%,90%{stroke-dasharray:var(--v) 100}100%{stroke-dasharray:0 100}}
@keyframes fa-spin{to{transform:rotate(360deg)}}
@keyframes fa-blink{to{opacity:0}}
@media (prefers-reduced-motion:reduce){.fa *{animation:none!important}.fa-draw{stroke-dashoffset:0}.fa-ring{stroke-dasharray:var(--v) 100}}
`;

const C = { ink: '#6d5bd9', pink: '#ff8fb1', mint: '#3fcfa6', peach: '#ffb86b', sky: '#6cb8ff', line: '#ece9f7', skel: '#e1ddf3', card: '#ffffff', bg: '#faf9ff', red: '#ff7d8f', green: '#35c9a0' };
const d = (i: number, step = 0.14): CSSProperties => ({ animationDelay: `${(i * step).toFixed(2)}s` });
const ringStyle = (v: number, i = 0): CSSProperties => ({ ['--v' as string]: String(v), animationDelay: `${(i * 0.2).toFixed(2)}s` });

/** Smooth path through points (Catmull-Rom → cubic Bézier). */
function smooth(pts: [number, number][]): string {
  let p = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    p += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return p;
}
const series = (vals: number[], x: number, y: number, w: number, h: number): [number, number][] =>
  vals.map((v, i) => [x + (i * w) / (vals.length - 1), y + h - v * h]);

const Skel = ({ x, y, w, h = 6, c = C.skel }: { x: number; y: number; w: number; h?: number; c?: string }) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={c} />;
const Panel = ({ x, y, w, h, r = 12 }: { x: number; y: number; w: number; h: number; r?: number }) => <rect x={x} y={y} width={w} height={h} rx={r} fill={C.card} stroke={C.line} strokeWidth="1.5" />;
const Dot = ({ x, y, c, r = 7 }: { x: number; y: number; c: string; r?: number }) => <circle cx={x} cy={y} r={r} fill={c} opacity=".9" />;

function Ring({ cx, cy, r, v, c, i = 0, w = 7 }: { cx: number; cy: number; r: number; v: number; c: string; i?: number; w?: number }) {
  return (
    <g transform={`rotate(-90 ${cx} ${cy})`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.line} strokeWidth={w} />
      <circle className="fa-ring" cx={cx} cy={cy} r={r} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" pathLength={100} style={ringStyle(v, i)} />
    </g>
  );
}

function Line({ pts, c, w = 2.5, i = 0, dash }: { pts: [number, number][]; c: string; w?: number; i?: number; dash?: string }) {
  return <path className="fa-draw" d={smooth(pts)} pathLength={1} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} style={d(i, 0.3)} />;
}

function Area({ pts, c, id, h }: { pts: [number, number][]; c: string; id: string; h: number }) {
  const base = pts[0][1] + h;
  return (
    <>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity=".32" /><stop offset="1" stopColor={c} stopOpacity="0" /></linearGradient></defs>
      <path className="fa-pulse" d={`${smooth(pts)} L${pts[pts.length - 1][0]} ${base} L${pts[0][0]} ${base}Z`} fill={`url(#${id})`} />
    </>
  );
}

const Grid = ({ x, y, w, h, n = 4 }: { x: number; y: number; w: number; h: number; n?: number }) => (
  <g stroke={C.line} strokeWidth="1">{Array.from({ length: n }, (_, k) => <line key={k} x1={x} x2={x + w} y1={y + (k * h) / (n - 1)} y2={y + (k * h) / (n - 1)} strokeDasharray="3 4" />)}</g>
);

/* ───────────── scenes ───────────── */

function Dashboard() {
  const a = series([0.2, 0.34, 0.3, 0.5, 0.42, 0.62, 0.55, 0.78, 0.7, 0.88], 26, 78, 232, 84);
  const b = series([0.25, 0.3, 0.28, 0.4, 0.36, 0.45, 0.42, 0.55, 0.5, 0.6], 26, 78, 232, 84);
  return (
    <>
      {[12, 116, 220, 324].map((x, i) => (
        <g key={x} className="fa-slide" style={d(i)}>
          <Panel x={x} y={12} w={104} h={36} r={10} />
          <Dot x={x + 17} y={30} c={[C.sky, C.pink, C.mint, C.peach][i]} />
          <Skel x={x + 32} y={21} w={40} h={5} /><Skel x={x + 32} y={31} w={58} h={8} c={C.ink} />
        </g>
      ))}
      <Panel x={12} y={56} w={266} h={132} /><Grid x={26} y={78} w={232} h={84} />
      <Area pts={a} c={C.mint} id="fa-d1" h={26} /><Line pts={b} c={C.sky} w={2} i={1} dash="1" /><Line pts={a} c={C.mint} />
      <Panel x={286} y={56} w={142} h={132} />
      <Ring cx={330} cy={108} r={26} v={34} c={C.pink} w={9} />
      <Skel x={322} y={103} w={16} h={8} c={C.ink} />
      {[0, 1, 2, 3].map((k) => (
        <g key={k}><Skel x={366} y={76 + k * 24} w={46} h={5} /><rect x={366} y={86 + k * 24} width={50} height={6} rx={3} fill={C.line} />
          <rect className="fa-growx" style={d(k)} x={366} y={86 + k * 24} width={[44, 20, 30, 12][k]} height={6} rx={3} fill={[C.mint, C.pink, C.peach, C.sky][k]} /></g>
      ))}
    </>
  );
}

function PortfolioOverview() {
  const seg = [[38, C.ink], [26, C.pink], [20, C.mint], [16, C.peach]] as const;
  let off = 0;
  return (
    <>
      {[12, 150, 288].map((x, i) => (<g key={x} className="fa-slide" style={d(i)}><Panel x={x} y={12} w={128} h={32} r={10} /><Dot x={x + 16} y={28} c={[C.sky, C.pink, C.mint][i]} r={6} /><Skel x={x + 30} y={20} w={44} h={5} /><Skel x={x + 30} y={29} w={64} h={7} c={C.ink} /></g>))}
      <Panel x={12} y={52} w={186} h={136} />
      <g className="fa-spin">
        {seg.map(([v, c], k) => { const o = off; off += v; return <g key={k} transform="rotate(-90 105 120)"><circle cx="105" cy="120" r="38" fill="none" stroke={c} strokeWidth="18" pathLength={100} strokeDasharray={`${v - 1.5} ${100 - v + 1.5}`} strokeDashoffset={-o} /></g>; })}
      </g>
      <circle cx="105" cy="120" r="24" fill={C.card} /><Skel x={93} y={116} w={24} h={7} c={C.ink} />
      <Panel x={206} y={52} w={222} h={136} />
      {[0, 1, 2, 3, 4].map((k) => (
        <g key={k}><Dot x={226} y={76 + k * 23} c={[C.ink, C.pink, C.mint, C.peach, C.sky][k]} r={5} /><Skel x={238} y={73 + k * 23} w={50} h={6} />
          <rect x={300} y={73 + k * 23} width={110} height={7} rx={3.5} fill={C.line} />
          <rect className="fa-growx" style={d(k)} x={300} y={73 + k * 23} width={[96, 72, 58, 40, 24][k]} height={7} rx={3.5} fill={[C.ink, C.pink, C.mint, C.peach, C.sky][k]} /></g>
      ))}
    </>
  );
}

const HEAT: [number, number, number, number, string][] = [
  [12, 12, 150, 100, C.green], [166, 12, 92, 60, C.red], [262, 12, 80, 60, C.green], [346, 12, 82, 100, C.green],
  [166, 76, 58, 36, C.green], [228, 76, 52, 36, C.red], [284, 76, 58, 36, C.green],
  [12, 116, 96, 72, C.red], [112, 116, 70, 72, C.green], [186, 116, 90, 72, C.green], [280, 116, 62, 36, C.red], [280, 156, 62, 32, C.green],
  [346, 116, 82, 40, C.red], [346, 160, 82, 28, C.green],
];
function Heatmap() {
  return (
    <>
      {HEAT.map(([x, y, w, h, c], i) => (
        <g key={i} className="fa-pulse" style={d(i, 0.21)}>
          <rect x={x} y={y} width={w} height={h} rx="8" fill={c} opacity={0.55 + (i % 4) * 0.1} />
          <rect x={x + 8} y={y + 8} width={Math.min(28, w - 16)} height={5} rx="2.5" fill="#fff" opacity=".85" />
        </g>
      ))}
    </>
  );
}

function Baskets() {
  const sp = [[0.3, 0.5, 0.42, 0.7, 0.6, 0.85], [0.6, 0.45, 0.55, 0.4, 0.5, 0.72], [0.35, 0.4, 0.62, 0.55, 0.78, 0.9]];
  return (
    <>
      {[12, 156, 300].map((x, i) => (
        <g key={x} className="fa-slide" style={d(i, 0.25)}>
          <Panel x={x} y={14} w={128} h={120} />
          <Dot x={x + 18} y={32} c={[C.sky, C.peach, C.pink][i]} r={8} /><Skel x={x + 32} y={25} w={60} h={6} /><Skel x={x + 32} y={36} w={38} h={5} />
          <Ring cx={x + 32} cy={82} r={16} v={[40, 62, 25][i]} c={[C.ink, C.mint, C.pink][i]} i={i} w={6} />
          <path d={smooth(series(sp[i], x + 62, 66, 56, 34))} fill="none" stroke={[C.mint, C.sky, C.green][i]} strokeWidth="2.5" strokeLinecap="round" />
          <rect x={x + 12} y={108} width={104} height={18} rx={9} fill={C.ink} opacity=".92" /><Skel x={x + 44} y={115} w={40} h={4} c="#fff" />
        </g>
      ))}
      <Panel x={12} y={142} w={416} h={46} />
      {[0, 1, 2, 3].map((k) => (<g key={k}><Dot x={32 + k * 100} y={165} c={[C.sky, C.pink, C.mint, C.peach][k]} r={6} /><Skel x={44 + k * 100} y={158} w={44} h={5} /><Skel x={44 + k * 100} y={168} w={28} h={5} c={k % 2 ? C.red : C.green} /></g>))}
    </>
  );
}

function Trades() {
  return (
    <>
      <Panel x={12} y={12} w={416} h={176} />
      <g>{[0, 1, 2, 3, 4].map((k) => <g key={k}><Skel x={28 + k * 78} y={26} w={44} h={5} c={C.ink} /></g>)}</g>
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <g key={k} className="fa-slide" style={d(k, 0.3)}>
          <rect x={20} y={42 + k * 24} width={400} height={20} rx={8} fill={k % 2 ? C.bg : '#fff'} />
          <Dot x={34} y={52 + k * 24} c={[C.sky, C.pink, C.mint, C.peach, C.ink, C.sky][k]} r={5} />
          <Skel x={46} y={49 + k * 24} w={52} h={5} />
          {[0, 1, 2].map((m) => <g key={m}><Skel x={176 + m * 78} y={49 + k * 24} w={34 + ((k + m) % 3) * 8} h={5} /></g>)}
          <rect x={366} y={46 + k * 24} width={46} height={12} rx={6} fill={k % 3 === 1 ? C.red : C.green} opacity=".85" />
        </g>
      ))}
    </>
  );
}

function Journal() {
  return (
    <>
      <Panel x={12} y={12} w={104} h={176} />
      {[0, 1, 2].map((k) => (<g key={k} className="fa-slide" style={d(k, 0.3)}><rect x={20} y={22 + k * 44} width={88} height={36} rx={9} fill={k === 0 ? '#e7e3ff' : C.bg} /><Skel x={28} y={30 + k * 44} w={50} h={5} c={C.ink} /><Skel x={28} y={41 + k * 44} w={66} h={4} /><rect x={28} y={49 + k * 44} width={20} height={5} rx={2.5} fill={[C.peach, C.sky, C.mint][k]} /></g>))}
      <Panel x={124} y={12} w={218} h={176} />
      <Skel x={140} y={26} w={84} h={8} c={C.ink} />
      {[0, 1, 2, 3, 4].map((k) => (<rect key={k} className="fa-growx" style={d(k, 0.35)} x={140} y={48 + k * 18} width={[184, 170, 150, 176, 96][k]} height={6} rx={3} fill={C.skel} />))}
      <rect className="fa-blink" x={238} y={138} width="2.5" height="12" rx="1" fill={C.ink} />
      {[0, 1, 2, 3].map((k) => <rect key={k} x={140 + k * 46} y={160} width={40} height={14} rx={7} fill={[C.pink, C.sky, C.mint, C.peach][k]} opacity=".5" />)}
      <Panel x={350} y={12} w={78} h={176} />
      {Array.from({ length: 20 }, (_, k) => <circle key={k} className={k % 5 === 2 ? 'fa-pulse' : undefined} style={d(k, 0.17)} cx={364 + (k % 4) * 17} cy={34 + Math.floor(k / 4) * 20} r="5" fill={k % 5 === 2 ? C.mint : C.line} />)}
      <rect x={360} y={142} width={58} height={30} rx={9} fill={C.bg} stroke={C.line} /><Skel x={368} y={152} w={34} h={5} /><Skel x={368} y={161} w={24} h={4} c={C.green} />
    </>
  );
}

function MarketDashboard() {
  const l1 = series([0.3, 0.5, 0.38, 0.62, 0.55, 0.8, 0.7, 0.9], 26, 100, 250, 66);
  const l2 = series([0.35, 0.4, 0.5, 0.45, 0.58, 0.52, 0.66, 0.6], 26, 100, 250, 66);
  return (
    <>
      {[12, 116, 220, 324].map((x, i) => (
        <g key={x} className="fa-slide" style={d(i)}><Panel x={x} y={12} w={104} h={42} r={10} /><Skel x={x + 10} y={20} w={42} h={5} /><Skel x={x + 10} y={30} w={34} h={7} c={C.ink} />
          <path d={smooth(series([0.4, 0.6, 0.5, 0.8, 0.6, 0.9], x + 56, 22, 38, 20))} fill="none" stroke={i % 3 === 2 ? C.red : C.green} strokeWidth="2" strokeLinecap="round" /></g>
      ))}
      <Panel x={12} y={62} w={282} h={126} /><Grid x={26} y={100} w={250} h={66} />
      <Area pts={l2} c={C.sky} id="fa-m1" h={20} /><Line pts={l2} c={C.sky} w={2} /><Line pts={l1} c={C.mint} i={1} />
      <Panel x={302} y={62} w={126} h={126} />
      <Skel x={314} y={74} w={50} h={6} c={C.ink} />
      {[0, 1, 2, 3, 4].map((k) => (<g key={k} className="fa-slide" style={d(k, 0.25)}><path d={k % 2 ? 'M322 100l5 8h-10z' : 'M322 108l5-8h-10z'} fill={k % 2 ? C.red : C.green} transform={`translate(0 ${k * 17 - 10})`} /><Skel x={334} y={92 + k * 17} w={44} h={5} /><Skel x={384} y={92 + k * 17} w={32} h={5} c={k % 2 ? C.red : C.green} /></g>))}
    </>
  );
}

function PaperTrading() {
  return (
    <>
      <Panel x={12} y={12} w={140} h={176} />
      {[0, 1, 2, 3, 4, 5].map((k) => (<g key={k} className="fa-slide" style={d(k, 0.25)}><Skel x={24} y={26 + k * 26} w={44} h={6} /><Skel x={24} y={37 + k * 26} w={26} h={4} /><Skel x={102} y={29 + k * 26} w={38} h={6} c={k % 2 ? C.red : C.green} /></g>))}
      <Panel x={160} y={12} w={268} h={70} />
      <rect x={172} y={24} width={62} height={20} rx={10} fill="#e7e3ff" /><Skel x={184} y={31} w={38} h={5} c={C.ink} />
      <Skel x={172} y={54} w={96} h={12} c={C.ink} /><Skel x={172} y={70} w={54} h={5} />
      <g className="fa-float"><rect x={340} y={24} width={76} height={24} rx={12} fill={C.mint} /><Skel x={358} y={33} w={40} h={5} c="#fff" /></g>
      <g className="fa-float" style={d(3)}><rect x={340} y={52} width={76} height={24} rx={12} fill={C.red} /><Skel x={358} y={61} w={40} h={5} c="#fff" /></g>
      <Panel x={160} y={90} w={268} h={98} />
      {[0, 1, 2].map((k) => (<g key={k} className="fa-slide" style={d(k, 0.4)}><Dot x={178} y={110 + k * 28} c={[C.sky, C.pink, C.peach][k]} r={6} /><Skel x={192} y={106 + k * 28} w={54} h={6} /><Skel x={272} y={106 + k * 28} w={40} h={6} /><rect x={340} y={103 + k * 28} width={74} height={14} rx={7} fill={k === 1 ? C.red : C.green} opacity=".85" /></g>))}
    </>
  );
}

const CANDLES: [number, number, number, number][] = [[.4, .6, .35, .65], [.55, .45, .4, .6], [.5, .7, .45, .75], [.65, .55, .5, .72], [.6, .78, .55, .82], [.72, .66, .6, .8], [.68, .86, .62, .9], [.8, .7, .66, .88], [.74, .92, .7, .95], [.88, .8, .76, .94]];
function StockAnalysis() {
  return (
    <>
      <Panel x={12} y={12} w={296} h={176} /><Grid x={26} y={30} w={268} h={130} n={5} />
      {CANDLES.map(([o, c, lo, hi], i) => {
        const x = 34 + i * 27, top = 150 - Math.max(o, c) * 120, bot = 150 - Math.min(o, c) * 120, up = c >= o;
        return (
          <g key={i} className="fa-grow" style={d(i, 0.18)}>
            <line x1={x + 7} x2={x + 7} y1={150 - hi * 120} y2={150 - lo * 120} stroke={up ? C.green : C.red} strokeWidth="2" strokeLinecap="round" />
            <rect x={x} y={top} width={14} height={Math.max(6, bot - top)} rx={4} fill={up ? C.green : C.red} />
          </g>
        );
      })}
      <Line pts={series([0.4, 0.45, 0.52, 0.55, 0.62, 0.66, 0.72, 0.78], 34, 30, 250, 120)} c={C.ink} w={2} dash="1" />
      <Panel x={316} y={12} w={112} h={176} />
      {[0, 1, 2, 3, 4].map((k) => (<g key={k} className="fa-slide" style={d(k, 0.3)}><Skel x={328} y={26 + k * 32} w={44} h={5} /><Skel x={328} y={37 + k * 32} w={64} h={9} c={[C.ink, C.mint, C.pink, C.peach, C.sky][k]} /></g>))}
    </>
  );
}

function MarketHeatmap() {
  const cols = 8, rows = 3;
  return (
    <>
      <Panel x={12} y={12} w={416} h={92} />
      {Array.from({ length: cols * rows }, (_, i) => {
        const x = 22 + (i % cols) * 50, y = 22 + Math.floor(i / cols) * 26, g = (i * 7 + 3) % 5 > 1;
        return <rect key={i} className="fa-pulse" style={d(i, 0.15)} x={x} y={y} width={46} height={22} rx={7} fill={g ? C.green : C.red} opacity={0.4 + ((i * 3) % 5) * 0.1} />;
      })}
      <Panel x={12} y={112} w={416} h={76} />
      {Array.from({ length: 24 }, (_, i) => {
        const x = 22 + (i % 12) * 33, y = 124 + Math.floor(i / 12) * 28, g = (i * 5 + 2) % 7 > 2;
        return <g key={i} className="fa-slide" style={d(i, 0.12)}><rect x={x} y={y} width={29} height={22} rx={6} fill={g ? '#d8f6ec' : '#ffe1e6'} /><Skel x={x + 6} y={y + 8} w={17} h={5} c={g ? C.green : C.red} /></g>;
      })}
    </>
  );
}

const SCENES: Record<string, () => ReactNode> = {
  dashboard: Dashboard, 'portfolio-overview': PortfolioOverview, 'portfolio-heatmap': Heatmap, 'smart-baskets': Baskets,
  trades: Trades, 'trade-journal': Journal, 'market-dashboard': MarketDashboard, 'paper-trading': PaperTrading,
  'stock-analysis': StockAnalysis, 'market-heatmap': MarketHeatmap,
};

/** Animated illustration for a feature id. Decorative: the card text carries the meaning. */
export default function FeatureArt({ id, label }: { id: string; label: string }) {
  const Scene = SCENES[id] ?? Dashboard;
  return (
    <svg className="fa block h-full w-full" viewBox="0 0 440 200" role="img" aria-label={label} focusable="false" preserveAspectRatio="xMidYMid slice">
      <rect width="440" height="200" fill={C.bg} />
      <Scene />
    </svg>
  );
}
