import React from "react";
import Animated, { FadeIn, useReducedMotion } from "react-native-reanimated";
import { T } from "./ui";
// Cross-fade measured values without interpolating fictitious GPS readings.
export function Reading({ value, unit }: { value: string; unit: string }) {
  const reduced = useReducedMotion();
  return (
    <Animated.View
      key={value}
      entering={reduced ? undefined : FadeIn.duration(160)}
    >
      <T size={50} bold>
        {value}{" "}
        <T size={22} muted>
          {unit}
        </T>
      </T>
    </Animated.View>
  );
}
