import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { Job } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface JobCardProps {
  job: Job;
  compact?: boolean;
}

export function JobCard({ job, compact }: JobCardProps) {
  const colors = useColors();
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const onPressIn = () => {
    scale.value = withSpring(0.97, { damping: 15, stiffness: 300 });
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };
  const onPressOut = () => { scale.value = withSpring(1, { damping: 15, stiffness: 300 }); };

  const onPress = () => {
    router.push(`/job/${job.id}`);
  };

  const statusColor = job.status === "active" ? colors.success : job.status === "completed" ? colors.mutedForeground : colors.primary;
  const statusLabel = job.status === "active" ? "IN PROGRESS" : job.status === "completed" ? "COMPLETED" : "AVAILABLE";

  return (
    <Animated.View style={animStyle}>
      <Pressable onPressIn={onPressIn} onPressOut={onPressOut} onPress={onPress}>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
              <Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
            </View>
            <Text style={[styles.payment, { color: colors.gold }]}>
              ₹{job.payment.toLocaleString("en-IN")}
            </Text>
          </View>

          <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={1}>
            {job.title}
          </Text>

          <View style={styles.meta}>
            <View style={styles.metaItem}>
              <Feather name="map-pin" size={13} color={colors.mutedForeground} />
              <Text style={[styles.metaText, { color: colors.mutedForeground }]} numberOfLines={1}>
                {job.location}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <MaterialCommunityIcons name="ruler-square" size={13} color={colors.mutedForeground} />
              <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
                {job.area} sqft
              </Text>
            </View>
          </View>

          {!compact && (
            <View style={styles.footer}>
              <View style={[styles.badge, { backgroundColor: colors.surface }]}>
                <Text style={[styles.badgeText, { color: colors.foreground }]}>{job.tileType}</Text>
              </View>
              <View style={styles.distanceRow}>
                <Feather name="navigation" size={12} color={colors.orange} />
                <Text style={[styles.distance, { color: colors.orange }]}>{job.distance}</Text>
              </View>
              <Text style={[styles.time, { color: colors.mutedForeground }]}>{job.postedAt}</Text>
            </View>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  payment: {
    fontSize: 20,
    fontWeight: "800",
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
  },
  meta: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 4,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flex: 1,
  },
  metaText: {
    fontSize: 13,
    flex: 1,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(255,255,255,0.1)",
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  distanceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginLeft: "auto",
  },
  distance: {
    fontSize: 12,
    fontWeight: "600",
  },
  time: {
    fontSize: 11,
    marginLeft: 8,
  },
});
