import React from "react";
import { View, ActivityIndicator, StyleSheet, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Redirect } from "expo-router";

import { useAuth } from "../context/AuthContext";
import { COLORS, SHADOWS } from "../constants/theme";

export default function Index() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={[styles.logoBox, SHADOWS.primary]}>
          <Ionicons name="location" size={34} color="#FFFFFF" />
        </View>
        <Text style={styles.brand}>CivicFix LK</Text>
        <ActivityIndicator
          size="small"
          color={COLORS.primary}
          style={styles.spinner}
        />
      </View>
    );
  }

  return user ? (
    <Redirect href="/(tabs)" />
  ) : (
    <Redirect href="/(auth)/login" />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },
  logoBox: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  brand: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.secondary,
    letterSpacing: -0.3,
  },
  spinner: {
    marginTop: 18,
  },
});
