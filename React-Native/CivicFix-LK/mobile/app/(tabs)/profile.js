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
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { COLORS, RADIUS, SHADOWS } from "../../constants/theme";
import { FadeInSection } from "../../components/common/MotionPrimitives";
import ModernInput from "../../components/common/ModernInput";
import ModernButton from "../../components/common/ModernButton";

export default function ProfileScreen() {
  const { user, logout, updateUser } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const initials = (user?.fullName || "C")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleSaveProfile = async () => {
    if (fullName.trim().length < 2) {
      Alert.alert("Validation", "Name must contain at least 2 characters.");
      return;
    }

    try {
      setSavingProfile(true);
      const res = await api.put("/auth/profile", {
        fullName: fullName.trim(),
        phone: phone.trim(),
      });
      updateUser(res.data.user);
      Alert.alert("Success", "Profile updated.");
    } catch (error) {
      Alert.alert(
        "Update failed",
        error.response?.data?.message || "Could not update your profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("Validation", "Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      Alert.alert("Validation", "New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Validation", "New passwords do not match.");
      return;
    }

    try {
      setSavingPassword(true);
      await api.put("/auth/password", { currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      Alert.alert("Success", "Password changed successfully.");
    } catch (error) {
      Alert.alert(
        "Change failed",
        error.response?.data?.message || "Could not change your password."
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Hero Header Card */}
          <FadeInSection index={0}>
            <View style={[styles.heroCard, SHADOWS.md]}>
              <View style={styles.heroBanner}>
                <View style={styles.heroOrb1} />
                <View style={styles.heroOrb2} />
              </View>

              <View style={styles.avatarRing}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initials}</Text>
                </View>
              </View>

              <Text style={styles.name}>{user?.fullName}</Text>
              <Text style={styles.email}>{user?.email}</Text>

              <View style={styles.roleBadge}>
                <Ionicons name="shield-checkmark-outline" size={13} color={COLORS.primary} />
                <Text style={styles.roleText}>{user?.role}</Text>
              </View>
            </View>
          </FadeInSection>

          {/* Personal information */}
          <FadeInSection index={1}>
            <View style={[styles.card, SHADOWS.sm]}>
              <View style={styles.cardHeader}>
                <View style={styles.cardTitleWrap}>
                  <View style={[styles.sectionIcon, { backgroundColor: COLORS.primarySoft }]}>
                    <Ionicons name="person-outline" size={16} color={COLORS.primary} />
                  </View>
                  <Text style={styles.cardTitle}>Personal Information</Text>
                </View>
              </View>

              <ModernInput
                label="Full name"
                icon="person-outline"
                value={fullName}
                onChangeText={setFullName}
                placeholder="Your full name"
              />

              <ModernInput
                label="Email (cannot be changed)"
                icon="mail-outline"
                value={user?.email}
                editable={false}
              />

              <ModernInput
                label="Phone number"
                icon="call-outline"
                value={phone}
                onChangeText={setPhone}
                placeholder="e.g. 0771234567"
                keyboardType="phone-pad"
              />

              <ModernButton
                title="Save Changes"
                icon="checkmark-outline"
                onPress={handleSaveProfile}
                loading={savingProfile}
                style={styles.cardBtn}
              />
            </View>
          </FadeInSection>

          {/* Change password */}
          <FadeInSection index={2}>
            <View style={[styles.card, SHADOWS.sm]}>
              <View style={styles.cardHeader}>
                <View style={styles.cardTitleWrap}>
                  <View style={[styles.sectionIcon, { backgroundColor: COLORS.accentSoft }]}>
                    <Ionicons name="lock-closed-outline" size={16} color={COLORS.accent} />
                  </View>
                  <Text style={styles.cardTitle}>Security &amp; Password</Text>
                </View>

                <TouchableOpacity
                  onPress={() => setShowPasswords(!showPasswords)}
                  style={styles.toggleEyeBtn}
                >
                  <Ionicons
                    name={showPasswords ? "eye-off-outline" : "eye-outline"}
                    size={19}
                    color={COLORS.muted}
                  />
                </TouchableOpacity>
              </View>

              <ModernInput
                label="Current password"
                icon="key-outline"
                value={currentPassword}
                onChangeText={setCurrentPassword}
                secureTextEntry={!showPasswords}
                autoCapitalize="none"
                placeholder="Current password"
              />

              <ModernInput
                label="New password"
                icon="lock-closed-outline"
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry={!showPasswords}
                autoCapitalize="none"
                placeholder="Minimum 8 characters"
              />

              <ModernInput
                label="Confirm new password"
                icon="shield-checkmark-outline"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showPasswords}
                autoCapitalize="none"
                placeholder="Repeat new password"
              />

              <ModernButton
                title="Update Password"
                icon="refresh-outline"
                onPress={handleChangePassword}
                loading={savingPassword}
                style={styles.cardBtn}
              />
            </View>
          </FadeInSection>

          {/* Logout */}
          <FadeInSection index={3}>
            <ModernButton
              title="Logout"
              icon="log-out-outline"
              variant="danger"
              onPress={handleLogout}
            />
          </FadeInSection>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 36 },

  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    alignItems: "center",
    paddingBottom: 22,
    marginBottom: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  heroBanner: {
    width: "100%",
    height: 82,
    backgroundColor: COLORS.primary,
    overflow: "hidden",
  },
  heroOrb1: {
    position: "absolute",
    right: -25,
    top: -35,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255,255,255,0.14)",
  },
  heroOrb2: {
    position: "absolute",
    left: -20,
    bottom: -45,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  avatarRing: {
    marginTop: -46,
    padding: 4,
    borderRadius: 50,
    backgroundColor: COLORS.surface,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  avatarText: { fontSize: 28, fontWeight: "800", color: COLORS.primary },
  name: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.secondary,
    marginTop: 12,
    letterSpacing: -0.3,
  },
  email: { fontSize: 13.5, color: COLORS.muted, marginTop: 4 },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 10,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  roleText: { fontSize: 11, fontWeight: "800", color: COLORS.primary, letterSpacing: 0.5 },

  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 18,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  cardTitleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  sectionIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { fontSize: 16, fontWeight: "800", color: COLORS.secondary },
  toggleEyeBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  cardBtn: {
    marginTop: 20,
  },
});
