import React from "react";

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import WelcomeHeader from "../../components/home/WelcomeHeader";
import ReportStats from "../../components/home/ReportStats";
import QuickActions from "../../components/home/QuickActions";
import RecentReports from "../../components/home/RecentReports";

import { COLORS } from "../../constants/theme";

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <WelcomeHeader />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Your Activity
          </Text>

          <ReportStats />
        </View>

        <View style={styles.section}>
          <QuickActions />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Recent Community Reports
          </Text>

          <RecentReports />
        </View>

        <Text style={styles.footer}>
          CivicFix LK • Building Better Communities
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    padding: 20,
    paddingBottom: 30,
  },

  section: {
    marginTop: 26,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: COLORS.secondary,
    marginBottom: 14,
  },

  footer: {
    textAlign: "center",
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 30,
  },
});