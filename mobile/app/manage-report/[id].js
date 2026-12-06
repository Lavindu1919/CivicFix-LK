import React, { useEffect, useState } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet,
  ActivityIndicator, Alert, Image,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const STATUSES = ["PENDING", "UNDER_REVIEW", "IN_PROGRESS", "RESOLVED"];

export default function ManageReport() {
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const isAdmin = user.role === "ADMIN";

  const [report, setReport] = useState(null);
  const [officers, setOfficers] = useState([]);
  const [status, setStatus] = useState("PENDING");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadReport = async () => {
    const res = await api.get(`/reports/${id}`);
    setReport(res.data.report);
    setStatus(res.data.report.status);
  };

  useEffect(() => {
    const init = async () => {
      try {
        await loadReport();
        if (isAdmin) {
          const res = await api.get("/users/officers");
          setOfficers(res.data.officers);
        }
      } catch (e) {
        console.log("Load failed:", e.message);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [id]);

  const saveStatus = async () => {
    try {
      setSaving(true);
      await api.patch(`/reports/${id}/status`, { status, note });
      setNote("");
      await loadReport();
      Alert.alert("Success", "Status updated.");
    } catch (e) {
      Alert.alert("Failed", e.response?.data?.message || "Could not update status.");
    } finally {
      setSaving(false);
    }
  };

  const assign = async (officerId) => {
    try {
      await api.patch(`/reports/${id}/assign`, { officerId });
      await loadReport();
      Alert.alert("Success", "Officer assigned.");
    } catch (e) {
      Alert.alert("Failed", e.response?.data?.message || "Could not assign officer.");
    }
  };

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

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity style={styles.back} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={22} color="#0F172A" />
      </TouchableOpacity>

      <Text style={styles.title}>{report.title}</Text>
      <Text style={styles.meta}>
        {report.category.replace("_", " ")} • by {report.reporter?.fullName || "Citizen"}
      </Text>
      <Text style={styles.body}>{report.description}</Text>

      {report.images?.[0] && (
        <Image source={{ uri: report.images[0].url }} style={styles.photo} />
      )}

      <Text style={styles.section}>Assigned officer</Text>
      <Text style={styles.body}>{report.assignedTo?.fullName || "Unassigned"}</Text>

      {isAdmin && (
        <>
          <Text style={styles.section}>Assign to</Text>
          {officers.length === 0 && <Text style={styles.meta}>No officers created yet.</Text>}
          {officers.map((o) => (
            <TouchableOpacity key={o._id} style={styles.officer} onPress={() => assign(o._id)}>
              <Ionicons name="person-outline" size={18} color="#2563EB" />
              <Text style={styles.officerText}>{o.fullName}</Text>
              {report.assignedTo?._id === o._id && (
                <Ionicons name="checkmark-circle" size={18} color="#16A34A" />
              )}
            </TouchableOpacity>
          ))}
        </>
      )}

      <Text style={styles.section}>Update status</Text>
      <View style={styles.statusRow}>
        {STATUSES.map((s) => (
          <TouchableOpacity
            key={s}
            style={[styles.statusChip, status === s && styles.statusChipActive]}
            onPress={() => setStatus(s)}
          >
            <Text style={[styles.statusText, status === s && styles.statusTextActive]}>
              {s.replace("_", " ")}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput
        style={styles.input}
        placeholder="Add a note (optional)"
        value={note}
        onChangeText={setNote}
        multiline
      />

      <TouchableOpacity style={styles.save} onPress={saveStatus} disabled={saving}>
        {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.saveText}>Save status</Text>}
      </TouchableOpacity>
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
  title: { fontSize: 22, fontWeight: "bold", color: "#0F172A" },
  meta: { fontSize: 13, color: "#64748B", marginTop: 6 },
  body: { fontSize: 14, color: "#475569", marginTop: 8, lineHeight: 21 },
  photo: { width: "100%", height: 180, borderRadius: 14, marginTop: 14 },
  section: { fontSize: 15, fontWeight: "bold", color: "#0F172A", marginTop: 24 },
  officer: {
    flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#FFFFFF",
    padding: 12, borderRadius: 12, borderWidth: 1, borderColor: "#E2E8F0", marginTop: 8,
  },
  officerText: { flex: 1, fontSize: 14, color: "#1E293B" },
  statusRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  statusChip: {
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20,
    backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E2E8F0",
  },
  statusChipActive: { backgroundColor: "#2563EB", borderColor: "#2563EB" },
  statusText: { fontSize: 12, color: "#475569" },
  statusTextActive: { color: "#FFFFFF", fontWeight: "600" },
  input: {
    backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E2E8F0", borderRadius: 12,
    padding: 12, marginTop: 14, minHeight: 70, textAlignVertical: "top", fontSize: 14,
  },
  save: {
    height: 52, backgroundColor: "#2563EB", borderRadius: 12,
    alignItems: "center", justifyContent: "center", marginTop: 20,
  },
  saveText: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold" },
});