/**
 * Phone-first hero illustration: a small portfolio card with value, health ring, chart and sector bars,
 * plus floating stat chips. Sample shapes and numbers only. Uses the fa-* animations from FeatureArtStyles.
 */
const IND = '#4f46e5', GRN = '#0eb58a', AMB = '#f59e0b', SKY = '#3b82f6', INK = '#171a2b', MUTE = '#7c8194', LN = '#dfe2f0', SK = '#eceef6';

export default function HeroScene() {
  const sectors: [string, string, number, string][] = [['IT', IND, 78, '38%'], ['Banks', SKY, 52, '26%'], ['Pharma', GRN, 34, '17%']];
  return (
    <svg viewBox="0 0 360 280" role="img" aria-label="A sample portfolio card with value, health score, performance chart and sector split" className="fa mx-auto block h-auto w-full max-w-[36rem]" fontFamily="inherit">
      <defs>
        <linearGradient id="hs-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={GRN} stopOpacity=".28" /><stop offset="1" stopColor={GRN} stopOpacity="0" /></linearGradient>
      </defs>
      <circle className="fa-pulse" cx="180" cy="140" r="122" fill="#eeedff" />
      <circle cx="180" cy="140" r="92" fill="#f7f6ff" />

      {/* main card */}
      <rect x="64" y="38" width="232" height="208" rx="22" fill="#ffffff" stroke={LN} strokeWidth="1.6" />
      <circle cx="84" cy="60" r="5" fill={GRN} />
      <text x="94" y="64" fontSize="10" fontWeight="700" fill={MUTE}>Sample portfolio</text>
      <text x="82" y="92" fontSize="24" fontWeight="800" fill={INK}>₹12.4L</text>
      <rect x="168" y="76" width="62" height="16" rx="8" fill="#d8f6ec" />
      <text x="199" y="87.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#08805f">▲ 4.2% / mo</text>

      {/* health ring */}
      <g transform="rotate(-90 254 78)">
        <circle cx="254" cy="78" r="22" fill="none" stroke={SK} strokeWidth="8" />
        <circle className="fa-ring" cx="254" cy="78" r="22" fill="none" stroke={GRN} strokeWidth="8" strokeLinecap="round" pathLength={100} style={{ ['--v' as string]: '74' }} />
      </g>
      <text x="254" y="83" textAnchor="middle" fontSize="14" fontWeight="800" fill={INK}>74</text>
      <text x="254" y="116" textAnchor="middle" fontSize="8" fontWeight="700" fill={MUTE}>Health</text>

      {/* chart */}
      <g stroke={SK} strokeWidth="1" strokeDasharray="3 3">
        <line x1="78" y1="136" x2="282" y2="136" /><line x1="78" y1="154" x2="282" y2="154" /><line x1="78" y1="172" x2="282" y2="172" />
      </g>
      <path d="M78 172 C 98 168, 108 160, 126 162 S 156 150, 174 148 S 206 150, 224 138 S 262 126, 282 120 L282 176 L78 176 Z" fill="url(#hs-area)" />
      <path className="fa-draw" pathLength={1} d="M78 172 C 98 168, 108 160, 126 162 S 156 150, 174 148 S 206 150, 224 138 S 262 126, 282 120" fill="none" stroke={GRN} strokeWidth="3" strokeLinecap="round" />
      <path className="fa-draw" style={{ animationDelay: '.4s' }} pathLength={1} d="M78 174 C 108 170, 130 168, 160 164 S 220 154, 282 146" fill="none" stroke={IND} strokeWidth="2" strokeLinecap="round" strokeDasharray="1" />
      <circle className="fa-pulse" cx="282" cy="120" r="4.5" fill={GRN} />

      {/* sector bars */}
      {sectors.map(([n, c, w, pct], i) => (
        <g key={n}>
          <circle cx="86" cy={194 + i * 16} r="3.5" fill={c} />
          <text x="95" y={197 + i * 16} fontSize="9" fontWeight="600" fill={INK}>{n}</text>
          <rect x="136" y={190 + i * 16} width="110" height="7" rx="3.5" fill={SK} />
          <rect className="fa-growx" style={{ animationDelay: `${i * 0.2}s` }} x="136" y={190 + i * 16} width={w * 1.1} height="7" rx="3.5" fill={c} />
          <text x="248" y={197 + i * 16} textAnchor="end" fontSize="9" fontWeight="700" fill={MUTE}>{pct}</text>
        </g>
      ))}

      {/* floating chips */}
      <g className="fa-float">
        <rect x="6" y="128" width="96" height="42" rx="14" fill="#ffffff" stroke={LN} strokeWidth="1.4" />
        <circle cx="27" cy="149" r="11" fill={GRN} />
        <path d="M21.5 152.5 l5 -6 l3 3 l4.5 -5.5" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <text x="43" y="146" fontSize="8" fontWeight="600" fill={MUTE}>Return</text>
        <text x="43" y="160" fontSize="12.5" fontWeight="800" fill={GRN}>+21.6%</text>
      </g>
      <g className="fa-float" style={{ animationDelay: '.8s' }}>
        <rect x="258" y="230" width="92" height="42" rx="14" fill="#ffffff" stroke={LN} strokeWidth="1.4" />
        <circle cx="279" cy="251" r="11" fill={AMB} />
        <text x="279" y="255" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">₹</text>
        <text x="295" y="248" fontSize="8" fontWeight="600" fill={MUTE}>Invested</text>
        <text x="295" y="262" fontSize="12.5" fontWeight="800" fill={INK}>₹10.2L</text>
      </g>
      <g className="fa-float" style={{ animationDelay: '1.4s' }}>
        <rect x="246" y="6" width="96" height="30" rx="12" fill={SKY} />
        <text x="294" y="25" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">3 portfolios</text>
      </g>

      {[[40, 52], [330, 96], [28, 214], [318, 250]].map(([x, y], i) => (
        <path key={i} className="fa-pulse" style={{ animationDelay: `${i * 0.5}s` }} d={`M${x} ${y - 7} L${x + 2} ${y - 2} L${x + 7} ${y} L${x + 2} ${y + 2} L${x} ${y + 7} L${x - 2} ${y + 2} L${x - 7} ${y} L${x - 2} ${y - 2} Z`} fill={i % 2 ? IND : AMB} />
      ))}
      <ellipse cx="180" cy="266" rx="104" ry="8" fill="#101426" opacity=".06" />
    </svg>
  );
}
