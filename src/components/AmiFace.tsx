import { forwardRef } from 'react';

export type Mood = 'neutral' | 'happy' | 'excited' | 'surprised' | 'thinking' | 'waiting' | 'sleepy' | 'love';

const CSS = `
@keyframes ami-blink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.08)}}
@keyframes ami-hop{0%,100%{transform:translateY(0) rotate(0)}30%{transform:translateY(-10px) rotate(-5deg)}60%{transform:translateY(-4px) rotate(5deg)}}
@keyframes ami-sway{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
@keyframes ami-tilt{0%,100%{transform:rotate(0)}40%{transform:rotate(-9deg) translateY(2px)}70%{transform:rotate(6deg)}}
@keyframes ami-nod{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(4px) rotate(4deg)}}
@keyframes ami-float{0%{opacity:0;transform:translate(0,6px) scale(.6)}25%{opacity:1}100%{opacity:0;transform:translate(8px,-26px) scale(1.15)}}
@keyframes ami-ping{0%{r:6;opacity:.9}100%{r:20;opacity:0}}
.ami-eye{transform-box:fill-box;transform-origin:center;animation:ami-blink 4.6s infinite}
.ami-look{transform:translate(calc(var(--lx,0)*5px),calc(var(--ly,0)*4px));transition:transform .12s linear}
.ami-m-excited .ami-body{animation:ami-hop .55s ease-in-out infinite}
.ami-m-happy .ami-body{animation:ami-sway 2.2s ease-in-out infinite}
.ami-m-love .ami-body{animation:ami-hop .8s ease-in-out infinite}
.ami-m-thinking .ami-body{animation:ami-sway 3.4s ease-in-out infinite}
.ami-m-waiting .ami-body{animation:ami-tilt 2.4s ease-in-out infinite}
.ami-m-sleepy .ami-body{animation:ami-nod 3.6s ease-in-out infinite}
.ami-m-surprised .ami-body{animation:ami-hop .35s ease-out 1}
.ami-fl{animation:ami-float 2.2s ease-out infinite}
.ami-ping{animation:ami-ping 2.2s ease-out infinite}
@media (prefers-reduced-motion:reduce){.ami-eye,.ami-body,.ami-fl,.ami-ping{animation:none!important}.ami-look{transition:none}}
`;

const INK = '#171a2b';
const DOT: Record<Mood, string> = { neutral: '#0eb58a', happy: '#0eb58a', excited: '#f59e0b', surprised: '#ef4f5f', thinking: '#3b82f6', waiting: '#f59e0b', sleepy: '#9aa0b4', love: '#ef4f5f' };
const HEART = 'M0 -5 C-2 -12 -13 -9 -11 0 C-9 7 0 12 0 14 C0 12 9 7 11 0 C13 -9 2 -12 0 -5Z';

function Eyes({ mood }: { mood: Mood }) {
  const eye = (cx: number, ry = 12, rx = 10) => (
    <g className="ami-look">
      <ellipse className="ami-eye" cx={cx} cy={74} rx={rx} ry={ry} fill={INK} />
      <circle cx={cx + 3} cy={70} r={3.2} fill="#ffffff" />
    </g>
  );
  switch (mood) {
    case 'happy':
      return <g fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round"><path d="M45 79 Q56 64 67 79" /><path d="M93 79 Q104 64 115 79" /></g>;
    case 'sleepy':
      return <g fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round"><path d="M45 74 Q56 84 67 74" /><path d="M93 74 Q104 84 115 74" /></g>;
    case 'love':
      return <g fill="#ef4f5f"><path transform="translate(56 74) scale(.95)" d={HEART} /><path transform="translate(104 74) scale(.95)" d={HEART} /></g>;
    case 'surprised':
      return <g className="ami-look">{[56, 104].map((cx) => <g key={cx}><circle cx={cx} cy={74} r={13} fill="#ffffff" stroke={INK} strokeWidth="4" /><circle cx={cx} cy={74} r={4.5} fill={INK} /></g>)}</g>;
    case 'excited':
      return <>{eye(56, 14, 11)}{eye(104, 14, 11)}<path d="M40 56 l3 6 6 3 -6 3 -3 6 -3 -6 -6 -3 6 -3z" fill="#f59e0b" transform="translate(-2 -4) scale(.8)" /></>;
    case 'waiting':
      return <g className="ami-look">{[56, 104].map((cx) => <g key={cx}><ellipse cx={cx} cy={76} rx={10} ry={11} fill={INK} /><rect x={cx - 12} y={62} width={24} height={13} fill="#ffffff" /><line x1={cx - 11} y1={75.5} x2={cx + 11} y2={75.5} stroke={INK} strokeWidth="4" strokeLinecap="round" /></g>)}</g>;
    case 'thinking':
      return <><g className="ami-look" style={{ transform: 'translate(4px,-4px)' }}>{eye(56)}{eye(104)}</g><line x1="44" y1="56" x2="68" y2="52" stroke={INK} strokeWidth="4" strokeLinecap="round" /></>;
    default:
      return <>{eye(56)}{eye(104)}</>;
  }
}

function Mouth({ mood }: { mood: Mood }) {
  switch (mood) {
    case 'excited':
    case 'love':
      return <g><path d="M64 94 Q80 124 96 94 Z" fill={INK} /><path d="M72 108 Q80 114 88 108 Q80 104 72 108Z" fill="#ff8fa0" /></g>;
    case 'surprised':
      return <ellipse cx="80" cy="104" rx="6" ry="8" fill={INK} />;
    case 'thinking':
      return <path d="M68 104 Q74 98 80 104 T92 104" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />;
    case 'waiting':
      return <line x1="68" y1="104" x2="92" y2="104" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />;
    case 'sleepy':
      return <path d="M72 104 Q80 109 88 104" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />;
    default:
      return <path d="M66 98 Q80 112 94 98" fill="none" stroke="#0eb58a" strokeWidth="5" strokeLinecap="round" />;
  }
}

/** Ami's face. Pupils follow the pointer through the --lx/--ly CSS variables set on an ancestor. Decorative. */
const AmiFace = forwardRef<SVGSVGElement, { mood: Mood; className?: string }>(function AmiFace({ mood, className = '' }, ref) {
  return (
    <svg ref={ref} viewBox="0 0 160 150" className={`ami-m-${mood} ${className}`} aria-hidden>
      <style>{CSS}</style>
      <g className="ami-body" style={{ transformOrigin: '80px 140px' }}>
        <line x1="80" y1="14" x2="80" y2="32" stroke="#4f46e5" strokeWidth="5" strokeLinecap="round" />
        <circle className="ami-ping" cx="80" cy="10" r="6" fill={DOT[mood]} />
        <circle cx="80" cy="10" r="7" fill={DOT[mood]} />
        <rect x="14" y="28" width="132" height="108" rx="38" fill="#4f46e5" />
        <rect x="3" y="66" width="14" height="34" rx="7" fill="#3b32b8" />
        <rect x="143" y="66" width="14" height="34" rx="7" fill="#3b32b8" />
        <rect x="27" y="40" width="106" height="84" rx="28" fill="#ffffff" />
        <Eyes mood={mood} />
        <circle cx="42" cy="98" r="7" fill="#ffd0d6" opacity={mood === 'sleepy' || mood === 'waiting' ? 0.4 : 0.95} />
        <circle cx="118" cy="98" r="7" fill="#ffd0d6" opacity={mood === 'sleepy' || mood === 'waiting' ? 0.4 : 0.95} />
        <Mouth mood={mood} />
        {mood === 'sleepy' && <g fill="#4f46e5" fontWeight="800" fontFamily="inherit"><text className="ami-fl" x="118" y="40" fontSize="18">z</text><text className="ami-fl" style={{ animationDelay: '.9s' }} x="132" y="30" fontSize="13">z</text></g>}
        {mood === 'love' && <g fill="#ef4f5f"><path className="ami-fl" transform="translate(126 38) scale(.5)" d={HEART} /><path className="ami-fl" style={{ animationDelay: '.7s' }} transform="translate(30 36) scale(.4)" d={HEART} /></g>}
        {mood === 'waiting' && <g fill="#9aa0b4"><circle className="ami-fl" cx="130" cy="42" r="2.6" /><circle className="ami-fl" style={{ animationDelay: '.3s' }} cx="138" cy="42" r="2.6" /><circle className="ami-fl" style={{ animationDelay: '.6s' }} cx="146" cy="42" r="2.6" /></g>}
      </g>
    </svg>
  );
});

export default AmiFace;
