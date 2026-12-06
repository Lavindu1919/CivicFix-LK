import React from "react";
import {
  View,
  Text,
  StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../../constants/theme";

const stats = [
  {
    title: "Submitted",
    value: "12",
    icon: "document-text-outline",
    color: "#2563EB",
    background: "#DBEAFE",
  },
  {
    title: "In Progress",
    value: "5",
    icon: "time-outline",
    color: "#D97706",
    background: "#FEF3C7",
  },
  {
    title: "Resolved",
    value: "7",
    icon: "checkmark-circle-outline",
    color: "#16A34A",
    background: "#DCFCE7",
  },
];

export default function ReportStats() {
  return (
    <View style={styles.container}>
      {stats.map((item) => (
        <View key={item.title} style={styles.card}>
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: item.background },
            ]}
          >
            <Ionicons
              name={item.icon}
              size={20}
              color={item.color}
            />
          </View>

          <Text style={styles.value}>
            {item.value}
          </Text>

          <Text style={styles.title}>
            {item.title}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },

  card: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  value: {
    fontSize: 22,
    fontWeight: "bold",
    color: COLORS.secondary,
    marginTop: 12,
  },

  title: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 4,
  },
});