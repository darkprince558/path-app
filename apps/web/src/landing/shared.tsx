import type { ReactNode } from "react";
import { DEMO } from "../demo/config";
import { FEATURED_MAP } from "../demo/data";

/** The landing page's main button: start mapping, or in the view-only demo, open a real scan. */
export const PRIMARY_ACTION = DEMO
  ? { to: `/s/${FEATURED_MAP}`, label: "Open a sample map" }
  : { to: "/maps/new", label: "Start mapping" };

/** Page width, centered. */
export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

/**
 * The map a visitor's phone opens from the landing page's QR codes. Set
 * VITE_DEMO_SHARE_URL to a hosted guest link (…/s/<shareId>) for the booth.
 * Without it, the code opens Community on this site, or the featured map on the demo site.
 */
export function demoUrl(): string {
  if (import.meta.env.VITE_DEMO_SHARE_URL) return import.meta.env.VITE_DEMO_SHARE_URL;
  return DEMO ? `${window.location.origin}/s/${FEATURED_MAP}` : `${window.location.origin}/community`;
}

export function isLocalhost(): boolean {
  return ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
}
