import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Image } from "expo-image";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { router } from "expo-router";
import Animated, { FadeInDown, ZoomIn, FadeOut } from "react-native-reanimated";

import api from "../services/api";
import { COLORS, RADIUS, SHADOWS, CATEGORY_META } from "../constants/theme";
import AnimatedPressable from "../components/common/AnimatedPressable";
import { FadeInSection, PulseDot } from "../components/common/MotionPrimitives";
import ModernInput from "../components/common/ModernInput";
import ModernButton from "../components/common/ModernButton";

const CATEGORIES = [
  { key: "ROAD_DAMAGE", label: "Road" },
  { key: "GARBAGE", label: "Garbage" },
  { key: "STREETLIGHT", label: "Streetlight" },
  { key: "DRAINAGE", label: "Drainage" },
  { key: "WATER_LEAK", label: "Water leak" },
  { key: "OTHER", label: "Other" },
];

const AUTO_APPLY_THRESHOLD = 0.6;

export default function ReportScreen() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("ROAD_DAMAGE");
  const [images, setImages] = useState([]);
  const [coords, setCoords] = useState(null);
  const [address, setAddress] = useState("");
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null);

  const [duplicates, setDuplicates] = useState([]);
  const [dupVisible, setDupVisible] = useState(false);

  const labelOf = (key) => CATEGORIES.find((c) => c.key === key)?.label || key;

  const classifyPhoto = async (asset) => {
    try {
      setAiLoading(true);
      setAiSuggestion(null);

      const form = new FormData();
      form.append("image", {
        uri: asset.uri,
        name: "photo.jpg",
        type: asset.mimeType || "image/jpeg",
      });

      const res = await api.post("/ai/classify", form, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 45000,
      });

      const { category: suggested, confidence } = res.data;

      setAiSuggestion({ category: suggested, confidence });

      if (confidence >= AUTO_APPLY_THRESHOLD) {
        setCategory(suggested);
      }
    } catch (e) {
      console.log("AI suggestion failed:", e.message);
    } finally {
      setAiLoading(false);
    }
  };

  const addImage = (asset) => {
    const isFirst = images.length === 0;
    setImages([...images, asset]);
    if (isFirst) classifyPhoto(asset);
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission needed", "Camera access is required.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.6 });
    if (!result.canceled && images.length < 3) {
      addImage(result.assets[0]);
    }
  };

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.6,
    });
    if (!result.canceled && images.length < 3) {
      addImage(result.assets[0]);
    }
  };

  const removePhoto = (index) => {
    const next = images.filter((_, i) => i !== index);
    setImages(next);
    if (next.length === 0) setAiSuggestion(null);
  };

  const getLocation = async () => {
    try {
      setLocating(true);
      const perm = await Location.requestForegroundPermissionsAsync();
      if (!perm.granted) {
        Alert.alert("Permission needed", "Location access is required.");
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      setCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });

      const [place] = await Location.reverseGeocodeAsync(pos.coords);
      if (place) {
        setAddress([place.name, place.street, place.city].filter(Boolean).join(", "));
      }
    } catch (e) {
      Alert.alert("Location error", "Could not get your location.");
    } finally {
      setLocating(false);
    }
  };

  const submitReport = async () => {
    try {
      setSubmitting(true);

      const form = new FormData();
      form.append("title", title.trim());
      form.append("description", description.trim());
      form.append("category", category);
      form.append("latitude", String(coords.latitude));
      form.append("longitude", String(coords.longitude));
      form.append("address", address);

      images.forEach((img, i) => {
        form.append("images", {
          uri: img.uri,
          name: `photo_${i}.jpg`,
          type: img.mimeType || "image/jpeg",
        });
      });

      await api.post("/reports", form, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000,
      });

      Alert.alert("Success", "Report submitted.", [
        { text: "OK", onPress: () => router.replace("/(tabs)/reports") },
      ]);
    } catch (error) {
      Alert.alert(
        "Submission failed",
        error.response?.data?.message || "Unable to submit the report."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert("Validation", "Please enter a title and description.");
      return;
    }
    if (!coords) {
      Alert.alert("Validation", "Please capture the issue location.");
      return;
    }

    try {
      setSubmitting(true);

      const res = await api.post("/reports/check-duplicates", {
        latitude: coords.latitude,
        longitude: coords.longitude,
        category,
      });

      if (res.data.duplicates?.length > 0) {
        setDuplicates(res.data.duplicates);
        setDupVisible(true);
        setSubmitting(false);
        return;
      }
    } catch (e) {
      console.log("Duplicate check failed:", e.message);
    }

    setSubmitting(false);
    await submitReport();
  };

  const viewDuplicate = (id) => {
    setDupVisible(false);
    router.push(`/report-details/${id}`);
  };

  const submitAnyway = () => {
    setDupVisible(false);
    submitReport();
  };

  const autoApplied =
    aiSuggestion && aiSuggestion.confidence >= AUTO_APPLY_THRESHOLD;
  const confidencePct = aiSuggestion
    ? Math.round(aiSuggestion.confidence * 100)
    : 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.topBar}>
        <AnimatedPressable
          style={[styles.backBtn, SHADOWS.sm]}
          onPress={() => router.back()}
          scaleTo={0.9}
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.secondary} />
        </AnimatedPressable>
        <Text style={styles.topTitle}>Report an Issue</Text>
        <View style={styles.photoCountBadge}>
          <Text style={styles.photoCountText}>{images.length}/3</Text>
        </View>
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
          {/* Photos Card */}
          <FadeInSection index={0}>
            <View style={[styles.sectionCard, SHADOWS.sm]}>
              <View style={styles.sectionTitleRow}>
                <Text style={styles.sectionTitle}>Photos</Text>
                <Text style={styles.sectionHint}>First photo is analysed by AI</Text>
              </View>

              {images.length > 0 && (
                <View style={styles.photoRow}>
                  {images.map((img, i) => (
                    <Animated.View
                      key={img.uri + i}
                      entering={ZoomIn.duration(220)}
                      exiting={FadeOut.duration(160)}
                      style={styles.photoWrap}
                    >
                      <Image
                        source={{ uri: img.uri }}
                        style={styles.photo}
                        contentFit="cover"
                        transition={200}
                      />
                      <TouchableOpacity
                        style={styles.remove}
                        onPress={() => removePhoto(i)}
                      >
                        <Ionicons name="close" size={14} color="#FFFFFF" />
                      </TouchableOpacity>
                    </Animated.View>
                  ))}
                </View>
              )}

              <View style={styles.row}>
                <AnimatedPressable
                  style={styles.mediaBtn}
                  onPress={takePhoto}
                  disabled={images.length >= 3}
                  scaleTo={0.96}
                >
                  <View style={styles.mediaIconWrap}>
                    <Ionicons name="camera-outline" size={20} color={COLORS.primary} />
                  </View>
                  <Text style={styles.mediaBtnText}>Camera</Text>
                </AnimatedPressable>

                <AnimatedPressable
                  style={styles.mediaBtn}
                  onPress={pickPhoto}
                  disabled={images.length >= 3}
                  scaleTo={0.96}
                >
                  <View style={styles.mediaIconWrap}>
                    <Ionicons name="images-outline" size={20} color={COLORS.primary} />
                  </View>
                  <Text style={styles.mediaBtnText}>Gallery</Text>
                </AnimatedPressable>
              </View>

              {aiLoading && (
                <Animated.View
                  entering={FadeInDown.duration(220)}
                  style={styles.aiCard}
                >
                  <PulseDot color={COLORS.accent} size={9} />
                  <ActivityIndicator size="small" color={COLORS.accent} />
                  <Text style={styles.aiText}>Analysing photo with AI...</Text>
                </Animated.View>
              )}

              {aiSuggestion && !aiLoading && (
                <Animated.View entering={FadeInDown.duration(260)}>
                  <AnimatedPressable
                    style={styles.aiCard}
                    onPress={() => setCategory(aiSuggestion.category)}
                    scaleTo={0.98}
                  >
                    <View style={styles.aiIconBox}>
                      <Ionicons name="sparkles" size={18} color={COLORS.accent} />
                    </View>
                    <View style={styles.aiInfo}>
                      <View style={styles.aiTitleRow}>
                        <Text style={styles.aiTitle}>
                          AI suggests: {labelOf(aiSuggestion.category)}
                        </Text>
                        <View style={styles.confBadge}>
                          <Text style={styles.confText}>{confidencePct}%</Text>
                        </View>
                      </View>
                      <View style={styles.confTrack}>
                        <View
                          style={[
                            styles.confFill,
                            { width: `${Math.min(Math.max(confidencePct, 8), 100)}%` },
                          ]}
                        />
                      </View>
                      <Text style={styles.aiText}>
                        {autoApplied
                          ? "Selected automatically. Tap a category below to override."
                          : "Low confidence. Tap here to apply, or choose manually."}
                      </Text>
                    </View>
                  </AnimatedPressable>
                </Animated.View>
              )}
            </View>
          </FadeInSection>

          {/* Category & Details Card */}
          <FadeInSection index={1}>
            <View style={[styles.sectionCard, SHADOWS.sm]}>
              <Text style={styles.sectionTitle}>Category</Text>
              <View style={styles.chips}>
                {CATEGORIES.map((c) => {
                  const active = category === c.key;
                  const meta = CATEGORY_META[c.key] || CATEGORY_META.OTHER;
                  return (
                    <AnimatedPressable
                      key={c.key}
                      scaleTo={0.94}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => setCategory(c.key)}
                    >
                      <Ionicons
                        name={meta.icon}
                        size={15}
                        color={active ? "#FFFFFF" : meta.color}
                      />
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {c.label}
                      </Text>
                    </AnimatedPressable>
                  );
                })}
              </View>

              <ModernInput
                label="Issue Title"
                icon="create-outline"
                placeholder="e.g. Large pothole near school"
                value={title}
                onChangeText={setTitle}
              />

              <ModernInput
                label="Description"
                icon="document-text-outline"
                placeholder="Describe the problem and its impact"
                value={description}
                onChangeText={setDescription}
                multiline
              />
            </View>
          </FadeInSection>

          {/* Location Card */}
          <FadeInSection index={2}>
            <View style={[styles.sectionCard, SHADOWS.sm]}>
              <Text style={styles.sectionTitle}>Location</Text>
              <AnimatedPressable
                style={[styles.locationBtn, coords && styles.locationBtnCaptured]}
                onPress={getLocation}
                disabled={locating}
                scaleTo={0.97}
              >
                {locating ? (
                  <ActivityIndicator color={COLORS.primary} />
                ) : (
                  <>
                    <Ionicons
                      name={coords ? "checkmark-circle" : "locate-outline"}
                      size={20}
                      color={coords ? COLORS.success : COLORS.primary}
                    />
                    <Text
                      style={[
                        styles.locationBtnText,
                        coords && { color: COLORS.success },
                      ]}
                    >
                      {coords ? "Update current location" : "Capture my current location"}
                    </Text>
                  </>
                )}
              </AnimatedPressable>

              {coords && (
                <Animated.View
                  entering={FadeInDown.duration(220)}
                  style={styles.coordsBox}
                >
                  <Ionicons name="location" size={16} color={COLORS.primary} />
                  <View style={styles.coordsTextWrap}>
                    <Text style={styles.coordsTitle}>
                      {address || "Location captured"}
                    </Text>
                    <Text style={styles.coordsSub}>
                      {coords.latitude.toFixed(5)}, {coords.longitude.toFixed(5)}
                    </Text>
                  </View>
                </Animated.View>
              )}
            </View>
          </FadeInSection>

          <FadeInSection index={3}>
            <ModernButton
              title="Submit Report"
              icon="paper-plane-outline"
              onPress={handleSubmit}
              loading={submitting}
              style={styles.submitBtn}
            />
          </FadeInSection>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Duplicate warning */}
      <Modal visible={dupVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, SHADOWS.lg]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeaderRow}>
              <View style={styles.warnIcon}>
                <Ionicons name="copy-outline" size={20} color={COLORS.warning} />
              </View>
              <Text style={styles.modalTitle}>Similar reports nearby</Text>
            </View>
            <Text style={styles.modalSub}>
              Someone may have already reported this. Support an existing report
              instead of creating a duplicate.
            </Text>

            <ScrollView style={styles.modalList} showsVerticalScrollIndicator={false}>
              {duplicates.map((d) => (
                <AnimatedPressable
                  key={d._id}
                  style={styles.dupCard}
                  onPress={() => viewDuplicate(d._id)}
                  scaleTo={0.98}
                >
                  {d.image ? (
                    <Image
                      source={{ uri: d.image }}
                      style={styles.dupImage}
                      contentFit="cover"
                    />
                  ) : (
                    <View style={[styles.dupImage, styles.dupImageEmpty]}>
                      <Ionicons name="image-outline" size={22} color={COLORS.subtle} />
                    </View>
                  )}
                  <View style={styles.dupInfo}>
                    <Text style={styles.dupTitle} numberOfLines={1}>
                      {d.title}
                    </Text>
                    <Text style={styles.dupMeta}>
                      {d.status.replace("_", " ")} • {d.supportersCount} supporters
                    </Text>
                    <Text style={styles.dupLink}>Tap to view &amp; support</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={COLORS.subtle} />
                </AnimatedPressable>
              ))}
            </ScrollView>

            <ModernButton
              title="It's different, submit anyway"
              onPress={submitAnyway}
              style={{ marginTop: 10 }}
            />
            <ModernButton
              title="Cancel"
              variant="ghost"
              onPress={() => setDupVisible(false)}
              style={{ marginTop: 4 }}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  topTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.secondary,
  },
  photoCountBadge: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  photoCountText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.primary,
  },
  container: { flex: 1 },
  content: { padding: 20, paddingTop: 6, paddingBottom: 40, gap: 16 },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  sectionTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15.5,
    fontWeight: "800",
    color: COLORS.secondary,
  },
  sectionHint: {
    fontSize: 11.5,
    color: COLORS.muted,
  },
  photoRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  photoWrap: { position: "relative" },
  photo: { width: 88, height: 88, borderRadius: 14, backgroundColor: COLORS.borderLight },
  remove: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.danger,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: COLORS.surface,
  },
  row: { flexDirection: "row", gap: 10 },
  mediaBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 52,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.primaryBorder,
  },
  mediaIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  mediaBtnText: { color: COLORS.primary, fontWeight: "700", fontSize: 14 },

  aiCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.accentSoft,
    borderWidth: 1,
    borderColor: COLORS.accentBorder,
    borderRadius: RADIUS.md,
    padding: 12,
    marginTop: 14,
  },
  aiIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#EDE9FE",
    alignItems: "center",
    justifyContent: "center",
  },
  aiInfo: { flex: 1 },
  aiTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  aiTitle: { fontSize: 13.5, fontWeight: "800", color: "#5B21B6" },
  confBadge: {
    backgroundColor: "#DDD6FE",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  confText: { fontSize: 11, fontWeight: "800", color: "#5B21B6" },
  confTrack: {
    height: 5,
    backgroundColor: "#E9D5FF",
    borderRadius: 3,
    marginVertical: 6,
    overflow: "hidden",
  },
  confFill: {
    height: "100%",
    backgroundColor: COLORS.accent,
    borderRadius: 3,
  },
  aiText: { fontSize: 12, color: "#6D28D9", lineHeight: 17 },

  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 13, fontWeight: "600", color: COLORS.textSecondary },
  chipTextActive: { color: "#FFFFFF", fontWeight: "700" },

  locationBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 50,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    marginTop: 10,
  },
  locationBtnCaptured: {
    backgroundColor: COLORS.successSoft,
    borderColor: "#BBF7D0",
  },
  locationBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.primary,
  },
  coordsBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
    padding: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  coordsTextWrap: { flex: 1 },
  coordsTitle: { fontSize: 13.5, fontWeight: "700", color: COLORS.secondary },
  coordsSub: { fontSize: 11.5, color: COLORS.muted, marginTop: 2 },
  submitBtn: { marginTop: 4 },

  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.55)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 20,
    paddingBottom: 28,
    maxHeight: "82%",
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    alignSelf: "center",
    marginBottom: 14,
  },
  modalHeaderRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  warnIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: COLORS.warningSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitle: { fontSize: 18, fontWeight: "800", color: COLORS.secondary },
  modalSub: {
    fontSize: 13.5,
    color: COLORS.muted,
    marginTop: 8,
    marginBottom: 14,
    lineHeight: 20,
  },
  modalList: { flexGrow: 0 },
  dupCard: {
    flexDirection: "row",
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.lg,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 10,
    alignItems: "center",
  },
  dupImage: { width: 60, height: 60, borderRadius: 12, marginRight: 12 },
  dupImageEmpty: {
    backgroundColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  dupInfo: { flex: 1 },
  dupTitle: { fontSize: 14.5, fontWeight: "700", color: COLORS.secondary },
  dupMeta: { fontSize: 12, color: COLORS.muted, marginTop: 3 },
  dupLink: { fontSize: 12, color: COLORS.primary, fontWeight: "700", marginTop: 5 },
});
