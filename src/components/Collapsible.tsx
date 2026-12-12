import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

/** "Read more" disclosure. The text stays in the page (and in the crawlable HTML) but is folded away so pages read short. */
export default function Collapsible({ children, label = 'Read more', className = '' }: { children: ReactNode; label?: string; className?: string }) {
  return (
    <details className={`group mt-4 rounded-2xl border border-[#e6e8ee] bg-[#ffffff] ${className}`}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-5 text-sm font-semibold text-[#4f46e5] marker:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5] [&::-webkit-details-marker]:hidden">
        {label}
        <ChevronDown className="h-4 w-4 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
      </summary>
      <div className="space-y-4 px-5 pb-5 leading-7 text-[#3b4160]">{children}</div>
    </details>
  );
}
