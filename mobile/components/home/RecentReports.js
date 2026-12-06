import React from "react";

import {
  View,
  Text,
  StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../../constants/theme";

const reports = [
  {
    title: "Damaged Road",
    location: "Near Main Street",
    status: "In Progress",
    color: "#D97706",
    icon: "warning-outline",
  },
  {
    title: "Garbage Overflow",
    location: "Near Public Park",
    status: "Resolved",
    color: "#16A34A",
    icon: "trash-outline",
  },
  {
    title: "Broken Streetlight",
    location: "Near School Road",
    status: "Pending",
    color: "#DC2626",
    icon: "bulb-outline",
  },
];

export default function RecentReports() {
  return (
    <View style={styles.container}>
      {reports.map((report, index) => (
        <View key={index} style={styles.card}>
          <View style={styles.iconBox}>
            <Ionicons
              name={report.icon}
              size={23}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.details}>
            <Text style={styles.title}>
              {report.title}
            </Text>

            <Text style={styles.location}>
              {report.location}
            </Text>
          </View>

          <Text
            style={[
              styles.status,
              { color: report.color },
            ]}
          >
            {report.status}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },

  card: {
    backgroundColor: COLORS.white,
    padding: 14,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
  },

  details: {
    flex: 1,
    marginLeft: 12,
  },

  title: {
    fontSize: 14,
    fontWeight: "bold",
    color: COLORS.text,
  },

  location: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 4,
  },

  status: {
    fontSize: 10,
    fontWeight: "bold",
  },
});