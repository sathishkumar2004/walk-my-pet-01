import React, { useState } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import api from "../../config/api";

export default function AddService() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [optionNames, setOptionNames] = useState(["", "", ""]);
  const [optionCosts, setOptionCosts] = useState(["", "", ""]);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Validation Error", "Please provide a service title.");
      return;
    }
    const pricing: Record<string, number> = {};
    for (let i = 0; i < 3; i++) {
      const name = optionNames[i].trim();
      const costStr = optionCosts[i].trim();
      if (name && costStr) {
        const cost = parseFloat(costStr);
        if (isNaN(cost) || cost < 0) {
          Alert.alert("Validation Error", `Invalid cost for ${name}`);
          return;
        }
        pricing[name] = cost;
      }
    }
    try {
      const payload = {
        title,
        serviceKey: title,
        active: true,
        pricing,
      };
      const response = await api.post("/services", payload);
      if (response.data?.success) {
        Alert.alert("Success", "Service added", [
          { text: "OK", onPress: () => router.replace("/admin/services") },
        ]);
      } else {
        Alert.alert("Error", response.data?.message || "Failed to add service");
      }
    } catch (e: any) {
      Alert.alert("Error", e.response?.data?.message || "Failed to add service");
    }
  };

  const updateOptionName = (index: number, value: string) => {
    const newNames = [...optionNames];
    newNames[index] = value;
    setOptionNames(newNames);
  };
  const updateOptionCost = (index: number, value: string) => {
    const newCosts = [...optionCosts];
    newCosts[index] = value;
    setOptionCosts(newCosts);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.fieldRow}>
        <Text style={styles.label}>Title</Text>
        <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Service Title" />
      </View>
      <View style={styles.fieldRow}>
        {/* Service Key input removed; using title as key */}
      </View>
      {Array.from({ length: 3 }).map((_, idx) => (
        <View key={idx} style={styles.optionContainer}>
          <Text style={styles.optionHeader}>Option {idx + 1}</Text>
          <View style={styles.fieldRow}>
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              value={optionNames[idx]}
              onChangeText={(v) => updateOptionName(idx, v)}
              placeholder="e.g., morning"
            />
          </View>
          <View style={styles.fieldRow}>
            <Text style={styles.label}>Cost (AED)</Text>
            <TextInput
              style={styles.input}
              value={optionCosts[idx]}
              onChangeText={(v) => updateOptionCost(idx, v)}
              placeholder="0"
              keyboardType="numeric"
            />
          </View>
        </View>
      ))}
      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Ionicons name="checkmark" size={20} color="#FFFFFF" style={{ marginRight: 6 }} />
        <Text style={styles.saveText}>Create Service</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#F8FAFC",
  },
  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  label: {
    width: 100,
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 40,
    backgroundColor: "#FFFFFF",
  },
  optionContainer: {
    marginTop: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },
  optionHeader: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
    color: "#0F172A",
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2563EB",
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 24,
  },
  saveText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 16,
  },
});
