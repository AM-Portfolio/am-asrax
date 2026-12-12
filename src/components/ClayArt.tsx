/** Decorative inline SVG art for the light "clay" features page. All aria-hidden; no information is carried by it. */

/** Friendly 3D blob mascot built from gradients (no external image). */
export function ClayMascot({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden focusable="false">
      <defs>
        <radialGradient id="cm-body" cx="35%" cy="28%" r="80%">
          <stop offset="0" stopColor="#d9fff3" />
          <stop offset="0.55" stopColor="#7fe3c4" />
          <stop offset="1" stopColor="#3fb99a" />
        </radialGradient>
        <radialGradient id="cm-base" cx="50%" cy="40%" r="70%">
          <stop offset="0" stopColor="#e9d9ff" />
          <stop offset="1" stopColor="#b79cf2" />
        </radialGradient>
        <filter id="cm-soft" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#6d4fd1" floodOpacity="0.28" />
        </filter>
      </defs>
      <ellipse cx="80" cy="140" rx="52" ry="12" fill="#b79cf2" opacity="0.35" />
      <rect x="30" y="112" width="100" height="30" rx="15" fill="url(#cm-base)" filter="url(#cm-soft)" />
      <g filter="url(#cm-soft)">
        <path d="M80 18c-27 0-46 20-46 48 0 24 14 46 46 46s46-22 46-46c0-28-19-48-46-48z" fill="url(#cm-body)" />
        <path d="M58 16c-6-10-4-14 2-13 6 1 9 8 8 14zM102 16c6-10 4-14-2-13-6 1-9 8-8 14z" fill="#5ccfae" />
      </g>
      <ellipse cx="62" cy="40" rx="14" ry="8" fill="#ffffff" opacity="0.45" transform="rotate(-25 62 40)" />
      <circle cx="64" cy="70" r="7" fill="#2a2150" />
      <circle cx="96" cy="70" r="7" fill="#2a2150" />
      <circle cx="66.5" cy="67.5" r="2.4" fill="#fff" />
      <circle cx="98.5" cy="67.5" r="2.4" fill="#fff" />
      <path d="M68 86c6 7 18 7 24 0" fill="none" stroke="#2a2150" strokeWidth="4" strokeLinecap="round" />
      <circle cx="52" cy="82" r="6" fill="#ff9db8" opacity="0.6" />
      <circle cx="108" cy="82" r="6" fill="#ff9db8" opacity="0.6" />
      <path d="M80 100c-5-5-10-1-6 4l6 6 6-6c4-5-1-9-6-4z" fill="#8b5cf6" opacity="0.9" transform="translate(0 -2) scale(0.9) translate(8 4)" />
    </svg>
  );
}

export function Sparkle({ className = '', color = '#8b5cf6' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
      <path d="M12 1c1 6 5 10 11 11-6 1-10 5-11 11-1-6-5-10-11-11C7 11 11 7 12 1z" fill={color} />
    </svg>
  );
}

/** Soft background blob. */
export function Blob({ className = '', from = '#d9d4ff', to = '#f9d8e6' }: { className?: string; from?: string; to?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden focusable="false">
      <defs>
        <linearGradient id={`b-${from.slice(1)}${to.slice(1)}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <path d="M45 30c30-26 82-22 112 6 28 27 32 74 8 106-25 33-78 44-114 20C14 134 6 88 20 58c5-11 14-20 25-28z" fill={`url(#b-${from.slice(1)}${to.slice(1)})`} />
    </svg>
  );
}

/** Pulsing "live" dot. */
export function LiveDot({ color = '#10b981' }: { color?: string }) {
  return (
    <span className="relative inline-flex h-2.5 w-2.5" aria-hidden>
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 motion-reduce:animate-none" style={{ background: color }} />
      <span className="relative inline-flex h-2.5 w-2.5 rounded-full" style={{ background: color }} />
    </span>
  );
}
