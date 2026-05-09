import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const MENU_ITEMS = [
  { icon: "briefcase", label: "Job History", sub: "View all completed jobs" },
  { icon: "star", label: "Reviews & Ratings", sub: "See what customers say" },
  { icon: "award", label: "Certifications", sub: "Manage skill certificates" },
  { icon: "map-pin", label: "Work Area", sub: "Set your preferred radius" },
  { icon: "help-circle", label: "Help & Support", sub: "Get help from our team" },
  { icon: "file-text", label: "Terms of Service", sub: "Read our policies" },
];

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, logout } = useApp();

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;

  const handleLogout = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (Platform.OS === "web") {
      logout();
      router.replace("/login");
    } else {
      Alert.alert("Logout", "Are you sure you want to logout?", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            await logout();
            router.replace("/login");
          },
        },
      ]);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.navy }]}>
      <LinearGradient
        colors={["#061555", "#0A2A8B"]}
        style={[styles.header, { paddingTop: topPad + 16 }]}
      >
        <Text style={styles.headerTitle}>My Profile</Text>

        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={[styles.avatar, { borderColor: colors.orange }]}>
              <MaterialCommunityIcons name="hard-hat" size={44} color="#FF8A00" />
            </View>
            {profile.isVerified && (
              <View style={[styles.verifiedBadge, { backgroundColor: colors.success }]}>
                <Feather name="check" size={10} color="#FFFFFF" />
              </View>
            )}
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{profile.name}</Text>
            <Text style={styles.profilePhone}>{profile.phone}</Text>
            <Text style={[styles.profileCity, { color: colors.mutedForeground }]}>
              📍 {profile.city} · Partner since {profile.joinedDate}
            </Text>
          </View>
        </View>

        <View style={styles.ratingBar}>
          <View style={styles.ratingItem}>
            <View style={styles.ratingStars}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Feather
                  key={s}
                  name="star"
                  size={14}
                  color={s <= Math.floor(profile.rating) ? "#FFC107" : "rgba(255,255,255,0.2)"}
                />
              ))}
            </View>
            <Text style={styles.ratingValue}>{profile.rating}</Text>
          </View>
          <View style={styles.ratingDivider} />
          <View style={styles.ratingItem}>
            <Feather name="briefcase" size={14} color="rgba(255,255,255,0.6)" />
            <Text style={styles.ratingLabel}>{profile.totalJobs} Jobs</Text>
          </View>
          <View style={styles.ratingDivider} />
          <View style={styles.ratingItem}>
            <Feather name="clock" size={14} color="rgba(255,255,255,0.6)" />
            <Text style={styles.ratingLabel}>{profile.experience} yrs</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, isWeb && { paddingBottom: 34 }]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.delay(100).springify()}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>SPECIALIZATIONS</Text>
          <View style={styles.tagsRow}>
            {profile.specializations.map((tag) => (
              <View key={tag} style={[styles.tag, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <MaterialCommunityIcons name="tile" size={13} color={colors.orange} />
                <Text style={[styles.tagText, { color: colors.foreground }]}>{tag}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(150).springify()}>
          <View style={[styles.earningsSummary, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <LinearGradient
              colors={["rgba(255,138,0,0.1)", "rgba(255,193,7,0.05)"]}
              style={styles.earningsGradient}
            >
              <View style={styles.earningsStat}>
                <Text style={[styles.earningsValue, { color: colors.gold }]}>
                  ₹{(profile.totalEarnings / 100000).toFixed(1)}L
                </Text>
                <Text style={[styles.earningsSub, { color: colors.mutedForeground }]}>
                  Total Earned
                </Text>
              </View>
              <Pressable
                style={[styles.viewEarningsBtn, { borderColor: colors.orange }]}
                onPress={() => router.push("/(tabs)/earnings")}
              >
                <Text style={[styles.viewEarningsText, { color: colors.orange }]}>View Details</Text>
                <Feather name="arrow-right" size={14} color={colors.orange} />
              </Pressable>
            </LinearGradient>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>ACCOUNT</Text>
          <View style={[styles.menuCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {MENU_ITEMS.map((item, i) => (
              <Pressable key={item.label} style={styles.menuItem}>
                <View style={[styles.menuIcon, { backgroundColor: colors.surface }]}>
                  <Feather name={item.icon as any} size={18} color={colors.orange} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.menuLabel, { color: colors.foreground }]}>{item.label}</Text>
                  <Text style={[styles.menuSub, { color: colors.mutedForeground }]}>{item.sub}</Text>
                </View>
                <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
                {i < MENU_ITEMS.length - 1 && (
                  <View style={[styles.menuDivider, { backgroundColor: colors.border }]} />
                )}
              </Pressable>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).springify()}>
          <Pressable
            style={[styles.logoutBtn, { backgroundColor: "rgba(255,68,68,0.1)", borderColor: "#FF4444" }]}
            onPress={handleLogout}
          >
            <Feather name="log-out" size={18} color="#FF4444" />
            <Text style={styles.logoutText}>Logout</Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "900",
    marginBottom: 16,
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 16,
  },
  avatarContainer: { position: "relative" },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(255,138,0,0.15)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  verifiedBadge: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#0A2A8B",
  },
  profileInfo: { flex: 1 },
  profileName: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 2,
  },
  profilePhone: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 14,
    marginBottom: 4,
  },
  profileCity: { fontSize: 12 },
  ratingBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 14,
    padding: 12,
  },
  ratingItem: {
    flex: 1,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  ratingStars: { flexDirection: "row", gap: 2 },
  ratingValue: {
    color: "#FFC107",
    fontSize: 15,
    fontWeight: "800",
  },
  ratingLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 13,
    fontWeight: "600",
  },
  ratingDivider: {
    width: 1,
    height: 24,
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  scroll: { flex: 1 },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
    gap: 16,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 10,
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  tagText: {
    fontSize: 13,
    fontWeight: "600",
  },
  earningsSummary: {
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
  },
  earningsGradient: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
  },
  earningsStat: { flex: 1 },
  earningsValue: {
    fontSize: 28,
    fontWeight: "900",
    marginBottom: 2,
  },
  earningsSub: { fontSize: 12 },
  viewEarningsBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  viewEarningsText: {
    fontSize: 13,
    fontWeight: "700",
  },
  menuCard: {
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
    position: "relative",
  },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 2,
  },
  menuSub: { fontSize: 12 },
  menuDivider: {
    position: "absolute",
    bottom: 0,
    left: 64,
    right: 14,
    height: StyleSheet.hairlineWidth,
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  logoutText: {
    color: "#FF4444",
    fontSize: 16,
    fontWeight: "700",
  },
});
