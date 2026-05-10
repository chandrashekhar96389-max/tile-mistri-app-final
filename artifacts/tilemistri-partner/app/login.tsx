import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CountryPicker } from "@/components/CountryPicker";
import { FirebaseBadge } from "@/components/FirebaseBadge";
import { useApp } from "@/context/AppContext";
import { DEFAULT_COUNTRY } from "@/data/countries";
import type { Country } from "@/data/countries";
import { useColors } from "@/hooks/useColors";

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login } = useApp();

  const [selectedCountry, setSelectedCountry] = useState<Country>(DEFAULT_COUNTRY);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [loading, setLoading] = useState(false);

  const phoneRef = useRef<TextInput>(null);
  const otpRefs = useRef<(TextInput | null)[]>([]);

  const handleSendOtp = async () => {
    if (phone.length < 5) return;
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1500));
    setLoading(false);
    setStep("otp");
    setTimeout(() => otpRefs.current[0]?.focus(), 300);
  };

  const handleOtpChange = (value: string, index: number) => {
    const digits = value.replace(/\D/g, "").slice(0, 1);
    const next = [...otp];
    next[index] = digits;
    setOtp(next);
    if (digits && index < 5) otpRefs.current[index + 1]?.focus();
    if (!digits && index > 0) otpRefs.current[index - 1]?.focus();
  };

  const handleOtpKeyPress = (key: string, index: number) => {
    if (key === "Backspace" && otp[index] === "" && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = async () => {
    const code = otp.join("");
    if (code.length < 6) return;
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    await login();
    router.replace("/(tabs)/home");
  };

  const handleResend = async () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setOtp(["", "", "", "", "", ""]);
    setTimeout(() => otpRefs.current[0]?.focus(), 100);
  };

  const isPhoneValid = phone.length >= 5;
  const isOtpComplete = otp.every((d) => d !== "");
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const botPad = isWeb ? 34 : insets.bottom;

  return (
    <LinearGradient colors={["#061555", "#0A2A8B", "#1240C0"]} style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingTop: topPad + 12, paddingBottom: botPad + 24 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo */}
          <View style={styles.logoSection}>
            <View style={styles.logoGlow} />
            <View style={styles.logoCircle}>
              <Image
                source={require("../assets/images/icon.png")}
                style={styles.logo}
                contentFit="cover"
              />
            </View>
          </View>

          {/* Brand */}
          <View style={styles.brandSection}>
            <Text style={styles.brandName}>TileMistri</Text>
            <View style={styles.partnerBadge}>
              <Text style={styles.partnerText}>PARTNER</Text>
            </View>
            <Text style={styles.tagline}>Professional Tile Work Platform</Text>
            <View style={{ marginTop: 10 }}>
              <FirebaseBadge />
            </View>
          </View>

          {/* Form Card */}
          <View style={styles.formCard}>
            {step === "phone" ? (
              <View>
                <Text style={styles.formTitle}>Welcome Back</Text>
                <Text style={styles.formSub}>Enter your mobile number to continue</Text>

                <Text style={[styles.inputLabel, { color: "rgba(255,255,255,0.5)" }]}>
                  MOBILE NUMBER
                </Text>
                <View style={styles.phoneRow}>
                  <CountryPicker selected={selectedCountry} onSelect={setSelectedCountry} />
                  <TextInput
                    ref={phoneRef}
                    style={styles.phoneInput}
                    placeholder="Enter phone number"
                    placeholderTextColor="rgba(255,255,255,0.35)"
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                    returnKeyType="done"
                    onSubmitEditing={handleSendOtp}
                  />
                </View>

                <Text style={styles.hint}>
                  We'll send a one-time password to{" "}
                  <Text style={{ color: "#FFC107", fontWeight: "700" }}>
                    {selectedCountry.dialCode} {phone || "your number"}
                  </Text>
                </Text>

                <Pressable
                  style={({ pressed }) => [styles.ctaBtn, !isPhoneValid && styles.ctaDisabled, { opacity: pressed ? 0.85 : 1 }]}
                  onPress={handleSendOtp}
                  disabled={!isPhoneValid || loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <>
                      <Text style={styles.ctaBtnText}>Send OTP</Text>
                      <Feather name="arrow-right" size={18} color="#FFFFFF" />
                    </>
                  )}
                </Pressable>
              </View>
            ) : (
              <View>
                <Text style={styles.formTitle}>Enter OTP</Text>
                <Text style={styles.formSub}>
                  Sent to{" "}
                  <Text style={{ color: "#FFC107", fontWeight: "700" }}>
                    {selectedCountry.flag} {selectedCountry.dialCode} {phone}
                  </Text>
                </Text>

                <View style={styles.otpRow}>
                  {otp.map((digit, i) => (
                    <TextInput
                      key={i}
                      ref={(r) => { otpRefs.current[i] = r; }}
                      style={[
                        styles.otpBox,
                        {
                          borderColor: digit ? "#FF8A00" : "rgba(255,255,255,0.2)",
                          backgroundColor: digit ? "rgba(255,138,0,0.12)" : "rgba(255,255,255,0.07)",
                          color: "#FFFFFF",
                        },
                      ]}
                      keyboardType="number-pad"
                      maxLength={1}
                      value={digit}
                      onChangeText={(v) => handleOtpChange(v, i)}
                      onKeyPress={({ nativeEvent }) => handleOtpKeyPress(nativeEvent.key, i)}
                      returnKeyType={i === 5 ? "done" : "next"}
                      onSubmitEditing={i === 5 ? handleVerifyOtp : undefined}
                      selectTextOnFocus
                    />
                  ))}
                </View>

                <Pressable
                  style={({ pressed }) => [styles.ctaBtn, !isOtpComplete && styles.ctaDisabled, { opacity: pressed ? 0.85 : 1 }]}
                  onPress={handleVerifyOtp}
                  disabled={!isOtpComplete || loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <>
                      <Feather name="shield" size={18} color="#FFFFFF" />
                      <Text style={styles.ctaBtnText}>Verify & Login</Text>
                    </>
                  )}
                </Pressable>

                <View style={styles.otpFooter}>
                  <Pressable onPress={handleResend} style={styles.resendBtn}>
                    <Feather name="refresh-cw" size={13} color="rgba(255,255,255,0.5)" />
                    <Text style={styles.resendText}>Resend OTP</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => { setStep("phone"); setOtp(["", "", "", "", "", ""]); }}
                    style={styles.changeBtn}
                  >
                    <Feather name="edit-2" size={13} color="rgba(255,255,255,0.5)" />
                    <Text style={styles.changeText}>Change Number</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              By continuing, you agree to our{" "}
              <Text style={styles.footerLink}>Terms of Service</Text>
              {" & "}
              <Text style={styles.footerLink}>Privacy Policy</Text>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1 },
  scroll: { paddingHorizontal: 24, flexGrow: 1, justifyContent: "center" },
  logoSection: { alignItems: "center", marginBottom: 4, position: "relative" },
  logoGlow: {
    position: "absolute",
    width: 148,
    height: 148,
    borderRadius: 74,
    backgroundColor: "rgba(255,138,0,0.2)",
    top: 0,
  },
  logoCircle: {
    width: 128,
    height: 128,
    borderRadius: 64,
    overflow: "hidden",
    borderWidth: 3,
    borderColor: "#FF8A00",
  },
  logo: { width: 128, height: 128 },
  brandSection: { alignItems: "center", marginBottom: 28 },
  brandName: { fontSize: 34, fontWeight: "900", color: "#FFFFFF", letterSpacing: -0.5, marginBottom: 6 },
  partnerBadge: {
    backgroundColor: "#FF8A00",
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 5,
    marginBottom: 8,
    elevation: 6,
  },
  partnerText: { color: "#FFFFFF", fontSize: 12, fontWeight: "900", letterSpacing: 2.5 },
  tagline: { color: "rgba(255,255,255,0.55)", fontSize: 13, letterSpacing: 0.3 },
  formCard: {
    backgroundColor: "rgba(255,255,255,0.07)",
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  formTitle: { color: "#FFFFFF", fontSize: 22, fontWeight: "800", marginBottom: 4 },
  formSub: { color: "rgba(255,255,255,0.55)", fontSize: 14, marginBottom: 20, lineHeight: 20 },
  inputLabel: { fontSize: 11, fontWeight: "700", letterSpacing: 0.8, marginBottom: 8 },
  phoneRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  phoneInput: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  hint: { color: "rgba(255,255,255,0.45)", fontSize: 13, marginBottom: 20, lineHeight: 18 },
  ctaBtn: {
    backgroundColor: "#FF8A00",
    borderRadius: 16,
    paddingVertical: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    elevation: 10,
  },
  ctaDisabled: { opacity: 0.45 },
  ctaBtnText: { color: "#FFFFFF", fontSize: 17, fontWeight: "800", letterSpacing: 0.2 },
  otpRow: { flexDirection: "row", justifyContent: "space-between", gap: 8, marginBottom: 24, marginTop: 4 },
  otpBox: { flex: 1, aspectRatio: 1, borderRadius: 14, borderWidth: 1.5, textAlign: "center", fontSize: 22, fontWeight: "800" },
  otpFooter: { flexDirection: "row", justifyContent: "space-between", marginTop: 16 },
  resendBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  resendText: { color: "rgba(255,255,255,0.5)", fontSize: 13, fontWeight: "600" },
  changeBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  changeText: { color: "rgba(255,255,255,0.5)", fontSize: 13, fontWeight: "600" },
  footer: { marginTop: 24, paddingHorizontal: 8 },
  footerText: { color: "rgba(255,255,255,0.35)", fontSize: 12, textAlign: "center", lineHeight: 18 },
  footerLink: { color: "#FFC107", fontWeight: "600" },
});
