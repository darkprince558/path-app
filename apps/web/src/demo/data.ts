/**
 * Built-in content for the demo site (VITE_DEMO=1): real phone scans from Hack Western 13,
 * shipped as static files under public/demo, so the site needs no backend.
 * To add a map, put its compressed GLB in public/demo/maps and add an entry here
 * (see "Demo site" in apps/web/README.md).
 */

export interface DemoPlace {
  id: string;
  name: string;
  category: string;
  /** In the model's own coordinates, like places saved by the API. */
  position: { x: number; y: number; z: number };
}

export interface DemoMap {
  shareId: string;
  name: string;
  /** Served from public/. */
  file: string;
  updatedAt: string;
  places: DemoPlace[];
}

export interface DemoEvent {
  id: string;
  name: string;
  description: string;
  shareIds: string[];
}

export const DEMO_MAPS: DemoMap[] = [
  {
    shareId: "aceb-small",
    name: "ACEB, small section",
    file: "/demo/maps/aceb-small.glb",
    updatedAt: "2026-11-22T05:15:00Z",
    places: [],
  },
  {
    shareId: "aceb-large",
    name: "ACEB, large section",
    file: "/demo/maps/aceb-large.glb",
    updatedAt: "2026-11-22T06:14:00Z",
    places: [],
  },
];

export const DEMO_EVENTS: DemoEvent[] = [
  {
    id: "hack-western-13",
    name: "Hack Western 13",
    description: "Scans our team made with an iPhone during Hack Western 13 at Western University, November 2026.",
    shareIds: ["aceb-small", "aceb-large"],
  },
];

/** The map the landing page's buttons and QR codes open (one of DEMO_MAPS; a test checks). */
export const FEATURED_MAP = "aceb-small";
