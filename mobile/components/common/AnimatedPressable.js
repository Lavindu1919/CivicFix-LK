import React from "react";
import { Pressable } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";

const AnimatedPressableBase = Animated.createAnimatedComponent(Pressable);

const SPRING_CONFIG = {
  damping: 16,
  stiffness: 340,
  mass: 0.7,
};

export default function AnimatedPressable({
  children,
  style,
  scaleTo = 0.97,
  disabled = false,
  onPress,
  onPressIn,
  onPressOut,
  ...rest
}) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const handlePressIn = (e) => {
    if (!disabled) {
      scale.value = withSpring(scaleTo, SPRING_CONFIG);
      opacity.value = withSpring(0.92, SPRING_CONFIG);
    }
    onPressIn?.(e);
  };

  const handlePressOut = (e) => {
    scale.value = withSpring(1, SPRING_CONFIG);
    opacity.value = withSpring(1, SPRING_CONFIG);
    onPressOut?.(e);
  };

  return (
    <AnimatedPressableBase
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      style={[style, animatedStyle]}
      {...rest}
    >
      {children}
    </AnimatedPressableBase>
  );
}
