import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { SOCIALS } from '../lib/social';
import StoreBadges from './StoreBadges';
import { ANALYTICS_ENABLED } from '../lib/analytics';
import { OPEN_CONSENT_EVENT } from './ConsentBanner';
import { CONTENT_NAV } from '../content/embedded';

export const LINKEDIN_URL =
  'https://www.linkedin.com/company/asrax-technologies-private-limited/';

const COLUMNS: { title: string; links: { label: string; to: string; external?: boolean }[] }[] = [
  {
    title: 'Product',
    links: [
      { label: 'AM Investment', to: '/am-investment' },
      { label: 'Features', to: '/features' },
      { label: 'Plans', to: '/subscription' },
      { label: 'Download', to: '/download' },
    ],
  },
  {
    title: 'Guides',
    links: [
      { label: 'Portfolio tracker', to: '/portfolio-tracker' },
      { label: 'Paper trading', to: '/paper-trading' },
      { label: 'Trade journal', to: '/trade-journal' },
      { label: 'Market dashboard', to: '/stock-market' },
      { label: 'Stock analysis', to: '/stock-analysis' },
      { label: 'Watchlist', to: '/watchlist' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', to: '/about' },
      ...(CONTENT_NAV ? [{ label: 'Blog', to: '/blog' }, { label: 'News', to: '/news' }] : []),
      { label: 'Careers', to: '/careers' },
      { label: 'FAQ', to: '/#faq' },
      { label: 'Contact', to: 'mailto:admin@asrax.in', external: true },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', to: '/privacy-policy.html', external: true },
      { label: 'Terms of Service', to: '/terms-of-service.html', external: true },
    ],
  },
];

const linkClass = 'text-sm text-[#5a6078] transition-colors hover:text-[#101426] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5]';

const SOCIAL_MARK: Record<string, ReactNode> = {
  linkedin: (
    <svg viewBox="0 0 24 24" width={16} height={16} aria-hidden>
      <rect width="24" height="24" rx="4" fill="#0A66C2" />
      <path fill="#fff" d="M7.1 9.2H4.8V19h2.3V9.2zM6 4.8a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7zM19.2 19h-2.3v-5.1c0-1.4-.5-2.3-1.7-2.3-1 0-1.5.6-1.8 1.3-.1.2-.1.6-.1.9V19h-2.3s0-8.6 0-9.8h2.3v1.4c.4-.7 1.3-1.6 3-1.6 2.2 0 3.9 1.4 3.9 4.5V19z" />
    </svg>
  ),
  youtube: (
    <svg viewBox="0 0 24 24" width={16} height={16} aria-hidden>
      <rect width="24" height="24" rx="6" fill="#FF0000" />
      <path fill="#fff" d="M10 8.2v7.6L16.4 12 10 8.2z" />
    </svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" width={16} height={16} aria-hidden>
      <rect width="24" height="24" rx="6" fill="#E4405F" />
      <rect x="6.2" y="6.2" width="11.6" height="11.6" rx="3.4" fill="none" stroke="#fff" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="2.7" fill="none" stroke="#fff" strokeWidth="1.6" />
      <circle cx="16.3" cy="7.7" r="0.9" fill="#fff" />
    </svg>
  ),
  x: (
    <svg viewBox="0 0 24 24" width={16} height={16} aria-hidden>
      <rect width="24" height="24" rx="4" fill="#101426" />
      <path fill="#fff" d="M6.2 6.2h3.1l2.5 3.5 2.9-3.5H17l-4.1 4.8 4.4 6.8h-3.1l-2.8-4-3.2 4H5.8l4.4-5.2L6.2 6.2z" />
    </svg>
  ),
  threads: (
    <svg viewBox="0 0 24 24" width={16} height={16} aria-hidden>
      <rect width="24" height="24" rx="4" fill="#101426" />
      <path fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" d="M15.6 9.2c-.5-1.4-1.8-2.2-3.5-2.2-2.6 0-4.3 1.9-4.3 5s1.7 5 4.3 5c1.8 0 3.2-.9 3.6-2.4.3-1.2-.4-2.2-1.8-2.5-1.6-.3-2.7.4-2.7 1.6 0 1 .8 1.6 1.9 1.6" />
    </svg>
  ),
  telegram: (
    <svg viewBox="0 0 24 24" width={16} height={16} aria-hidden>
      <circle cx="12" cy="12" r="12" fill="#26A5E4" />
      <path fill="#fff" d="M6.4 11.7 16.8 7.6c.5-.2.9.1.7.8l-1.8 8.4c-.1.6-.5.7-1 .4l-2.8-2.1-1.4 1.3c-.2.2-.3.3-.6.3l.2-2.9 5.3-4.8c.2-.2 0-.3-.3-.1l-6.6 4.1-2.8-.9c-.6-.2-.6-.6.1-.8z" />
    </svg>
  ),
};

export default function Footer() {
  return (
    <footer className="relative z-10 mt-auto border-t border-[#e6e8ee] bg-[#ffffff] pb-28 pt-12 text-[#5a6078] md:pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[minmax(16rem,1.3fr)_repeat(4,minmax(0,1fr))] lg:gap-8">
          <div className="col-span-2 lg:col-span-1">
            <Link to="/" className="group inline-flex items-center gap-2.5">
              <img
                src="/brand-a.webp"
                alt="ASRAX Logo"
                className="h-9 w-9 rounded-[10px] object-cover"
                width={36}
                height={36}
                decoding="async"
              />
              <span className="font-display text-lg font-bold tracking-tight text-[#101426] transition-colors group-hover:text-[#4f46e5]">
                ASRAX
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-[#5a6078]">
              Portfolio, market, trades and journal in one place. Informational tools, not investment advice.
            </p>
            <StoreBadges location="footer" className="mt-5" />
            <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2">
              {SOCIALS.map((so) => (
                <li key={so.id}>
                  <a
                    href={so.url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    aria-label={`ASRAX on ${so.label}`}
                    className={`${linkClass} inline-flex items-center gap-1.5`}
                  >
                    {SOCIAL_MARK[so.id]}
                    {so.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4f46e5]">{col.title}</h2>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((item) => (
                  <li key={item.label}>
                    {item.external ? (
                      <a href={item.to} className={linkClass}>{item.label}</a>
                    ) : (
                      <Link to={item.to} className={linkClass}>{item.label}</Link>
                    )}
                  </li>
                ))}
                {col.title === 'Legal' && ANALYTICS_ENABLED && (
                  <li>
                    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))} className={linkClass}>
                      Cookie preferences
                    </button>
                  </li>
                )}
              </ul>
            </nav>
          ))}
        </div>

        <p className="mt-10 border-t border-[#e6e8ee] pt-6 text-sm text-[#5a6078]">
          &copy; {new Date().getFullYear()} ASRAX Technologies Private Limited. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
