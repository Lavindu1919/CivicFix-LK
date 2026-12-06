import React from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "../../context/AuthContext";

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Ionicons name="person" size={40} color="#2563EB" />
      </View>

      <Text style={styles.name}>
        {user?.fullName || "Citizen"}
      </Text>

      <Text style={styles.email}>
        {user?.email || ""}
      </Text>

      <Text style={styles.role}>
        {user?.role || "CITIZEN"}
      </Text>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
      >
        <Ionicons name="log-out-outline" size={21} color="#DC2626" />

        <Text style={styles.logoutText}>
          Logout
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
    backgroundColor: "#F8FAFC",
  },

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#DBEAFE",
    alignItems: "center",
    justifyContent: "center",
  },

  name: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#0F172A",
    marginTop: 18,
  },

  email: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 7,
  },

  role: {
    fontSize: 12,
    color: "#2563EB",
    fontWeight: "bold",
    marginTop: 10,
  },

  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FEE2E2",
    padding: 15,
    borderRadius: 12,
    width: "100%",
    marginTop: 35,
  },

  logoutText: {
    color: "#DC2626",
    fontWeight: "bold",
    marginLeft: 10,
    fontSize: 15,
  },
});