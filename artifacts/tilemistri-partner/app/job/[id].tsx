import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function JobDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { jobs, acceptJob, completeJob } = useApp();
  const [loading, setLoading] = useState(false);

  const job = jobs.find((j) => j.id === id);
  const isWeb = Platform.OS === "web";

  if (!job) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.navy }]}>
        <Feather name="alert-circle" size={40} color={colors.mutedForeground} />
        <Text style={[styles.notFoundText, { color: colors.foreground }]}>Job not found</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={{ color: colors.orange, marginTop: 12, fontSize: 15 }}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const handleAccept = async () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    acceptJob(job.id);
    setLoading(false);
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (Platform.OS === "web") {
      router.back();
    } else {
      Alert.alert("Job Accepted!", "Customer will be notified. Good luck!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    }
  };

  const handleComplete = async () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    completeJob(job.id);
    setLoading(false);
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  const statusColor =
    job.status === "active" ? colors.success :
    job.status === "completed" ? colors.mutedForeground : colors.primary;

  return (
    <View style={[styles.container, { backgroundColor: colors.navy }]}>
      <LinearGradient
        colors={["#061555", "#0A2A8B"]}
        style={[styles.header, { paddingTop: isWeb ? 67 : insets.top + 8 }]}
      >
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color="#FFFFFF" />
        </Pressable>

        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.headerContent}>
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.statusText, { color: statusColor }]}>
              {job.status === "active" ? "IN PROGRESS" : job.status === "completed" ? "COMPLETED" : "AVAILABLE"}
            </Text>
            <Text style={[styles.tileType, { color: colors.mutedForeground }]}>· {job.tileType}</Text>
          </View>
          <Text style={styles.jobTitle}>{job.title}</Text>
          <Text style={[styles.payment, { color: colors.gold }]}>
            ₹{job.payment.toLocaleString("en-IN")}
          </Text>
        </Animated.View>
      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, isWeb && { paddingBottom: 34 }]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.delay(150).springify()}>
          <View style={[styles.infoGrid]}>
            <InfoBox icon="map-pin" label="Location" value={job.location} colors={colors} />
            <InfoBox icon="navigation" label="Distance" value={job.distance} colors={colors} />
            <InfoBox icon="maximize" label="Area" value={`${job.area} sqft`} colors={colors} />
            <InfoBox icon="calendar" label="Schedule" value={job.scheduledDate} colors={colors} />
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Job Description</Text>
            <Text style={[styles.description, { color: colors.mutedForeground }]}>
              {job.description}
            </Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(250).springify()}>
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Customer</Text>
            <View style={styles.customerRow}>
              <View style={[styles.customerAvatar, { backgroundColor: colors.surface }]}>
                <Feather name="user" size={20} color={colors.mutedForeground} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.customerName, { color: colors.foreground }]}>
                  {job.customerName}
                </Text>
                <Text style={[styles.customerPhone, { color: colors.mutedForeground }]}>
                  {job.customerPhone}
                </Text>
              </View>
              {job.status === "active" && (
                <View style={[styles.callBtn, { backgroundColor: colors.success }]}>
                  <Feather name="phone" size={16} color="#FFFFFF" />
                </View>
              )}
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).springify()}>
          <View style={[styles.payBreakdown, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <LinearGradient colors={["rgba(255,193,7,0.1)", "transparent"]} style={styles.payGradient}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Payment Breakdown</Text>
              <View style={styles.payRow}>
                <Text style={[styles.payLabel, { color: colors.mutedForeground }]}>Base Pay</Text>
                <Text style={[styles.payValue, { color: colors.foreground }]}>
                  ₹{(job.payment * 0.9).toFixed(0)}
                </Text>
              </View>
              <View style={styles.payRow}>
                <Text style={[styles.payLabel, { color: colors.mutedForeground }]}>Bonus</Text>
                <Text style={[styles.payValue, { color: colors.success }]}>
                  +₹{(job.payment * 0.1).toFixed(0)}
                </Text>
              </View>
              <View style={[styles.payTotal, { borderTopColor: colors.border }]}>
                <Text style={[styles.payTotalLabel, { color: colors.foreground }]}>Total</Text>
                <Text style={[styles.payTotalValue, { color: colors.gold }]}>
                  ₹{job.payment.toLocaleString("en-IN")}
                </Text>
              </View>
            </LinearGradient>
          </View>
        </Animated.View>
      </ScrollView>

      {job.status !== "completed" && (
        <Animated.View
          entering={FadeInUp.delay(400).springify()}
          style={[styles.footer, { paddingBottom: isWeb ? 34 : insets.bottom + 16, backgroundColor: colors.navy }]}
        >
          {job.status === "available" ? (
            <Pressable
              style={[styles.acceptBtn, { backgroundColor: colors.primary }]}
              onPress={handleAccept}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Feather name="check-circle" size={20} color="#FFFFFF" />
                  <Text style={styles.acceptBtnText}>Accept Job</Text>
                </>
              )}
            </Pressable>
          ) : (
            <Pressable
              style={[styles.acceptBtn, { backgroundColor: colors.success }]}
              onPress={handleComplete}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Feather name="flag" size={20} color="#FFFFFF" />
                  <Text style={styles.acceptBtnText}>Mark as Complete</Text>
                </>
              )}
            </Pressable>
          )}
        </Animated.View>
      )}
    </View>
  );
}

function InfoBox({ icon, label, value, colors }: { icon: string; label: string; value: string; colors: any }) {
  return (
    <View style={[styles.infoBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Feather name={icon as any} size={16} color={colors.orange} />
      <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: colors.foreground }]} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  notFoundText: { fontSize: 18, fontWeight: "700" },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  headerContent: {},
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontSize: 11, fontWeight: "700", letterSpacing: 1 },
  tileType: { fontSize: 13 },
  jobTitle: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "900",
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  payment: {
    fontSize: 36,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  scroll: { flex: 1 },
  scrollContent: {
    padding: 16,
    paddingBottom: 120,
    gap: 12,
  },
  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  infoBox: {
    width: "47%",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    gap: 6,
  },
  infoLabel: { fontSize: 11, fontWeight: "600" },
  infoValue: { fontSize: 14, fontWeight: "700" },
  section: {
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 12,
  },
  description: { fontSize: 14, lineHeight: 22 },
  customerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  customerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  customerName: { fontSize: 16, fontWeight: "700", marginBottom: 2 },
  customerPhone: { fontSize: 13 },
  callBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  payBreakdown: {
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
  },
  payGradient: { padding: 18 },
  payRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  payLabel: { fontSize: 14 },
  payValue: { fontSize: 14, fontWeight: "600" },
  payTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 12,
    marginTop: 4,
    borderTopWidth: 1,
  },
  payTotalLabel: { fontSize: 16, fontWeight: "700" },
  payTotalValue: { fontSize: 22, fontWeight: "900" },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(255,255,255,0.1)",
  },
  acceptBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
    borderRadius: 20,
    shadowColor: "#FF8A00",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  acceptBtnText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
  },
});
