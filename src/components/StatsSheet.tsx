import React, { useState } from "react";
import { Modal, Pressable, View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  SlideInDown,
  useReducedMotion,
} from "react-native-reanimated";
import { B, T, usePalette } from "./ui";

export default function StatsSheet({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false),
    c = usePalette(),
    reduce = useReducedMotion(),
    { bottom } = useSafeAreaInsets();
  const close = () => setOpen(false);
  const swipe = Gesture.Pan()
    .runOnJS(true)
    .activeOffsetY(12)
    .onEnd((e) => {
      if (e.translationY > 60 || e.velocityY > 500) close();
    });
  return (
    <>
      <B title="Workout statistics" onPress={() => setOpen(true)} />
      <Modal
        transparent
        visible={open}
        onRequestClose={close}
        animationType={reduce ? "none" : "fade"}
      >
        <GestureHandlerRootView style={{ flex: 1, justifyContent: "flex-end" }}>
          <Pressable
            accessibilityLabel="Close statistics"
            accessibilityRole="button"
            onPress={close}
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: "rgba(0,0,0,.55)",
            }}
          />
          <Animated.View
            entering={reduce ? undefined : SlideInDown.duration(220)}
            style={{
              backgroundColor: c.card,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              maxHeight: "90%",
            }}
          >
            <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 20 + bottom, gap: 14 }}>
              <GestureDetector gesture={swipe}>
                <View style={{ alignItems: "center", padding: 12 }}>
                  <View
                    style={{
                      width: 40,
                      height: 4,
                      borderRadius: 4,
                      backgroundColor: c.muted,
                    }}
                  />
                </View>
              </GestureDetector>
              <T size={24} bold>
                Workout statistics
              </T>
              {children}
              <B title="Done" active onPress={close} />
            </ScrollView>
          </Animated.View>
        </GestureHandlerRootView>
      </Modal>
    </>
  );
}
