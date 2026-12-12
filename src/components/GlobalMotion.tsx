import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';

const CSS = `
.rv-pre{opacity:0;transform:translateY(22px)}
.rv-pre.rv-go{opacity:1;transform:none;transition:opacity .6s cubic-bezier(.22,1,.36,1),transform .6s cubic-bezier(.22,1,.36,1);transition-delay:var(--rv-d,0ms)}
`;

/** Pages that already animate themselves with the motion kit. */
const SELF_ANIMATED = new Set(['/', '/features']);

/**
 * Site-wide motion: a thin scroll-progress bar, and a calm reveal for content blocks on pages that do not animate
 * themselves. Blocks already on screen are left alone (no flash), and nothing moves for reduced-motion visitors.
 */
export default function GlobalMotion() {
  const reduce = useReducedMotion();
  const { pathname } = useLocation();
  const { scrollYProgress } = useScroll();
  const width = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });

  useEffect(() => {
    if (reduce || SELF_ANIMATED.has(pathname)) return;
    let io: IntersectionObserver | undefined;
    const t = window.setTimeout(() => {
      io = new IntersectionObserver((entries) => {
        for (const en of entries) if (en.isIntersecting) { en.target.classList.add('rv-go'); io!.unobserve(en.target); }
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
      const vh = window.innerHeight;
      const targets = document.querySelectorAll<HTMLElement>('main section > div, main section [class*="grid"] > *');
      targets.forEach((el, i) => {
        if (el.getBoundingClientRect().top < vh) return; // already visible: never hide
        el.classList.add('rv-pre');
        el.style.setProperty('--rv-d', `${(i % 4) * 70}ms`);
        io!.observe(el);
      });
    }, 350);
    return () => { window.clearTimeout(t); io?.disconnect(); };
  }, [pathname, reduce]);

  return (
    <>
      <style>{CSS}</style>
      {!reduce && <motion.div aria-hidden style={{ scaleX: width }} className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px] origin-left bg-[#4f46e5]" />}
    </>
  );
}
