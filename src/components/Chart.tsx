import React, { useState } from "react";
import { View, Pressable } from "react-native";
import Svg, { Polyline, Line } from "react-native-svg";
import { T, usePalette } from "./ui";
export function Chart({
  values,
  labels,
  unit,
}: {
  values: number[];
  labels: string[];
  unit: string;
}) {
  const c = usePalette(),
    [idx, set] = useState(0);
  if (!values.length) return <T muted>No measurements yet</T>;
  const max = Math.max(1, ...values),
    min = Math.min(0, ...values),
    at = Math.min(idx, values.length - 1),
    x = (i: number) => 4 + (292 * i) / Math.max(1, values.length - 1),
    y = (n: number) => 72 - ((n - min) * 65) / (max - min);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Inspect next chart measurement"
      onPress={() => set((at + 1) % values.length)}
    >
      <Svg
        width="100%"
        height={82}
        viewBox="0 0 300 80"
        preserveAspectRatio="none"
      >
        {[12, 42, 72].map((y) => (
          <Line key={y} x1={0} x2={300} y1={y} y2={y} stroke={c.line} />
        ))}
        <Polyline
          points={values.map((v, i) => x(i) + "," + y(v)).join(" ")}
          stroke={c.accent}
          strokeWidth={3}
          fill="none"
        />
        <Line
          x1={x(at)}
          x2={x(at)}
          y1={0}
          y2={75}
          stroke={c.muted}
          strokeDasharray="2 4"
        />
      </Svg>
      <T size={13} muted>
        {labels[at]} · {values[at].toFixed(2)} {unit} ›
      </T>
    </Pressable>
  );
}
