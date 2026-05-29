import React from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    StatusBar,
    Image,
    Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { signOut } from "firebase/auth";
import { auth } from "../../config/firebase";
import { useUser } from "../../context/UserContext";

/* ─── Menu Items ─── */
const MENU_SECTIONS = [
    [
        { icon: "chatbubbles-outline", label: "Consultations", route: "/messages" },
        { icon: "cut-outline", label: "Grooming", route: "/service/pet_taxi" },
        { icon: "document-text-outline", label: "Certificates", route: "/booking" },
        { icon: "medkit-outline", label: "Vaccinations", route: "/booking" },
        { icon: "clipboard-outline", label: "Diagnostics", route: "/booking" },
    ],
    [
        { icon: "alarm-outline", label: "Reminders", route: "/booking" },
        { icon: "card-outline", label: "Payments", route: "/booking" },
        { icon: "person-outline", label: "My Profile", route: "/profile" },
    ],
    [
        { icon: "help-circle-outline", label: "Help & Support", route: "/support" },
        { icon: "reader-outline", label: "Terms & Policies", route: "/support" },
    ],
];

export default function MenuScreen() {
    const router = useRouter();
    const { user } = useUser();

    const handleLogout = () => {
        Alert.alert("Logout", "Are you sure you want to logout?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Logout",
                style: "destructive",
                onPress: async () => {
                    try {
                        await signOut(auth);
                        router.replace("/login");
                    } catch (e) {
                        console.error("Logout error:", e);
                        Alert.alert("Error", "Failed to logout");
                    }
                },
            },
        ]);
    };

    const renderRow = (item: any, isLast: boolean) => (
        <TouchableOpacity
            key={item.label}
            style={[styles.row, !isLast && styles.rowBorder]}
            activeOpacity={0.7}
            onPress={() => item.route && router.push(item.route as any)}
        >
            <View style={styles.rowLeft}>
                <Ionicons
                    name={item.icon}
                    size={22}
                    color="#334155"
                    style={styles.rowIcon}
                />
                <Text style={styles.rowLabel}>{item.label}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
        </TouchableOpacity>
    );

    const renderSection = (items: any[]) => (
        <View style={styles.section}>
            {items.map((item, index) => renderRow(item, index === items.length - 1))}
        </View>
    );

    return (
        <View style={styles.container}>
            <StatusBar backgroundColor="#2563EB" barStyle="light-content" />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Image
                        source={{ uri: "https://cdn-icons-png.flaticon.com/512/4140/4140048.png" }}
                        style={styles.avatar}
                    />
                    <View>
                        <Text style={styles.greeting}>
                            Hello, {user?.displayName || "Pet Parent"}
                        </Text>
                    </View>
                </View>

                <TouchableOpacity style={styles.locationBtn}>
                    <Ionicons name="location" size={14} color="#FFFFFF" />
                    <Text style={styles.locationText}>Chennai</Text>
                    <Ionicons name="chevron-down" size={14} color="#FFFFFF" />
                </TouchableOpacity>
            </View>

            {/* Menu Content */}
            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {user?.role === "admin" && (
                    <View style={[styles.section, { borderColor: "#BFDBFE", borderWidth: 1.5, backgroundColor: "#EFF6FF" }]}>
                        <TouchableOpacity
                            style={styles.row}
                            activeOpacity={0.7}
                            onPress={() => router.push("/admin")}
                        >
                            <View style={styles.rowLeft}>
                                <Ionicons
                                    name="shield-checkmark"
                                    size={22}
                                    color="#2563EB"
                                    style={styles.rowIcon}
                                />
                                <Text style={[styles.rowLabel, { color: "#2563EB", fontWeight: "700" }]}>
                                    Admin Control Panel
                                </Text>
                            </View>
                            <Ionicons name="chevron-forward" size={18} color="#2563EB" />
                        </TouchableOpacity>
                    </View>
                )}

                {MENU_SECTIONS.map((section, index) => (
                    <React.Fragment key={index}>
                        {renderSection(section)}
                    </React.Fragment>
                ))}

                {/* Logout Button */}
                <TouchableOpacity
                    style={styles.logoutRow}
                    activeOpacity={0.7}
                    onPress={handleLogout}
                >
                    <Ionicons name="log-out-outline" size={22} color="#EF4444" style={styles.rowIcon} />
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F8FAFC" },

    /* Header */
    header: {
        backgroundColor: "#2563EB",
        paddingTop: 20,
        paddingBottom: 22,
        paddingHorizontal: 20,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    headerLeft: { flexDirection: "row", alignItems: "center" },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        marginRight: 14,
        borderWidth: 2,
        borderColor: "rgba(255,255,255,0.3)",
    },
    greeting: {
        fontSize: 20,
        fontWeight: "700",
        color: "#FFFFFF",
    },
    locationBtn: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(255,255,255,0.15)",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 4,
    },
    locationText: {
        color: "#FFFFFF",
        fontSize: 13,
        fontWeight: "600",
    },

    scroll: { flex: 1 },
    scrollContent: { paddingBottom: 40 },

    /* Section Cards */
    section: {
        backgroundColor: "#FFFFFF",
        marginHorizontal: 16,
        marginTop: 16,
        borderRadius: 16,
        overflow: "hidden",
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },

    /* Menu Row */
    row: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 16,
        paddingHorizontal: 18,
    },
    rowBorder: {
        borderBottomWidth: 1,
        borderBottomColor: "#F1F5F9",
    },
    rowLeft: { flexDirection: "row", alignItems: "center" },
    rowIcon: { marginRight: 16 },
    rowLabel: {
        fontSize: 15.5,
        fontWeight: "500",
        color: "#1E293B",
    },

    /* Logout */
    logoutRow: {
        flexDirection: "row",
        alignItems: "center",
        marginHorizontal: 16,
        marginTop: 24,
        paddingVertical: 16,
        paddingHorizontal: 18,
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    logoutText: {
        fontSize: 15.5,
        fontWeight: "600",
        color: "#EF4444",
    },
});