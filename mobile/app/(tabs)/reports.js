import React, { useCallback, useState } from "react";
import {
  View, Text, FlatList, Image, StyleSheet, ActivityIndicator, RefreshControl, TouchableOpacity,
} from "react-native";
import { useFocusEffect, router } from "expo-router";
import api from "../../services/api";

const STATUS_COLORS = {
  PENDING: "#DC2626",
  UNDER_REVIEW: "#7C3AED",
  IN_PROGRESS: "#D97706",
  RESOLVED: "#16A34A",
};

export default function ReportsScreen() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const res = await api.get("/reports/mine");
      setReports(res.data.reports);
    } catch (e) {
      console.log("Load reports failed", e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      data={reports}
      keyExtractor={(item) => item._id}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />
      }
      ListHeaderComponent={<Text style={styles.heading}>My Reports</Text>}
      ListEmptyComponent={<Text style={styles.empty}>You haven't submitted any reports yet.</Text>}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push(`/report-details/${item._id}`)}
        >
          {item.images?.[0] && (
            <Image source={{ uri: item.images[0].url }} style={styles.thumb} />
          )}
          <View style={styles.info}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.meta}>{item.category.replace("_", " ")}</Text>
            <Text style={[styles.status, { color: STATUS_COLORS[item.status] }]}>
              {item.status.replace("_", " ")}
            </Text>
          </View>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  list: { flex: 1, backgroundColor: "#F8FAFC" },
  content: { padding: 20, paddingTop: 55, gap: 12 },
  heading: { fontSize: 24, fontWeight: "bold", color: "#0F172A", marginBottom: 8 },
  empty: { textAlign: "center", color: "#64748B", marginTop: 40 },
  card: {
    flexDirection: "row", backgroundColor: "#FFFFFF", borderRadius: 14,
    padding: 12, borderWidth: 1, borderColor: "#E2E8F0", alignItems: "center",
  },
  thumb: { width: 64, height: 64, borderRadius: 10, marginRight: 12 },
  info: { flex: 1 },
  title: { fontSize: 15, fontWeight: "bold", color: "#1E293B" },
  meta: { fontSize: 12, color: "#64748B", marginTop: 3 },
  status: { fontSize: 12, fontWeight: "bold", marginTop: 6 },
});