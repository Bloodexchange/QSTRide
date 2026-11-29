import React, { useState } from "react";
import { View, Pressable } from "react-native";
import Svg, { Polyline, Line, Rect, Text as SvgText } from "react-native-svg";
import { T, usePalette } from "./ui";
export function Chart({
  values,
  labels,
  unit,
  weekly = false,
}: {
  values: number[];
  labels: string[];
  unit: string;
  weekly?: boolean;
}) {
  const c = usePalette(),
    [idx, set] = useState(weekly ? (new Date().getDay()+6)%7 : 0),
    [width, setWidth] = useState(1);
  if (!values.length) return <T muted>No measurements yet</T>;
  const max = values.reduce((a,b)=>Math.max(a,b),1),
    min = values.reduce((a,b)=>Math.min(a,b),0),
    at = Math.min(idx, values.length - 1),
    x = (i: number) => 4 + (292 * i) / Math.max(1, values.length - 1),
    y = (n: number) => 72 - ((n - min) * 65) / (max - min);
  return (
    <Pressable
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
        {weekly ? values.map((value,i)=><React.Fragment key={i}>
          <Rect x={i*300/7+9} y={Math.min(57,y(value)*.8)} width={24} height={Math.max(2,60-y(value)*.8)} rx={2} fill={i===at?c.accent:c.muted}/>
          <SvgText x={i*300/7+21} y={77} textAnchor="middle" fill={i===at?c.ink:c.muted} fontSize={11}>{labels[i].slice(0,2).toUpperCase()}</SvgText>
        </React.Fragment>) : <Polyline
          points={values.map((v, i) => x(i) + "," + y(v)).join(" ")}
          stroke={c.accent}
          strokeWidth={3}
          fill="none"
        />}
        {!weekly && <Line
          x1={x(at)}
          x2={x(at)}
          y1={0}
          y2={75}
          stroke={c.muted}
          strokeDasharray="2 4"
        />}
      </Svg>
      <T size={13} muted>
        {labels[at]} · {values[at].toFixed(2)} {unit} ›
      </T>
    </Pressable>
  );
}
