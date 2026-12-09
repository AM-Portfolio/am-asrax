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

/* ───────────── scenes (all numbers and names are fictional sample data) ───────────── */

type TProps = { key?: string | number; x: number; y: number; s?: number; c?: string; w?: number; a?: 'start' | 'middle' | 'end'; i?: number; cls?: string; children: ReactNode };
const T = ({ x, y, s = 8, c = '#3b3b5c', w = 600, a = 'start', i, cls, children }: TProps) => (
  <text x={x} y={y} fontSize={s} fontWeight={w} fill={c} textAnchor={a} fontFamily="inherit" className={cls} style={i === undefined ? undefined : d(i, 0.25)}>{children}</text>
);
const GRY = '#8a86a8', INK = '#2a2150';
const pnl = (v: number) => (v >= 0 ? C.green : C.red);
const sgn = (v: number, dp = 1) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(dp)}%`;

function Dashboard() {
  const a = series([0.2, 0.34, 0.3, 0.5, 0.42, 0.62, 0.55, 0.78, 0.7, 0.88], 26, 84, 232, 76);
  const b = series([0.25, 0.3, 0.28, 0.4, 0.36, 0.45, 0.42, 0.55, 0.5, 0.6], 26, 84, 232, 76);
  const tiles: [string, string, string][] = [['Total value', '₹12.4L', INK], ['Invested', '₹10.2L', INK], ['Total return', '+21.6%', C.green], ['Portfolios', '3', INK]];
  const hs: [string, number][] = [['Diversify', 82], ['Concentr.', 64], ['Volatility', 71], ['Liquidity', 90]];
  return (
    <>
      {tiles.map(([l, v, c], i) => (
        <g key={l} className="fa-slide" style={d(i)}>
          <Panel x={12 + i * 104} y={10} w={100} h={38} r={10} />
          <Dot x={26 + i * 104} y={29} c={[C.sky, C.pink, C.mint, C.peach][i]} r={6} />
          <T x={38 + i * 104} y={25} s={7} c={GRY} w={500}>{l}</T><T x={38 + i * 104} y={40} s={11.5} c={c} w={800}>{v}</T>
        </g>
      ))}
      <Panel x={12} y={56} w={266} h={132} /><Grid x={26} y={84} w={232} h={76} />
      <T x={26} y={72} s={8} c={INK} w={700}>Performance vs index</T>
      <circle cx="178" cy="69" r="3" fill={C.mint} /><T x={184} y={72} s={6.5} c={GRY} w={500}>Portfolio</T>
      <circle cx="222" cy="69" r="3" fill={C.sky} /><T x={228} y={72} s={6.5} c={GRY} w={500}>Index</T>
      <Area pts={a} c={C.mint} id="fa-d1" h={20} /><Line pts={b} c={C.sky} w={2} i={1} dash="1" /><Line pts={a} c={C.mint} />
      <rect x="228" y="78" width="40" height="13" rx="6.5" fill={C.green} /><T x={248} y={87.5} s={7} c="#fff" w={800} a="middle">+12.4%</T>
      {['Jan', 'Mar', 'May', 'Jul', 'Sep'].map((m, k) => <T key={m} x={26 + k * 58} y={176} s={6.5} c={GRY} w={500} a="middle">{m}</T>)}
      <Panel x={286} y={56} w={142} h={132} />
      <T x={298} y={72} s={8} c={INK} w={700}>Health score</T>
      <Ring cx={326} cy={122} r={25} v={74} c={C.mint} w={9} />
      <T x={326} y={125} s={14} c={INK} w={800} a="middle">74</T><T x={326} y={134} s={6} c={GRY} w={500} a="middle">/ 100</T>
      {hs.map(([l, v], k) => (
        <g key={l}><T x={364} y={88 + k * 24} s={7} c={GRY} w={500}>{l}</T><T x={418} y={88 + k * 24} s={7.5} c={INK} w={700} a="end">{v}</T>
          <rect x={364} y={92 + k * 24} width={54} height={5} rx={2.5} fill={C.line} />
          <rect className="fa-growx" style={d(k)} x={364} y={92 + k * 24} width={(54 * v) / 100} height={5} rx={2.5} fill={[C.mint, C.peach, C.sky, C.pink][k]} /></g>
      ))}
    </>
  );
}

function PortfolioOverview() {
  const rows: [string, number, string][] = [['Financials', 38, C.ink], ['IT', 26, C.pink], ['Energy', 17, C.mint], ['Pharma', 12, C.peach], ['Others', 7, C.sky]];
  let off = 0;
  const chips: [string, string, string][] = [['Holdings', '24', INK], ['Sectors', '8', INK], ['Today', '+0.68%', C.green]];
  return (
    <>
      {chips.map(([l, v, c], i) => (<g key={l} className="fa-slide" style={d(i)}><Panel x={12 + i * 138} y={10} w={130} h={34} r={10} /><Dot x={28 + i * 138} y={27} c={[C.sky, C.pink, C.mint][i]} r={6} /><T x={42 + i * 138} y={23} s={7} c={GRY} w={500}>{l}</T><T x={42 + i * 138} y={38} s={11.5} c={c} w={800}>{v}</T></g>))}
      <Panel x={12} y={52} w={186} h={136} />
      <T x={24} y={68} s={8} c={INK} w={700}>Sector allocation</T>
      <g className="fa-spin">
        {rows.map(([, v, c], k) => { const o = off; off += v; return <g key={k} transform="rotate(-90 105 128)"><circle cx="105" cy="128" r="36" fill="none" stroke={c} strokeWidth="17" pathLength={100} strokeDasharray={`${v - 1.5} ${100 - v + 1.5}`} strokeDashoffset={-o} /></g>; })}
      </g>
      <circle cx="105" cy="128" r="23" fill={C.card} /><T x={105} y={131} s={14} c={INK} w={800} a="middle">24</T><T x={105} y={140} s={6} c={GRY} w={500} a="middle">holdings</T>
      <Panel x={206} y={52} w={222} h={136} />
      <T x={218} y={68} s={8} c={INK} w={700}>By sector</T>
      {rows.map(([l, v, c], k) => (
        <g key={l}><Dot x={222} y={86 + k * 20} c={c} r={4.5} /><T x={232} y={89 + k * 20} s={8} c={INK} w={600}>{l}</T>
          <rect x={290} y={82 + k * 20} width={92} height={8} rx={4} fill={C.line} />
          <rect className="fa-growx" style={d(k)} x={290} y={82 + k * 20} width={(92 * v) / 38} height={8} rx={4} fill={c} />
          <T x={418} y={89 + k * 20} s={8} c={INK} w={700} a="end">{v}%</T></g>
      ))}
    </>
  );
}

const HEAT: [number, number, number, number, string, number][] = [
  [12, 12, 150, 100, 'Banking', 1.2], [166, 12, 92, 60, 'IT', -0.8], [262, 12, 80, 60, 'Energy', 0.6], [346, 12, 82, 100, 'Pharma', 2.4],
  [166, 76, 58, 36, 'Auto', 0.4], [228, 76, 52, 36, 'FMCG', -0.3], [284, 76, 58, 36, 'Metals', 1.1],
  [12, 116, 96, 72, 'Realty', -2.1], [112, 116, 70, 72, 'Infra', 0.9], [186, 116, 90, 72, 'Finance', 1.7], [280, 116, 62, 36, 'Media', -0.6], [280, 156, 62, 32, 'PSU', 0.5],
  [346, 116, 82, 40, 'Telecom', -1.2], [346, 160, 82, 28, 'Power', 0.3],
];
function Heatmap() {
  return (
    <>
      {HEAT.map(([x, y, w, h, n, p], i) => {
        const big = w >= 80 && h >= 50, mid = w >= 52 && h >= 30;
        return (
          <g key={n} className="fa-pulse" style={d(i, 0.21)}>
            <rect x={x} y={y} width={w} height={h} rx="8" fill={pnl(p)} opacity={0.38 + Math.min(Math.abs(p), 2.5) * 0.14} />
            <T x={x + w / 2} y={y + h / 2 - (big ? 1 : -2)} s={big ? 11 : mid ? 8 : 7} c={INK} w={800} a="middle">{n}</T>
            {(big || mid) && <T x={x + w / 2} y={y + h / 2 + (big ? 12 : 9)} s={big ? 9 : 7.5} c={INK} w={600} a="middle">{sgn(p)}</T>}
          </g>
        );
      })}
    </>
  );
}

function Baskets() {
  const cards: [string, string, number, number, number[]][] = [['Large cap 50', '50 stocks', 40, 12.4, [0.3, 0.5, 0.42, 0.7, 0.6, 0.85]], ['Bank basket', '14 stocks', 62, 8.1, [0.6, 0.45, 0.55, 0.4, 0.5, 0.72]], ['IT basket', '11 stocks', 25, -2.3, [0.5, 0.6, 0.55, 0.42, 0.48, 0.4]]];
  const strip: [string, number][] = [['Gold', -1.2], ['Pharma', 6.8], ['Auto', 3.1], ['PSU Bank', 9.4]];
  return (
    <>
      {cards.map(([n, sub, m, r, sp], i) => {
        const x = [12, 156, 300][i];
        return (
          <g key={n} className="fa-slide" style={d(i, 0.25)}>
            <Panel x={x} y={12} w={128} h={122} />
            <Dot x={x + 18} y={30} c={[C.sky, C.peach, C.pink][i]} r={8} /><T x={x + 32} y={29} s={8.5} c={INK} w={700}>{n}</T><T x={x + 32} y={39} s={6.5} c={GRY} w={500}>ETF · {sub}</T>
            <Ring cx={x + 32} cy={72} r={16} v={m} c={[C.ink, C.mint, C.pink][i]} i={i} w={6} />
            <T x={x + 32} y={74.5} s={7} c={INK} w={800} a="middle">{m}%</T><T x={x + 32} y={98} s={6} c={GRY} w={500} a="middle">match</T>
            <path d={smooth(series(sp, x + 62, 56, 56, 28))} fill="none" stroke={pnl(r)} strokeWidth="2.5" strokeLinecap="round" />
            <T x={x + 90} y={98} s={11} c={pnl(r)} w={800} a="middle">{sgn(r)}</T><T x={x + 90} y={106} s={6} c={GRY} w={500} a="middle">1Y return</T>
            <rect x={x + 12} y={110} width={104} height={17} rx={8.5} fill={C.ink} opacity=".92" /><T x={x + 64} y={121.5} s={8} c="#fff" w={700} a="middle">Preview →</T>
          </g>
        );
      })}
      <Panel x={12} y={142} w={416} h={46} />
      <T x={24} y={158} s={7.5} c={INK} w={700}>More baskets</T>
      {strip.map(([l, v], k) => (<g key={l}><Dot x={32 + k * 102} y={174} c={[C.peach, C.pink, C.mint, C.sky][k]} r={5} /><T x={42 + k * 102} y={172} s={7.5} c={INK} w={600}>{l}</T><T x={42 + k * 102} y={182} s={7} c={pnl(v)} w={700}>{sgn(v)} 1Y</T></g>))}
    </>
  );
}

function Trades() {
  const rows: [string, number, string, string, number][] = [['NOVA', 25, '1,240', '1,312', 1800], ['ORBIT', 10, '2,150', '2,098', -520], ['ZENO', 40, '318', '341', 920], ['KITE', 15, '905', '878', -405], ['LUMA', 60, '142', '151', 540], ['APEX', 8, '3,420', '3,515', 760]];
  const hx = [46, 176, 244, 312];
  return (
    <>
      <Panel x={12} y={12} w={416} h={176} />
      {['Symbol', 'Qty', 'Avg price', 'LTP'].map((h, k) => <T key={h} x={hx[k]} y={29} s={7.5} c={C.ink} w={700}>{h}</T>)}
      <T x={412} y={29} s={7.5} c={C.ink} w={700} a="end">P&amp;L</T>
      {rows.map(([s, q, avg, ltp, p], k) => (
        <g key={s} className="fa-slide" style={d(k, 0.3)}>
          <rect x={20} y={36 + k * 25} width={400} height={21} rx={8} fill={k % 2 ? C.bg : '#fff'} />
          <Dot x={34} y={46.5 + k * 25} c={[C.sky, C.pink, C.mint, C.peach, C.ink, C.sky][k]} r={5} />
          <T x={46} y={50 + k * 25} s={8.5} c={INK} w={700}>{s}</T>
          <T x={176} y={50 + k * 25} s={8} w={500}>{q}</T><T x={244} y={50 + k * 25} s={8} w={500}>₹{avg}</T><T x={312} y={50 + k * 25} s={8} w={500}>₹{ltp}</T>
          <rect x={360} y={40 + k * 25} width={52} height={13} rx={6.5} fill={pnl(p)} opacity=".9" />
          <T x={386} y={49.5 + k * 25} s={7.5} c="#fff" w={800} a="middle">{p >= 0 ? '+' : '−'}₹{Math.abs(p)}</T>
        </g>
      ))}
    </>
  );
}

function Journal() {
  const notes: [string, string, string][] = [['Sample log day', 'Nov 24 · Log', C.peach], ['Breakout review', 'Nov 23 · Trade', C.sky], ['Weekly recap', 'Nov 21 · Recap', C.mint]];
  const body = ['How you felt before the market', 'Process wins and slips', 'What went to plan, what did not', "Tomorrow's focus"];
  return (
    <>
      <Panel x={12} y={12} w={112} h={176} />
      {notes.map(([t, s, c], k) => (<g key={t} className="fa-slide" style={d(k, 0.3)}><rect x={20} y={22 + k * 52} width={96} height={44} rx={9} fill={k === 0 ? '#e7e3ff' : C.bg} /><T x={28} y={37 + k * 52} s={7.5} c={INK} w={700}>{t}</T><T x={28} y={48 + k * 52} s={6.5} c={GRY} w={500}>{s}</T><rect x={28} y={54 + k * 52} width={26} height={7} rx={3.5} fill={c} opacity=".7" /></g>))}
      <Panel x={132} y={12} w={208} h={176} />
      <T x={146} y={30} s={9} c={INK} w={800}>Sample log day</T><T x={146} y={40} s={6.5} c={GRY} w={500}>Tue, Nov 24 · 57 words</T>
      {body.map((l, k) => (<g key={l} className="fa-slide" style={d(k, 0.5)}><circle cx={150} cy={61 + k * 19} r="2" fill={C.ink} /><T x={158} y={64 + k * 19} s={7.5} c="#4b4b6b" w={500}>{l}</T></g>))}
      <rect className="fa-blink" x={232} y={132} width="2.5" height="11" rx="1" fill={C.ink} />
      {['#plan', '#setup', '#risk', '#review'].map((t, k) => (<g key={t}><rect x={146 + k * 46} y={156} width={42} height={15} rx={7.5} fill={[C.pink, C.sky, C.mint, C.peach][k]} opacity=".4" /><T x={167 + k * 46} y={166} s={7} c={INK} w={600} a="middle">{t}</T></g>))}
      <Panel x={348} y={12} w={80} h={176} />
      <T x={388} y={28} s={7.5} c={INK} w={700} a="middle">Nov 2026</T>
      {Array.from({ length: 20 }, (_, k) => <circle key={k} className={k % 5 === 2 ? 'fa-pulse' : undefined} style={d(k, 0.17)} cx={362 + (k % 4) * 18} cy={44 + Math.floor(k / 4) * 18} r="5.5" fill={k % 5 === 2 ? C.mint : C.line} />)}
      <rect x={356} y={140} width={64} height={38} rx={9} fill={C.bg} stroke={C.line} /><T x={388} y={154} s={7} c={GRY} w={500} a="middle">2 trades</T><T x={388} y={169} s={10} c={C.green} w={800} a="middle">+₹3,120</T>
    </>
  );
}

function MarketDashboard() {
  const l1 = series([0.3, 0.5, 0.38, 0.62, 0.55, 0.8, 0.7, 0.9], 26, 98, 250, 62);
  const l2 = series([0.35, 0.4, 0.5, 0.45, 0.58, 0.52, 0.66, 0.6], 26, 98, 250, 62);
  const idx: [string, string, number][] = [['Index 50', '25,963', 0.11], ['Bank index', '54,296', 0.22], ['IT index', '38,410', -0.51], ['Pharma index', '21,845', 0.29]];
  const mv: [string, number][] = [['NOVA', 6.2], ['ORBIT', -2.1], ['ZENO', 3.2], ['KITE', -1.5], ['LUMA', 2.4]];
  return (
    <>
      {idx.map(([n, v, p], i) => (
        <g key={n} className="fa-slide" style={d(i)}><Panel x={12 + i * 104} y={10} w={100} h={44} r={10} /><T x={21 + i * 104} y={23} s={6.5} c={GRY} w={600}>{n}</T><T x={21 + i * 104} y={37} s={10.5} c={INK} w={800}>{v}</T><T x={21 + i * 104} y={48} s={7} c={pnl(p)} w={700}>{sgn(p, 2)}</T>
          <path d={smooth(series([0.4, 0.6, 0.5, 0.8, 0.6, 0.9].map((q) => (p < 0 ? 1 - q : q)), 12 + i * 104 + 58, 22, 34, 18))} fill="none" stroke={pnl(p)} strokeWidth="2" strokeLinecap="round" /></g>
      ))}
      <Panel x={12} y={62} w={282} h={126} />
      <T x={26} y={78} s={8} c={INK} w={700}>Index 50 · intraday</T>
      <circle cx="196" cy="75" r="3" fill={C.mint} /><T x={202} y={78} s={6.5} c={GRY} w={500}>Index 50</T><circle cx="244" cy="75" r="3" fill={C.sky} /><T x={250} y={78} s={6.5} c={GRY} w={500}>Bank</T>
      <Grid x={26} y={98} w={250} h={62} />
      <Area pts={l2} c={C.sky} id="fa-m1" h={20} /><Line pts={l2} c={C.sky} w={2} /><Line pts={l1} c={C.mint} i={1} />
      {['09:15', '11:00', '13:00', '15:00'].map((t, k) => <T key={t} x={34 + k * 80} y={178} s={6.5} c={GRY} w={500} a="middle">{t}</T>)}
      <Panel x={302} y={62} w={126} h={126} />
      <T x={314} y={78} s={8} c={INK} w={700}>Top movers</T>
      {mv.map(([n, p], k) => (<g key={n} className="fa-slide" style={d(k, 0.25)}><path d={p >= 0 ? 'M319 93l4.5 7h-9z' : 'M319 100l4.5-7h-9z'} fill={pnl(p)} transform={`translate(0 ${k * 17 - 1})`} /><T x={330} y={100 + k * 17} s={8} c={INK} w={700}>{n}</T><T x={418} y={100 + k * 17} s={8} c={pnl(p)} w={700} a="end">{sgn(p)}</T></g>))}
    </>
  );
}

function PaperTrading() {
  const wl: [string, string, number][] = [['NOVA', '402.9', 6.2], ['ORBIT', '2,098', -2.1], ['ZENO', '341.2', 3.2], ['KITE', '878.4', -1.5], ['LUMA', '151.0', 2.4], ['APEX', '3,515', 0.9]];
  const pos: [string, string, string, number][] = [['NOVA', '25 qty', '₹1,240', 1.4], ['ORBIT', '10 qty', '₹2,150', -2.4], ['ZENO', '40 qty', '₹318', 7.2]];
  return (
    <>
      <Panel x={12} y={12} w={140} h={176} />
      <T x={24} y={28} s={8} c={INK} w={700}>Watchlist</T>
      {wl.map(([n, p, c], k) => (<g key={n} className="fa-slide" style={d(k, 0.25)}><T x={24} y={46 + k * 24} s={8.5} c={INK} w={700}>{n}</T><T x={24} y={55 + k * 24} s={6} c={GRY} w={500}>NSE</T><T x={140} y={46 + k * 24} s={8} c={pnl(c)} w={700} a="end">₹{p}</T><T x={140} y={55 + k * 24} s={6.5} c={pnl(c)} w={500} a="end">{sgn(c)}</T></g>))}
      <Panel x={160} y={12} w={268} h={72} />
      <rect x={172} y={22} width={64} height={17} rx={8.5} fill="#e7e3ff" /><T x={204} y={33.5} s={7} c={C.ink} w={700} a="middle">Paper wallet</T>
      <T x={172} y={62} s={16} c={INK} w={800}>₹1,00,000</T><T x={172} y={76} s={7} c={GRY} w={500}>Virtual cash · practice only</T>
      <g className="fa-float"><rect x={338} y={20} width={78} height={25} rx={12.5} fill={C.mint} /><T x={377} y={36.5} s={9} c="#fff" w={800} a="middle">BUY</T></g>
      <g className="fa-float" style={d(3)}><rect x={338} y={50} width={78} height={25} rx={12.5} fill={C.red} /><T x={377} y={66.5} s={9} c="#fff" w={800} a="middle">SELL</T></g>
      <Panel x={160} y={92} w={268} h={96} />
      <T x={172} y={108} s={8} c={INK} w={700}>Positions</T><T x={418} y={108} s={7} c={GRY} w={500} a="end">Today's P&amp;L <tspan fill={C.green} fontWeight={800}>+₹920</tspan></T>
      {pos.map(([n, q, a, p], k) => (<g key={n} className="fa-slide" style={d(k, 0.4)}><Dot x={178} y={126 + k * 22} c={[C.sky, C.pink, C.peach][k]} r={5.5} /><T x={190} y={129 + k * 22} s={8.5} c={INK} w={700}>{n}</T><T x={252} y={129 + k * 22} s={7.5} c="#4b4b6b" w={500}>{q}</T><T x={306} y={129 + k * 22} s={7.5} c="#4b4b6b" w={500}>{a}</T><rect x={362} y={118 + k * 22} width={54} height={15} rx={7.5} fill={pnl(p)} opacity=".9" /><T x={389} y={128.5 + k * 22} s={7.5} c="#fff" w={800} a="middle">{sgn(p)}</T></g>))}
    </>
  );
}

const CANDLES: [number, number, number, number][] = [[.4, .6, .35, .65], [.55, .45, .4, .6], [.5, .7, .45, .75], [.65, .55, .5, .72], [.6, .78, .55, .82], [.72, .66, .6, .8], [.68, .86, .62, .9], [.8, .7, .66, .88], [.74, .92, .7, .95], [.88, .8, .76, .94]];
function StockAnalysis() {
  const m: [string, string][] = [['P/E ratio', '24.5'], ['ROE', '18.2%'], ['Dividend yield', '1.2%'], ['52-week high', '₹1,420'], ['Market cap', '₹82,400 Cr']];
  return (
    <>
      <Panel x={12} y={12} w={296} h={176} />
      <T x={26} y={30} s={9} c={INK} w={800}>Sample Co</T><T x={78} y={30} s={7} c={GRY} w={500}>1Y · daily</T><T x={294} y={30} s={10} c={C.green} w={800} a="end">₹1,386 +2.4%</T>
      <Grid x={26} y={44} w={268} h={116} n={5} />
      {CANDLES.map(([o, c, lo, hi], i) => {
        const x = 36 + i * 26, top = 152 - Math.max(o, c) * 100, bot = 152 - Math.min(o, c) * 100, up = c >= o;
        return (
          <g key={i} className="fa-grow" style={d(i, 0.18)}>
            <line x1={x + 7} x2={x + 7} y1={152 - hi * 100} y2={152 - lo * 100} stroke={up ? C.green : C.red} strokeWidth="2" strokeLinecap="round" />
            <rect x={x} y={top} width={14} height={Math.max(6, bot - top)} rx={4} fill={up ? C.green : C.red} />
          </g>
        );
      })}
      <Line pts={series([0.4, 0.45, 0.52, 0.55, 0.62, 0.66, 0.72, 0.78], 36, 52, 244, 100)} c={C.ink} w={2} dash="1" />
      {['Jan', 'Mar', 'May', 'Jul', 'Sep'].map((t, k) => <T key={t} x={44 + k * 62} y={176} s={6.5} c={GRY} w={500} a="middle">{t}</T>)}
      <Panel x={316} y={12} w={112} h={176} />
      <T x={328} y={28} s={8} c={INK} w={700}>Key metrics</T>
      {m.map(([l, v], k) => (<g key={l} className="fa-slide" style={d(k, 0.3)}><T x={328} y={46 + k * 28} s={6.5} c={GRY} w={500}>{l}</T><T x={328} y={59 + k * 28} s={11} c={[C.ink, C.green, C.pink, C.peach, C.sky][k] === C.ink ? INK : INK} w={800}>{v}</T><rect x={328} y={63 + k * 28} width={22} height={3} rx={1.5} fill={[C.ink, C.mint, C.pink, C.peach, C.sky][k]} /></g>))}
    </>
  );
}

const SEC = ['IT', 'Bank', 'Auto', 'FMCG', 'Pharma', 'Metal', 'Energy', 'Infra', 'Realty', 'Media', 'PSU', 'Finance', 'Cons', 'Chem', 'Telecom', 'Health', 'Oil', 'Capital', 'Power', 'Defence', 'Retail', 'Textile', 'Paper', 'Hotels'];
const MON = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
function MarketHeatmap() {
  const pct = (i: number) => (((i * 37 + 11) % 41) - 17) / 10;
  const mv = (i: number) => (((i * 53 + 7) % 160) - 50) / 10;
  return (
    <>
      <Panel x={12} y={12} w={416} h={96} />
      <T x={24} y={25} s={7.5} c={INK} w={700}>Sector heatmap</T>
      {SEC.map((n, i) => {
        const x = 22 + (i % 8) * 50, y = 30 + Math.floor(i / 8) * 25, p = pct(i);
        return <g key={n} className="fa-pulse" style={d(i, 0.15)}><rect x={x} y={y} width={46} height={22} rx={7} fill={pnl(p)} opacity={0.38 + Math.min(Math.abs(p), 2.4) * 0.14} /><T x={x + 23} y={y + 10} s={6.5} c={INK} w={800} a="middle">{n}</T><T x={x + 23} y={y + 18.5} s={6} c={INK} w={600} a="middle">{sgn(p)}</T></g>;
      })}
      <Panel x={12} y={114} w={416} h={74} />
      <T x={24} y={126} s={7.5} c={INK} w={700}>Monthly returns</T>
      {Array.from({ length: 24 }, (_, i) => {
        const col = i % 12, row = Math.floor(i / 12), x = 22 + col * 33, y = 142 + row * 22, v = mv(i);
        return <g key={i} className="fa-slide" style={d(i, 0.12)}>{row === 0 && <T x={x + 14.5} y={137} s={6} c={GRY} w={600} a="middle">{MON[col]}</T>}<rect x={x} y={y} width={29} height={19} rx={6} fill={v >= 0 ? '#d8f6ec' : '#ffe1e6'} /><T x={x + 14.5} y={y + 12.5} s={7} c={v >= 0 ? '#0b7a5e' : '#b4225f'} w={700} a="middle">{v.toFixed(1)}</T></g>;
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
