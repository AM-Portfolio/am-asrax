import express from 'express';
import { serverError, siteRules, staticSite } from './site';

export interface AppOptions {
  /** The built site (Vite output plus prerendered pages). */
  distDir: string;
  /** Sends X-Robots-Tag: noindex on every response (non-production). */
  noindex: boolean;
  /** Blog, news and content API routes; mounted before the static catch-all. */
  content?: express.RequestHandler;
}

export function createApp({ distDir, noindex, content }: AppOptions): express.Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(siteRules(noindex));
  if (content) app.use(content);
  app.use(staticSite(distDir));
  app.use(serverError);
  return app;
}
