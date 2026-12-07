import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";

import { COLORS, RADIUS, SHADOWS } from "../../constants/theme";
import AnimatedPressable from "../common/AnimatedPressable";
import { FadeInSection } from "../common/MotionPrimitives";

export default function QuickActions() {
  const arrowX = useSharedValue(0);

  useEffect(() => {
    arrowX.value = withRepeat(
      withSequence(
        withTiming(4, { duration: 900, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 900, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, [arrowX]);

  const arrowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: arrowX.value }],
  }));

  return (
    <FadeInSection index={2} style={styles.container}>
      <AnimatedPressable
        style={[styles.reportButton, SHADOWS.primary]}
        onPress={() => router.push("/report")}
        scaleTo={0.97}
      >
        {/* Decorative layered circles */}
        <View style={styles.decorCircleLarge} />
        <View style={styles.decorCircleSmall} />

        <View style={styles.reportIcon}>
          <Ionicons name="camera" size={24} color="#FFFFFF" />
        </View>

        <View style={styles.buttonText}>
          <View style={styles.pillTag}>
            <Ionicons name="sparkles" size={11} color="#E0E7FF" />
            <Text style={styles.pillTagText}>AI-Assisted</Text>
          </View>
          <Text style={styles.reportTitle}>Report an Issue</Text>
          <Text style={styles.reportSubtitle}>
            Snap a photo &amp; pin the location in seconds
          </Text>
        </View>

        <Animated.View style={[styles.arrowBadge, arrowStyle]}>
          <Ionicons name="arrow-forward" size={18} color={COLORS.primary} />
        </Animated.View>
      </AnimatedPressable>

      <View style={styles.secondaryRow}>
        <AnimatedPressable
          style={[styles.secondaryCard, SHADOWS.sm]}
          onPress={() => router.push("/(tabs)/map")}
          scaleTo={0.96}
        >
          <View style={[styles.miniIcon, { backgroundColor: COLORS.infoSoft }]}>
            <Ionicons name="map-outline" size={18} color={COLORS.info} />
          </View>
          <View style={styles.miniTextWrap}>
            <Text style={styles.miniTitle}>Explore Map</Text>
            <Text style={styles.miniSub}>Nearby issues</Text>
          </View>
        </AnimatedPressable>

        <AnimatedPressable
          style={[styles.secondaryCard, SHADOWS.sm]}
          onPress={() => router.push("/(tabs)/reports")}
          scaleTo={0.96}
        >
          <View style={[styles.miniIcon, { backgroundColor: COLORS.accentSoft }]}>
            <Ionicons name="list-outline" size={18} color={COLORS.accent} />
          </View>
          <View style={styles.miniTextWrap}>
            <Text style={styles.miniTitle}>My Reports</Text>
            <Text style={styles.miniSub}>Track updates</Text>
          </View>
        </AnimatedPressable>
      </View>
    </FadeInSection>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  reportButton: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
  decorCircleLarge: {
    position: "absolute",
    right: -28,
    top: -36,
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  decorCircleSmall: {
    position: "absolute",
    right: 45,
    bottom: -35,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  reportIcon: {
    width: 50,
    height: 50,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },
  buttonText: {
    flex: 1,
    marginLeft: 14,
    marginRight: 8,
  },
  pillTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.16)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    marginBottom: 5,
  },
  pillTagText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#E0E7FF",
  },
  reportTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.2,
  },
  reportSubtitle: {
    fontSize: 12,
    color: "#DBEAFE",
    marginTop: 3,
  },
  arrowBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryRow: {
    flexDirection: "row",
    gap: 10,
  },
  secondaryCard: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    gap: 10,
  },
  miniIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  miniTextWrap: {
    flex: 1,
  },
  miniTitle: {
    fontSize: 13.5,
    fontWeight: "700",
    color: COLORS.secondary,
  },
  miniSub: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 1,
  },
});
