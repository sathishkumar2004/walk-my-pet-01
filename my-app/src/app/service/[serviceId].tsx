import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import axios from "axios";
import Constants from "expo-constants";
import { Platform } from "react-native";

/* Determine backend URL */
let BASE_URL = "";
if (Platform.OS === "android") {
  if (!Constants.isDevice) {
    BASE_URL = "http://10.0.2.2:5001";
  } else {
    const ip = Constants.manifest?.debuggerHost?.split(":")[0];
    BASE_URL = `http://${ip}:5001`;
  }
} else {
  BASE_URL = "http://localhost:5001";
}

export default function ServiceDetailScreen() {
  const router = useRouter();
  const { serviceId } = useLocalSearchParams(); // serviceId corresponds to serviceKey
  const [service, setService] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const response = await axios.get(`${BASE_URL}/api/services`);
        const found = response.data.services.find((s: any) => s.serviceKey === serviceId);
        if (found) setService(found);
        else setError("Service not found");
      } catch (e: any) {
        setError(e.message || "Failed to load service");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [serviceId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  // Helper to get icon data
  const iconMap: Record<string, any> = {
    pet_walking: { name: "paw", color: "#2563EB" },
    pet_sitting: { name: "home", color: "#16A34A" },
    pet_taxi: { name: "car", color: "#EA580C" },
    pet_grooming: { name: "cut", color: "#8B5CF6" },
    pet_training: { name: "school", color: "#EC4899" },
  };
  const icon = iconMap[service.serviceKey] || { name: "paw", color: "#6366F1" };

  // Price formatting (same logic as earlier)
  const getPrice = (svc: any) => {
    const p = svc.pricing || {};
    const key = svc.serviceKey;
    if (key === "pet_walking") {
      const price = p.morning || p.both || p.evening;
      return price ? `From AED ${price}` : "Contact for price";
    }
    if (key === "pet_sitting") {
      return p.hourly ? `From AED ${p.hourly}/hr` : "Contact for price";
    }
    if (key === "pet_taxi") {
      const price = p.pickup || p.dropoff || p.both;
      return price ? `From AED ${price}` : "Contact for price";
    }
    const first = Object.values(p)[0];
    return first ? `From AED ${first}` : "Contact for price";
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header with back button */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.title}>{service.title}</Text>
        <Text style={styles.subtitle}>{service.serviceKey.replace("_", " ")}</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.contentBox}>
          <Text style={styles.sectionTitle}>Price</Text>
          <Text style={styles.priceText}>{getPrice(service)}</Text>
          <Text style={styles.sectionTitle}>Details</Text>
          <Text style={styles.detailText}>Active: {service.active ? "Yes" : "No"}</Text>
        </View>
        <TouchableOpacity
          style={styles.bookButton}
          onPress={() => router.push(`/booking/${service.serviceKey}`)}
        >
          <Ionicons name="calendar" size={20} color="#FFFFFF" />
          <Text style={styles.bookButtonText}>Book Now</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  scrollContent: { padding: 20 },
  header: { alignItems: "center", marginBottom: 20 },
  title: { fontSize: 28, fontWeight: "800", color: "#0F172A" },
  subtitle: { fontSize: 16, color: "#64748B" },
  contentBox: { backgroundColor: "#FFF", padding: 16, borderRadius: 12, marginBottom: 20, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 6, elevation: 3 },
  sectionTitle: { fontSize: 18, fontWeight: "600", color: "#0F172A", marginBottom: 8 },
  priceText: { fontSize: 16, fontWeight: "500", color: "#2563EB" },
  detailText: { fontSize: 14, color: "#64748B" },
  bookButton: { flexDirection: "row", alignItems: "center", backgroundColor: "#2563EB", paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8, justifyContent: "center" },
  bookButtonText: { color: "#FFFFFF", fontWeight: "700", marginLeft: 8 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  errorText: { color: "#EF4444", fontSize: 16 },
});
