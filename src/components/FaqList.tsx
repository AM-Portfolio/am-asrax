import { Plus } from 'lucide-react';

export default function FaqList({ faqs }: { faqs: { question: string; answer: string }[] }) {
  return (
    <div className="space-y-3">
      {faqs.map((faq) => (
        <details key={faq.question} className="group rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition open:border-electric-sky/40">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
            <span>{faq.question}</span>
            <Plus size={18} aria-hidden="true" className="shrink-0 text-electric-sky transition-transform group-open:rotate-45" />
          </summary>
          <p className="mt-3 leading-7 text-slate-300">{faq.answer}</p>
        </details>
      ))}
    </div>
  );
}
