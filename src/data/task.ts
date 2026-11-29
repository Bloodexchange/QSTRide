import * as Task from "expo-task-manager";
import type { LocationObject } from "expo-location";
import { repo } from "./db";
import { accept } from "../domain/model";
export const TASK = "qstride-route-v1";
export function ingest(locations: LocationObject[]) {
  repo.atomic(() => {
    const s = repo.sessions().find((x) => x.state === "recording");
    if (!s) return;
    let prev = repo.latest(s.id);
    for (const l of [...locations].sort((a, b) => a.timestamp - b.timestamp)) {
      const c = l.coords;
      if (l.timestamp < s.since) continue;
      const p = {
        t: l.timestamp,
        lat: c.latitude,
        lon: c.longitude,
        acc: c.accuracy ?? Infinity,
        alt:
          c.altitudeAccuracy !== null &&
          c.altitudeAccuracy >= 0 &&
          c.altitudeAccuracy <= 20
            ? c.altitude
            : null,
        seg: s.seg,
      };
      if (accept(p, prev, s.sport)) {
        repo.add(s.id, p);
        prev = p;
      }
    }
  });
}
if (!Task.isTaskDefined(TASK))
  Task.defineTask<{ locations: LocationObject[] }>(TASK, async ({ data, error }) => {
    if (data && !error) ingest(data.locations);
  });
