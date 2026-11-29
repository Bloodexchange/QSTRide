import React, { useState } from "react";
import { View, Platform, Linking } from "react-native";
import * as L from "expo-location";
import { Page, Card, T, B, sports, usePrefs } from "../src/components/ui";
import { Choices, Field } from "../src/components/form";
import { repo } from "../src/data/db";
import { history, distance, useRefresh } from "../src/data/hooks";
import { share } from "../src/data/share";
import { sections } from "../src/domain/model";
export default function Profile() {
  useRefresh();
  const pref = usePrefs(),
    [name, setName] = useState(pref.name),
    [goal, setGoal] = useState(String(pref.goal / 1000)),
    [msg, say] = useState(""),
    all = history();
  function update(p: Partial<typeof pref>) {
    const next = { ...pref, ...p };
    repo.configure(JSON.stringify(next));
    usePrefs.setState(next);
  }
  return (
    <Page>
      <T bold size={36}>
        Profile
      </T>
      <Card>
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: "#C5FF38",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <T size={28} bold style={{ color: "#161914" }}>
            {pref.name.slice(0, 2).toUpperCase()}
          </T>
        </View>
        <T bold size={24}>
          {pref.name}
        </T>
        <T muted>
          {all.length} activities · Longest workout{" "}
          {distance(
            all.reduce((best, s) => Math.max(best, s.stats.distance), 0),
            pref.imperial,
          )}{" "}
          {pref.imperial ? "mi" : "km"}
        </T>
      </Card>
      <Card>
        <T bold>Username</T>
        <Field label="Username" value={name} change={setName} />
        <B
          title="Save name"
          disabled={!name.trim() || name.trim() === pref.name}
          onPress={() => update({ name: name.trim() })}
        />
        <T bold>Preferred sport</T>
        <Choices
          items={sports}
          value={pref.sport}
          set={(sport) => update({ sport })}
        />
        <T bold>Weekly distance goal (km)</T>
        <Field
          label="Weekly goal in kilometres"
          value={goal}
          change={setGoal}
          numeric
        />
        <B
          title="Save goal"
          disabled={!(Number(goal) > 0 && Number.isFinite(Number(goal)))}
          onPress={() => update({ goal: Number(goal) * 1000 })}
        />
      </Card>
      <Card>
        <T bold>Appearance</T>
        <Choices
          items={["Dark", "Light"]}
          value={pref.light ? "Light" : "Dark"}
          set={(v) => update({ light: v === "Light" })}
        />
        <T bold>Units</T>
        <Choices
          items={["Metric", "Imperial"]}
          value={pref.imperial ? "Imperial" : "Metric"}
          set={(v) => update({ imperial: v === "Imperial" })}
        />
      </Card>
      <Card>
        <T bold>Location privacy</T>
        <T muted>
          Hide points within 200 metres of both ends on saved maps and exports.
          Your full track stays on this device.
        </T>
        <Choices
          items={["Hide ends", "Show full route"]}
          value={pref.privateEnds ? "Hide ends" : "Show full route"}
          set={(v) => update({ privateEnds: v === "Hide ends" })}
        />
        <B
          title="Check GPS permissions"
          onPress={async () => {
            try {
              const fg = await L.getForegroundPermissionsAsync();
              const bg =
                Platform.OS === "web"
                  ? "unavailable in browser"
                  : (await L.getBackgroundPermissionsAsync()).status;
              say("Location: " + fg.status + " · Background: " + bg);
            } catch (e) {
              say(String(e));
            }
          }}
        />
        {Platform.OS !== "web" && (
          <B
            title="Open system settings"
            onPress={() => Linking.openSettings().catch((e) => say(String(e)))}
          />
        )}
        <B
          title="Export activity data"
          onPress={() =>
            share(
              "qstride-activities.json",
              JSON.stringify(
                all.map(({ stats, ...s }) => ({
                  ...s,
                  stats: {
                    distance: stats.distance,
                    moving: stats.moving,
                    ascent: stats.gain,
                    max: stats.max,
                    avg: stats.avg,
                  },
                  segments: sections(repo.fixes(s.id), pref.privateEnds),
                })),
              ),
              "application/json",
            ).catch((e) => say(String(e)))
          }
        />
        {!!msg && <T>{msg}</T>}
      </Card>
    </Page>
  );
}
