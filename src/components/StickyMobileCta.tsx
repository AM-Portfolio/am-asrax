import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { APP_URL } from '../landing/content/products';
import { track } from '../lib/analytics';

/** Phone-only bottom bar on the home page, shown once the visitor scrolls past the first screen. */
export default function StickyMobileCta() {
  const { pathname } = useLocation();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 1.2);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (pathname !== '/' || !show) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-navy-950/95 px-4 py-3 backdrop-blur-xl md:hidden">
      <a
        href={APP_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track('cta_click', { cta: 'get_started', location: 'sticky_mobile' })}
        className="block rounded-full bg-electric-sky py-3 text-center text-sm font-bold text-on-accent"
      >
        Get started free
      </a>
    </div>
  );
}
