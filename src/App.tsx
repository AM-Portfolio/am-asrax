import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { Fragment, useEffect } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import About from './pages/About';
import Features from './pages/Features';
import FeaturePage from './pages/FeaturePage';
import { SHOWCASE_FEATURES, featurePath, hasOwnPage } from './landing/content/featureShowcase';
import Careers from './pages/Careers';
import Subscription from './pages/Subscription';
import Download from './pages/Download';
import AmInvestment from './pages/AmInvestment';
import IntentPage from './pages/IntentPage';
import { P0_INTENTS } from './landing/content/intentPages';
import NotFound from './pages/NotFound';
import GuidePage from './pages/GuidePage';
import { ThemeProvider } from './lib/theme';
import { pageViewParams, track } from './lib/analytics';
import ConsentBanner from './components/ConsentBanner';
import StickyMobileCta from './components/StickyMobileCta';
import AmiCompanion from './components/AmiCompanion';
import GlobalMotion from './components/GlobalMotion';
import ListPage from './content/ListPage';
import ArticlePage from './content/ArticlePage';

const SECTION_PATHS = new Set(['about', 'features', 'careers']);

/** Client-side navigations keep the old scroll position. Open every new page at the top, or at its hash target. */
function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    const id = hash.replace('#', '');
    if (id) {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

/** Legacy `/#about` bookmarks → `/about` (and same for features/careers). */
function HashToPathRedirect() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const hash = location.hash.replace('#', '').toLowerCase();
    if (!hash) return;
    // Old /features#smart-baskets links → /smart-baskets
    if (location.pathname.replace(/\/$/, '') === '/features' && SHOWCASE_FEATURES.some((f) => f.id === hash)) {
      navigate(featurePath(hash), { replace: true });
      return;
    }
    if (!SECTION_PATHS.has(hash)) return;
    navigate(`/${hash}`, { replace: true });
  }, [location.hash, location.pathname, navigate]);

  return null;
}

function AppContent() {
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    track('page_view', pageViewParams(location.pathname, location.search));
  }, [location.pathname, location.search]);

  return (
    <div className="flex min-h-screen flex-col bg-navy-950 font-sans text-slate-100">
      <Navbar variant={isHome ? 'landing' : 'default'} />
      <ScrollToTop />
      <HashToPathRedirect />
      <ConsentBanner />
      <StickyMobileCta />
      <GlobalMotion />
      <AmiCompanion />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/features" element={<Features />} />
          {SHOWCASE_FEATURES.filter((f) => hasOwnPage(f.id)).map((f) => (
            <Fragment key={f.id}>
              <Route path={featurePath(f.id)} element={<FeaturePage feature={f} />} />
            </Fragment>
          ))}
          <Route path="/blog" element={<ListPage section="blog" />} />
          <Route path="/blog/:slug" element={<ArticlePage section="blog" />} />
          <Route path="/news" element={<ListPage section="news" />} />
          <Route path="/news/:slug" element={<ArticlePage section="news" />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/subscription" element={<Subscription />} />
          <Route path="/download" element={<Download />} />
          <Route path="/am-investment" element={<AmInvestment />} />
          {P0_INTENTS.map((page) => (
            <Fragment key={page.path}>
              <Route path={page.path} element={<IntentPage page={page} />} />
            </Fragment>
          ))}
          <Route path="/portfolio-tracker-app-guide" element={<GuidePage />} />
          <Route path="/pricing" element={<NavigateToSubscription />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}

function NavigateToSubscription() {
  const navigate = useNavigate();
  useEffect(() => { navigate('/subscription', { replace: true }); }, [navigate]);
  return null;
}

export default function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <Router>
          <AppContent />
        </Router>
      </ThemeProvider>
    </HelmetProvider>
  );
}
