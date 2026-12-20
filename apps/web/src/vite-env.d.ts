/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Guest link (…/s/<shareId>) that the landing page's QR codes open on a phone. */
  readonly VITE_DEMO_SHARE_URL?: string;
  /** "1" builds the view-only demo site with built-in maps (src/demo). */
  readonly VITE_DEMO?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
