import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Image } from "expo-image";
import { SafeAreaView } from "react-native-safe-area-context";
import MapView, { Marker } from "react-native-maps";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withSpring,
} from "react-native-reanimated";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import {
  COLORS,
  RADIUS,
  SHADOWS,
  CATEGORY_META,
  PRIORITY_META,
} from "../../constants/theme";
import AnimatedPressable from "../../components/common/AnimatedPressable";
import {
  FadeInSection,
  PulseDot,
  SkeletonBox,
} from "../../components/common/MotionPrimitives";
import { StatusBadge } from "../../components/common/StatusBadge";

const STEPS = [
  { key: "PENDING", label: "Submitted", icon: "document-text-outline" },
  { key: "UNDER_REVIEW", label: "Under Review", icon: "eye-outline" },
  { key: "IN_PROGRESS", label: "In Progress", icon: "construct-outline" },
  { key: "RESOLVED", label: "Resolved", icon: "checkmark-done-outline" },
];

export default function ReportDetails() {
  const { id } = useLocalSearchParams();
  const { user } = useAuth();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [supporting, setSupporting] = useState(false);

  const thumbScale = useSharedValue(1);

  const thumbAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: thumbScale.value }],
  }));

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

  const toggleSupport = async () => {
    try {
      setSupporting(true);
      thumbScale.value = withSequence(
        withSpring(1.3, { damping: 10, stiffness: 320 }),
        withSpring(1, { damping: 14, stiffness: 260 })
      );
      const res = await api.post(`/reports/${id}/support`);
      setReport((prev) => ({
        ...prev,
        supporters: res.data.supporters,
        priority: res.data.priority,
      }));
    } catch (e) {
      Alert.alert(
        "Could not update",
        e.response?.data?.message || "Something went wrong."
      );
    } finally {
      setSupporting(false);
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
          <SkeletonBox width="80%" height={28} radius={10} />
          <SkeletonBox width="45%" height={16} radius={8} style={{ marginTop: 10 }} />
          <SkeletonBox width="100%" height={180} radius={18} style={{ marginTop: 20 }} />
          <SkeletonBox width="100%" height={90} radius={18} style={{ marginTop: 16 }} />
          <SkeletonBox width="100%" height={150} radius={18} style={{ marginTop: 16 }} />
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

  const currentIndex = STEPS.findIndex((s) => s.key === report.status);
  const [lng, lat] = report.location.coordinates;

  const supporters = report.supporters || [];
  const isSupported = supporters.includes(user?.id);
  const isOwnReport = report.reporter?._id === user?.id;
  const isResolved = report.status === "RESOLVED";

  const catMeta = CATEGORY_META[report.category] || CATEGORY_META.OTHER;
  const priMeta = PRIORITY_META[report.priority] || PRIORITY_META.MEDIUM;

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
        <StatusBadge status={report.status} size="md" />
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Title & Metadata */}
        <FadeInSection index={0}>
          <View style={styles.badgesRow}>
            <View style={[styles.catPill, { backgroundColor: catMeta.bg }]}>
              <Ionicons name={catMeta.icon} size={13} color={catMeta.color} />
              <Text style={[styles.catPillText, { color: catMeta.color }]}>
                {catMeta.label}
              </Text>
            </View>

            <View style={[styles.priorityBadge, { backgroundColor: priMeta.bg }]}>
              <Text style={[styles.priorityText, { color: priMeta.color }]}>
                {priMeta.label}
              </Text>
            </View>
          </View>

          <Text style={styles.title}>{report.title}</Text>
          <Text style={styles.meta}>
            Reported on {new Date(report.createdAt).toLocaleDateString()} by{" "}
            {report.reporter?.fullName || "Citizen"}
          </Text>
        </FadeInSection>

        {/* Photos */}
        {report.images?.length > 0 && (
          <FadeInSection index={1}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.photos}
              contentContainerStyle={styles.photosContent}
            >
              {report.images.map((img, i) => (
                <Image
                  key={i}
                  source={{ uri: img.url }}
                  style={[styles.photo, SHADOWS.sm]}
                  contentFit="cover"
                  transition={250}
                />
              ))}
            </ScrollView>
          </FadeInSection>
        )}

        {/* Community support */}
        <FadeInSection index={2}>
          <View style={[styles.card, SHADOWS.sm]}>
            <View style={styles.supportInfo}>
              <View style={styles.supportIconBox}>
                <Ionicons name="people" size={20} color={COLORS.primary} />
              </View>
              <View style={styles.supportTextWrap}>
                <Text style={styles.supportText}>
                  {supporters.length}{" "}
                  {supporters.length === 1 ? "person supports" : "people support"} this
                </Text>
                <Text style={styles.supportHint}>
                  More support raises priority for faster resolution
                </Text>
              </View>
            </View>

            {isOwnReport ? (
              <Text style={styles.supportNote}>This is your report.</Text>
            ) : isResolved ? (
              <Text style={styles.supportNote}>This report has been resolved.</Text>
            ) : (
              <AnimatedPressable
                style={[styles.supportBtn, isSupported && styles.supportBtnActive]}
                onPress={toggleSupport}
                disabled={supporting}
                scaleTo={0.96}
              >
                {supporting ? (
                  <ActivityIndicator color={isSupported ? "#FFFFFF" : COLORS.primary} />
                ) : (
                  <>
                    <Animated.View style={thumbAnimStyle}>
                      <Ionicons
                        name={isSupported ? "checkmark-circle" : "thumbs-up-outline"}
                        size={18}
                        color={isSupported ? "#FFFFFF" : COLORS.primary}
                      />
                    </Animated.View>
                    <Text
                      style={[
                        styles.supportBtnText,
                        isSupported && styles.supportBtnTextActive,
                      ]}
                    >
                      {isSupported ? "Supported" : "Support this report"}
                    </Text>
                  </>
                )}
              </AnimatedPressable>
            )}
          </View>
        </FadeInSection>

        {/* Visual Connected Timeline */}
        <FadeInSection index={3}>
          <View style={[styles.card, SHADOWS.sm]}>
            <Text style={styles.cardHeading}>Resolution Progress</Text>
            <View style={styles.timeline}>
              {STEPS.map((s, i) => {
                const done = i <= currentIndex;
                const isCurrent = i === currentIndex && !isResolved;
                const isLast = i === STEPS.length - 1;
                return (
                  <View key={s.key} style={styles.stepWrap}>
                    <View style={styles.stepLeftCol}>
                      <View
                        style={[
                          styles.dot,
                          done && styles.dotDone,
                          isCurrent && styles.dotCurrent,
                        ]}
                      >
                        {isCurrent ? (
                          <PulseDot color="#FFFFFF" size={8} />
                        ) : done ? (
                          <Ionicons name="checkmark" size={13} color="#FFFFFF" />
                        ) : (
                          <View style={styles.dotInnerEmpty} />
                        )}
                      </View>
                      {!isLast && (
                        <View
                          style={[
                            styles.connector,
                            i < currentIndex && styles.connectorDone,
                          ]}
                        />
                      )}
                    </View>

                    <View style={[styles.stepContent, isLast && { paddingBottom: 0 }]}>
                      <Text style={[styles.stepLabel, done && styles.stepLabelDone]}>
                        {s.label}
                      </Text>
                      {isCurrent && (
                        <Text style={styles.stepCurrentTag}>Current stage</Text>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>

            {report.assignedTo && (
              <View style={styles.assignedPill}>
                <Ionicons name="person-circle-outline" size={17} color={COLORS.primary} />
                <Text style={styles.assignedText}>
                  Assigned to {report.assignedTo.fullName}
                </Text>
              </View>
            )}
          </View>
        </FadeInSection>

        {/* Description */}
        <FadeInSection index={4}>
          <View style={[styles.card, SHADOWS.sm]}>
            <Text style={styles.cardHeading}>Description</Text>
            <Text style={styles.body}>{report.description}</Text>
          </View>
        </FadeInSection>

        {/* Location */}
        <FadeInSection index={5}>
          <View style={[styles.card, SHADOWS.sm]}>
            <Text style={styles.cardHeading}>Location</Text>
            {!!report.address && (
              <View style={styles.addressRow}>
                <Ionicons name="location-outline" size={16} color={COLORS.primary} />
                <Text style={styles.addressText}>{report.address}</Text>
              </View>
            )}
            <View style={styles.mapWrap}>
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
            </View>
          </View>
        </FadeInSection>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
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
  skeletonWrap: { padding: 20 },
  container: { flex: 1 },
  content: { padding: 20, paddingTop: 6, paddingBottom: 40, gap: 16 },

  badgesRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
  catPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  catPillText: { fontSize: 11.5, fontWeight: "700" },
  priorityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  priorityText: { fontSize: 11, fontWeight: "800" },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.secondary,
    letterSpacing: -0.4,
  },
  meta: { fontSize: 13, color: COLORS.muted, marginTop: 6 },

  photos: { marginHorizontal: -20 },
  photosContent: { paddingHorizontal: 20, gap: 10 },
  photo: {
    width: 250,
    height: 175,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.borderLight,
  },

  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  cardHeading: {
    fontSize: 15.5,
    fontWeight: "800",
    color: COLORS.secondary,
    marginBottom: 12,
  },

  supportInfo: { flexDirection: "row", alignItems: "center", gap: 12 },
  supportIconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  supportTextWrap: { flex: 1 },
  supportText: { fontSize: 15, color: COLORS.secondary, fontWeight: "700" },
  supportHint: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  supportNote: {
    fontSize: 12.5,
    color: COLORS.muted,
    marginTop: 12,
    fontWeight: "500",
  },
  supportBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    marginTop: 14,
  },
  supportBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  supportBtnText: { color: COLORS.primary, fontWeight: "700", fontSize: 14.5 },
  supportBtnTextActive: { color: "#FFFFFF" },

  timeline: { marginTop: 2 },
  stepWrap: { flexDirection: "row" },
  stepLeftCol: { alignItems: "center", marginRight: 14 },
  dot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.borderLight,
    alignItems: "center",
    justifyContent: "center",
  },
  dotDone: { backgroundColor: COLORS.success },
  dotCurrent: { backgroundColor: COLORS.primary },
  dotInnerEmpty: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.subtle,
  },
  connector: {
    width: 2,
    height: 22,
    backgroundColor: COLORS.border,
    marginVertical: 3,
  },
  connectorDone: { backgroundColor: COLORS.success },
  stepContent: {
    flex: 1,
    paddingTop: 3,
    paddingBottom: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stepLabel: { fontSize: 14.5, color: COLORS.subtle, fontWeight: "500" },
  stepLabelDone: { color: COLORS.secondary, fontWeight: "700" },
  stepCurrentTag: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  assignedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    marginTop: 14,
  },
  assignedText: { fontSize: 13, fontWeight: "700", color: COLORS.primary },

  body: { fontSize: 14.5, color: COLORS.textSecondary, lineHeight: 22 },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  addressText: { fontSize: 13.5, color: COLORS.text, fontWeight: "500", flex: 1 },
  mapWrap: { borderRadius: RADIUS.lg, overflow: "hidden" },
  miniMap: { height: 170, width: "100%" },
});
