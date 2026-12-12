import { STORE_LINKS } from '../landing/content/products';
import { track } from '../lib/analytics';

/**
 * Official Google Play and App Store badges (unmodified artwork in /public/badges).
 * The Google badge PNG carries its own clear space, which the negative margins cancel
 * so both badges line up at 40px visible height.
 */
export default function StoreBadges({ location, className = '' }: { location: string; className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-3 ${className}`}>
      <a
        href={STORE_LINKS.appStore}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track('store_click', { store: 'app_store', location })}
        className="inline-block rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-electric-sky"
      >
        <img src="/badges/app-store.svg" alt="Download on the App Store" width={120} height={40} loading="lazy" className="h-10 w-auto" />
      </a>
      <a
        href={STORE_LINKS.googlePlay}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track('store_click', { store: 'google_play', location })}
        className="inline-block rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-electric-sky"
      >
        <img src="/badges/google-play.png" alt="Get it on Google Play" width={646} height={250} loading="lazy" className="-mx-[10px] -my-[10px] h-[60px] w-auto" />
      </a>
    </div>
  );
}
