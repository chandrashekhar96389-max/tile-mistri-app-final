import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, View, Pressable } from "react-native";
import Animated, { FadeInDown, FadeInRight } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const PERIODS = ["This Month", "Last Month", "All Time"];

export default function EarningsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { earnings, totalEarningsThisMonth, pendingPayments, profile } = useApp();
  const [period, setPeriod] = useState("This Month");

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;

  const paidEarnings = earnings.filter((e) => e.status === "paid");
  const pendingEarnings = earnings.filter((e) => e.status === "pending");

  const totalAllTime = earnings
    .filter((e) => e.status === "paid")
    .reduce((sum, e) => sum + e.amount, 0);

  const paymentMethodIcon = (method: string) => {
    if (method === "UPI") return "phone-portrait-outline";
    if (method === "Bank Transfer") return "business-outline";
    if (method === "Cash") return "cash-outline";
    return "card-outline";
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.navy }]}>
      <LinearGradient
        colors={["#061555", "#0A2A8B"]}
        style={[styles.header, { paddingTop: topPad + 16 }]}
      >
        <Text style={styles.headerTitle}>Earnings</Text>

        <View style={styles.heroCard}>
          <LinearGradient
            colors={["#FF8A00", "#FF6B00"]}
            style={styles.heroGradient}
          >
            <Text style={styles.heroLabel}>Total Earned (All Time)</Text>
            <Text style={styles.heroAmount}>
              ₹{(profile.totalEarnings / 100000).toFixed(1)}L
            </Text>
            <View style={styles.heroStats}>
              <View style={styles.heroStatItem}>
                <Text style={styles.heroStatValue}>{profile.totalJobs}</Text>
                <Text style={styles.heroStatLabel}>Jobs</Text>
              </View>
              <View style={styles.heroStatDivider} />
              <View style={styles.heroStatItem}>
                <Text style={styles.heroStatValue}>₹{(totalEarningsThisMonth / 1000).toFixed(0)}K</Text>
                <Text style={styles.heroStatLabel}>This Month</Text>
              </View>
              <View style={styles.heroStatDivider} />
              <View style={styles.heroStatItem}>
                <Text style={styles.heroStatValue}>₹{(pendingPayments / 1000).toFixed(1)}K</Text>
                <Text style={styles.heroStatLabel}>Pending</Text>
              </View>
            </View>
          </LinearGradient>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, isWeb && { paddingBottom: 34 }]}
        showsVerticalScrollIndicator={false}
      >
        {pendingEarnings.length > 0 && (
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <View style={[styles.dot, { backgroundColor: colors.warning }]} />
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Pending Payments</Text>
              </View>
              <Text style={[styles.sectionAmount, { color: colors.warning }]}>
                ₹{pendingPayments.toLocaleString("en-IN")}
              </Text>
            </View>
            {pendingEarnings.map((e, i) => (
              <Animated.View key={e.id} entering={FadeInRight.delay(i * 80).springify()}>
                <EarningRow earning={e} colors={colors} />
              </Animated.View>
            ))}
          </Animated.View>
        )}

        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <View style={[styles.dot, { backgroundColor: colors.success }]} />
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Payment History</Text>
            </View>
          </View>
          {paidEarnings.map((e, i) => (
            <Animated.View key={e.id} entering={FadeInRight.delay(200 + i * 60).springify()}>
              <EarningRow earning={e} colors={colors} />
            </Animated.View>
          ))}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).springify()}>
          <View style={[styles.withdrawCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="arrow-down-circle" size={32} color={colors.orange} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.withdrawTitle, { color: colors.foreground }]}>Withdraw Earnings</Text>
              <Text style={[styles.withdrawSub, { color: colors.mutedForeground }]}>
                Next payout: Tomorrow, 12:00 PM
              </Text>
            </View>
            <View style={[styles.withdrawBtn, { backgroundColor: colors.primary }]}>
              <Text style={styles.withdrawBtnText}>Withdraw</Text>
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

function EarningRow({ earning, colors }: { earning: any; colors: any }) {
  const isPaid = earning.status === "paid";
  return (
    <View style={[styles.earningRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.earningIcon, { backgroundColor: isPaid ? "rgba(0,200,83,0.15)" : "rgba(255,193,7,0.15)" }]}>
        <Feather
          name={isPaid ? "check-circle" : "clock"}
          size={18}
          color={isPaid ? "#00C853" : "#FFC107"}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.earningTitle, { color: colors.foreground }]} numberOfLines={1}>
          {earning.jobTitle}
        </Text>
        <Text style={[styles.earningMeta, { color: colors.mutedForeground }]}>
          {earning.date} · {earning.paymentMethod}
        </Text>
      </View>
      <View style={{ alignItems: "flex-end" }}>
        <Text style={[styles.earningAmount, { color: isPaid ? colors.success : colors.warning }]}>
          ₹{earning.amount.toLocaleString("en-IN")}
        </Text>
        <View style={[styles.statusBadge, { backgroundColor: isPaid ? "rgba(0,200,83,0.15)" : "rgba(255,193,7,0.15)" }]}>
          <Text style={[styles.statusText, { color: isPaid ? "#00C853" : "#FFC107" }]}>
            {isPaid ? "Paid" : "Pending"}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "900",
    marginBottom: 16,
  },
  heroCard: {
    borderRadius: 24,
    overflow: "hidden",
    shadowColor: "#FF8A00",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 12,
  },
  heroGradient: {
    padding: 24,
    borderRadius: 24,
  },
  heroLabel: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
  },
  heroAmount: {
    color: "#FFFFFF",
    fontSize: 48,
    fontWeight: "900",
    letterSpacing: -1,
    marginBottom: 20,
  },
  heroStats: {
    flexDirection: "row",
    alignItems: "center",
  },
  heroStatItem: {
    flex: 1,
    alignItems: "center",
  },
  heroStatValue: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
  },
  heroStatLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 11,
    marginTop: 2,
  },
  heroStatDivider: {
    width: 1,
    height: 32,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  scroll: { flex: 1 },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    marginTop: 8,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
  },
  sectionAmount: {
    fontSize: 16,
    fontWeight: "700",
  },
  earningRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    padding: 14,
    marginBottom: 8,
    gap: 12,
    borderWidth: 1,
  },
  earningIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  earningTitle: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 2,
  },
  earningMeta: {
    fontSize: 12,
  },
  earningAmount: {
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
  },
  withdrawCard: {
    borderRadius: 20,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    marginTop: 8,
  },
  withdrawTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 2,
  },
  withdrawSub: {
    fontSize: 12,
  },
  withdrawBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  withdrawBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});
