import * as SQLite from "expo-sqlite";
import type { Session, Fix, Reading } from "../domain/model";
let conn: SQLite.SQLiteDatabase | undefined;
function db() {
  if (conn) return conn;
  const d = SQLite.openDatabaseSync("qstride.db");
  d.execSync(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,sport TEXT,name TEXT,start INTEGER,end INTEGER,state TEXT,seg INTEGER,since INTEGER,elapsed INTEGER,star INTEGER);
 CREATE UNIQUE INDEX IF NOT EXISTS active_session ON sessions((1)) WHERE state!='saved';
 CREATE TABLE IF NOT EXISTS fixes(id TEXT REFERENCES sessions(id) ON DELETE CASCADE,t INTEGER,lat REAL,lon REAL,alt REAL,acc REAL,seg INTEGER,PRIMARY KEY(id,t));
 CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY,v TEXT);`);
  d.execSync("CREATE TABLE IF NOT EXISTS readings(id TEXT PRIMARY KEY REFERENCES sessions(id) ON DELETE CASCADE,v TEXT)");
  conn = d;
  return d;
}
export const repo = {
  reading: (id: string): Reading | undefined => {
    const row = db().getFirstSync<{v:string}>("SELECT v FROM readings WHERE id=?",id);
    return row ? JSON.parse(row.v) : undefined;
  },
  updateReading: (id:string, value:Reading) => db().runSync("INSERT OR REPLACE INTO readings VALUES(?,?)",id,JSON.stringify(value)),
  active: () => db().getFirstSync<Session>("SELECT * FROM sessions WHERE state!='saved' LIMIT 1") ?? undefined,
  sessions: () =>
    db().getAllSync<Session>("SELECT * FROM sessions ORDER BY start DESC"),
  fixes: (id: string) =>
    db().getAllSync<Fix>("SELECT * FROM fixes WHERE id=? ORDER BY t", id),
  latest: (id: string) =>
    db().getFirstSync<Fix>(
      "SELECT * FROM fixes WHERE id=? ORDER BY t DESC LIMIT 1",
      id,
    ) ?? undefined,
  put: (s: Session) =>
    db().runSync(
      "INSERT INTO sessions VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,end=excluded.end,state=excluded.state,seg=excluded.seg,since=excluded.since,elapsed=excluded.elapsed,star=excluded.star",
      s.id,
      s.sport,
      s.name,
      s.start,
      s.end,
      s.state,
      s.seg,
      s.since,
      s.elapsed,
      s.star,
    ),
  add: (id: string, p: Fix) =>
    db().runSync(
      "INSERT OR IGNORE INTO fixes VALUES(?,?,?,?,?,?,?)",
      id,
      p.t,
      p.lat,
      p.lon,
      p.alt,
      p.acc,
      p.seg,
    ),
  remove: (id: string) => db().runSync("DELETE FROM sessions WHERE id=?", id),
  setting: () =>
    db().getFirstSync<{ v: string }>(
      "SELECT v FROM settings WHERE k=?",
      "prefs",
    )?.v,
  configure: (value: string) =>
    db().runSync("INSERT OR REPLACE INTO settings VALUES(?,?)", "prefs", value),
  atomic: (fn: () => void) => db().withTransactionSync(fn),
};
