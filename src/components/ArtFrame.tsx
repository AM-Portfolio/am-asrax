import FeatureArt, { FA_CSS } from './FeatureArt';
import { LiveDot } from './ClayArt';

/** Injects the shared keyframes once per page that shows FeatureArt. */
export function FeatureArtStyles() {
  return <style>{FA_CSS}</style>;
}

/** Browser-style frame around an animated scene; tilts at rest and levels out when the parent `.group` is hovered/focused. Decorative only. */
export default function ArtFrame({ id, label, tilt = true, className = '' }: { id: string; label: string; tilt?: boolean; className?: string }) {
  return (
    <div className={`[perspective:1100px] ${className}`}>
      <div
        className={`overflow-hidden rounded-2xl border-[3px] border-[#ffffff] bg-[#ffffff] shadow-[10px_14px_34px_rgba(60,40,140,0.22)] duration-300 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none ${tilt ? '[transform:rotateY(-7deg)_rotateX(3deg)] group-hover:[transform:rotateY(0)_rotateX(0)] group-focus-within:[transform:rotateY(0)_rotateX(0)] motion-reduce:[transform:none]' : ''}`}
      >
        <div className="flex items-center gap-1.5 border-b border-[#eceaf6] bg-[#faf9ff] px-3 py-2" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff8fa8]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#ffd166]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#5fdcb4]" />
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-[#dcf6ee] px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-wide text-[#0b7a5e]">
            <LiveDot /> Sample data
          </span>
        </div>
        <div className="aspect-[440/200] bg-[#faf9ff]">
          <FeatureArt id={id} label={label} />
        </div>
      </div>
    </div>
  );
}
