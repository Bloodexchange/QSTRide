import type { Fix, Session, Reading } from "../domain/model";
function read<T>(key: string, fallback: T): T {
  const v = globalThis.localStorage?.getItem("qstride." + key);
  return v ? JSON.parse(v) : fallback;
}
function write(key: string, v: unknown) {
  localStorage.setItem("qstride." + key, JSON.stringify(v));
}
const sessions = () => read<Session[]>("sessions", []),
  fixes = (id: string) => read<Fix[]>(id, []);
export const repo = {
  reading: (id:string) => read<Reading | undefined>("reading."+id,undefined),
  updateReading: (id:string,value:Reading) => write("reading."+id,value),
  active: () => sessions().find(s => s.state !== "saved"),
  sessions,
  fixes,
  latest: (id: string) => fixes(id).at(-1),
  put: (s: Session) =>
    write(
      "sessions",
      [s, ...sessions().filter((x) => x.id !== s.id)].sort(
        (a, b) => b.start - a.start,
      ),
    ),
  add: (id: string, p: Fix) => write(id, [...fixes(id), p]),
  remove: (id: string) => {
    write(
      "sessions",
      sessions().filter((x) => x.id !== id),
    );
    localStorage.removeItem("qstride." + id);
    localStorage.removeItem("qstride.reading." + id);
  },
  setting: () => read<string | undefined>("settings", undefined),
  configure: (v: string) => write("settings", v),
  atomic: (fn: () => void) => fn(),
};
