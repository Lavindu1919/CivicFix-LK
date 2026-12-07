import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, router } from "expo-router";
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
import { FadeInSection, SkeletonCardList } from "../../components/common/MotionPrimitives";
import { CategoryIconBox, StatusBadge } from "../../components/common/StatusBadge";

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

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <View>
          <View style={styles.rolePill}>
            <Ionicons name="shield-checkmark" size={12} color={COLORS.primary} />
            <Text style={styles.rolePillText}>{user.role} WORKSPACE</Text>
          </View>
          <Text style={styles.heading}>
            {user.role === "ADMIN" ? "All Reports" : "Assigned to Me"}
          </Text>
        </View>
        <View style={styles.countPill}>
          <Text style={styles.countText}>{reports.length}</Text>
        </View>
      </View>

      <View style={styles.filterWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {FILTERS.map((f) => {
            const active = filter === f;
            const statusColor = STATUS_META[f]?.color;
            return (
              <AnimatedPressable
                key={f}
                scaleTo={0.94}
                style={[styles.chip, SHADOWS.sm, active && styles.chipActive]}
                onPress={() => setFilter(f)}
              >
                {statusColor ? (
                  <View
                    style={[
                      styles.chipDot,
                      { backgroundColor: active ? "#FFFFFF" : statusColor },
                    ]}
                  />
                ) : null}
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {f === "ALL" ? "All" : STATUS_META[f]?.label || f.replace("_", " ")}
                </Text>
              </AnimatedPressable>
            );
          })}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.skeletonWrap}>
          <SkeletonCardList count={5} />
        </View>
      ) : (
        <FlatList
          data={reports}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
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
                <Ionicons name="checkmark-done-circle-outline" size={32} color={COLORS.primary} />
                <Text style={styles.emptyTitle}>No reports found</Text>
                <Text style={styles.emptySub}>
                  There are no reports matching the selected status filter.
                </Text>
              </View>
            </FadeInSection>
          }
          renderItem={({ item, index }) => {
            const catMeta = CATEGORY_META[item.category] || CATEGORY_META.OTHER;
            return (
              <FadeInSection index={index} delayStep={50} enableLayout>
                <AnimatedPressable
                  style={[styles.card, SHADOWS.sm]}
                  onPress={() => router.push(`/manage-report/${item._id}`)}
                  scaleTo={0.98}
                >
                  <View style={styles.cardTop}>
                    <CategoryIconBox category={item.category} size={40} iconSize={19} />
                    <View style={styles.cardMain}>
                      <Text style={styles.title} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text style={styles.meta} numberOfLines={1}>
                        {catMeta.label} • by {item.reporter?.fullName || "Citizen"}
                      </Text>
                    </View>
                    <StatusBadge status={item.status} />
                  </View>

                  <View style={styles.cardFooter}>
                    <View style={styles.officerPill}>
                      <Ionicons
                        name="person-circle-outline"
                        size={15}
                        color={item.assignedTo ? COLORS.primary : COLORS.muted}
                      />
                      <Text
                        style={[
                          styles.officerText,
                          !item.assignedTo && styles.unassignedText,
                        ]}
                      >
                        {item.assignedTo?.fullName || "Unassigned"}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={COLORS.subtle} />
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
    alignItems: "flex-end",
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  rolePill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 5,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    marginBottom: 6,
  },
  rolePillText: {
    fontSize: 10.5,
    fontWeight: "800",
    color: COLORS.primary,
    letterSpacing: 0.7,
  },
  heading: {
    fontSize: 25,
    fontWeight: "800",
    color: COLORS.secondary,
    letterSpacing: -0.4,
  },
  countPill: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  countText: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.secondary,
  },
  filterWrap: {
    marginTop: 14,
    marginBottom: 6,
  },
  filters: {
    paddingHorizontal: 20,
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  skeletonWrap: {
    padding: 20,
  },
  list: {
    padding: 20,
    paddingTop: 12,
    gap: 12,
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 28,
    alignItems: "center",
    marginTop: 20,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.secondary,
    marginTop: 10,
  },
  emptySub: {
    fontSize: 13,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 4,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  cardMain: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.secondary,
  },
  meta: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 3,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  officerPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  officerText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: COLORS.text,
  },
  unassignedText: {
    color: COLORS.muted,
    fontWeight: "500",
  },
});
