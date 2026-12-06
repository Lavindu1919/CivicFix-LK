import React, { useCallback, useState } from "react";
import {
  View, Text, FlatList, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl,
} from "react-native";
import { useFocusEffect, router } from "expo-router";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const STATUS_COLORS = {
  PENDING: "#DC2626",
  UNDER_REVIEW: "#7C3AED",
  IN_PROGRESS: "#D97706",
  RESOLVED: "#16A34A",
};

const FILTERS = ["ALL", "PENDING", "UNDER_REVIEW", "IN_PROGRESS", "RESOLVED"];

export default function ManageScreen() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (status = filter) => {
    try {
      const params = status === "ALL" ? {} : { status };
      const res = await api.get("/reports/manage", { params });
      setReports(res.data.reports);
    } catch (e) {
      console.log("Manage load failed:", e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      load();
    }, [filter])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>
        {user.role === "ADMIN" ? "All Reports" : "Assigned to Me"}
      </Text>

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.chip, filter === f && styles.chipActive]}
              onPress={() => setFilter(f)}
            >
              <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>
                {f === "ALL" ? "All" : f.replace("_", " ")}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={reports}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />
        }
        ListEmptyComponent={<Text style={styles.empty}>No reports found.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/manage-report/${item._id}`)}
          >
            <View style={styles.cardTop}>
              <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
              <Text style={[styles.status, { color: STATUS_COLORS[item.status] }]}>
                {item.status.replace("_", " ")}
              </Text>
            </View>
            <Text style={styles.meta}>
              {item.category.replace("_", " ")} • by {item.reporter?.fullName || "Citizen"}
            </Text>
            <Text style={styles.meta}>
              Officer: {item.assignedTo?.fullName || "Unassigned"}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { flex: 1, backgroundColor: "#F8FAFC", paddingTop: 55 },
  heading: { fontSize: 24, fontWeight: "bold", color: "#0F172A", paddingHorizontal: 20 },
  filters: { paddingHorizontal: 16, marginTop: 14, marginBottom: 6, flexGrow: 0 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: "#FFFFFF",
    marginRight: 8, borderWidth: 1, borderColor: "#E2E8F0",
  },
  chipActive: { backgroundColor: "#2563EB", borderColor: "#2563EB" },
  chipText: { fontSize: 12, color: "#475569" },
  chipTextActive: { color: "#FFFFFF", fontWeight: "600" },
  list: { padding: 20, gap: 12 },
  empty: { textAlign: "center", color: "#64748B", marginTop: 40 },
  card: {
    backgroundColor: "#FFFFFF", borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: "#E2E8F0",
  },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { flex: 1, fontSize: 15, fontWeight: "bold", color: "#1E293B", marginRight: 8 },
  status: { fontSize: 11, fontWeight: "bold" },
  meta: { fontSize: 12, color: "#64748B", marginTop: 4 },
});