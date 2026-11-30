import test from "node:test";
import assert from "node:assert/strict";
import {
  accept,
  metrics,
  sections,
  gpx,
  seconds,
} from "../src/domain/model.ts";
const point = (t, lon, seg = 0) => ({ lat: 0, lon, t, seg, acc: 4, alt: 100 });
test("reject drift, low quality, jumps and old fixes", () => {
  const a = point(1000, 0);
  for (const p of [
    point(2000, 0.000001),
    point(2000, 1),
    { ...a, acc: 75 },
    point(500, 0.0001),
  ])
    assert.equal(accept(p, a, "Walking"), false);
  assert.ok(accept(point(11000, 0.0001), a, "Walking"));
});
test("pause and GPS gaps never add distance", () => {
  const m = metrics([
    point(0, 0),
    point(10000, 0.0001),
    point(20000, 1, 1),
    point(120000, 2, 1),
  ]);
  assert.ok(m.distance > 11 && m.distance < 12);
  assert.equal(m.moving, 10);
  assert.equal(m.max, m.avg);
});
test("privacy clip prevents endpoints reappearing in GPX", () => {
  const points = [0, 0.001, 0.003, 0.005, 0.008, 0.009].map((x, i) =>
    point(i * 10000, x),
  );
  const groups = sections(points, true);
  assert.deepEqual(
    groups.flat().map((p) => p.lon),
    [0.003, 0.005],
  );
  const xml = gpx({ name: "A & B" }, groups);
  assert.match(xml, /A &amp; B/);
  assert.doesNotMatch(xml, /lon="0"/);
  assert.equal(sections(points.slice(0, 2), true).length, 0);
});
test("paused clock freezes", () => {
  assert.equal(seconds({ state: "paused", elapsed: 9000, since: 1 }, 50000), 9);
});

test("gradual ascent accumulates while small altitude noise and gaps do not", () => {
  const route = (altitudes) => altitudes.map((alt, i) => ({...point(i * 10000, i * 0.0001), alt}));
  assert.equal(metrics(route([100,101,102,103,104,105,106])).gain, 6);
  assert.equal(metrics(route([100,101,100,99,100,101])).gain, 0);
  assert.equal(metrics(route([100,null,110,111,112])).gain, 2);
  const gap = route([100,120]);
  gap[1].seg = 1;
  assert.equal(metrics(gap).gain, 0);
});
