import React from "react";
import { useFocusEffect } from "expo-router";
import { repo } from "./db";
import { metrics } from "../domain/model";
export function useRefresh(timed = false) {
  const [revision, bump] = React.useReducer((n) => n + 1, 0);
  useFocusEffect(
    React.useCallback(() => {
      bump();
      if (timed) {
        const t = setInterval(bump, 1000);
        return () => clearInterval(t);
      }
    }, [timed]),
  );
  return { revision, bump };
}
const summaries = new Map<string,Omit<ReturnType<typeof metrics>, 'speeds'>>();

export function history() {
  return repo
    .sessions()
    .filter((s) => s.state === "saved")
    .map((s) => {
      let stats = summaries.get(s.id);
      if (!stats) {
        const { speeds, ...summary } = metrics(repo.fixes(s.id));
        summaries.set(s.id, summary);
        stats = summary;
      }
      return { ...s, stats };
    });
}
export function distance(m: number, imperial: boolean) {
  return (m / (imperial ? 1609.344 : 1000)).toFixed(2);
}
export function elevation(m: number, imperial: boolean) {
  return Math.round(m * (imperial ? 3.28084 : 1)) + (imperial ? " ft" : " m");
}
export function velocity(v: number, imperial: boolean) {
  return (
    (v * (imperial ? 2.23694 : 3.6)).toFixed(1) +
    " " +
    (imperial ? "mph" : "km/h")
  );
}
