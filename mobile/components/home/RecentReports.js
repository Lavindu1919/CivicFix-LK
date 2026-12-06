import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { COLORS } from "../../constants/theme";

const ICONS = {
  ROAD_DAMAGE: "warning-outline",
  GARBAGE: "trash-outline",
  STREETLIGHT: "bulb-outline",
  DRAINAGE: "water-outline",
  WATER_LEAK: "water-outline",
  OTHER: "help-circle-outline",
};

const STATUS_COLORS = {
  PENDING: "#DC2626",
  UNDER_REVIEW: "#7C3AED",
  IN_PROGRESS: "#D97706",
  RESOLVED: "#16A34A",
};

export default function RecentReports({ reports }) {
  if (!reports.length) {
    return <Text style={styles.empty}>No community reports yet.</Text>;
  }

  return (
    <View style={styles.container}>
      {reports.map((r) => (
        <TouchableOpacity
          key={r._id}
          style={styles.card}
          onPress={() => router.push(`/report-details/${r._id}`)}
        >
          <View style={styles.iconBox}>
            <Ionicons name={ICONS[r.category] || "help-circle-outline"} size={23} color={COLORS.primary} />
          </View>

          <View style={styles.details}>
            <Text style={styles.title} numberOfLines={1}>{r.title}</Text>
            <Text style={styles.location} numberOfLines={1}>
              {r.address || r.category.replace("_", " ")}
            </Text>
          </View>

          <Text style={[styles.status, { color: STATUS_COLORS[r.status] }]}>
            {r.status.replace("_", " ")}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  empty: { color: COLORS.muted, fontSize: 13 },
  card: {
    backgroundColor: COLORS.white, padding: 14, borderRadius: 15, flexDirection: "row",
    alignItems: "center", borderWidth: 1, borderColor: COLORS.border,
  },
  iconBox: {
    width: 42, height: 42, borderRadius: 12, backgroundColor: "#EFF6FF",
    justifyContent: "center", alignItems: "center",
  },
  details: { flex: 1, marginLeft: 12, marginRight: 8 },
  title: { fontSize: 14, fontWeight: "bold", color: COLORS.text },
  location: { fontSize: 11, color: COLORS.muted, marginTop: 4 },
  status: { fontSize: 10, fontWeight: "bold" },
});