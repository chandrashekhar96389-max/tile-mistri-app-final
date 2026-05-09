import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const { width } = Dimensions.get("window");

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login } = useApp();
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [loading, setLoading] = useState(false);
  const phoneRef = useRef<TextInput>(null);
  const otpRef = useRef<TextInput>(null);

  const logoScale = useSharedValue(0.8);
  const logoOpacity = useSharedValue(0);
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    logoScale.value = withSpring(1, { damping: 12, stiffness: 100 });
    logoOpacity.value = withTiming(1, { duration: 800 });
    pulseScale.value = withRepeat(
      withSequence(withTiming(1.05, { duration: 1500 }), withTiming(1, { duration: 1500 })),
      -1,
      true
    );
  }, []);

  const logoAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const handleSendOtp = async () => {
    if (phone.length < 10) return;
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1500));
    setLoading(false);
    setStep("otp");
    setTimeout(() => otpRef.current?.focus(), 300);
  };

  const handleVerifyOtp = async () => {
    if (otp.length < 4) return;
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    await login();
    router.replace("/(tabs)/home");
  };

  const isPhoneValid = phone.length === 10;
  const isOtpValid = otp.length === 6;

  return (
    <LinearGradient colors={["#061555", "#0A2A8B", "#1A3FC5"]} style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={[styles.content, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }]}>
          <Animated.View style={[styles.logoSection, logoAnimStyle]}>
            <Animated.View style={[styles.logoGlow, pulseStyle]} />
            <Image
              source={require("../assets/images/icon.png")}
              style={styles.logo}
              contentFit="contain"
            />
            <Animated.View entering={FadeInDown.delay(400).springify()}>
              <Text style={styles.brandName}>TileMistri</Text>
              <View style={styles.partnerBadge}>
                <Text style={styles.partnerText}>PARTNER</Text>
              </View>
              <Text style={styles.tagline}>Professional Tile Work Platform</Text>
            </Animated.View>
          </Animated.View>

          <Animated.View
            style={styles.formCard}
            entering={FadeInUp.delay(600).springify()}
          >
            <Text style={styles.formTitle}>
              {step === "phone" ? "Partner Login" : "Enter OTP"}
            </Text>
            <Text style={styles.formSub}>
              {step === "phone"
                ? "Enter your registered mobile number"
                : `OTP sent to +91 ${phone}`}
            </Text>

            {step === "phone" ? (
              <Animated.View entering={FadeIn.delay(100)}>
                <View style={styles.inputRow}>
                  <View style={styles.countryCode}>
                    <Text style={styles.countryCodeText}>🇮🇳 +91</Text>
                  </View>
                  <TextInput
                    ref={phoneRef}
                    style={styles.input}
                    placeholder="Mobile Number"
                    placeholderTextColor="rgba(255,255,255,0.4)"
                    keyboardType="phone-pad"
                    maxLength={10}
                    value={phone}
                    onChangeText={setPhone}
                    returnKeyType="done"
                    onSubmitEditing={handleSendOtp}
                  />
                </View>
                <Pressable
                  style={[styles.ctaButton, !isPhoneValid && styles.ctaDisabled]}
                  onPress={handleSendOtp}
                  disabled={!isPhoneValid || loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <Text style={styles.ctaText}>Get OTP</Text>
                      <Feather name="arrow-right" size={18} color="#FFFFFF" />
                    </>
                  )}
                </Pressable>
              </Animated.View>
            ) : (
              <Animated.View entering={FadeIn.delay(100)}>
                <TextInput
                  ref={otpRef}
                  style={[styles.input, styles.otpInput]}
                  placeholder="Enter 6-digit OTP"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={otp}
                  onChangeText={setOtp}
                  returnKeyType="done"
                  onSubmitEditing={handleVerifyOtp}
                />
                <Pressable
                  style={[styles.ctaButton, !isOtpValid && styles.ctaDisabled]}
                  onPress={handleVerifyOtp}
                  disabled={!isOtpValid || loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <Text style={styles.ctaText}>Verify & Login</Text>
                      <Feather name="check" size={18} color="#FFFFFF" />
                    </>
                  )}
                </Pressable>
                <Pressable onPress={() => setStep("phone")} style={styles.backLink}>
                  <Feather name="arrow-left" size={14} color="rgba(255,255,255,0.6)" />
                  <Text style={styles.backLinkText}>Change number</Text>
                </Pressable>
              </Animated.View>
            )}
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(900)} style={styles.footer}>
            <Text style={styles.footerText}>
              By continuing, you agree to TileMistri's{" "}
              <Text style={styles.footerLink}>Terms & Privacy Policy</Text>
            </Text>
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1 },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "space-between",
  },
  logoSection: {
    alignItems: "center",
    paddingTop: 20,
    position: "relative",
  },
  logoGlow: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(255,138,0,0.2)",
    top: 0,
  },
  logo: {
    width: 130,
    height: 130,
    marginBottom: 16,
  },
  brandName: {
    fontSize: 36,
    fontWeight: "900",
    color: "#FFFFFF",
    textAlign: "center",
    letterSpacing: -0.5,
  },
  partnerBadge: {
    backgroundColor: "#FF8A00",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 4,
    alignSelf: "center",
    marginTop: 6,
    marginBottom: 8,
  },
  partnerText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 2,
  },
  tagline: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 13,
    textAlign: "center",
    letterSpacing: 0.3,
  },
  formCard: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  formTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 6,
  },
  formSub: {
    fontSize: 14,
    color: "rgba(255,255,255,0.6)",
    marginBottom: 20,
  },
  inputRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  countryCode: {
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 14,
    paddingHorizontal: 12,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  countryCodeText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  input: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    marginBottom: 14,
  },
  otpInput: {
    textAlign: "center",
    fontSize: 24,
    letterSpacing: 8,
  },
  ctaButton: {
    backgroundColor: "#FF8A00",
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: "#FF8A00",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  ctaDisabled: {
    opacity: 0.5,
  },
  ctaText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },
  backLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 16,
  },
  backLinkText: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 14,
  },
  footer: {
    paddingBottom: 8,
  },
  footerText: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },
  footerLink: {
    color: "#FFC107",
    fontWeight: "600",
  },
});
