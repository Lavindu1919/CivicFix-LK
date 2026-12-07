import React, { useCallback, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import { useFocusEffect, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown, FadeOutDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import api from "../../services/api";
import {
  COLORS,
  RADIUS,
  SHADOWS,
  STATUS_META,
  CATEGORY_META,
} from "../../constants/theme";
import AnimatedPressable from "../../components/common/AnimatedPressable";
import { CategoryIconBox, StatusBadge } from "../../components/common/StatusBadge";

const FILTERS = [
  { key: "ALL", label: "All", icon: "apps-outline" },
  { key: "ROAD_DAMAGE", label: "Road", icon: "warning-outline" },
  { key: "GARBAGE", label: "Garbage", icon: "trash-outline" },
  { key: "STREETLIGHT", label: "Streetlight", icon: "bulb-outline" },
  { key: "DRAINAGE", label: "Drainage", icon: "water-outline" },
  { key: "WATER_LEAK", label: "Water leak", icon: "rainy-outline" },
  { key: "OTHER", label: "Other", icon: "help-circle-outline" },
];

// Sri Lanka overview (used until GPS is available)
const DEFAULT_REGION = {
  latitude: 7.8731,
  longitude: 80.7718,
  latitudeDelta: 4,
  longitudeDelta: 4,
};

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const mapRef = useRef(null);
  const [reports, setReports] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [hasLocation, setHasLocation] = useState(false);
  const [selected, setSelected] = useState(null);

  const loadReports = async () => {
    try {
      const res = await api.get("/reports");
      setReports(res.data.reports);
    } catch (e) {
      console.log("Load map reports failed:", e.message);
    } finally {
      setLoading(false);
    }
  };

  const centerOnUser = async () => {
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (!perm.granted) return;
      setHasLocation(true);
      const pos = await Location.getCurrentPositionAsync({});
      mapRef.current?.animateToRegion(
        {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        },
        600
      );
    } catch (e) {
      console.log("Location error:", e.message);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadReports();
    }, [])
  );

  const visible =
    filter === "ALL" ? reports : reports.filter((r) => r.category === filter);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={DEFAULT_REGION}
        showsUserLocation={hasLocation}
        onMapReady={centerOnUser}
        onPress={() => setSelected(null)}
      >
        {visible.map((r) => {
          const statusColor = STATUS_META[r.status]?.color || COLORS.danger;
          return (
            <Marker
              key={r._id}
              coordinate={{
                latitude: r.location.coordinates[1],
                longitude: r.location.coordinates[0],
              }}
              pinColor={statusColor}
              onPress={(e) => {
                e.stopPropagation?.();
                setSelected(r);
              }}
            />
          );
        })}
      </MapView>

      {/* Floating top overlay */}
      <View style={[styles.topOverlay, { top: Math.max(insets.top + 8, 44) }]}>
        <View style={[styles.topHeaderPill, SHADOWS.md]}>
          <View style={styles.topHeaderLeft}>
            <View style={styles.liveDot} />
            <Text style={styles.topHeaderTitle}>Community Map</Text>
          </View>
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>{visible.length} issues</Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContent}
          style={styles.filterScroll}
        >
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <AnimatedPressable
                key={f.key}
                scaleTo={0.94}
                style={[
                  styles.chip,
                  SHADOWS.sm,
                  active && styles.chipActive,
                ]}
                onPress={() => {
                  setFilter(f.key);
                  setSelected(null);
                }}
              >
                <Ionicons
                  name={f.icon}
                  size={14}
                  color={active ? "#FFFFFF" : COLORS.textSecondary}
                />
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {f.label}
                </Text>
              </AnimatedPressable>
            );
          })}
        </ScrollView>
      </View>

      {loading && (
        <Animated.View
          entering={FadeInDown.duration(220)}
          style={[styles.loading, SHADOWS.md, { top: Math.max(insets.top + 115, 150) }]}
        >
          <ActivityIndicator size="small" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading pins...</Text>
        </Animated.View>
      )}

      {/* Floating locate button */}
      <AnimatedPressable
        style={[
          styles.locateBtn,
          SHADOWS.lg,
          { bottom: selected ? 186 : 22 },
        ]}
        onPress={centerOnUser}
        scaleTo={0.9}
      >
        <Ionicons name="locate" size={22} color={COLORS.primary} />
      </AnimatedPressable>

      {/* Selected report animated bottom preview card */}
      {selected ? (
        <Animated.View
          entering={FadeInDown.duration(240).springify().damping(18)}
          exiting={FadeOutDown.duration(180)}
          style={[styles.previewCard, SHADOWS.lg]}
        >
          <View style={styles.previewTop}>
            <CategoryIconBox category={selected.category} size={44} iconSize={21} />
            <View style={styles.previewInfo}>
              <Text style={styles.previewTitle} numberOfLines={1}>
                {selected.title}
              </Text>
              <Text style={styles.previewMeta} numberOfLines={1}>
                {selected.address ||
                  (CATEGORY_META[selected.category]?.label || "Issue")}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setSelected(null)}
              style={styles.closeBtn}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close" size={18} color={COLORS.muted} />
            </TouchableOpacity>
          </View>

          <View style={styles.previewBottom}>
            <StatusBadge status={selected.status} size="md" />
            <AnimatedPressable
              style={styles.detailsBtn}
              onPress={() => router.push(`/report-details/${selected._id}`)}
              scaleTo={0.95}
            >
              <Text style={styles.detailsBtnText}>View Details</Text>
              <Ionicons name="arrow-forward" size={15} color="#FFFFFF" />
            </AnimatedPressable>
          </View>
        </Animated.View>
      ) : (
        <View style={[styles.legendPill, SHADOWS.sm]}>
          {Object.entries(STATUS_META).map(([key, meta]) => (
            <View key={key} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: meta.color }]} />
              <Text style={styles.legendText}>{meta.label}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  topOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    gap: 10,
  },
  topHeaderPill: {
    marginHorizontal: 16,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  topHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.success,
  },
  topHeaderTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.secondary,
  },
  countBadge: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  countBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.primary,
  },
  filterScroll: {
    flexGrow: 0,
  },
  filterContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: "rgba(255,255,255,0.96)",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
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
  locateBtn: {
    position: "absolute",
    right: 16,
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  loading: {
    position: "absolute",
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.full,
  },
  loadingText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: COLORS.text,
  },
  previewCard: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 18,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  previewTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  previewInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  previewTitle: {
    fontSize: 15.5,
    fontWeight: "800",
    color: COLORS.secondary,
  },
  previewMeta: {
    fontSize: 12.5,
    color: COLORS.muted,
    marginTop: 3,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  previewBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  detailsBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
  },
  detailsBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  legendPill: {
    position: "absolute",
    left: 16,
    bottom: 22,
    backgroundColor: "rgba(255,255,255,0.94)",
    borderRadius: RADIUS.lg,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    maxWidth: "74%",
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  legendText: {
    fontSize: 10.5,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
});
