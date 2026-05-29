import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from "react-native";
import { signOut } from "firebase/auth";
import { auth } from "../../config/firebase";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useUser } from "../../context/UserContext";

export default function Profile() {
  const { user, loading } = useUser();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleDeleteProfile = () => {
    Alert.alert("Delete Profile", "This action is permanent and cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await signOut(auth);
          router.replace("/login");
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Profile</Text>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        {/* Contact Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Details</Text>

          <View style={styles.fieldRow}>
            <View style={[styles.iconWrapper, { backgroundColor: "#EFF6FF" }]}>
              <Ionicons name="person" size={22} color="#2563EB" />
            </View>
            <View style={styles.fieldContent}>
              <Text style={styles.fieldLabel}>Name</Text>
              <Text style={styles.fieldValue}>{user?.displayName || "Not Available"}</Text>
            </View>
          </View>

          <View style={styles.fieldRow}>
            <View style={[styles.iconWrapper, { backgroundColor: "#EFF6FF" }]}>
              <Ionicons name="call" size={22} color="#2563EB" />
            </View>
            <View style={styles.fieldContent}>
              <Text style={styles.fieldLabel}>Mobile</Text>
              <Text style={styles.fieldValue}>{user?.phone || "Not Available"}</Text>
            </View>
          </View>

          <View style={styles.fieldRow}>
            <View style={[styles.iconWrapper, { backgroundColor: "#EFF6FF" }]}>
              <Ionicons name="mail" size={22} color="#2563EB" />
            </View>
            <View style={styles.fieldContent}>
              <Text style={styles.fieldLabel}>Email</Text>
              <Text style={styles.fieldValue}>{user?.email || "Not Available"}</Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <TouchableOpacity style={styles.modifyBtn} onPress={() => router.push("/profile/edit-profile-form")}>
          <Text style={styles.modifyBtnText}>Modify Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteProfile}>
          <Text style={styles.deleteBtnText}>Delete Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutBtnText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    backgroundColor: "#2563EB",
    paddingTop: 60,
    paddingBottom: 25,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
  },
  backBtn: { marginRight: 15 },
  headerTitle: { fontSize: 24, fontWeight: "700", color: "#FFFFFF" },

  content: { flex: 1 },
  scrollContent: { padding: 20 },

  section: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: "#0F172A", marginBottom: 16 },

  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  fieldContent: { flex: 1 },
  fieldLabel: { fontSize: 13, color: "#64748B" },
  fieldValue: { fontSize: 16, fontWeight: "600", color: "#0F172A" },

  modifyBtn: {
    backgroundColor: "#2563EB",
    height: 52,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  modifyBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },

  deleteBtn: {
    backgroundColor: "#FEE2E2",
    height: 52,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#EF4444",
  },
  deleteBtnText: { color: "#EF4444", fontSize: 16, fontWeight: "700" },

  logoutBtn: {
    marginTop: 30,
    alignSelf: "center",
  },
  logoutBtnText: {
    color: "#64748B",
    fontSize: 15,
    fontWeight: "600",
  },
});