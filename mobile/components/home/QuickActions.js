import React from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

import { COLORS } from "../../constants/theme";

export default function QuickActions() {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.reportButton}
        onPress={() => router.push("/report")}
      >
        <View style={styles.reportIcon}>
          <Ionicons
            name="add-circle-outline"
            size={28}
            color="#FFFFFF"
          />
        </View>

        <View style={styles.buttonText}>
          <Text style={styles.reportTitle}>
            Report an Issue
          </Text>

          <Text style={styles.reportSubtitle}>
            Help improve your community
          </Text>
        </View>

        <Ionicons
          name="arrow-forward"
          size={22}
          color="#FFFFFF"
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 5,
  },

  reportButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 18,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
  },

  reportIcon: {
    width: 46,
    height: 46,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  buttonText: {
    flex: 1,
    marginLeft: 12,
  },

  reportTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  reportSubtitle: {
    fontSize: 11,
    color: "#DBEAFE",
    marginTop: 4,
  },
});