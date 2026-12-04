import { Suspense, lazy } from 'react';
import PageSeo from '../components/PageSeo';

const LandingExperience = lazy(() => import('../landing/LandingExperience'));

function LandingFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-navy-950 text-slate-400">
      <p className="text-sm tracking-wide">Loading ASRAX…</p>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <PageSeo
        path="/"
        title="ASRAX — Financial intelligence. Just ask."
        description="ASRAX is a financial intelligence workspace — portfolio, market, trade journal, and AI chat in one calm place. Finance, understood. Just ask."
      />
      <Suspense fallback={<LandingFallback />}>
        <LandingExperience />
      </Suspense>
    </>
  );
}
