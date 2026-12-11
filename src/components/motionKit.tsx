import { useEffect, useRef, type ReactNode } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'motion/react';

/** One easing curve and short durations for the whole site (calm, Groww-like). */
export const EASE = [0.22, 1, 0.36, 1] as const;

/** Fades and lifts children into view once. No movement when the visitor prefers reduced motion. */
export function Reveal({ children, delay = 0, y = 24, className = '' }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.55, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Container that staggers its `StaggerItem` children as it scrolls into view. */
export function Stagger({ children, className = '', gap = 0.07 }: { children: ReactNode; className?: string; gap?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : 'hidden'}
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = '' }: { children: ReactNode; className?: string; key?: string }) {
  return (
    <motion.div
      className={className}
      variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } }}
    >
      {children}
    </motion.div>
  );
}

/** Counts up to `to` when scrolled into view. Shows the final number straight away for reduced motion. */
export function CountUp({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!inView || !ref.current || reduce) return;
    const el = ref.current;
    const controls = animate(0, to, { duration: 1.2, ease: EASE, onUpdate: (v) => { el.textContent = `${Math.round(v)}${suffix}`; } });
    return () => controls.stop();
  }, [inView, to, suffix, reduce]);
  return <span ref={ref}>{`${to}${suffix}`}</span>;
}

/** Gently bobbing wrapper for floating hero chips. Static for reduced motion. */
export function Float({ children, className = '', delay = 0, amount = 8 }: { children: ReactNode; className?: string; delay?: number; amount?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      animate={reduce ? undefined : { y: [0, -amount, 0] }}
      transition={{ duration: 4.5, ease: 'easeInOut', repeat: Infinity, delay }}
    >
      {children}
    </motion.div>
  );
}
