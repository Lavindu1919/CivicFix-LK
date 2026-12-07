import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, {
  FadeInDown,
  FadeIn,
  LinearTransition,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { COLORS, RADIUS } from "../../constants/theme";

export function FadeInSection({
  children,
  index = 0,
  delayStep = 65,
  offset = 14,
  style,
  enableLayout = false,
}) {
  const entering = FadeInDown.delay(Math.min(index * delayStep, 400))
    .duration(420)
    .withInitialValues({ transform: [{ translateY: offset }], opacity: 0 });

  return (
    <Animated.View
      entering={entering}
      layout={enableLayout ? LinearTransition.springify().damping(18) : undefined}
      style={style}
    >
      {children}
    </Animated.View>
  );
}

export function PulseDot({ color = COLORS.danger, size = 9, style }) {
  const scale = useSharedValue(1);
  const ringOpacity = useSharedValue(0.65);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.9, { duration: 1100, easing: Easing.out(Easing.ease) }),
        withTiming(1, { duration: 0 })
      ),
      -1,
      false
    );
    ringOpacity.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 1100, easing: Easing.out(Easing.ease) }),
        withTiming(0.65, { duration: 0 })
      ),
      -1,
      false
    );
  }, [ringOpacity, scale]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: ringOpacity.value,
  }));

  return (
    <View style={[{ width: size, height: size, alignItems: "center", justifyContent: "center" }, style]}>
      <Animated.View
        style={[
          {
            position: "absolute",
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: color,
          },
          pulseStyle,
        ]}
      />
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

export function AnimatedNumber({ value = 0, style }) {
  const target = Number.isFinite(Number(value)) ? Number(value) : 0;
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    let frameId;
    const duration = 520;
    const startTime = Date.now();
    const startValue = 0;

    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(startValue + (target - startValue) * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target]);

  return (
    <Animated.View entering={FadeIn.duration(260)}>
      <Text style={style}>{display}</Text>
    </Animated.View>
  );
}

export function SkeletonBox({ width = "100%", height = 16, radius = RADIUS.sm, style }) {
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.9, { duration: 750, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.45, { duration: 750, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, [opacity]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius: radius,
          backgroundColor: "#E2E8F0",
        },
        animStyle,
        style,
      ]}
    />
  );
}

export function SkeletonCardList({ count = 4 }) {
  return (
    <View style={styles.skeletonWrap}>
      {Array.from({ length: count }).map((_, idx) => (
        <View key={idx} style={styles.skeletonCard}>
          <SkeletonBox width={46} height={46} radius={14} />
          <View style={styles.skeletonLines}>
            <SkeletonBox width="72%" height={14} radius={6} />
            <SkeletonBox width="48%" height={11} radius={6} style={{ marginTop: 8 }} />
          </View>
          <SkeletonBox width={64} height={22} radius={11} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  skeletonWrap: {
    gap: 12,
  },
  skeletonCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  skeletonLines: {
    flex: 1,
    marginLeft: 12,
    marginRight: 12,
  },
});
