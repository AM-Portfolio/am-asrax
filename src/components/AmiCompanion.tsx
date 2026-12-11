import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, BellOff, Bell, Compass, X } from 'lucide-react';
import AmiFace, { type Mood } from './AmiFace';
import { SHOWCASE_FEATURES, featurePath, featureSummary } from '../landing/content/featureShowcase';
import { P0_INTENTS } from '../landing/content/intentPages';

type Tip = { text: string; to?: string; cta?: string; offerTour?: boolean; step?: { i: number; n: number } };

const MUTE_KEY = 'asrax-ami-muted';

/** Explanations keyed by internal link target. Built from the shared content so Ami never contradicts the pages. */
const LINK_TIPS: Record<string, Tip> = (() => {
  const m: Record<string, Tip> = {
    '/features': { text: 'All ten tools in one place, grouped by what you want to do.', to: '/features', cta: 'See features' },
    '/about': { text: 'Who is behind ASRAX and what we are building.', to: '/about', cta: 'About ASRAX' },
    '/careers': { text: 'Open roles and how we work at ASRAX.', to: '/careers', cta: 'See careers' },
    '/subscription': { text: 'Plans for AM Investment. A Free plan is available.', to: '/subscription', cta: 'See plans' },
    '/download': { text: 'Get the Android and iPhone apps, or use it on the web.', to: '/download', cta: 'Download' },
    '/am-investment': { text: 'AM Investment is our portfolio, market and journal workspace.', to: '/am-investment', cta: 'Learn more' },
    '/portfolio-tracker-app-guide': { text: 'A plain guide to choosing and setting up a portfolio tracker.', to: '/portfolio-tracker-app-guide', cta: 'Read the guide' },
  };
  for (const f of SHOWCASE_FEATURES) m[featurePath(f.id)] = { text: `${f.name}. ${featureSummary(f)}`, to: featurePath(f.id), cta: `Open ${f.name}` };
  for (const p of P0_INTENTS) m[p.path] = { text: `${p.h1}. ${p.lead.split('. ')[0].replace(/\.$/, '')}.`, to: p.path, cta: 'Read more' };
  return m;
})();

const ROUTE_GREETING: Record<string, string> = {
  '/': "Hi, I'm Ami, the ASRAX guide! Want a 30-second tour of everything here? Or just scroll and hover, and I'll explain as you go.",
  '/features': 'These are all ten tools. Hover over a card and I will explain it.',
  '/about': 'This page is about who builds ASRAX.',
  '/careers': 'Curious about working here? Scroll to see how we work.',
  '/subscription': 'Here are the plans. The Free plan is a good place to start.',
  '/download': 'Pick your device. Web, Android and iPhone are covered.',
  '/am-investment': 'This is AM Investment, the app behind everything on this site.',
};

/** What Ami says about a section: its own tag, else its heading plus the first real paragraph. */
function sectionText(el: HTMLElement): string {
  const custom = el.getAttribute('data-ami-section');
  if (custom) return custom;
  const h = el.querySelector('h1, h2, h3')?.textContent?.trim();
  const p = Array.from(el.querySelectorAll('p')).map((x) => x.textContent?.trim() ?? '').find((t) => t.length >= 40);
  return h ? clip(p ? `${h}. ${p}` : h) : '';
}

const clip = (s: string, n = 150) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

/** Types text out quickly; shows it at once for reduced motion. */
function Typed({ text, reduce }: { text: string; reduce: boolean }) {
  const [n, setN] = useState(reduce ? text.length : 0);
  useEffect(() => {
    if (reduce) { setN(text.length); return; }
    setN(0);
    const id = setInterval(() => setN((v) => { if (v >= text.length) { clearInterval(id); return v; } return v + 2; }), 16);
    return () => clearInterval(id);
  }, [text, reduce]);
  return <>{text.slice(0, n)}</>;
}

const NAV_H = 76;

type Box = { x: number; y: number; w: number; h: number };
type Layout = { side: 'left' | 'right'; v: 'top' | 'bottom' };

const overlap = (a: Box, b: Box) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/** Boxes of everything a visitor reads or clicks that is currently on screen. Ami keeps out of these. */
function contentBoxes(): Box[] {
  const vw = window.innerWidth, vh = window.innerHeight;
  const out: Box[] = [];
  document.querySelectorAll('main h1, main h2, main h3, main h4, main p, main li, main a, main button, main img, main svg, main input, main summary, main label, footer a').forEach((el) => {
    if (el.closest('[data-ami-ui]')) return;
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return;
    out.push({ x: r.left, y: r.top, w: r.width, h: r.height });
  });
  return out;
}

/**
 * Picks where Ami (and her bubble) sit: the free spot nearest `pref` that covers the least content and stays on screen.
 * `fixed` keeps her where she is and only chooses the bubble side. `random` picks among the best few so wandering varies.
 */
function planSpot(o: { vw: number; vh: number; S: number; BW: number; bubbleH: number; withBubble: boolean; small: boolean; pref: { x: number; y: number }; boxes: Box[]; random?: boolean; fixed?: { x: number; y: number } }): { x: number; y: number } & Layout {
  const { vw, vh, S, BW, bubbleH, withBubble, small, pref, boxes } = o;
  const xs: number[] = [], ys: number[] = [];
  if (o.fixed) { xs.push(o.fixed.x); ys.push(o.fixed.y); } else {
    for (let x = 8; x <= vw - S - 8; x += 64) xs.push(x);
    xs.push(vw - S - 8);
    for (let y = NAV_H; y <= vh - S - 56; y += 56) ys.push(y);
    ys.push(vh - S - 56);
  }
  const reserve: Box[] = small && withBubble ? [{ x: 8, y: vh - 96 - bubbleH, w: vw - 16, h: bubbleH }] : [];
  const scored: { sc: number; x: number; y: number; side: 'left' | 'right'; v: 'top' | 'bottom' }[] = [];
  for (const x of xs) for (const y of ys) {
    const ami: Box = { x, y, w: S, h: S + 44 };
    let sc = 0;
    for (const b of boxes) sc += overlap(ami, b) * 3;
    for (const b of reserve) sc += overlap(ami, b) * 6;
    sc += Math.hypot(x + S / 2 - pref.x, y + S / 2 - pref.y) * 12;
    let best: { c: number; side: 'left' | 'right'; v: 'top' | 'bottom' } = { c: 0, side: 'right', v: 'top' };
    if (withBubble && !small) {
      best.c = Infinity;
      for (const side of ['right', 'left'] as const) for (const v of ['top', 'bottom'] as const) {
        const bx = side === 'right' ? x + S + 12 : x - 12 - BW;
        const by = v === 'top' ? y : y + S - bubbleH;
        const bb: Box = { x: bx, y: by, w: BW, h: bubbleH };
        let c = (bb.w * bb.h - overlap(bb, { x: 0, y: 0, w: vw, h: vh })) * 8; // off screen
        for (const b of boxes) c += overlap(bb, b);
        if (c < best.c) best = { c, side, v };
      }
    }
    scored.push({ sc: sc + best.c, x, y, side: best.side, v: best.v });
  }
  scored.sort((a, b) => a.sc - b.sc);
  const pick = o.random ? scored[Math.floor(Math.random() * Math.min(5, scored.length))] : scored[0];
  return { x: pick.x, y: pick.y, side: pick.side, v: pick.v };
}

const bubbleHeight = (t: Tip | null) => (t ? 70 + Math.ceil(t.text.length / 36) * 24 + (t.offerTour || t.step || t.to ? 52 : 0) : 0);
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/**
 * Ami, the roaming site guide. She floats anywhere on screen, flies beside whatever she is explaining, wanders when
 * idle, looks at the pointer, can be dragged, and shows moods (happy, excited, surprised, thinking, waiting, sleepy,
 * love). Text comes from site content; nothing here is advice. Can be muted (she then sleeps); the choice is remembered.
 * Reduced motion: she stays in the bottom-right corner and does not wander or animate.
 */
export default function AmiCompanion() {
  const reduce = !!useReducedMotion();
  const { pathname } = useLocation();
  const [tip, setTip] = useState<Tip | null>(null);
  const [muted, setMuted] = useState(() => { try { return localStorage.getItem(MUTE_KEY) === '1'; } catch { return false; } });
  const mutedRef = useRef(muted);
  const last = useRef({ at: 0, text: '' });
  const hideTimer = useRef<number>();
  const seen = useRef(new Set<Element>());
  const tour = useRef<{ els: HTMLElement[]; i: number } | null>(null);
  const [touring, setTouring] = useState(false);

  const [vp, setVp] = useState(() => (typeof window === 'undefined' ? { w: 1200, h: 800 } : { w: window.innerWidth, h: window.innerHeight }));
  const small = vp.w < 640;
  const S = small ? 68 : 116; // face size in px (smaller on phones so she never crowds the page)
  const home = useCallback(() => ({ x: small ? Math.round(vp.w - S * 0.86) : vp.w - S - 16, y: vp.h - S - (small ? 110 : 70) }), [vp.w, vp.h, S, small]);
  const [layout, setLayout] = useState<Layout>({ side: 'left', v: 'bottom' });
  const tipRef = useRef<Tip | null>(null);
  const [pos, setPos] = useState(() => (typeof window === 'undefined' ? { x: 0, y: 0 } : (window.innerWidth < 640 ? { x: Math.round(window.innerWidth - 68 * 0.86), y: window.innerHeight - 68 - 110 } : { x: window.innerWidth - 132, y: window.innerHeight - 186 })));
  const posRef = useRef(pos);
  const [mood, setMood] = useState<Mood>(muted ? 'sleepy' : 'neutral');
  const moodTimer = useRef<number>();
  const [dragging, setDragging] = useState(false);
  const quietUntil = useRef(0); // no wandering until this time
  const scrolled = useRef(false); // phones: stay quiet until the visitor scrolls
  const wrapRef = useRef<HTMLDivElement>(null);
  const edge = useRef<'right' | 'left'>('right'); // phones: which screen edge she peeks in from
  const face = useRef<HTMLDivElement>(null);

  const clampPos = useCallback((x: number, y: number) => ({
    x: Math.round(Math.max(8, Math.min(vp.w - S - 8, x))),
    y: Math.round(Math.max(NAV_H, Math.min(vp.h - S - 56, y))),
  }), [vp.w, vp.h, S]);

  const feel = useCallback((m: Mood, ms = 0) => {
    window.clearTimeout(moodTimer.current);
    setMood(m);
    if (ms) moodTimer.current = window.setTimeout(() => setMood(mutedRef.current ? 'sleepy' : 'neutral'), ms);
  }, []);

  // Viewport size.
  useEffect(() => {
    const f = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  useEffect(() => { setPos((p) => clampPos(p.x, p.y)); }, [clampPos]);

  /** Choose a free spot near `pref` (viewport px) and fly there. With `t`, the bubble is kept clear of content too. */
  const plan = useCallback((pref: { x: number; y: number }, t: Tip | null, o: { random?: boolean; fixed?: { x: number; y: number } } = {}) => {
    if (reduce) return;
    // Phones: she peeks in from the screen edge and slides up and down level with whatever she is talking about.
    // Her note appears at the top, so it never covers the text she points at.
    if (small) {
      if (o.random && Math.random() < 0.35) edge.current = edge.current === 'right' ? 'left' : 'right';
      const top = NAV_H + (t ? 128 : 20), bot = vp.h - S - 118;
      const y = t ? Math.round(Math.min(vp.h - S - 110, NAV_H + 8 + (wrapRef.current?.offsetHeight ?? 100) + 10)) : Math.round(Math.max(top, Math.min(Math.max(top, bot), pref.y - S / 2)));
      setPos({ x: Math.round(edge.current === 'right' ? vp.w - S * 0.86 : -S * 0.14), y });
      if (t) setLayout({ side: 'left', v: 'top' });
      return;
    }
    const r = planSpot({ vw: vp.w, vh: vp.h, S, BW: Math.min(320, vp.w - 24), bubbleH: bubbleHeight(t), withBubble: !!t, small, pref, boxes: contentBoxes(), ...o });
    setPos({ x: r.x, y: r.y });
    if (t) setLayout({ side: r.side, v: r.v }); // keep the last bubble layout when there is no bubble
  }, [reduce, vp.w, vp.h, S, small, home]);

  /** Fly near `el`: beside a heading (scroll/tour) or above a hovered card. */
  const flyNear = useCallback((el: Element | null | undefined, kind: 'beside' | 'above', t: Tip | null) => {
    if (reduce || !el) return;
    const r = el.getBoundingClientRect();
    plan(kind === 'beside' ? { x: r.left + Math.min(r.width, 620) + 18 + S / 2, y: r.top + r.height / 2 } : { x: r.right - S * 0.2, y: r.top - S * 0.4 }, t);
  }, [reduce, plan, S]);

  const say = useCallback((next: Tip, kind: 'hover' | 'scroll' | 'greet' | 'tour', at?: Element | null) => {
    if (mutedRef.current && kind !== 'tour') return;
    if (kind !== 'tour' && tour.current) return; // the tour owns the bubble
    if (next.text === last.current.text && kind !== 'tour') return;
    const gap = Date.now() - last.current.at;
    if (kind === 'scroll' && gap < 4000) return;
    if (kind === 'hover' && gap < 900) return;
    last.current = { at: Date.now(), text: next.text };
    tipRef.current = next;
    flyNear(at, kind === 'hover' ? 'above' : 'beside', next);
    setTip(next);
    quietUntil.current = Date.now() + 12000;
    feel(kind === 'hover' ? 'surprised' : kind === 'tour' ? 'excited' : kind === 'scroll' ? 'thinking' : 'happy', kind === 'tour' ? 0 : 1400);
    if (kind === 'hover') window.setTimeout(() => feel('happy', 5000), 500);
    window.clearTimeout(hideTimer.current);
    if (kind !== 'tour') hideTimer.current = window.setTimeout(() => setTip(null), next.offerTour ? 16000 : 9000);
  }, [flyNear, feel]);

  const endTour = (msg?: string) => {
    tour.current = null; setTouring(false);
    last.current = { at: Date.now(), text: msg ?? '' };
    feel('love', 2200);
    if (msg) { setTip({ text: msg }); window.clearTimeout(hideTimer.current); hideTimer.current = window.setTimeout(() => setTip(null), 9000); } else setTip(null);
  };

  const goTo = useCallback((i: number) => {
    const t = tour.current;
    if (!t) return;
    if (i >= t.els.length) { endTour('That is the tour. Hover over anything to hear more, or open AM Investment to try it.'); return; }
    t.i = i;
    const el = t.els[i];
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    // Let the scroll settle, then fly to the section's heading.
    const heading = el.querySelector('h1, h2, h3') ?? el;
    say({ text: sectionText(el), step: { i: i + 1, n: t.els.length } }, 'tour', null);
    window.setTimeout(() => flyNear(heading, 'beside', tipRef.current), reduce ? 0 : 650);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce, say, flyNear]);

  const startTour = () => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('main section[aria-labelledby]')).filter((e) => e.offsetHeight > 120 && sectionText(e));
    if (!els.length) return;
    tour.current = { els, i: 0 }; setTouring(true);
    goTo(0);
  };

  const toggleMute = () => {
    const v = !muted;
    setMuted(v); mutedRef.current = v;
    try { localStorage.setItem(MUTE_KEY, v ? '1' : '0'); } catch { /* storage blocked */ }
    window.clearTimeout(hideTimer.current);
    if (v) { setTip(null); feel('sleepy'); setPos(home()); }
    else { feel('happy', 2000); last.current = { at: 0, text: '' }; say({ text: 'Tips are on. Hover or scroll and I will explain things.' }, 'greet'); }
  };

  // Phones: remember that the visitor has started scrolling (she stays quiet before that).
  useEffect(() => {
    scrolled.current = window.scrollY > 80;
    if (!small) return;
    const f = () => { if (window.scrollY > 80) scrolled.current = true; };
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, [small, pathname]);

  // Greeting per page, once per session.
  useEffect(() => {
    seen.current = new Set();
    tour.current = null; setTouring(false);
    last.current = { at: 0, text: '' };
    setTip(null);
    const key = `asrax-ami-greeted:${pathname}`;
    let text = ROUTE_GREETING[pathname];
    const link = LINK_TIPS[pathname];
    if (!text && link) text = `${link.text}`;
    if (!text) return;
    try { if (sessionStorage.getItem(key)) return; if (!small) sessionStorage.setItem(key, '1'); } catch { /* ignore */ }
    const greet = () => {
      try { sessionStorage.setItem(key, '1'); } catch { /* ignore */ }
      // Greet from the middle of the screen so she is noticed, then she settles beside the content.
      if (small && pathname === '/') text = 'Hi, I am Ami! Want a quick tour?';
      const first: Tip = { text, offerTour: pathname === '/' };
      tipRef.current = first;
      plan({ x: vp.w * 0.6, y: vp.h * 0.55 }, first);
      say({ text, offerTour: pathname === '/' }, 'greet');
    };
    if (small) {
      // Phones: nothing pops up over the page on load. She speaks once the visitor starts scrolling.
      let done = false;
      const onScroll = () => {
        if (window.scrollY < 80) return;
        if (done) return; done = true;
        window.removeEventListener('scroll', onScroll);
        window.setTimeout(greet, 350);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }
    const t = window.setTimeout(greet, 1400);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, say]);

  // Hover / keyboard focus on anything Ami knows about.
  useEffect(() => {
    let timer: number | undefined;
    let hit: Element | null = null;
    const find = (target: EventTarget | null): Tip | null => {
      const el = (target as Element | null)?.closest?.('[data-ami], a[href]');
      if (!el || el.closest('[data-ami-ui]')) return null;
      hit = el;
      const custom = el.getAttribute('data-ami');
      if (custom) return { text: custom, to: el.getAttribute('data-ami-to') ?? undefined, cta: el.getAttribute('data-ami-cta') ?? undefined };
      const href = el.getAttribute('href') ?? '';
      if (!href.startsWith('/')) return null;
      return LINK_TIPS[href.split('#')[0].replace(/\/$/, '') || '/'] ?? null;
    };
    const on = (e: Event) => {
      const t = find(e.target);
      window.clearTimeout(timer);
      const at = hit; if (t) timer = window.setTimeout(() => say(t, 'hover', at), 260);
    };
    const off = () => window.clearTimeout(timer);
    document.addEventListener('mouseover', on);
    document.addEventListener('focusin', on);
    document.addEventListener('mouseout', off);
    return () => { document.removeEventListener('mouseover', on); document.removeEventListener('focusin', on); document.removeEventListener('mouseout', off); window.clearTimeout(timer); };
  }, [say]);

  // Narrate sections as they cross the middle of the viewport (once each).
  useEffect(() => {
    let io: IntersectionObserver | undefined;
    const t = window.setTimeout(() => {
      io = new IntersectionObserver((entries) => {
        for (const en of entries) {
          if (!en.isIntersecting || seen.current.has(en.target)) continue;
          if (small && !scrolled.current) continue; // phones: wait for the first scroll
          seen.current.add(en.target);
          const el = en.target as HTMLElement;
          const text = sectionText(el);
          if (text) say({ text }, 'scroll', el.querySelector('h1, h2, h3') ?? el);
        }
      }, { rootMargin: '-42% 0px -42% 0px', threshold: 0 });
      document.querySelectorAll('main section[aria-labelledby], main section[data-ami-section]').forEach((s) => io!.observe(s));
    }, 900);
    return () => { window.clearTimeout(t); io?.disconnect(); };
  }, [pathname, say]);

  // Eyes follow the pointer (CSS variables, no re-render).
  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = face.current; if (!el) return;
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / 240, dy = (e.clientY - (r.top + r.height / 2)) / 240;
        const m = Math.max(1, Math.hypot(dx, dy));
        el.style.setProperty('--lx', String(dx / m)); el.style.setProperty('--ly', String(dy / m));
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, [reduce]);

  // Idle: wait, then nap; wake up surprised on activity. While calm, wander to a random spot now and then.
  useEffect(() => {
    if (muted) return;
    let t1: number, t2: number;
    const arm = () => {
      window.clearTimeout(t1); window.clearTimeout(t2);
      t1 = window.setTimeout(() => { if (!tour.current) feel('waiting'); }, 9000);
      t2 = window.setTimeout(() => { if (!tour.current) feel('sleepy'); }, 26000);
    };
    const wake = () => {
      setMood((m) => { if (m === 'waiting' || m === 'sleepy') { window.setTimeout(() => feel('happy', 2500), 700); return 'surprised'; } return m; });
      arm();
    };
    arm();
    const ev = ['pointermove', 'keydown', 'scroll', 'touchstart'] as const;
    ev.forEach((e) => window.addEventListener(e, wake, { passive: true }));
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); ev.forEach((e) => window.removeEventListener(e, wake)); };
  }, [muted, feel]);

  useEffect(() => {
    if (reduce || muted) return;
    let id: number;
    const hop = () => {
      if (!tip && !tour.current && !dragging && Date.now() > quietUntil.current) {
        plan({ x: rnd(60, vp.w - 60), y: rnd(NAV_H + 60, vp.h - 100) }, null, { random: true });
        if (small) feel(Math.random() < 0.5 ? 'excited' : 'happy', 1800);
        if (Math.random() < 0.5) feel('happy', 2500);
      }
      id = window.setTimeout(hop, small ? rnd(4500, 7500) : rnd(6500, 11000));
    };
    id = window.setTimeout(hop, rnd(5000, 8000));
    return () => window.clearTimeout(id);
  }, [reduce, muted, small, tip, dragging, plan, vp.w, vp.h, feel]);

  // Phones: keep her right under her note (tail pointing at her), not off at the heading.
  useEffect(() => {
    if (!small || !tip || reduce) return;
    const id = window.requestAnimationFrame(() => {
      const h = wrapRef.current?.offsetHeight ?? 110;
      const y = Math.min(vp.h - S - 110, NAV_H + 8 + h + 10);
      setPos({ x: Math.round(edge.current === 'right' ? vp.w - S * 0.86 : -S * 0.14), y });
    });
    return () => window.cancelAnimationFrame(id);
  }, [small, tip, reduce, vp.w, vp.h, S]);

  useEffect(() => { posRef.current = pos; tipRef.current = tip ?? tipRef.current; }, [pos, tip]);

  // When scrolling stops, step out of the way of whatever scrolled underneath her.
  useEffect(() => {
    if (reduce) return;
    let t: number;
    const done = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => {
        if (dragging) return;
        const cur = posRef.current;
        plan({ x: cur.x + S / 2, y: cur.y + S / 2 }, tip ? tipRef.current : null);
      }, 650);
    };
    window.addEventListener('scroll', done, { passive: true });
    return () => { window.removeEventListener('scroll', done); window.clearTimeout(t); };
  }, [reduce, dragging, plan, tip, S]);

  useEffect(() => () => { window.clearTimeout(hideTimer.current); window.clearTimeout(moodTimer.current); }, []);

  const at = reduce ? home() : pos;
  const BTN = 'inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5]';
  const BW = Math.min(320, vp.w - 24);
  const roomRight = vp.w - (at.x + S) - 12, roomLeft = at.x - 12;
  // Safety net: never let the bubble leave the screen, whatever the stored layout says.
  const side: 'left' | 'right' = layout.side === 'right' ? (roomRight >= BW || roomRight >= roomLeft ? 'right' : 'left') : (roomLeft >= BW || roomLeft >= roomRight ? 'left' : 'right');
  const low = layout.v === 'bottom';

  const bubble = tip && (
    <motion.div
      key={tip.text}
      role="status"
      aria-live="polite"
      data-ami-ui
      initial={reduce ? false : small ? { opacity: 0, y: -28 } : { opacity: 0, scale: 0.92 }}
      animate={small ? { opacity: 1, y: 0 } : { opacity: 1, scale: 1 }}
      exit={reduce ? undefined : small ? { opacity: 0, y: -20 } : { opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className={`pointer-events-auto relative border border-[#e6e8ee] bg-[#ffffff] text-left shadow-[0_24px_60px_rgba(16,20,38,0.22)] ${small ? 'w-full rounded-2xl p-3 pr-10' : 'rounded-3xl p-4 pr-10'}`}
      style={small ? undefined : { width: BW }}
    >
      {small && <span aria-hidden className="absolute -bottom-[7px] h-3.5 w-3.5 rotate-45 border-b border-r border-[#e6e8ee] bg-[#ffffff]" style={edge.current === 'right' ? { right: 22 } : { left: 22 }} />}
      <button type="button" onClick={() => (touring ? endTour() : setTip(null))} aria-label={touring ? 'End tour' : 'Dismiss tip'} className="absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full text-[#7c8194] hover:bg-[#f1f3f7] hover:text-[#101426] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4f46e5]">
        <X className="h-4 w-4" aria-hidden />
      </button>
      <p className="text-xs font-bold uppercase tracking-wider text-[#4f46e5]">{tip.step ? `Ami · tour ${tip.step.i} of ${tip.step.n}` : 'Ami says'}</p>
      <p className={`mt-1 text-[#171a2b] ${small && !tip.step ? 'line-clamp-3 text-sm leading-5' : 'text-[0.95rem] leading-6'}`}><Typed text={tip.text} reduce={reduce} /></p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {tip.offerTour && <button type="button" onClick={startTour} className={`${BTN} bg-[#4f46e5] text-[#ffffff] hover:bg-[#4338ca]`}><Compass className="h-4 w-4" aria-hidden /> Show me around</button>}
        {tip.step && <button type="button" onClick={() => goTo((tour.current?.i ?? 0) + 1)} className={`${BTN} bg-[#4f46e5] text-[#ffffff] hover:bg-[#4338ca]`}>{tip.step.i === tip.step.n ? 'Finish' : 'Next'} <ArrowRight className="h-4 w-4" aria-hidden /></button>}
        {tip.to && <Link to={tip.to} className={`${BTN} bg-[#eeedff] text-[#4338ca] hover:bg-[#e2e0ff]`}>{tip.cta ?? 'Open'} <ArrowRight className="h-4 w-4" aria-hidden /></Link>}
      </div>
    </motion.div>
  );

  return (
    <>
      {/* Phones: after you scroll, her note slides down from just under the header, then goes away. */}
      {small && <div ref={wrapRef} className="pointer-events-none fixed inset-x-3 z-30" style={{ top: NAV_H + 8 }}><AnimatePresence>{bubble}</AnimatePresence></div>}

      <motion.div
        data-ami-ui
        className="pointer-events-none fixed left-0 top-0 z-30"
        style={{ width: S, height: S }}
        initial={false}
        animate={{ x: at.x, y: at.y }}
        transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 38, damping: 11, mass: 1.1 }}
        drag={!reduce}
        dragMomentum={false}
        dragConstraints={{ left: -at.x + 8, right: vp.w - S - at.x - 8, top: -at.y + NAV_H, bottom: vp.h - S - at.y - 8 }}
        onDragStart={() => { setDragging(true); feel('surprised'); }}
        onDragEnd={(_, info) => { setDragging(false); { const np = clampPos(pos.x + info.offset.x, pos.y + info.offset.y); setPos(np); plan({ x: np.x, y: np.y }, tipRef.current, { fixed: np }); } quietUntil.current = Date.now() + 20000; feel('happy', 2500); }}
      >
        {/* Bubble beside her on larger screens */}
        {!small && (
          <div className={`absolute ${low ? 'bottom-0' : 'top-0'} ${side === 'right' ? 'left-full pl-3' : 'right-full pr-3'}`}>
            <AnimatePresence>{bubble}</AnimatePresence>
          </div>
        )}

        <div ref={face} className="pointer-events-auto relative h-full w-full cursor-grab active:cursor-grabbing">
          <motion.button
            type="button"
            onTap={() => { feel('love', 2000); if (!tip) say({ text: LINK_TIPS[pathname]?.text ?? ROUTE_GREETING[pathname] ?? 'Hover over a link or scroll and I will explain what you are looking at.', offerTour: true }, 'greet'); else setTip(null); }}
            whileHover={reduce ? undefined : { scale: 1.08 }}
            aria-label="Ami, the ASRAX guide. Press for a tip about this page. You can drag her anywhere."
            className="block h-full w-full rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5]"
          >
            <span className="pointer-events-none absolute inset-x-3 bottom-0 h-3 rounded-full bg-[#101426]/10 blur-[3px]" aria-hidden />
            <AmiFace mood={mood} className="relative h-full w-full drop-shadow-[0_10px_16px_rgba(16,20,38,0.25)]" />
          </motion.button>
          {/* Controls travel with her */}
          <div className={small ? 'absolute top-full mt-1 flex gap-1.5' : 'absolute -bottom-10 left-1/2 flex -translate-x-1/2 gap-2'} style={small ? (edge.current === 'right' ? { right: S * 0.14 } : { left: S * 0.14 }) : undefined}>
            <button type="button" onClick={toggleMute} aria-pressed={muted} aria-label={muted ? 'Turn Ami tips on' : 'Turn Ami tips off'} title={muted ? 'Turn Ami tips on' : 'Turn Ami tips off'} className="grid h-9 w-9 place-items-center rounded-full border border-[#e6e8ee] bg-[#ffffff] text-[#5a6078] shadow-[0_4px_12px_rgba(16,20,38,0.16)] hover:text-[#4f46e5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4f46e5]">
              {muted ? <BellOff className="h-4 w-4" aria-hidden /> : <Bell className="h-4 w-4" aria-hidden />}
            </button>
            {!muted && <button type="button" onClick={startTour} aria-label="Start the quick tour" title="Quick tour" className="grid h-9 w-9 place-items-center rounded-full border border-[#e6e8ee] bg-[#ffffff] text-[#5a6078] shadow-[0_4px_12px_rgba(16,20,38,0.16)] hover:text-[#4f46e5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4f46e5]"><Compass className="h-4 w-4" aria-hidden /></button>}
          </div>
        </div>
      </motion.div>
    </>
  );
}
