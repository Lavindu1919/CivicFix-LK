import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SHADOWS } from "../../constants/theme";
import { FadeInSection, AnimatedNumber } from "../common/MotionPrimitives";

export default function ReportStats({ stats = { submitted: 0, inProgress: 0, resolved: 0 } }) {
  const items = [
    {
      title: "Submitted",
      value: stats?.submitted ?? 0,
      icon: "document-text-outline",
      color: COLORS.primary,
      background: COLORS.primarySoft,
    },
    {
      title: "In Progress",
      value: stats?.inProgress ?? 0,
      icon: "time-outline",
      color: COLORS.warning,
      background: COLORS.warningSoft,
    },
    {
      title: "Resolved",
      value: stats?.resolved ?? 0,
      icon: "checkmark-circle-outline",
      color: COLORS.success,
      background: COLORS.successSoft,
    },
  ];

  return (
    <View style={styles.container}>
      {items.map((item, idx) => (
        <FadeInSection key={item.title} index={idx + 1} style={styles.cardWrap}>
          <View style={[styles.card, SHADOWS.sm]}>
            <View style={[styles.accentBar, { backgroundColor: item.color }]} />
            <View style={[styles.iconContainer, { backgroundColor: item.background }]}>
              <Ionicons name={item.icon} size={19} color={item.color} />
            </View>

            <AnimatedNumber value={item.value} style={styles.value} />

            <Text style={styles.title}>{item.title}</Text>
          </View>
        </FadeInSection>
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
  cardWrap: {
    flex: 1,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    overflow: "hidden",
  },
  accentBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  value: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.secondary,
    marginTop: 12,
    letterSpacing: -0.5,
  },
  title: {
    fontSize: 11.5,
    fontWeight: "600",
    color: COLORS.muted,
    marginTop: 3,
  },
});
