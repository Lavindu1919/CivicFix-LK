import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../../constants/theme";

export default function WelcomeHeader() {
  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.greeting}>
          Welcome back 👋
        </Text>

        <Text style={styles.name}>
          Citizen
        </Text>

        <Text style={styles.subtitle}>
          Let's make our community better.
        </Text>
      </View>

      <View style={styles.notification}>
        <Ionicons
          name="notifications-outline"
          size={24}
          color={COLORS.text}
        />

        <View style={styles.badge} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  greeting: {
    fontSize: 14,
    color: COLORS.muted,
  },

  name: {
    fontSize: 25,
    fontWeight: "bold",
    color: COLORS.secondary,
    marginTop: 4,
  },

  subtitle: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 5,
  },

  notification: {
    width: 46,
    height: 46,
    backgroundColor: COLORS.white,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  badge: {
    position: "absolute",
    top: 9,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.danger,
  },
});