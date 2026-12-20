import { DEMO_EVENTS, DEMO_MAPS, type DemoMap } from "./data.ts";

/*
 * Answers the website's /api requests in the browser from demo data, in the same shapes as
 * the Next.js API (services/api/README.md), so pages work unchanged. Signed out, read-only:
 * anything that would change data gets 403. Map files are ordinary static files.
 */

const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const READ_ONLY = "This is a view-only demo of Not 404.";

const json = (body: unknown, status = 200) =>
  new Response(status === 204 ? null : JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
const error = (status: number, code: string, message: string) => json({ error: { code, message } }, status);

const mapById = (shareId: string) => DEMO_MAPS.find((map) => map.shareId === shareId);

function summary(map: DemoMap) {
  return { shareId: map.shareId, sharePath: `/s/${map.shareId}`, name: map.name, updatedAt: map.updatedAt };
}

function eventDetail(id: string) {
  const event = DEMO_EVENTS.find((entry) => entry.id === id);
  if (!event) return null;
  const maps = event.shareIds.map(mapById).filter((map): map is DemoMap => map !== undefined);
  return {
    event: { id: event.id, name: event.name, description: event.description, ownerId: "demo" },
    role: null,
    maps: maps.map((map) => ({ ...summary(map), visibility: "public" })),
  };
}

/** The demo API's answer to one request. Paths it doesn't know get 404. Exported for tests. */
export function demoResponse(method: string, pathname: string): Response {
  if (method !== "GET" && method !== "HEAD") return error(403, "DEMO_READ_ONLY", READ_ONLY);

  if (pathname === "/api/users/me") return error(401, "UNAUTHENTICATED", "Signed out in the demo.");
  if (pathname === "/api/scans/public") return json({ scans: DEMO_MAPS.map(summary) });
  if (pathname === "/api/events/mine") {
    return json({
      events: DEMO_EVENTS.map((event) => ({
        id: event.id, name: event.name, description: event.description,
        // The demo's Events page shows only the map count.
        role: "member", mapCount: event.shareIds.length, memberCount: 0,
      })),
    });
  }

  const share = /^\/api\/shares\/([^/]+)(?:\/(places|cues|thumbnail))?$/.exec(pathname);
  if (share) {
    const map = mapById(decodeURIComponent(share[1]!));
    if (!map) return error(404, "NOT_FOUND", "No such map in the demo.");
    if (share[2] === "places") return json({ places: map.places });
    if (share[2] === "cues") return json({ cues: [] });
    if (share[2] === "thumbnail") return error(404, "NOT_FOUND", "No picture.");
    return json({
      shareId: map.shareId, scanId: map.shareId, format: "glb", assetPath: map.file, name: map.name,
      // As saved for these uploads: no alignment and no calibration claims, so routes are
      // labelled approximate, exactly as on the live site.
      transform: IDENTITY,
      metadata: {},
    });
  }

  const event = /^\/api\/events\/([^/]+)$/.exec(pathname);
  if (event) {
    const detail = eventDetail(decodeURIComponent(event[1]!));
    return detail ? json(detail) : error(404, "NOT_FOUND", "No such event in the demo.");
  }

  return error(404, "NOT_FOUND", READ_ONLY);
}

/** Routes same-origin /api and /auth requests to demoResponse. Everything else is untouched. */
export function installDemoApi() {
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = input instanceof Request ? input : null;
    const url = new URL(request ? request.url : String(input), window.location.href);
    const handled = url.origin === window.location.origin
      && (url.pathname.startsWith("/api/") || url.pathname.startsWith("/auth/"));
    if (!handled) return realFetch(input, init);
    if (init?.signal?.aborted || request?.signal.aborted) throw new DOMException("Aborted", "AbortError");
    const method = (init?.method ?? request?.method ?? "GET").toUpperCase();
    return demoResponse(method, url.pathname);
  };
}
