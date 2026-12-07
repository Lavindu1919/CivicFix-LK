import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Image } from "expo-image";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import {
  COLORS,
  RADIUS,
  SHADOWS,
  STATUS_META,
  CATEGORY_META,
} from "../../constants/theme";
import AnimatedPressable from "../../components/common/AnimatedPressable";
import { FadeInSection, SkeletonBox } from "../../components/common/MotionPrimitives";
import { StatusBadge } from "../../components/common/StatusBadge";
import ModernInput from "../../components/common/ModernInput";
import ModernButton from "../../components/common/ModernButton";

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
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.topBar}>
          <AnimatedPressable
            style={[styles.back, SHADOWS.sm]}
            onPress={() => router.back()}
            scaleTo={0.9}
          >
            <Ionicons name="arrow-back" size={20} color={COLORS.secondary} />
          </AnimatedPressable>
        </View>
        <View style={styles.skeletonWrap}>
          <SkeletonBox width="75%" height={26} radius={10} />
          <SkeletonBox width="100%" height={160} radius={18} style={{ marginTop: 18 }} />
          <SkeletonBox width="100%" height={140} radius={18} style={{ marginTop: 16 }} />
        </View>
      </SafeAreaView>
    );
  }

  if (!report) {
    return (
      <SafeAreaView style={styles.center}>
        <Ionicons name="alert-circle-outline" size={40} color={COLORS.muted} />
        <Text style={styles.notFoundText}>Report not found.</Text>
      </SafeAreaView>
    );
  }

  const catMeta = CATEGORY_META[report.category] || CATEGORY_META.OTHER;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.topBar}>
        <AnimatedPressable
          style={[styles.back, SHADOWS.sm]}
          onPress={() => router.back()}
          scaleTo={0.9}
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.secondary} />
        </AnimatedPressable>
        <Text style={styles.topTitle}>Manage Report</Text>
        <StatusBadge status={report.status} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <FadeInSection index={0}>
            <View style={[styles.card, SHADOWS.sm]}>
              <View style={[styles.catPill, { backgroundColor: catMeta.bg }]}>
                <Ionicons name={catMeta.icon} size={13} color={catMeta.color} />
                <Text style={[styles.catPillText, { color: catMeta.color }]}>
                  {catMeta.label}
                </Text>
              </View>
              <Text style={styles.title}>{report.title}</Text>
              <Text style={styles.meta}>
                Reported by {report.reporter?.fullName || "Citizen"}
              </Text>
              <Text style={styles.body}>{report.description}</Text>

              {report.images?.[0] && (
                <Image
                  source={{ uri: report.images[0].url }}
                  style={styles.photo}
                  contentFit="cover"
                  transition={250}
                />
              )}
            </View>
          </FadeInSection>

          <FadeInSection index={1}>
            <View style={[styles.card, SHADOWS.sm]}>
              <Text style={styles.section}>Assigned Officer</Text>
              <View style={styles.assignedBanner}>
                <Ionicons
                  name="person-circle-outline"
                  size={20}
                  color={report.assignedTo ? COLORS.primary : COLORS.muted}
                />
                <Text style={styles.assignedName}>
                  {report.assignedTo?.fullName || "Unassigned"}
                </Text>
              </View>

              {isAdmin && (
                <>
                  <Text style={[styles.section, { marginTop: 18 }]}>Assign to</Text>
                  {officers.length === 0 ? (
                    <Text style={styles.meta}>No officers created yet.</Text>
                  ) : (
                    <View style={styles.officerList}>
                      {officers.map((o) => {
                        const selected = report.assignedTo?._id === o._id;
                        return (
                          <AnimatedPressable
                            key={o._id}
                            style={[styles.officer, selected && styles.officerSelected]}
                            onPress={() => assign(o._id)}
                            scaleTo={0.98}
                          >
                            <Ionicons
                              name="person-outline"
                              size={18}
                              color={selected ? COLORS.primary : COLORS.muted}
                            />
                            <Text
                              style={[
                                styles.officerText,
                                selected && styles.officerTextSelected,
                              ]}
                            >
                              {o.fullName}
                            </Text>
                            {selected && (
                              <Ionicons
                                name="checkmark-circle"
                                size={20}
                                color={COLORS.success}
                              />
                            )}
                          </AnimatedPressable>
                        );
                      })}
                    </View>
                  )}
                </>
              )}
            </View>
          </FadeInSection>

          <FadeInSection index={2}>
            <View style={[styles.card, SHADOWS.sm]}>
              <Text style={styles.section}>Update Status</Text>
              <View style={styles.statusRow}>
                {STATUSES.map((s) => {
                  const active = status === s;
                  const meta = STATUS_META[s];
                  return (
                    <AnimatedPressable
                      key={s}
                      scaleTo={0.95}
                      style={[
                        styles.statusChip,
                        active && {
                          backgroundColor: meta.color,
                          borderColor: meta.color,
                        },
                      ]}
                      onPress={() => setStatus(s)}
                    >
                      <Ionicons
                        name={meta.icon}
                        size={14}
                        color={active ? "#FFFFFF" : meta.color}
                      />
                      <Text
                        style={[
                          styles.statusText,
                          active && styles.statusTextActive,
                        ]}
                      >
                        {meta.label}
                      </Text>
                    </AnimatedPressable>
                  );
                })}
              </View>

              <ModernInput
                label="Progress Note (optional)"
                icon="chatbubble-ellipses-outline"
                placeholder="Share an update for the citizen..."
                value={note}
                onChangeText={setNote}
                multiline
              />

              <ModernButton
                title="Save Status"
                icon="checkmark-circle-outline"
                onPress={saveStatus}
                loading={saving}
                style={styles.saveBtn}
              />
            </View>
          </FadeInSection>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
    gap: 10,
  },
  notFoundText: { fontSize: 15, color: COLORS.muted, fontWeight: "600" },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  topTitle: { fontSize: 17, fontWeight: "800", color: COLORS.secondary },
  skeletonWrap: { padding: 20 },
  container: { flex: 1 },
  content: { padding: 20, paddingTop: 6, paddingBottom: 40, gap: 16 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  catPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    marginBottom: 10,
  },
  catPillText: { fontSize: 11.5, fontWeight: "700" },
  title: { fontSize: 21, fontWeight: "800", color: COLORS.secondary },
  meta: { fontSize: 13, color: COLORS.muted, marginTop: 5 },
  body: { fontSize: 14.5, color: COLORS.textSecondary, marginTop: 10, lineHeight: 21 },
  photo: {
    width: "100%",
    height: 185,
    borderRadius: RADIUS.lg,
    marginTop: 14,
    backgroundColor: COLORS.borderLight,
  },
  section: { fontSize: 15.5, fontWeight: "800", color: COLORS.secondary },
  assignedBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
    padding: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  assignedName: { fontSize: 14, fontWeight: "700", color: COLORS.secondary },
  officerList: { gap: 8, marginTop: 10 },
  officer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.surfaceAlt,
    padding: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  officerSelected: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primaryBorder,
  },
  officerText: { flex: 1, fontSize: 14, fontWeight: "600", color: COLORS.text },
  officerTextSelected: { color: COLORS.primary, fontWeight: "700" },
  statusRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  statusChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statusText: { fontSize: 12.5, fontWeight: "600", color: COLORS.textSecondary },
  statusTextActive: { color: "#FFFFFF", fontWeight: "700" },
  saveBtn: { marginTop: 18 },
});
