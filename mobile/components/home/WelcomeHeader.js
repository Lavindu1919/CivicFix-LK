import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../../constants/theme";

export default function WelcomeHeader({ name = "Citizen", unread = 0, onBellPress }) {
  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.greeting}>Welcome back 👋</Text>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.subtitle}>Let's make our community better.</Text>
      </View>

      <TouchableOpacity style={styles.notification} onPress={onBellPress}>
        <Ionicons name="notifications-outline" size={24} color={COLORS.text} />
        {unread > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{unread > 9 ? "9+" : unread}</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  greeting: { fontSize: 14, color: COLORS.muted },
  name: { fontSize: 25, fontWeight: "bold", color: COLORS.secondary, marginTop: 4 },
  subtitle: { fontSize: 13, color: COLORS.muted, marginTop: 5 },
  notification: {
    width: 46, height: 46, backgroundColor: COLORS.white, borderRadius: 15,
    alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: COLORS.border,
  },
  badge: {
    position: "absolute", top: -4, right: -4, minWidth: 18, height: 18, borderRadius: 9,
    backgroundColor: COLORS.danger, alignItems: "center", justifyContent: "center", paddingHorizontal: 4,
  },
  badgeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "bold" },
});