import type { Fix } from "../domain/model";
export type RouteProps = { groups: Fix[][]; live?: Fix };
export function lines(groups: Fix[][]): GeoJSON.MultiLineString {
  return {
    type: "MultiLineString",
    coordinates: groups
      .filter((g) => g.length > 1)
      .map((g) => g.map((p) => [p.lon, p.lat])),
  };
}
export function view({ groups, live }: RouteProps) {
  let w = 180,
    e = -180,
    s = 90,
    n = -90;
  for (const g of groups)
    for (const p of g) {
      w = Math.min(w, p.lon);
      e = Math.max(e, p.lon);
      s = Math.min(s, p.lat);
      n = Math.max(n, p.lat);
    }
  const center: [number, number] = live
    ? [live.lon, live.lat]
    : e >= w
      ? [(w + e) / 2, (n + s) / 2]
      : [0, 20];
  return {
    center,
    zoom: live
      ? 15
      : e >= w
        ? Math.max(
            1,
            Math.min(16, Math.log2(240 / Math.max(e - w, n - s, 0.001))),
          )
        : 1,
  };
}
