import { hdSrcSet } from '../lib/images';

/**
 * Real app screenshots in light device frames: a browser window for web and, when we have one,
 * a phone for mobile. Sample data only.
 */
export default function DeviceShots({ web, mobile, alt, eager = false }: { web: string; mobile?: string; alt: string; eager?: boolean }) {
  return (
    <div className="grid items-end gap-6 md:grid-cols-[minmax(0,1fr)_auto]">
      <figure className="overflow-hidden rounded-2xl border border-[#e6e8ee] bg-[#ffffff] shadow-[0_24px_60px_rgba(16,20,38,0.12)]">
        <div className="flex items-center gap-1.5 border-b border-[#eef0f4] bg-[#f7f8fb] px-4 py-2.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff6b6b]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#34d399]" />
          <span className="ml-3 rounded-md bg-[#eceef4] px-3 py-0.5 text-[0.7rem] font-medium text-[#6b7189]">Web</span>
        </div>
        <img src={web} srcSet={hdSrcSet(web)} alt={`${alt} (web)`} width={1280} height={632} loading={eager ? 'eager' : 'lazy'} decoding="async" className="h-auto w-full" />
      </figure>
      {mobile ? (
        <figure className="mx-auto hidden w-[190px] shrink-0 overflow-hidden rounded-[1.6rem] border-[3px] border-[#dfe2ec] bg-[#ffffff] shadow-[0_16px_40px_rgba(16,20,38,0.12)] sm:block md:w-[200px]">
          <img src={mobile} alt={`${alt} (mobile)`} width={390} height={850} loading="lazy" decoding="async" className="block h-auto w-full" />
        </figure>
      ) : null}
    </div>
  );
}

/** One real mobile screenshot in a slim light phone frame. Used where the desktop-style illustrations would be too small to read. */
export function PhoneShot({ src, alt, className = '', eager = false }: { src: string; alt: string; className?: string; eager?: boolean }) {
  return (
    <figure className={`mx-auto w-[210px] overflow-hidden rounded-[1.6rem] border-[3px] border-[#dfe2ec] bg-[#ffffff] shadow-[0_16px_40px_rgba(16,20,38,0.12)] ${className}`}>
      <img src={src} alt={alt} width={390} height={850} loading={eager ? 'eager' : 'lazy'} decoding="async" className="block h-auto w-full" />
    </figure>
  );
}
