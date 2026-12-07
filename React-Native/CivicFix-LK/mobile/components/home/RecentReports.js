import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { COLORS, RADIUS, SHADOWS, CATEGORY_META } from "../../constants/theme";
import AnimatedPressable from "../common/AnimatedPressable";
import { FadeInSection } from "../common/MotionPrimitives";
import { CategoryIconBox, StatusBadge } from "../common/StatusBadge";

export default function RecentReports({ reports = [] }) {
  if (!reports.length) {
    return (
      <FadeInSection index={3}>
        <View style={[styles.emptyCard, SHADOWS.sm]}>
          <View style={styles.emptyIcon}>
            <Ionicons name="newspaper-outline" size={24} color={COLORS.primary} />
          </View>
          <Text style={styles.emptyTitle}>No community reports yet</Text>
          <Text style={styles.emptySub}>
            Be the first to spot and report an issue in your area.
          </Text>
        </View>
      </FadeInSection>
    );
  }

  return (
    <View style={styles.container}>
      {reports.map((r, idx) => {
        const catMeta = CATEGORY_META[r.category] || CATEGORY_META.OTHER;
        return (
          <FadeInSection key={r._id} index={idx + 3} delayStep={55}>
            <AnimatedPressable
              style={[styles.card, SHADOWS.sm]}
              onPress={() => router.push(`/report-details/${r._id}`)}
              scaleTo={0.98}
            >
              <CategoryIconBox category={r.category} size={44} iconSize={21} />

              <View style={styles.details}>
                <Text style={styles.title} numberOfLines={1}>
                  {r.title}
                </Text>
                <View style={styles.metaRow}>
                  <Ionicons name="location-outline" size={12} color={COLORS.muted} />
                  <Text style={styles.location} numberOfLines={1}>
                    {r.address || catMeta.label}
                  </Text>
                </View>
              </View>

              <View style={styles.rightCol}>
                <StatusBadge status={r.status} />
              </View>
            </AnimatedPressable>
          </FadeInSection>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 11,
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.secondary,
  },
  emptySub: {
    fontSize: 12.5,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 4,
  },
  card: {
    backgroundColor: COLORS.surface,
    padding: 13,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  details: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  title: {
    fontSize: 14.5,
    fontWeight: "700",
    color: COLORS.secondary,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  location: {
    fontSize: 12,
    color: COLORS.muted,
    flex: 1,
  },
  rightCol: {
    alignItems: "flex-end",
  },
});
