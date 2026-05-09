import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useRef } from "react";
import {
  Dimensions,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown, FadeInRight } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { JobCard } from "@/components/JobCard";
import { StatCard } from "@/components/StatCard";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const { width } = Dimensions.get("window");

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, jobs, activeJobs, totalEarningsThisMonth, pendingPayments } = useApp();
  const scrollRef = useRef<ScrollView>(null);

  const availableJobs = jobs.filter((j) => j.status === "available");
  const topJobs = availableJobs.slice(0, 3);

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.navy }]}>
      <LinearGradient
        colors={["#061555", "#0A2A8B"]}
        style={[styles.header, { paddingTop: topPad + 16 }]}
      >
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Good Morning 👋</Text>
            <Text style={styles.partnerName}>{profile.name}</Text>
          </View>
          <Pressable onPress={() => router.push("/(tabs)/profile")} style={styles.avatarBtn}>
            <View style={styles.avatar}>
              <MaterialCommunityIcons name="hard-hat" size={24} color="#FF8A00" />
            </View>
            {profile.isVerified && (
              <View style={styles.verifiedBadge}>
                <Feather name="check" size={8} color="#FFFFFF" />
              </View>
            )}
          </Pressable>
        </View>

        <View style={styles.logoRow}>
          <Image
            source={require("../../assets/images/icon.png")}
            style={styles.miniLogo}
            contentFit="contain"
          />
          <View>
            <Text style={styles.logoText}>TileMistri</Text>
            <View style={styles.partnerPill}>
              <Text style={styles.partnerPillText}>PARTNER</Text>
            </View>
          </View>
        </View>

        <View style={styles.ratingRow}>
          <Feather name="star" size={14} color="#FFC107" />
          <Text style={styles.ratingText}>{profile.rating} Rating</Text>
          <View style={styles.dot} />
          <Text style={styles.ratingText}>{profile.totalJobs} Jobs Done</Text>
          <View style={styles.dot} />
          <Text style={styles.ratingText}>{profile.experience}+ yrs exp</Text>
        </View>
      </LinearGradient>

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, isWeb && { paddingBottom: 34 }]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.statsGrid}>
          <StatCard
            label="This Month"
            value={`₹${(totalEarningsThisMonth / 1000).toFixed(0)}K`}
            sub="Total Earned"
            accent
          />
          <StatCard
            label="Pending"
            value={`₹${(pendingPayments / 1000).toFixed(1)}K`}
            sub="To be paid"
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(150).springify()} style={styles.statsGrid}>
          <StatCard
            label="Active Jobs"
            value={String(activeJobs.length)}
            sub="In progress"
          />
          <StatCard
            label="Available"
            value={String(availableJobs.length)}
            sub="Near you"
          />
        </Animated.View>

        {activeJobs.length > 0 && (
          <Animated.View entering={FadeInDown.delay(200).springify()}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <View style={[styles.activeDot, { backgroundColor: colors.success }]} />
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Active Jobs</Text>
              </View>
            </View>
            {activeJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </Animated.View>
        )}

        <Animated.View entering={FadeInDown.delay(250).springify()}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Jobs Near You</Text>
            <Pressable onPress={() => router.push("/(tabs)/jobs")}>
              <Text style={[styles.seeAll, { color: colors.orange }]}>See All</Text>
            </Pressable>
          </View>
          {topJobs.map((job, i) => (
            <Animated.View key={job.id} entering={FadeInRight.delay(300 + i * 80).springify()}>
              <JobCard job={job} />
            </Animated.View>
          ))}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).springify()}>
          <View style={[styles.promoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <LinearGradient
              colors={["rgba(255,138,0,0.15)", "rgba(255,193,7,0.05)"]}
              style={styles.promoGradient}
            >
              <MaterialCommunityIcons name="shield-check" size={32} color="#FFC107" />
              <View style={styles.promoContent}>
                <Text style={[styles.promoTitle, { color: colors.foreground }]}>
                  Verified Partner Badge
                </Text>
                <Text style={[styles.promoSub, { color: colors.mutedForeground }]}>
                  Get 3x more jobs with verification
                </Text>
              </View>
              <Feather name="chevron-right" size={20} color={colors.orange} />
            </LinearGradient>
          </View>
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
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  greeting: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 14,
  },
  partnerName: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
  },
  avatarBtn: { position: "relative" },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,138,0,0.2)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FF8A00",
  },
  verifiedBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#00C853",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#0A2A8B",
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  miniLogo: { width: 44, height: 44 },
  logoText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: -0.3,
  },
  partnerPill: {
    backgroundColor: "#FF8A00",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: "flex-start",
    marginTop: 2,
  },
  partnerPillText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  ratingText: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 13,
    fontWeight: "500",
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  scroll: { flex: 1 },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 12,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  seeAll: {
    fontSize: 14,
    fontWeight: "600",
  },
  promoCard: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
    marginTop: 8,
  },
  promoGradient: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  promoContent: { flex: 1 },
  promoTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 2,
  },
  promoSub: {
    fontSize: 12,
  },
});
