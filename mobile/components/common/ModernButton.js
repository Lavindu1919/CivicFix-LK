import React from "react";
import { Text, ActivityIndicator, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AnimatedPressable from "./AnimatedPressable";
import { COLORS, RADIUS, SHADOWS } from "../../constants/theme";

export default function ModernButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = "primary", // primary | secondary | soft | danger | ghost
  icon,
  style,
  textStyle,
}) {
  const isDisabled = disabled || loading;

  const variantContainer = {
    primary: [styles.primary, SHADOWS.primary],
    secondary: [styles.secondary],
    soft: [styles.soft],
    danger: [styles.danger],
    ghost: [styles.ghost],
  }[variant] || [styles.primary, SHADOWS.primary];

  const textColor = {
    primary: "#FFFFFF",
    secondary: COLORS.secondary,
    soft: COLORS.primary,
    danger: COLORS.danger,
    ghost: COLORS.muted,
  }[variant] || "#FFFFFF";

  return (
    <AnimatedPressable
      onPress={onPress}
      disabled={isDisabled}
      scaleTo={0.97}
      style={[
        styles.base,
        ...variantContainer,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <View style={styles.inner}>
          {icon ? <Ionicons name={icon} size={19} color={textColor} /> : null}
          <Text style={[styles.text, { color: textColor }, textStyle]}>{title}</Text>
        </View>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: RADIUS.md,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 18,
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  primary: {
    backgroundColor: COLORS.primary,
  },
  secondary: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  soft: {
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  danger: {
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  ghost: {
    backgroundColor: "transparent",
  },
  disabled: {
    opacity: 0.6,
  },
  text: {
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
});
