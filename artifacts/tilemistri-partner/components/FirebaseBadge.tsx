import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useApp } from "@/context/AppContext";

export function FirebaseBadge() {
  const { firebaseStatus } = useApp();
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (firebaseStatus === "connecting") {
      pulse.value = withRepeat(
        withSequence(withTiming(0.4, { duration: 600 }), withTiming(1, { duration: 600 })),
        -1,
        true
      );
    } else {
      pulse.value = withTiming(1);
    }
  }, [firebaseStatus]);

  const dotStyle = useAnimatedStyle(() => ({ opacity: pulse.value }));

  const config = {
    connecting: { color: "#FFC107", label: "Firebase Connecting..." },
    connected:  { color: "#00C853", label: "Firebase Connected" },
    error:      { color: "#FF4444", label: "Firebase Error" },
    offline:    { color: "#888",    label: "Offline Mode" },
  }[firebaseStatus];

  return (
    <Animated.View
      entering={FadeIn.duration(400)}
      exiting={FadeOut.duration(400)}
      style={styles.badge}
    >
      <Animated.View style={[styles.dot, { backgroundColor: config.color }, dotStyle]} />
      <Text style={[styles.label, { color: config.color }]}>{config.label}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.25)",
    alignSelf: "center",
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
  },
});
