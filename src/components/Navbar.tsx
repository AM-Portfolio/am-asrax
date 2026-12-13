import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { APP_URL } from '../landing/content/products';
import { track } from '../lib/analytics';
import { SHOWCASE_FEATURES, featurePath, hasOwnPage } from '../landing/content/featureShowcase';
import { CONTENT_NAV } from '../content/embedded';

const FEATURE_PAGE_PATHS = new Set(SHOWCASE_FEATURES.filter((f) => hasOwnPage(f.id)).map((f) => featurePath(f.id)));

interface NavbarProps {
  variant?: 'default' | 'landing';
}

const links: { name: string; path: string }[] = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Features', path: '/features' },
  ...(CONTENT_NAV ? [{ name: 'Blog', path: '/blog' }, { name: 'News', path: '/news' }] : []),
  { name: 'Careers', path: '/careers' },
];

export default function Navbar({ variant = 'default' }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';
  // Transparent over the dark hero only at the very top; solid themed bar once scrolled
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const floating = variant === 'landing' || isHome; // fixed so the hero doesn't shift
  // The home hero is light now, so the bar is always the themed solid bar (no dark overlay).
  const overlay = false as boolean;

  return (
    <nav
      className={`${
        floating ? 'fixed inset-x-0 top-0' : 'sticky top-0'
      } z-50 border-b transition-all duration-300 ${
        overlay ? 'theme-dark' : ''
      } ${
        overlay
          ? 'border-transparent bg-gradient-to-b from-navy-950/80 to-transparent text-white shadow-none'
          : 'border-white/5 bg-navy-950/90 text-white shadow-lg shadow-navy-950/20 backdrop-blur-xl'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 justify-between">
          <div className="flex items-center">
            <Link to="/" className="group flex items-center gap-2.5" onClick={() => setIsOpen(false)}>
              <motion.div
                whileHover={{ scale: 1.05 }}
                transition={{ type: 'spring', stiffness: 400, damping: 14 }}
              >
                <img
                  src="/brand-a.webp"
                  alt="ASRAX"
                  className="h-10 w-10 rounded-[10px] object-cover shadow-[0_0_28px_rgba(56,189,248,0.35)]"
                  width={40}
                  height={40}
                  decoding="async"
                />
              </motion.div>
              <span className="font-display text-xl font-bold tracking-tight text-white transition-colors group-hover:text-electric-sky">
                ASRAX
              </span>
            </Link>
          </div>

          <div className="hidden items-center space-x-6 md:flex">
            {links.map((link) => {
              const isActive = location.pathname === link.path || (link.path === '/features' && FEATURE_PAGE_PATHS.has(location.pathname.replace(/\/$/, '')));
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`relative rounded px-1.5 py-1 text-sm font-medium transition-all duration-200 hover:text-electric-sky ${
                    isActive
                      ? 'font-semibold text-electric-sky'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <motion.div
                      layoutId="navbar-indicator"
                      className="absolute -bottom-[17px] left-1.5 right-1.5 h-0.5 rounded-full bg-electric-sky"
                      initial={false}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}

            <a
              href={APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('cta_click', { cta: 'login', location: 'navbar' })}
              className="rounded-full bg-electric-sky px-4.5 py-1.5 text-xs font-bold text-on-accent shadow-[0_0_20px_rgba(56,189,248,0.25)] transition-all duration-200 hover:bg-soft-cyan"
            >
              Login
            </a>
            <a
              href="mailto:admin@asrax.in"
              onClick={() => track('cta_click', { cta: 'contact', location: 'navbar' })}
              className="rounded-full border border-electric-sky/40 bg-electric-sky/15 px-4.5 py-1.5 text-xs font-semibold text-white transition-all duration-200 hover:bg-electric-sky/25"
            >
              Contact Us
            </a>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <a
              href={APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('cta_click', { cta: 'login', location: 'navbar_mobile' })}
              className="rounded-full bg-electric-sky px-4 py-1.5 text-xs font-bold text-on-accent"
            >
              Login
            </a>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="rounded-lg border border-slate-800/80 bg-slate-900/40 p-2 text-slate-300 transition-all hover:bg-slate-800/60 hover:text-white focus:outline-none"
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="border-b border-slate-900/50 bg-navy-950/95 text-white backdrop-blur-xl md:hidden"
        >
          <div className="space-y-1 px-2 pb-3 pt-2 sm:px-3">
            {links.map((link) => {
              const isActive = location.pathname === link.path || (link.path === '/features' && FEATURE_PAGE_PATHS.has(location.pathname.replace(/\/$/, '')));
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`block rounded-lg px-3 py-2 text-base font-medium transition-all ${
                    isActive
                      ? 'bg-electric-sky/10 font-semibold text-electric-sky'
                      : 'text-slate-300 hover:bg-slate-900/40 hover:text-white'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
            <a
              href={APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-lg px-3 py-2 text-base font-semibold text-electric-sky transition-all hover:bg-electric-sky/10"
            >
              Login
            </a>
            <a
              href="mailto:admin@asrax.in"
              className="block rounded-lg px-3 py-2 text-base font-medium text-slate-300 transition-all hover:bg-slate-900/40 hover:text-white"
            >
              Contact Us
            </a>
          </div>
        </motion.div>
      )}
    </nav>
  );
}
