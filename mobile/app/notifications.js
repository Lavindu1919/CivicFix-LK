import React, { useCallback, useState } from "react";
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator,
} from "react-native";
import { useFocusEffect, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import api from "../services/api";

export default function NotificationsScreen() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await api.get("/notifications");
      setItems(res.data.notifications);
    } catch (e) {
      console.log("Load notifications failed:", e.message);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const open = async (item) => {
    if (!item.isRead) {
      try {
        await api.patch(`/notifications/${item._id}/read`);
        setItems((prev) => prev.map((n) => (n._id === item._id ? { ...n, isRead: true } : n)));
      } catch (e) {
        console.log("Mark read failed:", e.message);
      }
    }
    if (item.report) router.push(`/report-details/${item.report}`);
  };

  const markAll = async () => {
    try {
      await api.patch("/notifications/read-all");
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (e) {
      console.log("Mark all failed:", e.message);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.heading}>Notifications</Text>
        <TouchableOpacity onPress={markAll}>
          <Text style={styles.markAll}>Mark all read</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No notifications yet.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, !item.isRead && styles.cardUnread]}
            onPress={() => open(item)}
          >
            <View style={styles.iconBox}>
              <Ionicons name="notifications" size={20} color="#2563EB" />
            </View>
            <View style={styles.info}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.message}>{item.message}</Text>
              <Text style={styles.time}>{new Date(item.createdAt).toLocaleString()}</Text>
            </View>
            {!item.isRead && <View style={styles.dot} />}
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { flex: 1, backgroundColor: "#F8FAFC", paddingTop: 50 },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 20, marginBottom: 8,
  },
  back: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: "#FFFFFF",
    alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#E2E8F0",
  },
  heading: { fontSize: 18, fontWeight: "bold", color: "#0F172A" },
  markAll: { fontSize: 12, color: "#2563EB", fontWeight: "600" },
  list: { padding: 20, gap: 10 },
  empty: { textAlign: "center", color: "#64748B", marginTop: 40 },
  card: {
    flexDirection: "row", alignItems: "center", backgroundColor: "#FFFFFF", padding: 14,
    borderRadius: 14, borderWidth: 1, borderColor: "#E2E8F0",
  },
  cardUnread: { backgroundColor: "#EFF6FF", borderColor: "#BFDBFE" },
  iconBox: {
    width: 38, height: 38, borderRadius: 12, backgroundColor: "#DBEAFE",
    alignItems: "center", justifyContent: "center", marginRight: 12,
  },
  info: { flex: 1 },
  title: { fontSize: 14, fontWeight: "bold", color: "#1E293B" },
  message: { fontSize: 13, color: "#475569", marginTop: 3 },
  time: { fontSize: 11, color: "#94A3B8", marginTop: 5 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: "#2563EB", marginLeft: 8 },
});