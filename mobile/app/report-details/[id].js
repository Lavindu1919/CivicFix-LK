import React, { useEffect, useState } from "react";
import {
  View, Text, ScrollView, Image, StyleSheet, ActivityIndicator, TouchableOpacity,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";

const STEPS = [
  { key: "PENDING", label: "Submitted" },
  { key: "UNDER_REVIEW", label: "Under review" },
  { key: "IN_PROGRESS", label: "In progress" },
  { key: "RESOLVED", label: "Resolved" },
];

export default function ReportDetails() {
  const { id } = useLocalSearchParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/reports/${id}`);
        setReport(res.data.report);
      } catch (e) {
        console.log("Load report failed:", e.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (!report) {
    return (
      <View style={styles.center}>
        <Text>Report not found.</Text>
      </View>
    );
  }

  const currentIndex = STEPS.findIndex((s) => s.key === report.status);
  const [lng, lat] = report.location.coordinates;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity style={styles.back} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={22} color="#0F172A" />
      </TouchableOpacity>

      <Text style={styles.title}>{report.title}</Text>
      <Text style={styles.meta}>
        {report.category.replace("_", " ")} •{" "}
        {new Date(report.createdAt).toLocaleDateString()}
      </Text>

      {report.images?.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photos}>
          {report.images.map((img, i) => (
            <Image key={i} source={{ uri: img.url }} style={styles.photo} />
          ))}
        </ScrollView>
      )}

      <Text style={styles.section}>Progress</Text>
      <View style={styles.timeline}>
        {STEPS.map((s, i) => {
          const done = i <= currentIndex;
          return (
            <View key={s.key} style={styles.stepRow}>
              <View style={[styles.dot, done && styles.dotDone]}>
                {done && <Ionicons name="checkmark" size={12} color="#FFFFFF" />}
              </View>
              <Text style={[styles.stepLabel, done && styles.stepLabelDone]}>{s.label}</Text>
            </View>
          );
        })}
      </View>

      {report.assignedTo && (
        <Text style={styles.assigned}>Assigned to {report.assignedTo.fullName}</Text>
      )}

      <Text style={styles.section}>Description</Text>
      <Text style={styles.body}>{report.description}</Text>

      <Text style={styles.section}>Location</Text>
      {!!report.address && <Text style={styles.body}>{report.address}</Text>}
      <MapView
        style={styles.miniMap}
        initialRegion={{
          latitude: lat,
          longitude: lng,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        scrollEnabled={false}
        zoomEnabled={false}
      >
        <Marker coordinate={{ latitude: lat, longitude: lng }} />
      </MapView>

      <Text style={styles.reporter}>Reported by {report.reporter?.fullName || "Citizen"}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  content: { padding: 20, paddingTop: 50, paddingBottom: 40 },
  back: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: "#FFFFFF",
    alignItems: "center", justifyContent: "center", borderWidth: 1,
    borderColor: "#E2E8F0", marginBottom: 16,
  },
  title: { fontSize: 24, fontWeight: "bold", color: "#0F172A" },
  meta: { fontSize: 13, color: "#64748B", marginTop: 6 },
  photos: { marginTop: 16 },
  photo: { width: 240, height: 170, borderRadius: 14, marginRight: 10 },
  section: { fontSize: 16, fontWeight: "bold", color: "#0F172A", marginTop: 24, marginBottom: 10 },
  timeline: { gap: 12 },
  stepRow: { flexDirection: "row", alignItems: "center" },
  dot: {
    width: 22, height: 22, borderRadius: 11, backgroundColor: "#E2E8F0",
    alignItems: "center", justifyContent: "center", marginRight: 12,
  },
  dotDone: { backgroundColor: "#16A34A" },
  stepLabel: { fontSize: 14, color: "#94A3B8" },
  stepLabelDone: { color: "#1E293B", fontWeight: "600" },
  assigned: { fontSize: 13, color: "#64748B", marginTop: 14 },
  body: { fontSize: 14, color: "#475569", lineHeight: 21 },
  miniMap: { height: 160, borderRadius: 14, marginTop: 10 },
  reporter: { fontSize: 12, color: "#94A3B8", marginTop: 20 },
});