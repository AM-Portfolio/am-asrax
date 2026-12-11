import { Link } from 'react-router-dom';
import { AtSign, Instagram, Linkedin, Send, Youtube } from 'lucide-react';
import type { ReactNode } from 'react';
import { SOCIALS } from '../lib/social';
import StoreBadges from './StoreBadges';
import { ANALYTICS_ENABLED } from '../lib/analytics';
import { OPEN_CONSENT_EVENT } from './ConsentBanner';

export const LINKEDIN_URL =
  'https://www.linkedin.com/company/asrax-technologies-private-limited/';

const SOCIAL_ICON: Record<string, ReactNode> = {
  linkedin: <Linkedin size={18} />,
  youtube: <Youtube size={18} />,
  instagram: <Instagram size={18} />,
  x: (
    <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden>
      <path d="M4 4l16 16M20 4L4 20" />
    </svg>
  ),
  threads: <AtSign size={18} />,
  telegram: <Send size={18} />,
};

export default function Footer() {
  return (
    <footer className="relative z-10 mt-auto border-t border-white/5 bg-navy-950/90 py-12 text-slate-400 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="group mb-4 flex items-center gap-2.5">
              <img
                src="/brand-a.webp"
                alt="ASRAX Logo"
                className="h-10 w-10 rounded-[10px] object-cover opacity-95 shadow-[0_0_20px_rgba(56,189,248,0.2)] transition-opacity group-hover:opacity-100"
                width={40}
                height={40}
                decoding="async"
              />
              <span className="font-display text-xl font-bold tracking-tight text-white transition-colors group-hover:text-electric-sky">
                ASRAX Technologies
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-slate-400/90">
              Building the next generation of Fintech applications. We empower businesses with
              secure, scalable, and innovative financial technology solutions.
            </p>
            <StoreBadges location="footer" className="mt-6" />
            <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-slate-500">Follow us</p>
            <ul className="mt-3 flex flex-wrap gap-3">
              {SOCIALS.map((so) => (
                <li key={so.id}>
                  <a
                    href={so.url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    aria-label={`ASRAX on ${so.label}`}
                    title={so.label}
                    className="grid h-10 w-10 place-items-center rounded-full border border-slate-800/80 bg-slate-900/40 text-slate-500 transition-all hover:-translate-y-0.5 hover:border-slate-700 hover:bg-slate-800/60 hover:text-electric-sky focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-sky motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  >
                    {SOCIAL_ICON[so.id]}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">Company</h3>
            <ul className="space-y-3">
              <li>
                <Link to="/about" className="text-sm text-slate-400 transition-colors hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/careers"
                  className="text-sm text-slate-400 transition-colors hover:text-white"
                >
                  Careers
                </Link>
              </li>
              <li>
                <Link
                  to="/features"
                  className="text-sm text-slate-400 transition-colors hover:text-white"
                >
                  Features
                </Link>
              </li>
              <li>
                <Link to="/#faq" className="text-sm text-slate-400 transition-colors hover:text-white">
                  FAQ
                </Link>
              </li>
              <li>
                <a
                  href="mailto:admin@asrax.in"
                  className="text-sm text-slate-400 transition-colors hover:text-white"
                >
                  admin@asrax.in
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">Legal</h3>
            <ul className="space-y-3">
              <li>
                <a href="/privacy-policy.html" className="text-sm text-slate-400 transition-colors hover:text-white">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/terms-of-service.html" className="text-sm text-slate-400 transition-colors hover:text-white">
                  Terms of Service
                </a>
              </li>
              {ANALYTICS_ENABLED && (
                <li>
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
                    className="text-sm text-slate-400 transition-colors hover:text-white"
                  >
                    Cookie preferences
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between border-t border-white/5 pt-8 md:flex-row">
          <p className="text-sm text-slate-500">
            &copy; {new Date().getFullYear()} ASRAX Technologies Private Limited. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
