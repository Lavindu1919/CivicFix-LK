import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { STATUS_META, CATEGORY_META, COLORS } from "../../constants/theme";
import { PulseDot } from "./MotionPrimitives";

export function StatusBadge({ status, size = "sm", style }) {
  const meta = STATUS_META[status] || {
    label: (status || "Unknown").replace(/_/g, " "),
    color: COLORS.muted,
    bg: COLORS.borderLight,
  };

  const isLive = status === "IN_PROGRESS" || status === "UNDER_REVIEW";

  return (
    <View
      style={[
        styles.badge,
        size === "md" && styles.badgeMd,
        { backgroundColor: meta.bg },
        style,
      ]}
    >
      {isLive ? (
        <PulseDot color={meta.color} size={6} />
      ) : (
        <View style={[styles.dot, { backgroundColor: meta.color }]} />
      )}
      <Text style={[styles.label, size === "md" && styles.labelMd, { color: meta.color }]}>
        {meta.label}
      </Text>
    </View>
  );
}

export function CategoryIconBox({ category, size = 44, iconSize = 22, style }) {
  const meta = CATEGORY_META[category] || CATEGORY_META.OTHER;

  return (
    <View
      style={[
        styles.iconBox,
        {
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.32),
          backgroundColor: meta.bg,
        },
        style,
      ]}
    >
      <Ionicons name={meta.icon} size={iconSize} color={meta.color} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: "flex-start",
  },
  badgeMd: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  labelMd: {
    fontSize: 12,
  },
  iconBox: {
    alignItems: "center",
    justifyContent: "center",
  },
});
