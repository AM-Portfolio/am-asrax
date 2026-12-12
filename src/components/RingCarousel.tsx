import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import FeatureArt from './FeatureArt';
import { SHOWCASE_FEATURES, featurePath, featureSummary } from '../landing/content/featureShowcase';

/**
 * White, motion-only 3D ring of feature cards. No WebGL, no extra library.
 * Drag, click a side card, use the arrows or the keyboard. Pauses on hover and respects reduced motion.
 */
const N = SHOWCASE_FEATURES.length;
const STEP = 360 / N;
const EASE = [0.22, 1, 0.36, 1] as const;

function useSize() {
  const [w, setW] = useState(1200);
  useEffect(() => {
    const on = () => setW(window.innerWidth);
    on();
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  // card width and ring radius so neighbours sit side by side without touching
  const cardW = w < 640 ? 300 : w < 1024 ? 440 : w < 1440 ? 540 : 620;
  const radius = Math.round((cardW * 1.1) / 2 / Math.tan(Math.PI / N));
  return { cardW, radius, phone: w < 640 };
}

export default function RingCarousel() {
  const reduce = useReducedMotion();
  const { cardW, radius, phone } = useSize();
  const [active, setActive] = useState(0); // unbounded so the ring never spins backwards
  const [paused, setPaused] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const idx = ((active % N) + N) % N;

  useEffect(() => {
    if (reduce || paused) return;
    const t = window.setInterval(() => setActive((a) => a + 1), 4200);
    return () => window.clearInterval(t);
  }, [reduce, paused]);

  const go = (d: number) => setActive((a) => a + d);
  const artH = phone ? 230 : Math.round(cardW * (200 / 440));
  const cardH = artH + (cardW > 400 ? 92 : 78);

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Feature carousel"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="select-none rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-[#4f46e5]"
    >
      <motion.div
        onPanEnd={(_, info) => { if (info.offset.x < -40) go(1); else if (info.offset.x > 40) go(-1); }}
        style={{ perspective: 2600, touchAction: 'pan-y', height: cardH + (phone ? 36 : 80) }}
        className="relative cursor-grab overflow-hidden active:cursor-grabbing"
      >
        <motion.div
          className={`absolute left-1/2 ${phone ? 'top-3' : 'top-10'}`}
          style={{ transformStyle: 'preserve-3d', width: 0, height: cardH, z: -radius }}
          animate={{ rotateY: -active * STEP }}
          transition={reduce ? { duration: 0 } : { duration: 0.9, ease: EASE }}
        >
          {SHOWCASE_FEATURES.map((f, i) => {
            const dist = Math.min(Math.abs(i - idx), N - Math.abs(i - idx));
            const isActive = dist === 0;
            return (
              <div
                key={f.id}
                aria-hidden={!isActive}
                style={{
                  position: 'absolute',
                  left: -cardW / 2,
                  width: cardW,
                  height: cardH,
                  transform: `rotateY(${i * STEP}deg) translateZ(${radius}px)`,
                  backfaceVisibility: 'hidden',
                  opacity: isActive ? 1 : dist === 1 ? 0.55 : dist === 2 ? 0.25 : 0,
                  transition: 'opacity .6s',
                }}
              >
                <Link
                  to={featurePath(f.id)}
                  tabIndex={isActive ? 0 : -1}
                  onClick={(e) => {
                    if (!isActive) {
                      e.preventDefault();
                      const diff = ((i - idx + N + N / 2) % N) - N / 2;
                      go(diff);
                    }
                  }}
                  className={`flex h-full flex-col overflow-hidden rounded-2xl border bg-[#ffffff] transition-shadow duration-300 ${isActive ? 'border-[#c7c3fb] shadow-[0_22px_50px_rgba(79,70,229,0.18)]' : 'border-[#e6e8ee] shadow-[0_10px_26px_rgba(16,20,38,0.08)]'}`}
                >
                  <div className="relative w-full overflow-hidden border-b border-[#eef0f4] bg-[#f7f8fc]" style={{ height: artH }}>
                    {phone && f.imageMobile ? (
                      <img src={f.imageMobile} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-top" />
                    ) : (
                      <FeatureArt id={f.id} label={`${f.name}: illustration`} />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-center px-5">
                    <p className="font-display text-lg font-bold text-[#101426] sm:text-xl">{f.name}</p>
                    <p className="mt-1 line-clamp-1 text-sm text-[#5a6078]">{featureSummary(f)}</p>
                  </div>
                </Link>
              </div>
            );
          })}
        </motion.div>
      </motion.div>

      <div className="mt-2 flex items-center justify-center gap-4 sm:mt-4">
        <button type="button" onClick={() => go(-1)} aria-label="Previous feature" className="grid h-11 w-11 place-items-center rounded-full border border-[#e6e8ee] bg-[#ffffff] text-[#101426] transition hover:border-[#4f46e5] hover:text-[#4f46e5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4f46e5]">
          <ArrowLeft className="h-5 w-5" aria-hidden />
        </button>
        <div className="flex items-center gap-1.5" aria-hidden>
          {SHOWCASE_FEATURES.map((f, i) => (
            <span key={f.id} className={`h-1.5 rounded-full transition-all duration-300 ${i === idx ? 'w-6 bg-[#4f46e5]' : 'w-1.5 bg-[#d5d8e4]'}`} />
          ))}
        </div>
        <button type="button" onClick={() => go(1)} aria-label="Next feature" className="grid h-11 w-11 place-items-center rounded-full border border-[#e6e8ee] bg-[#ffffff] text-[#101426] transition hover:border-[#4f46e5] hover:text-[#4f46e5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4f46e5]">
          <ArrowRight className="h-5 w-5" aria-hidden />
        </button>
      </div>
      <p className="sr-only" aria-live="polite">{SHOWCASE_FEATURES[idx].name}</p>
    </div>
  );
}
