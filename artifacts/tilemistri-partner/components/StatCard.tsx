import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
}

export function StatCard({ label, value, sub, accent }: StatCardProps) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: accent ? colors.primary : colors.card,
          borderColor: accent ? colors.primary : colors.border,
        },
      ]}
    >
      <Text style={[styles.label, { color: accent ? "rgba(255,255,255,0.8)" : colors.mutedForeground }]}>
        {label}
      </Text>
      <Text style={[styles.value, { color: accent ? colors.white : colors.foreground }]}>
        {value}
      </Text>
      {sub && (
        <Text style={[styles.sub, { color: accent ? "rgba(255,255,255,0.7)" : colors.mutedForeground }]}>
          {sub}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 14,
    flex: 1,
    borderWidth: 1,
    minHeight: 90,
    justifyContent: "space-between",
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  value: {
    fontSize: 22,
    fontWeight: "800",
  },
  sub: {
    fontSize: 11,
    marginTop: 2,
  },
});
