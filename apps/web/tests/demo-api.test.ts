// The view-only demo's built-in API (src/demo/api.ts): same shapes as the real API, read-only.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { demoResponse } from "../src/demo/api.ts";
import { DEMO_EVENTS, DEMO_MAPS, FEATURED_MAP } from "../src/demo/data.ts";

const get = async (path: string) => {
  const response = demoResponse("GET", path);
  return { status: response.status, body: await response.json() as Record<string, any> };
};

test("every demo map has its file in public/ and every event map exists", () => {
  for (const map of DEMO_MAPS) assert.ok(existsSync(new URL(`../public${map.file}`, import.meta.url)), map.file);
  const ids = new Set(DEMO_MAPS.map((map) => map.shareId));
  assert.ok(ids.has(FEATURED_MAP));
  for (const event of DEMO_EVENTS) for (const id of event.shareIds) assert.ok(ids.has(id), `${event.id} → ${id}`);
});

test("lists public maps and opens one like the real share API", async () => {
  const list = await get("/api/scans/public");
  assert.equal(list.status, 200);
  assert.deepEqual(list.body.scans.map((s: { shareId: string }) => s.shareId), DEMO_MAPS.map((m) => m.shareId));

  const share = await get(`/api/shares/${FEATURED_MAP}`);
  assert.equal(share.status, 200);
  assert.equal(share.body.format, "glb");
  assert.equal(share.body.transform.length, 16);
  assert.match(share.body.assetPath, /^\/demo\/maps\/.+\.glb$/);
  assert.deepEqual((await get(`/api/shares/${FEATURED_MAP}/places`)).body, { places: [] });
  assert.deepEqual((await get(`/api/shares/${FEATURED_MAP}/cues`)).body, { cues: [] });
  assert.equal((await get("/api/shares/nope")).status, 404);
});

test("opens the event signed out, as a public event", async () => {
  const event = await get(`/api/events/${DEMO_EVENTS[0]!.id}`);
  assert.equal(event.status, 200);
  assert.equal(event.body.role, null);
  assert.equal(event.body.maps.length, DEMO_EVENTS[0]!.shareIds.length);
  assert.equal((await get("/api/events/nope")).status, 404);
});

test("is signed out and refuses every change", async () => {
  assert.equal((await get("/api/users/me")).status, 401);
  for (const method of ["POST", "PATCH", "PUT", "DELETE"]) {
    assert.equal(demoResponse(method, "/api/scans").status, 403, method);
  }
  assert.equal((await get("/api/scans/mine")).status, 404);
});
