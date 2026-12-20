/**
 * Demo build: `pnpm build:demo` (vite --mode demo). The site then answers its own /api
 * requests from src/demo/data.ts and hides sign-in, uploads and editing. The full app is
 * unchanged without it: Vite replaces this with `false` and drops the demo code.
 */
export const DEMO = import.meta.env.VITE_DEMO === "1";

/**
 * Development only: open /s/<shareId>?capture on the demo dev server to render that map's
 * card picture. It is kept on window.__demoThumbnail for saving to public/demo/thumbnails.
 */
export const demoCapture = () =>
  DEMO && import.meta.env.DEV && new URLSearchParams(window.location.search).has("capture");

/** Where a demo map's card picture lives. */
export const demoThumbnailPath = (shareId: string) => `/demo/thumbnails/${encodeURIComponent(shareId)}.jpg`;
