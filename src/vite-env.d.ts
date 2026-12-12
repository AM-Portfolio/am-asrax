/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_LANDING_CINEMATIC?: string;
  /** GA4 Measurement ID (G-XXXXXXXXXX). Empty = analytics fully disabled. */
  readonly VITE_ANALYTICS_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
