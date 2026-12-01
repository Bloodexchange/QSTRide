import React, { useState } from "react";
import { View, Pressable } from "react-native";
import Svg, { Polyline, Line } from "react-native-svg";
import Animated, { FadeIn, useReducedMotion } from "react-native-reanimated";
import { T, usePalette } from "./ui";

const fade = FadeIn.duration(160);
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function WeeklyChart({
  days,
  todayIndex,
  unit,
}: {
  days: { label: string; shortLabel: string; distance: number }[];
  todayIndex: number;
  unit: string;
}) {
  const c = usePalette();
  const [selectedIndex, setSelectedIndex] = useState<number>();
  const selected = selectedIndex ?? todayIndex;
  const max = Math.max(0, ...days.map((day) => day.distance));
  const plotHeight = max > 0 ? 56 : 24;
  const measurement = (day: (typeof days)[number]) =>
    day.label + " · " + day.distance.toFixed(2) + " " + unit;

  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row" }}>
        {days.map((day, index) => {
          const selectedDay = index === selected;
          const barHeight = day.distance > 0
            ? Math.max(3, plotHeight * day.distance / max)
            : 2;
          return (
            <Pressable
              key={day.label}
              accessibilityRole="button"
              accessibilityLabel={measurement(day)}
              accessibilityState={{ selected: selectedDay }}
              onPress={() => setSelectedIndex(index)}
              style={({ pressed }) => ({
                flex: 1,
                minHeight: 52,
                paddingTop: 4,
                paddingBottom: 6,
                gap: 7,
                borderRadius: 8,
                alignItems: "center",
                backgroundColor: pressed || selectedDay ? c.bg : "transparent",
              })}
            >
              <View
                style={{
                  height: plotHeight,
                  width: "100%",
                  alignItems: "center",
                  justifyContent: "flex-end",
                }}
                aria-hidden
              >
                <View
                  style={{
                    height: barHeight,
                    width: "55%",
                    maxWidth: 28,
                    borderRadius: 4,
                    backgroundColor: selectedDay ? c.accent : day.distance > 0 ? c.muted : c.line,
                  }}
                />
              </View>
              <T size={11} bold={selectedDay} muted={!selectedDay}>{day.shortLabel}</T>
            </Pressable>
          );
        })}
      </View>
      <T size={13} muted>{measurement(days[selected])}</T>
    </View>
  );
}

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
    [idx, set] = useState(0),
    [width, setWidth] = useState(1),
    reduced = useReducedMotion();
  if (!values.length) return <T muted>No measurements yet</T>;
  const max = values.reduce((a,b)=>Math.max(a,b),1),
    min = values.reduce((a,b)=>Math.min(a,b),0),
    at = Math.min(idx, values.length - 1),
    x = (i: number) => 4 + (292 * i) / Math.max(1, values.length - 1),
    y = (n: number) => 72 - ((n - min) * 65) / (max - min);
  return (
    <AnimatedPressable
      entering={reduced ? undefined : fade}
      accessibilityRole="button"
      accessibilityLabel="Inspect next chart measurement"
      onLayout={event=>setWidth(Math.max(1,event.nativeEvent.layout.width))}
      onPress={event=>{
        const pixel=event.nativeEvent.locationX;
        set(pixel>0?Math.min(values.length-1,Math.floor(pixel/width*values.length)):(at+1)%values.length);
      }}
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
    </AnimatedPressable>
  );
}
