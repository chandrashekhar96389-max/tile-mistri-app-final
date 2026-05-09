import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { JobCard } from "@/components/JobCard";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const FILTERS = ["All", "Ceramic", "Marble", "Vitrified", "Mosaic", "Anti-Skid"];
const SORT_OPTIONS = ["Nearest", "Highest Pay", "Latest"];

export default function JobsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { jobs } = useApp();
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("Latest");
  const [search, setSearch] = useState("");

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;

  const availableJobs = jobs.filter((j) => j.status === "available" || j.status === "active");

  const filtered = availableJobs.filter((j) => {
    const matchFilter = filter === "All" || j.tileType === filter;
    const matchSearch =
      search === "" ||
      j.title.toLowerCase().includes(search.toLowerCase()) ||
      j.location.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "Highest Pay") return b.payment - a.payment;
    if (sort === "Nearest") return parseFloat(a.distance) - parseFloat(b.distance);
    return 0;
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.navy }]}>
      <View style={[styles.header, { paddingTop: topPad + 16, backgroundColor: colors.navyLight }]}>
        <Text style={styles.headerTitle}>Available Jobs</Text>
        <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
          {sorted.length} jobs near you
        </Text>

        <View style={[styles.searchBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Feather name="search" size={18} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Search by location or type..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
          {search !== "" && (
            <Pressable onPress={() => setSearch("")}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersRow}>
          {FILTERS.map((f) => (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: filter === f ? colors.primary : colors.surface,
                  borderColor: filter === f ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: filter === f ? "#FFFFFF" : colors.mutedForeground },
                ]}
              >
                {f}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sortRow}>
          {SORT_OPTIONS.map((s) => (
            <Pressable
              key={s}
              onPress={() => setSort(s)}
              style={[
                styles.sortChip,
                {
                  backgroundColor: sort === s ? "rgba(255,193,7,0.15)" : "transparent",
                  borderColor: sort === s ? colors.gold : "transparent",
                },
              ]}
            >
              <Feather
                name={s === "Nearest" ? "navigation" : s === "Highest Pay" ? "trending-up" : "clock"}
                size={13}
                color={sort === s ? colors.gold : colors.mutedForeground}
              />
              <Text
                style={[
                  styles.sortText,
                  { color: sort === s ? colors.gold : colors.mutedForeground },
                ]}
              >
                {s}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, isWeb && { paddingBottom: 34 }]}
        showsVerticalScrollIndicator={false}
      >
        {sorted.length === 0 ? (
          <View style={styles.empty}>
            <Feather name="briefcase" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No Jobs Found</Text>
            <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
              Try adjusting your filters
            </Text>
          </View>
        ) : (
          sorted.map((job, i) => (
            <Animated.View key={job.id} entering={FadeInDown.delay(i * 60).springify()}>
              <JobCard job={job} />
            </Animated.View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "900",
    marginBottom: 2,
  },
  headerSub: {
    fontSize: 14,
    marginBottom: 14,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 11,
    gap: 8,
    borderWidth: 1,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  filtersRow: {
    marginBottom: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 13,
    fontWeight: "600",
  },
  sortRow: {
    marginBottom: 4,
  },
  sortChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  sortText: {
    fontSize: 12,
    fontWeight: "600",
  },
  scroll: { flex: 1 },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  empty: {
    alignItems: "center",
    paddingTop: 80,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  emptySub: {
    fontSize: 14,
  },
});
