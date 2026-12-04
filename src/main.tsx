import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const seoStatic = document.getElementById('seo-static');
if (seoStatic) {
  seoStatic.hidden = true;
  seoStatic.setAttribute('aria-hidden', 'true');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
