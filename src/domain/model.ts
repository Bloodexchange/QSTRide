export type Sport = "Cycling" | "Running" | "Walking" | "Hiking";
export type Fix = {
  t: number;
  lat: number;
  lon: number;
  alt: number | null;
  acc: number;
  seg: number;
};
export type Reading = Fix & { speed: number | null };
export type Session = {
  // Duration excludes explicit pauses. Moving time is estimated from GPS samples.
  id: string;
  sport: Sport;
  name: string;
  start: number;
  end: number | null;
  state: "recording" | "paused" | "finished" | "saved";
  seg: number;
  since: number;
  elapsed: number;
  star: number;
};
export function meters(a: Fix, b: Fix) {
  const r = Math.PI / 180,
    h =
      Math.sin(((b.lat - a.lat) * r) / 2) ** 2 +
      Math.cos(a.lat * r) *
        Math.cos(b.lat * r) *
        Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(Math.min(1, h)));
}
export function contiguous(a: Fix, b: Fix) {
  return a.seg === b.seg && b.t > a.t && b.t - a.t <= 90000;
}
export const maxSpeed: Record<Sport, number> = {
  Cycling: 35, Running: 13, Walking: 5, Hiking: 7,
};
export function plausible(p: Fix, prev: Fix | undefined, sport: Sport) {
  if (
    ![p.t, p.lat, p.lon, p.acc].every(Number.isFinite) ||
    Math.abs(p.lat) > 90 ||
    Math.abs(p.lon) > 180 ||
    p.acc < 0 ||
    p.acc > 35
  )
    return false;
  if (!prev) return true;
  if (p.t <= prev.t) return false;
  if (!contiguous(prev, p)) return true;
  return (meters(prev, p) * 1000) / (p.t - prev.t) < maxSpeed[sport];
}
export function accept(p: Fix, prev: Fix | undefined, sport: Sport) {
  if (!plausible(p, prev, sport)) return false;
  return !prev || !contiguous(prev, p) ||
    meters(prev, p) >= Math.max(3, Math.min(12, (p.acc + prev.acc) / 4));
}
export function metrics(points: Fix[]) {
  let distance = 0,
    moving = 0,
    max = 0,
    gain = 0,
    speed = 0,
    movingDistance = 0;
  const speeds: { t: number; v: number }[] = [];
  let altitudeAnchor = points[0]?.alt ?? null;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i];
    speed = 0;
    if (!contiguous(a, b)) {
      altitudeAnchor = b.alt;
      continue;
    }
    const d = meters(a, b),
      dt = (b.t - a.t) / 1000;
    speed = d / dt;
    distance += d;
    if (speed >= 0.4) {
      moving += dt;
      movingDistance += d;
    }
    max = Math.max(max, speed);
    // Accumulate a gradual climb without counting sub-two-metre GPS noise.
    // Reset across missing altitude or disconnected route segments.
    if (b.alt === null || altitudeAnchor === null) altitudeAnchor = b.alt;
    else if (Math.abs(b.alt - altitudeAnchor) >= 2) {
      gain += Math.max(0, b.alt - altitudeAnchor);
      altitudeAnchor = b.alt;
    }
    speeds.push({ t: b.t, v: speed });
  }
  return {
    distance,
    moving,
    max,
    gain,
    speed,
    avg: moving ? movingDistance / moving : 0,
    speeds,
  };
}
export function sections(points: Fix[], hide: boolean) {
  const groups: Fix[][] = [];
  let last: Fix | undefined;
  for (const p of points) {
    if (
      hide &&
      (meters(p, points[0]) < 200 || meters(p, points[points.length - 1]) < 200)
    ) {
      last = undefined;
      continue;
    }
    if (!last || !contiguous(last, p)) groups.push([]);
    groups[groups.length - 1].push(p);
    last = p;
  }
  return groups;
}
export function gpx(s: Session, groups: Fix[][]) {
  const name = s.name
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return (
    '<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="QSTRide" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>' +
    name +
    "</name>" +
    groups
      .map(
        (g) =>
          "<trkseg>" +
          g
            .map(
              (p) =>
                '<trkpt lat="' +
                p.lat +
                '" lon="' +
                p.lon +
                '">' +
                (p.alt === null ? "" : "<ele>" + p.alt + "</ele>") +
                "<time>" +
                new Date(p.t).toISOString() +
                "</time></trkpt>",
            )
            .join("") +
          "</trkseg>",
      )
      .join("") +
    "</trk></gpx>"
  );
}
export function seconds(s: Session, now = Date.now()) {
  return (
    (s.elapsed + (s.state === "recording" ? Math.max(0, now - s.since) : 0)) /
    1000
  );
}
export function clock(n: number) {
  const v = Math.floor(n);
  return (
    (v >= 3600 ? Math.floor(v / 3600) + ":" : "") +
    String(Math.floor(v / 60) % 60).padStart(2, "0") +
    ":" +
    String(v % 60).padStart(2, "0")
  );
}
