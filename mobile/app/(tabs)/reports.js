import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { Image } from "expo-image";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { COLORS, RADIUS, SHADOWS, CATEGORY_META } from "../../constants/theme";
import AnimatedPressable from "../../components/common/AnimatedPressable";
import { FadeInSection, SkeletonCardList } from "../../components/common/MotionPrimitives";
import { CategoryIconBox, StatusBadge } from "../../components/common/StatusBadge";
import ModernButton from "../../components/common/ModernButton";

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

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>My Reports</Text>
          <Text style={styles.subheading}>
            {reports.length} {reports.length === 1 ? "submission" : "submissions"} tracked
          </Text>
        </View>

        <AnimatedPressable
          style={[styles.newBtn, SHADOWS.primary]}
          onPress={() => router.push("/report")}
          scaleTo={0.93}
        >
          <Ionicons name="add" size={18} color="#FFFFFF" />
          <Text style={styles.newBtnText}>Report</Text>
        </AnimatedPressable>
      </View>

      {loading ? (
        <View style={styles.skeletonWrap}>
          <SkeletonCardList count={5} />
        </View>
      ) : (
        <FlatList
          style={styles.list}
          contentContainerStyle={styles.content}
          data={reports}
          keyExtractor={(item) => item._id}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              tintColor={COLORS.primary}
              colors={[COLORS.primary]}
              onRefresh={() => {
                setRefreshing(true);
                load();
              }}
            />
          }
          ListEmptyComponent={
            <FadeInSection index={0}>
              <View style={[styles.emptyCard, SHADOWS.sm]}>
                <View style={styles.emptyIcon}>
                  <Ionicons name="document-text-outline" size={28} color={COLORS.primary} />
                </View>
                <Text style={styles.emptyTitle}>No reports yet</Text>
                <Text style={styles.emptySub}>
                  Spot a pothole, broken streetlight, or garbage pile? Submit your first civic report.
                </Text>
                <ModernButton
                  title="Report an Issue"
                  icon="camera-outline"
                  onPress={() => router.push("/report")}
                  style={styles.emptyBtn}
                />
              </View>
            </FadeInSection>
          }
          renderItem={({ item, index }) => {
            const catMeta = CATEGORY_META[item.category] || CATEGORY_META.OTHER;
            return (
              <FadeInSection index={index} delayStep={50} enableLayout>
                <AnimatedPressable
                  style={[styles.card, SHADOWS.sm]}
                  onPress={() => router.push(`/report-details/${item._id}`)}
                  scaleTo={0.98}
                >
                  {item.images?.[0] ? (
                    <Image
                      source={{ uri: item.images[0].url }}
                      style={styles.thumb}
                      contentFit="cover"
                      transition={250}
                    />
                  ) : (
                    <CategoryIconBox
                      category={item.category}
                      size={66}
                      iconSize={26}
                      style={styles.thumbFallback}
                    />
                  )}

                  <View style={styles.info}>
                    <Text style={styles.title} numberOfLines={1}>
                      {item.title}
                    </Text>

                    <View style={styles.metaRow}>
                      <Text style={styles.meta}>{catMeta.label}</Text>
                      <Text style={styles.dotSep}>•</Text>
                      <Text style={styles.meta}>
                        {new Date(item.createdAt).toLocaleDateString()}
                      </Text>
                    </View>

                    <View style={styles.bottomRow}>
                      <StatusBadge status={item.status} />
                      <Ionicons name="chevron-forward" size={16} color={COLORS.subtle} />
                    </View>
                  </View>
                </AnimatedPressable>
              </FadeInSection>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14,
  },
  heading: {
    fontSize: 26,
    fontWeight: "800",
    color: COLORS.secondary,
    letterSpacing: -0.4,
  },
  subheading: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 2,
  },
  newBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.full,
  },
  newBtnText: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "700",
  },
  skeletonWrap: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  list: { flex: 1 },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    gap: 12,
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 28,
    alignItems: "center",
    marginTop: 28,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.secondary,
  },
  emptySub: {
    fontSize: 13.5,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 20,
  },
  emptyBtn: {
    marginTop: 20,
    width: "100%",
  },
  card: {
    flexDirection: "row",
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: "center",
  },
  thumb: {
    width: 68,
    height: 68,
    borderRadius: 14,
    marginRight: 12,
    backgroundColor: COLORS.borderLight,
  },
  thumbFallback: {
    marginRight: 12,
  },
  info: { flex: 1 },
  title: {
    fontSize: 15.5,
    fontWeight: "700",
    color: COLORS.secondary,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  meta: {
    fontSize: 12,
    color: COLORS.muted,
  },
  dotSep: {
    fontSize: 12,
    color: COLORS.subtle,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
});
