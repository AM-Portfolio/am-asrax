import FeatureArt, { FA_CSS } from './FeatureArt';
import { LiveDot } from './ClayArt';

/** Injects the shared keyframes once per page that shows FeatureArt. */
export function FeatureArtStyles() {
  return <style>{FA_CSS}</style>;
}

/** Browser-style frame around an animated scene; tilts at rest and levels out when the parent `.group` is hovered/focused. Decorative only. */
export default function ArtFrame({ id, label, className = '' }: { id: string; label: string; tilt?: boolean; className?: string }) {
  return (
    <div className={className}>
      <div className="overflow-hidden rounded-2xl border border-[#e6e8ee] bg-[#ffffff] shadow-[0_1px_2px_rgba(16,20,38,0.04),0_18px_44px_rgba(16,20,38,0.10)]">
        <div className="flex items-center gap-1.5 border-b border-[#eef0f4] bg-[#ffffff] px-4 py-2.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-[#e3e5eb]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#e3e5eb]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#e3e5eb]" />
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-[#f1f3f7] px-2.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-wide text-[#5a6078]">
            <LiveDot /> Sample data
          </span>
        </div>
        <div className="aspect-[440/200] bg-[#ffffff]">
          <FeatureArt id={id} label={label} />
        </div>
      </div>
    </div>
  );
}
