import React, { useEffect, useRef, useState } from "react";
import type * as GL from "maplibre-gl";
import {loadRenderer} from "./loadRenderer.web";
import "maplibre-gl/dist/maplibre-gl.css";
import { RouteProps, lines, view } from "./mapData";
import { T, B, row } from "./ui";
import { View } from "react-native";
export default function RouteMap(props: RouteProps) {
  const el = useRef<HTMLDivElement>(null),
    map = useRef<GL.Map | null>(null),
    latest = useRef(props);
  latest.current = props;
  const [bright, setBright] = useState(false),
    [error, setError] = useState(false),
    [maplibregl, setRenderer] = useState<typeof GL>();
  useEffect(()=>{let mounted=true;loadRenderer().then(module=>{if(mounted)setRenderer(module)}).catch(()=>{if(mounted)setError(true)});return ()=>{mounted=false}},[]);
  useEffect(() => {
    if (!el.current || !maplibregl) return;
    let m: GL.Map;
    try {
      m = new maplibregl.Map({
        container: el.current,
        style:
          "https://tiles.openfreemap.org/styles/" +
          (bright ? "bright" : "liberty"),
        ...view(latest.current),
      });
      map.current = m;
      m.addControl(new maplibregl.NavigationControl());
      m.addControl(new maplibregl.FullscreenControl());
      m.on("load", () => {
        setError(false);
        m.addSource("track", {
          type: "geojson",
          data: lines(latest.current.groups),
        });
        m.addLayer({
          id: "route",
          type: "line",
          source: "track",
          paint: { "line-color": "#486700", "line-width": 5 },
        });
      });
      m.on("error", () => setError(true));
      const ro = new ResizeObserver(() => m.resize());
      ro.observe(el.current);
      return () => {
        ro.disconnect();
        m.remove();
        map.current = null;
      };
    } catch {
      setError(true);
    }
  }, [bright,maplibregl]);
  useEffect(() => {
    const s = map.current?.getSource("track") as
      | GL.GeoJSONSource
      | undefined;
    s?.setData(lines(props.groups));
  }, [props.groups]);
  useEffect(() => {
    if (!map.current || !maplibregl || !props.live) return;
    const marker = new maplibregl.Marker({color:"#5C8000"})
      .setLngLat([props.live.lon, props.live.lat]).addTo(map.current);
    return () => {marker.remove()};
  }, [props.live?.lat, props.live?.lon, bright, maplibregl]);
  return (
    <View style={{ gap: 8 }}>
      <div
        ref={el}
        aria-label="Interactive route map"
        style={{
          height: 270,
          borderRadius: 14,
          overflow: "hidden",
          background: "#252923",
        }}
      />
      <View style={row}>
        <B title="Recenter" onPress={() => map.current?.jumpTo(view(props))} />
        <B
          title={bright ? "Bright" : "Liberty"}
          onPress={() => setBright(!bright)}
        />
      </View>
      <T muted size={12}>
        {error
          ? "Map unavailable. GPS recording is independent."
          : "Map tiles need internet."}{" "}
        OpenFreeMap · OpenMapTiles · © OpenStreetMap contributors
      </T>
    </View>
  );
}
