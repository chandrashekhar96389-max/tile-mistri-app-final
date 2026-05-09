import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  FlatList,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { COUNTRIES, Country, DEFAULT_COUNTRY } from "@/data/countries";
import { useColors } from "@/hooks/useColors";

interface CountryPickerProps {
  selected: Country;
  onSelect: (country: Country) => void;
}

export function CountryPicker({ selected, onSelect }: CountryPickerProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [visible, setVisible] = useState(false);
  const [search, setSearch] = useState("");
  const searchRef = useRef<TextInput>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.dialCode.includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [search]);

  const open = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSearch("");
    setVisible(true);
    setTimeout(() => searchRef.current?.focus(), 300);
  };

  const close = () => {
    setVisible(false);
    setSearch("");
    Keyboard.dismiss();
  };

  const handleSelect = useCallback(
    (country: Country) => {
      if (Platform.OS !== "web") Haptics.selectionAsync();
      onSelect(country);
      close();
    },
    [onSelect]
  );

  const renderItem = useCallback(
    ({ item }: { item: Country }) => {
      const isSelected = item.code === selected.code;
      return (
        <Pressable
          onPress={() => handleSelect(item)}
          style={[
            styles.countryItem,
            {
              backgroundColor: isSelected
                ? "rgba(255,138,0,0.12)"
                : "transparent",
            },
          ]}
        >
          <Text style={styles.flag}>{item.flag}</Text>
          <Text
            style={[styles.countryName, { color: colors.foreground }]}
            numberOfLines={1}
          >
            {item.name}
          </Text>
          <Text style={[styles.dialCode, { color: isSelected ? colors.orange : colors.mutedForeground }]}>
            {item.dialCode}
          </Text>
          {isSelected && (
            <Feather name="check" size={16} color={colors.orange} />
          )}
        </Pressable>
      );
    },
    [selected.code, colors, handleSelect]
  );

  const keyExtractor = useCallback((item: Country) => item.code, []);

  return (
    <>
      <Pressable onPress={open} style={[styles.trigger, { backgroundColor: "rgba(255,255,255,0.1)", borderColor: "rgba(255,255,255,0.15)" }]}>
        <Text style={styles.triggerFlag}>{selected.flag}</Text>
        <Text style={styles.triggerCode}>{selected.dialCode}</Text>
        <Feather name="chevron-down" size={14} color="rgba(255,255,255,0.6)" />
      </Pressable>

      <Modal
        visible={visible}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={close}
      >
        <TouchableWithoutFeedback onPress={close}>
          <Animated.View
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(200)}
            style={styles.backdrop}
          />
        </TouchableWithoutFeedback>

        <Animated.View
          entering={SlideInDown.springify().damping(20).stiffness(200)}
          exiting={SlideOutDown.duration(250)}
          style={[
            styles.sheet,
            {
              backgroundColor: "#0D35B0",
              paddingBottom: insets.bottom + 16,
            },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: "rgba(255,255,255,0.2)" }]} />

          <Text style={styles.sheetTitle}>Select Country</Text>

          <View style={[styles.searchBar, { backgroundColor: "rgba(255,255,255,0.08)", borderColor: "rgba(255,255,255,0.15)" }]}>
            <Feather name="search" size={18} color="rgba(255,255,255,0.5)" />
            <TextInput
              ref={searchRef}
              style={[styles.searchInput, { color: "#FFFFFF" }]}
              placeholder="Search country or code..."
              placeholderTextColor="rgba(255,255,255,0.4)"
              value={search}
              onChangeText={setSearch}
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
            />
            {search !== "" && (
              <Pressable onPress={() => setSearch("")}>
                <Feather name="x-circle" size={16} color="rgba(255,255,255,0.5)" />
              </Pressable>
            )}
          </View>

          {filtered.length === 0 ? (
            <View style={styles.empty}>
              <Feather name="globe" size={36} color="rgba(255,255,255,0.2)" />
              <Text style={styles.emptyText}>No countries found</Text>
            </View>
          ) : (
            <FlatList
              data={filtered}
              keyExtractor={keyExtractor}
              renderItem={renderItem}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              initialNumToRender={20}
              maxToRenderPerBatch={30}
              windowSize={10}
              ItemSeparatorComponent={() => (
                <View style={[styles.separator, { backgroundColor: "rgba(255,255,255,0.06)" }]} />
              )}
              contentContainerStyle={{ paddingBottom: 16 }}
            />
          )}
        </Animated.View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  triggerFlag: {
    fontSize: 20,
  },
  triggerCode: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: "80%",
    paddingTop: 12,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  sheetTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
    marginHorizontal: 20,
    marginBottom: 14,
    letterSpacing: -0.3,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  countryItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 12,
  },
  flag: {
    fontSize: 26,
    lineHeight: 30,
  },
  countryName: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
  },
  dialCode: {
    fontSize: 14,
    fontWeight: "700",
    minWidth: 44,
    textAlign: "right",
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 20,
  },
  empty: {
    alignItems: "center",
    paddingTop: 60,
    gap: 12,
  },
  emptyText: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 16,
  },
});
