import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SHADOWS } from "../../constants/theme";
import AnimatedPressable from "../common/AnimatedPressable";
import { FadeInSection, PulseDot } from "../common/MotionPrimitives";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function WelcomeHeader({ name = "Citizen", unread = 0, onBellPress }) {
  return (
    <FadeInSection index={0}>
      <View style={styles.container}>
        <View style={styles.left}>
          <View style={styles.greetingPill}>
            <Ionicons name="sparkles" size={12} color={COLORS.primary} />
            <Text style={styles.greeting}>{getGreeting()}</Text>
          </View>
          <Text style={styles.name} numberOfLines={1}>
            Hello, {name}
          </Text>
          <Text style={styles.subtitle}>
            Let&apos;s make our community cleaner &amp; safer.
          </Text>
        </View>

        <AnimatedPressable
          style={[styles.notification, SHADOWS.sm]}
          onPress={onBellPress}
          scaleTo={0.92}
        >
          <Ionicons
            name={unread > 0 ? "notifications" : "notifications-outline"}
            size={22}
            color={unread > 0 ? COLORS.primary : COLORS.text}
          />
          {unread > 0 && (
            <View style={styles.badge}>
              <PulseDot color={COLORS.danger} size={6} style={styles.badgePulse} />
              <Text style={styles.badgeText}>{unread > 9 ? "9+" : unread}</Text>
            </View>
          )}
        </AnimatedPressable>
      </View>
    </FadeInSection>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  left: {
    flex: 1,
    paddingRight: 12,
  },
  greetingPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 5,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    marginBottom: 8,
  },
  greeting: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.primary,
  },
  name: {
    fontSize: 27,
    fontWeight: "800",
    color: COLORS.secondary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 4,
  },
  notification: {
    width: 48,
    height: 48,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  badge: {
    position: "absolute",
    top: -5,
    right: -5,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.danger,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: COLORS.background,
  },
  badgePulse: {
    position: "absolute",
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
  },
});
