import React, { useCallback, useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import api from "../services/api";
import { COLORS, RADIUS, SHADOWS } from "../constants/theme";
import AnimatedPressable from "../components/common/AnimatedPressable";
import {
  FadeInSection,
  PulseDot,
  SkeletonCardList,
} from "../components/common/MotionPrimitives";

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
        setItems((prev) =>
          prev.map((n) => (n._id === item._id ? { ...n, isRead: true } : n))
        );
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

  const unreadCount = items.filter((n) => !n.isRead).length;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <AnimatedPressable
          style={[styles.back, SHADOWS.sm]}
          onPress={() => router.back()}
          scaleTo={0.9}
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.secondary} />
        </AnimatedPressable>

        <View style={styles.headerCenter}>
          <Text style={styles.heading}>Notifications</Text>
          {unreadCount > 0 && (
            <View style={styles.unreadPill}>
              <Text style={styles.unreadPillText}>{unreadCount}</Text>
            </View>
          )}
        </View>

        <AnimatedPressable
          style={styles.markAllBtn}
          onPress={markAll}
          scaleTo={0.94}
        >
          <Text style={styles.markAll}>Mark all</Text>
        </AnimatedPressable>
      </View>

      {loading ? (
        <View style={styles.skeletonWrap}>
          <SkeletonCardList count={5} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <FadeInSection index={0}>
              <View style={[styles.emptyCard, SHADOWS.sm]}>
                <View style={styles.emptyIcon}>
                  <Ionicons
                    name="notifications-off-outline"
                    size={28}
                    color={COLORS.primary}
                  />
                </View>
                <Text style={styles.emptyTitle}>You&apos;re all caught up</Text>
                <Text style={styles.emptySub}>
                  Updates about your reports and community activity will appear here.
                </Text>
              </View>
            </FadeInSection>
          }
          renderItem={({ item, index }) => (
            <FadeInSection index={index} delayStep={45}>
              <AnimatedPressable
                style={[
                  styles.card,
                  SHADOWS.sm,
                  !item.isRead && styles.cardUnread,
                ]}
                onPress={() => open(item)}
                scaleTo={0.98}
              >
                <View
                  style={[
                    styles.iconBox,
                    !item.isRead && styles.iconBoxUnread,
                  ]}
                >
                  <Ionicons
                    name={item.isRead ? "notifications-outline" : "notifications"}
                    size={20}
                    color={COLORS.primary}
                  />
                </View>
                <View style={styles.info}>
                  <Text style={styles.title}>{item.title}</Text>
                  <Text style={styles.message}>{item.message}</Text>
                  <Text style={styles.time}>
                    {new Date(item.createdAt).toLocaleString()}
                  </Text>
                </View>
                {!item.isRead && (
                  <PulseDot color={COLORS.primary} size={9} style={styles.dot} />
                )}
              </AnimatedPressable>
            </FadeInSection>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  header: {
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
  headerCenter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  heading: { fontSize: 18, fontWeight: "800", color: COLORS.secondary },
  unreadPill: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  unreadPillText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  markAllBtn: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  markAll: { fontSize: 12, color: COLORS.primary, fontWeight: "700" },
  skeletonWrap: { padding: 20 },
  list: { padding: 20, paddingTop: 6, gap: 11 },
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
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  emptyTitle: { fontSize: 17, fontWeight: "800", color: COLORS.secondary },
  emptySub: {
    fontSize: 13,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 4,
    lineHeight: 19,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  cardUnread: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primaryBorder,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  iconBoxUnread: {
    backgroundColor: "#DBEAFE",
  },
  info: { flex: 1 },
  title: { fontSize: 14.5, fontWeight: "700", color: COLORS.secondary },
  message: { fontSize: 13, color: COLORS.textSecondary, marginTop: 3, lineHeight: 18 },
  time: { fontSize: 11, color: COLORS.subtle, marginTop: 6 },
  dot: { marginLeft: 10 },
});
