import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Alert,
  ScrollView, Image, ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { router } from "expo-router";

import api from "../services/api";

const CATEGORIES = [
  { key: "ROAD_DAMAGE", label: "Road" },
  { key: "GARBAGE", label: "Garbage" },
  { key: "STREETLIGHT", label: "Streetlight" },
  { key: "DRAINAGE", label: "Drainage" },
  { key: "WATER_LEAK", label: "Water leak" },
  { key: "OTHER", label: "Other" },
];

export default function ReportScreen() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("ROAD_DAMAGE");
  const [images, setImages] = useState([]);
  const [coords, setCoords] = useState(null);
  const [address, setAddress] = useState("");
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission needed", "Camera access is required.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.6 });
    if (!result.canceled && images.length < 3) {
      setImages([...images, result.assets[0]]);
    }
  };

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.6,
    });
    if (!result.canceled && images.length < 3) {
      setImages([...images, result.assets[0]]);
    }
  };

  const removePhoto = (index) => setImages(images.filter((_, i) => i !== index));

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

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Report an Issue</Text>

      <Text style={styles.label}>Category</Text>
      <View style={styles.chips}>
        {CATEGORIES.map((c) => (
          <TouchableOpacity
            key={c.key}
            style={[styles.chip, category === c.key && styles.chipActive]}
            onPress={() => setCategory(c.key)}
          >
            <Text style={[styles.chipText, category === c.key && styles.chipTextActive]}>
              {c.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Title</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Large pothole near school"
        value={title}
        onChangeText={setTitle}
      />

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Describe the problem"
        value={description}
        onChangeText={setDescription}
        multiline
      />

      <Text style={styles.label}>Photos (max 3)</Text>
      <View style={styles.photoRow}>
        {images.map((img, i) => (
          <View key={i} style={styles.photoWrap}>
            <Image source={{ uri: img.uri }} style={styles.photo} />
            <TouchableOpacity style={styles.remove} onPress={() => removePhoto(i)}>
              <Ionicons name="close" size={14} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        ))}
      </View>
      <View style={styles.row}>
        <TouchableOpacity style={styles.secondaryBtn} onPress={takePhoto}>
          <Ionicons name="camera-outline" size={20} color="#2563EB" />
          <Text style={styles.secondaryText}>Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryBtn} onPress={pickPhoto}>
          <Ionicons name="image-outline" size={20} color="#2563EB" />
          <Text style={styles.secondaryText}>Gallery</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Location</Text>
      <TouchableOpacity style={styles.secondaryBtn} onPress={getLocation} disabled={locating}>
        {locating ? (
          <ActivityIndicator color="#2563EB" />
        ) : (
          <>
            <Ionicons name="locate-outline" size={20} color="#2563EB" />
            <Text style={styles.secondaryText}>
              {coords ? "Update location" : "Use my current location"}
            </Text>
          </>
        )}
      </TouchableOpacity>
      {coords && (
        <Text style={styles.coords}>
          {address || "Location captured"} ({coords.latitude.toFixed(5)},{" "}
          {coords.longitude.toFixed(5)})
        </Text>
      )}

      <TouchableOpacity style={styles.submit} onPress={handleSubmit} disabled={submitting}>
        {submitting ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.submitText}>Submit Report</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  content: { padding: 20, paddingTop: 50, paddingBottom: 40 },
  heading: { fontSize: 24, fontWeight: "bold", color: "#0F172A", marginBottom: 10 },
  label: { fontSize: 14, fontWeight: "600", color: "#334155", marginTop: 18, marginBottom: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E2E8F0",
  },
  chipActive: { backgroundColor: "#2563EB", borderColor: "#2563EB" },
  chipText: { fontSize: 13, color: "#475569" },
  chipTextActive: { color: "#FFFFFF", fontWeight: "600" },
  input: {
    backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E2E8F0",
    borderRadius: 12, paddingHorizontal: 14, height: 50, fontSize: 14,
  },
  textArea: { height: 110, paddingTop: 12, textAlignVertical: "top" },
  row: { flexDirection: "row", gap: 10 },
  secondaryBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, height: 48, borderRadius: 12, backgroundColor: "#EFF6FF",
  },
  secondaryText: { color: "#2563EB", fontWeight: "600", fontSize: 14 },
  photoRow: { flexDirection: "row", gap: 10, marginBottom: 10 },
  photoWrap: { position: "relative" },
  photo: { width: 90, height: 90, borderRadius: 12 },
  remove: {
    position: "absolute", top: -6, right: -6, width: 22, height: 22,
    borderRadius: 11, backgroundColor: "#DC2626", alignItems: "center", justifyContent: "center",
  },
  coords: { fontSize: 12, color: "#64748B", marginTop: 8 },
  submit: {
    height: 54, backgroundColor: "#2563EB", borderRadius: 12,
    alignItems: "center", justifyContent: "center", marginTop: 30,
  },
  submitText: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold" },
});