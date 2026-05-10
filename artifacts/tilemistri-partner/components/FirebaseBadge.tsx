import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useApp } from "@/context/AppContext";

export function FirebaseBadge() {
  const { firebaseStatus } = useApp();

  const config = {
    connecting: { color: "#FFC107", label: "Firebase Connecting..." },
    connected:  { color: "#00C853", label: "Firebase Connected" },
    error:      { color: "#FF4444", label: "Firebase Error" },
    offline:    { color: "#888",    label: "Offline Mode" },
  }[firebaseStatus];

  return (
    <View style={styles.badge}>
      <View style={[styles.dot, { backgroundColor: config.color }]} />
      <Text style={[styles.label, { color: config.color }]}>{config.label}</Text>
    </View>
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
