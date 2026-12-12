import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initAnalytics } from './lib/analytics';

// The prerendered #seo-static block exists for crawlers/no-JS; React replaces it entirely.
// Removing it (rather than hiding) leaves a single <h1> in the live DOM.
document.getElementById('seo-static')?.remove();
// React renders its own FAQPage JSON-LD; drop the prerendered copy to avoid duplicates
document.getElementById('seo-faq-jsonld')?.remove();

initAnalytics();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
