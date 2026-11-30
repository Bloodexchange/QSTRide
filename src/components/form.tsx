import React from "react";
import { TextInput, View, Alert, Platform } from "react-native";
import { B, row, usePalette } from "./ui";
export function Field({
  value,
  change,
  label,
  numeric = false,
}: {
  value: string;
  change: (s: string) => void;
  label: string;
  numeric?: boolean;
}) {
  const c = usePalette();
  return (
    <TextInput
      accessibilityLabel={label}
      value={value}
      onChangeText={change}
      keyboardType={numeric ? "decimal-pad" : "default"}
      maxLength={80}
      style={{
        color: c.ink,
        fontSize: 17,
        borderWidth: 1,
        borderColor: c.inputLine,
        padding: 12,
        borderRadius: 12,
        minHeight: 48,
      }}
    />
  );
}
export function Choices({
  items,
  value,
  set,
}: {
  items: string[];
  value: string;
  set: (s: string) => void;
}) {
  return (
    <View style={row}>
      {items.map((s) => (
        <B key={s} title={s} active={s === value} selected={s === value} onPress={() => set(s)} />
      ))}
    </View>
  );
}
export function confirmRemove(label: string, yes: () => void) {
  if (Platform.OS === "web") {
    if (window.confirm(label)) yes();
  } else
    Alert.alert(label, "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: yes },
    ]);
}
