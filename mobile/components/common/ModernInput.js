import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolateColor,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS } from "../../constants/theme";

export default function ModernInput({
  label,
  icon,
  rightIcon,
  onRightPress,
  editable = true,
  multiline = false,
  style,
  inputStyle,
  containerStyle,
  ...rest
}) {
  const focusAnim = useSharedValue(0);
  const [focused, setFocused] = useState(false);

  const animatedBox = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      focusAnim.value,
      [0, 1],
      [COLORS.border, COLORS.primary]
    ),
    backgroundColor: editable ? COLORS.surface : "#F1F5F9",
  }));

  const handleFocus = (e) => {
    setFocused(true);
    focusAnim.value = withTiming(1, { duration: 180 });
    rest.onFocus?.(e);
  };

  const handleBlur = (e) => {
    setFocused(false);
    focusAnim.value = withTiming(0, { duration: 180 });
    rest.onBlur?.(e);
  };

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Animated.View
        style={[
          styles.box,
          multiline && styles.boxMultiline,
          focused && styles.boxFocusedShadow,
          animatedBox,
          style,
        ]}
      >
        {icon ? (
          <Ionicons
            name={icon}
            size={19}
            color={focused ? COLORS.primary : COLORS.muted}
            style={[styles.leftIcon, multiline && styles.leftIconMultiline]}
          />
        ) : null}
        <TextInput
          {...rest}
          editable={editable}
          multiline={multiline}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholderTextColor={COLORS.subtle}
          style={[
            styles.input,
            multiline && styles.inputMultiline,
            !editable && styles.disabledText,
            inputStyle,
          ]}
        />
        {rightIcon ? (
          <TouchableOpacity
            onPress={onRightPress}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={styles.rightBtn}
          >
            <Ionicons name={rightIcon} size={20} color={COLORS.muted} />
          </TouchableOpacity>
        ) : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 7,
    letterSpacing: 0.1,
  },
  box: {
    minHeight: 52,
    borderWidth: 1.4,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  boxMultiline: {
    minHeight: 112,
    alignItems: "flex-start",
    paddingVertical: 12,
  },
  boxFocusedShadow: {
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 2,
  },
  leftIcon: {
    marginRight: 10,
  },
  leftIconMultiline: {
    marginTop: 2,
  },
  input: {
    flex: 1,
    fontSize: 14.5,
    color: COLORS.text,
    paddingVertical: 10,
  },
  inputMultiline: {
    paddingVertical: 0,
    minHeight: 86,
    textAlignVertical: "top",
  },
  disabledText: {
    color: COLORS.subtle,
  },
  rightBtn: {
    paddingLeft: 8,
  },
});
