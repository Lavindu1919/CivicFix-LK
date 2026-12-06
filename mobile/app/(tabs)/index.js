import React, { useCallback, useState } from "react";
import { View, Text, ScrollView, StyleSheet, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, router } from "expo-router";

import WelcomeHeader from "../../components/home/WelcomeHeader";
import ReportStats from "../../components/home/ReportStats";
import QuickActions from "../../components/home/QuickActions";
import RecentReports from "../../components/home/RecentReports";

import { COLORS } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

export default function HomeScreen() {
  const { user } = useAuth();

  const [stats, setStats] = useState({ submitted: 0, inProgress: 0, resolved: 0 });
  const [recent, setRecent] = useState([]);
  const [unread, setUnread] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const [s, r, u] = await Promise.all([
        api.get("/reports/stats"),
        api.get("/reports/recent"),
        api.get("/notifications/unread-count"),
      ]);
      setStats(s.data.stats);
      setRecent(r.data.reports);
      setUnread(u.data.count);
    } catch (e) {
      console.log("Home load failed:", e.message);
    } finally {
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const firstName = user?.fullName?.split(" ")[0] || "Citizen";

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />
        }
      >
        <WelcomeHeader
          name={firstName}
          unread={unread}
          onBellPress={() => router.push("/notifications")}
        />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Activity</Text>
          <ReportStats stats={stats} />
        </View>

        <View style={styles.section}>
          <QuickActions />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Community Reports</Text>
          <RecentReports reports={recent} />
        </View>

        <Text style={styles.footer}>CivicFix LK • Building Better Communities</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingBottom: 30 },
  section: { marginTop: 26 },
  sectionTitle: { fontSize: 17, fontWeight: "bold", color: COLORS.secondary, marginBottom: 14 },
  footer: { textAlign: "center", fontSize: 11, color: COLORS.muted, marginTop: 30 },
});