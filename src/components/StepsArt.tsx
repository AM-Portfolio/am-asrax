/**
 * Three clean scenes for "Start in three steps", modelled on the real app screens:
 * sign in, upload a portfolio, ask the AI. Sample shapes only, no real data or real brand logos.
 * Everything stays fully visible; only small accents move. Own CSS, so no other style block is needed.
 */
const IND = '#4f46e5', INK = '#171a2b', MUTE = '#6b7189', LN = '#d9dce8', SK = '#eceef6', GRN = '#0eb58a';

const CSS = `
.st-bob{animation:st-bob 2.4s ease-in-out infinite}
.st-caret{animation:st-caret 1s steps(2,start) infinite}
.st-press{transform-box:fill-box;transform-origin:center;animation:st-press 3.2s ease-in-out infinite}
.st-drop{animation:st-drop 3.6s ease-in-out infinite}
.st-sel{animation:st-sel 2.4s ease-in-out infinite}
.st-pop{transform-box:fill-box;transform-origin:0 100%;animation:st-pop 5s ease-out infinite}
.st-dot{animation:st-dot 1.2s ease-in-out infinite}
.st-ring{animation:st-ring 4s ease-in-out infinite}
@keyframes st-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes st-caret{to{opacity:0}}
@keyframes st-press{0%,60%,100%{transform:scale(1)}72%{transform:scale(.96)}}
@keyframes st-drop{0%{transform:translateY(-14px);opacity:0}25%{opacity:1}55%,80%{transform:translateY(0);opacity:1}100%{transform:translateY(0);opacity:0}}
@keyframes st-sel{0%,100%{stroke-opacity:1}50%{stroke-opacity:.35}}
@keyframes st-pop{0%{transform:scale(.6);opacity:0}12%,100%{transform:scale(1);opacity:1}}
@keyframes st-dot{0%,100%{transform:translateY(0);opacity:.45}50%{transform:translateY(-3px);opacity:1}}
@keyframes st-ring{0%{stroke-dasharray:0 100}50%,100%{stroke-dasharray:var(--v) 100}}
.st-dot{transform-box:fill-box}
@media (prefers-reduced-motion:reduce){.st *{animation:none!important}.st-ring{stroke-dasharray:var(--v) 100}}
`;

function SignIn() {
  return (
    <>
      <rect x="62" y="10" width="176" height="150" rx="16" fill="#ffffff" stroke={LN} strokeWidth="1.5" />
      <text x="150" y="34" textAnchor="middle" fontSize="13" fontWeight="800" fill={INK}>Welcome back</text>
      {/* tabs */}
      <rect x="76" y="42" width="148" height="18" rx="9" fill={SK} />
      <rect x="77" y="43" width="52" height="16" rx="8" fill={IND} />
      <text x="103" y="54.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="#ffffff">Email</text>
      <text x="153" y="54.5" textAnchor="middle" fontSize="8" fontWeight="600" fill={MUTE}>QR</text>
      <text x="199" y="54.5" textAnchor="middle" fontSize="8" fontWeight="600" fill={MUTE}>OTP</text>
      {/* inputs */}
      <rect x="76" y="68" width="148" height="22" rx="7" fill="#ffffff" stroke={LN} strokeWidth="1.3" />
      <rect x="84" y="75" width="11" height="8" rx="1.5" fill="none" stroke={MUTE} strokeWidth="1.3" />
      <path d="M84.5 75.8 L89.5 80 L94.5 75.8" fill="none" stroke={MUTE} strokeWidth="1.2" />
      <rect x="102" y="77" width="64" height="4" rx="2" fill={LN} />
      <rect className="st-caret" x="170" y="73" width="1.6" height="12" fill={IND} />
      <rect x="76" y="96" width="148" height="22" rx="7" fill="#ffffff" stroke={LN} strokeWidth="1.3" />
      <rect x="85" y="105" width="9" height="7" rx="1.5" fill="none" stroke={MUTE} strokeWidth="1.3" />
      <path d="M86.8 105 V102.6 a2.7 2.7 0 0 1 5.4 0 V105" fill="none" stroke={MUTE} strokeWidth="1.2" />
      {[104, 112, 120, 128, 136, 144].map((x) => <circle key={x} cx={x} cy="107" r="2" fill={INK} />)}
      {/* sign in */}
      <g className="st-press">
        <rect x="76" y="126" width="148" height="20" rx="10" fill={IND} />
        <text x="150" y="139.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#ffffff">Sign in</text>
      </g>
      <rect x="76" y="150" width="148" height="1" fill="none" />
      {/* success badge */}
      <g className="st-bob">
        <circle cx="246" cy="30" r="16" fill={GRN} />
        <path d="M238.5 30 L244 35.5 L254 24.5" fill="none" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </>
  );
}

function Holdings() {
  const tiles: { x: number; c: string; sel?: boolean }[] = [
    { x: 24, c: '#10b981' }, { x: 89, c: '#2563eb' }, { x: 154, c: '#7c3aed' }, { x: 219, c: '#ea580c', sel: true },
  ];
  return (
    <>
      <rect x="12" y="8" width="276" height="154" rx="16" fill="#ffffff" stroke={LN} strokeWidth="1.5" />
      <text x="24" y="26" fontSize="10.5" fontWeight="800" fill={INK}>Upload portfolio</text>
      <text x="276" y="26" textAnchor="end" fontSize="8" fontWeight="600" fill={MUTE}>Pick your sources</text>
      {tiles.map((t) => (
        <g key={t.x}>
          <rect className={t.sel ? 'st-sel' : undefined} x={t.x} y="36" width="57" height="38" rx="9" fill="#ffffff" stroke={t.sel ? IND : LN} strokeWidth={t.sel ? 2.2 : 1.3} />
          <circle cx={t.x + 28.5} cy="55" r="11" fill={t.c} />
          <path d={`M${t.x + 23.5} 55 h10 M${t.x + 28.5} 50 v10`} stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      ))}
      {/* drop zone */}
      <rect x="24" y="84" width="252" height="68" rx="12" fill="#f7f7ff" stroke={IND} strokeWidth="1.6" strokeDasharray="6 5" />
      <g className="st-bob">
        <path d="M130 118 a9 9 0 0 1 3-17.4 12 12 0 0 1 23 3 8 8 0 0 1 0 14.4" fill="none" stroke={IND} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M144 124 V108 M138 113.5 L144 107.5 L150 113.5" fill="none" stroke={IND} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <text x="150" y="141" textAnchor="middle" fontSize="9" fontWeight="800" fill={IND}>Drop your statement</text>
      {/* file chip dropping in */}
      <g className="st-drop">
        <rect x="206" y="94" width="56" height="20" rx="6" fill="#ffffff" stroke={LN} strokeWidth="1.3" />
        <rect x="212" y="99" width="10" height="10" rx="2" fill={GRN} />
        <rect x="227" y="100" width="28" height="3.5" rx="1.7" fill={INK} opacity=".7" />
        <rect x="227" y="106" width="18" height="3" rx="1.5" fill={LN} />
      </g>
    </>
  );
}

function Ask() {
  return (
    <>
      <rect x="12" y="8" width="276" height="154" rx="16" fill="#ffffff" stroke={LN} strokeWidth="1.5" />
      {/* user bubble */}
      <g className="st-pop" style={{ transformOrigin: '100% 100%' }}>
        <rect x="128" y="20" width="148" height="24" rx="12" fill={IND} />
        <text x="202" y="35.5" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff">Show my portfolio summary</text>
      </g>
      {/* AI answer card */}
      <g className="st-pop" style={{ animationDelay: '.5s' }}>
        <rect x="24" y="52" width="200" height="86" rx="12" fill="#f7f7ff" stroke={LN} strokeWidth="1.3" />
        <rect x="24" y="52" width="3.5" height="86" rx="1.7" fill={IND} />
        <text x="38" y="70" fontSize="8" fontWeight="600" fill={MUTE}>Current value</text>
        <text x="38" y="92" fontSize="19" fontWeight="800" fill={INK}>₹27,88,670</text>
        <rect x="38" y="100" width="62" height="16" rx="8" fill="#d6f5ea" />
        <text x="69" y="111.5" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#08805f">+15.35%</text>
        <rect x="108" y="100" width="42" height="16" rx="8" fill="#ffffff" stroke={LN} />
        <text x="129" y="111.5" textAnchor="middle" fontSize="8" fontWeight="700" fill={MUTE}>96 stocks</text>
        <text x="38" y="130" fontSize="7.5" fontWeight="600" fill={MUTE}>Informational, not advice</text>
      </g>
      {/* share ring */}
      <g transform="rotate(-90 252 100)">
        <circle cx="252" cy="100" r="20" fill="none" stroke={SK} strokeWidth="9" />
        <circle className="st-ring" cx="252" cy="100" r="20" fill="none" stroke={GRN} strokeWidth="9" strokeLinecap="round" pathLength={100} style={{ ['--v' as string]: '62' }} />
      </g>
      <text x="252" y="103.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={INK}>62%</text>
      {/* typing dots */}
      <g>
        {[36, 46, 56].map((x, i) => <circle key={x} className="st-dot" cx={x} cy="149" r="2.6" fill={MUTE} style={{ animationDelay: `${i * 0.18}s` }} />)}
      </g>
    </>
  );
}

const SCENES = { signin: SignIn, holdings: Holdings, ask: Ask } as const;

export default function StepArt({ id, label }: { id: keyof typeof SCENES; label: string }) {
  const Scene = SCENES[id];
  return (
    <svg viewBox="0 0 300 170" role="img" aria-label={label} className="st h-full w-full" fontFamily="inherit">
      <style>{CSS}</style>
      <Scene />
    </svg>
  );
}
