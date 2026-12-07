import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "../../context/AuthContext";
import { COLORS, RADIUS, SHADOWS } from "../../constants/theme";
import { FadeInSection } from "../../components/common/MotionPrimitives";
import ModernInput from "../../components/common/ModernInput";
import ModernButton from "../../components/common/ModernButton";

export default function RegisterScreen() {
  const { register } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      Alert.alert("Validation", "Please fill in all required fields.");
      return;
    }

    if (password.length < 8) {
      Alert.alert("Validation", "Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Validation", "Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      await register({
        fullName,
        email,
        password,
        phone,
      });
      router.replace("/(tabs)");
    } catch (error) {
      Alert.alert(
        "Registration Failed",
        error.response?.data?.message || "Unable to create your account."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.bgOrbTop} />

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <FadeInSection index={0}>
          <View style={[styles.logo, SHADOWS.primary]}>
            <Ionicons name="person-add" size={30} color="#FFFFFF" />
          </View>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>
            Join CivicFix LK and help build a cleaner, safer community.
          </Text>
        </FadeInSection>

        <FadeInSection index={1}>
          <View style={[styles.card, SHADOWS.md]}>
            <ModernInput
              label="Full Name *"
              icon="person-outline"
              placeholder="Enter your full name"
              value={fullName}
              onChangeText={setFullName}
              containerStyle={{ marginTop: 0 }}
            />

            <ModernInput
              label="Email Address *"
              icon="mail-outline"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <ModernInput
              label="Phone Number"
              icon="call-outline"
              placeholder="077 123 4567"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />

            <ModernInput
              label="Password *"
              icon="lock-closed-outline"
              placeholder="Minimum 8 characters"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              rightIcon={showPassword ? "eye-off-outline" : "eye-outline"}
              onRightPress={() => setShowPassword(!showPassword)}
            />

            <ModernInput
              label="Confirm Password *"
              icon="shield-checkmark-outline"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />

            <ModernButton
              title="Create Account"
              icon="checkmark-circle-outline"
              onPress={handleRegister}
              loading={loading}
              style={styles.submitBtn}
            />
          </View>
        </FadeInSection>

        <FadeInSection index={2}>
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account?</Text>
            <TouchableOpacity onPress={() => router.replace("/(auth)/login")}>
              <Text style={styles.link}> Sign In</Text>
            </TouchableOpacity>
          </View>
        </FadeInSection>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  bgOrbTop: {
    position: "absolute",
    top: -120,
    left: -70,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "#DBEAFE",
    opacity: 0.5,
  },
  content: {
    padding: 22,
    paddingTop: 54,
    paddingBottom: 40,
  },
  logo: {
    width: 66,
    height: 66,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 16,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.6)",
  },
  title: {
    fontSize: 27,
    fontWeight: "800",
    textAlign: "center",
    color: COLORS.secondary,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13.5,
    textAlign: "center",
    color: COLORS.muted,
    marginTop: 6,
    marginBottom: 22,
    lineHeight: 19,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  submitBtn: {
    marginTop: 22,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 22,
  },
  footerText: {
    fontSize: 14,
    color: COLORS.muted,
  },
  link: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: "700",
  },
});
