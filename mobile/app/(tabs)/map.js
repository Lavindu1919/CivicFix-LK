import React, { useCallback, useRef, useState } from "react";
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator,
} from "react-native";
import MapView, { Marker, Callout } from "react-native-maps";
import * as Location from "expo-location";
import { useFocusEffect, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";

const FILTERS = [
  { key: "ALL", label: "All" },
  { key: "ROAD_DAMAGE", label: "Road" },
  { key: "GARBAGE", label: "Garbage" },
  { key: "STREETLIGHT", label: "Streetlight" },
  { key: "DRAINAGE", label: "Drainage" },
  { key: "WATER_LEAK", label: "Water leak" },
  { key: "OTHER", label: "Other" },
];

const STATUS_COLORS = {
  PENDING: "#DC2626",
  UNDER_REVIEW: "#7C3AED",
  IN_PROGRESS: "#F59E0B",
  RESOLVED: "#16A34A",
};

// Sri Lanka overview (used until GPS is available)
const DEFAULT_REGION = {
  latitude: 7.8731,
  longitude: 80.7718,
  latitudeDelta: 4,
  longitudeDelta: 4,
};

export default function MapScreen() {
  const mapRef = useRef(null);
  const [reports, setReports] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [hasLocation, setHasLocation] = useState(false);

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
      >
        {visible.map((r) => (
          <Marker
            key={r._id}
            coordinate={{
              latitude: r.location.coordinates[1],
              longitude: r.location.coordinates[0],
            }}
            pinColor={STATUS_COLORS[r.status]}
          >
            <Callout onPress={() => router.push(`/report-details/${r._id}`)}>
              <View style={styles.callout}>
                <Text style={styles.calloutTitle}>{r.title}</Text>
                <Text style={styles.calloutMeta}>
                  {r.category.replace("_", " ")} • {r.status.replace("_", " ")}
                </Text>
                <Text style={styles.calloutLink}>Tap for details</Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.chip, filter === f.key && styles.chipActive]}
              onPress={() => setFilter(f.key)}
            >
              <Text style={[styles.chipText, filter === f.key && styles.chipTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <TouchableOpacity style={styles.locateBtn} onPress={centerOnUser}>
        <Ionicons name="locate" size={22} color="#2563EB" />
      </TouchableOpacity>

      {loading && (
        <View style={styles.loading}>
          <ActivityIndicator color="#2563EB" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  filterBar: { position: "absolute", top: 50, left: 0, right: 0, paddingHorizontal: 12 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: "#FFFFFF", marginRight: 8, borderWidth: 1, borderColor: "#E2E8F0",
  },
  chipActive: { backgroundColor: "#2563EB", borderColor: "#2563EB" },
  chipText: { fontSize: 13, color: "#475569" },
  chipTextActive: { color: "#FFFFFF", fontWeight: "600" },
  locateBtn: {
    position: "absolute", right: 16, bottom: 24, width: 48, height: 48,
    borderRadius: 24, backgroundColor: "#FFFFFF", alignItems: "center",
    justifyContent: "center", elevation: 4,
  },
  loading: {
    position: "absolute", top: 100, alignSelf: "center", backgroundColor: "#FFFFFF",
    padding: 10, borderRadius: 20, elevation: 3,
  },
  callout: { width: 190, padding: 4 },
  calloutTitle: { fontSize: 14, fontWeight: "bold", color: "#1E293B" },
  calloutMeta: { fontSize: 11, color: "#64748B", marginTop: 3 },
  calloutLink: { fontSize: 11, color: "#2563EB", marginTop: 6, fontWeight: "600" },
});