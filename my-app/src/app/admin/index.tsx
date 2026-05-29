import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import api from "../../config/api";

type Stats = {
    totalServices: number;
    totalBookings: number;
    pendingBookings: number;
    totalRevenue: number;
};

export default function AdminDashboard() {
    const router = useRouter();
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const response = await api.get("/bookings/stats");
            if (response.data?.success) {
                setStats(response.data.stats);
            }
        } catch (error) {
            console.error("Error fetching stats:", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchStats();
    };

    if (loading && !refreshing) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#2563EB" />
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#2563EB"]} />
            }
        >
            {/* Greeting Header */}
            <View style={styles.header}>
                <Text style={styles.greeting}>Console Hub</Text>
                <Text style={styles.subtext}>Real-time pet care operations overview</Text>
            </View>

            {/* Stats Cards Layout */}
            <View style={styles.statsGrid}>
                {/* REVENUE CARD (Premium Gradient-like Visual style) */}
                <View style={[styles.statCard, styles.revenueCard]}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.revenueLabel}>TOTAL REVENUE</Text>
                        <Ionicons name="card" size={24} color="#FFFFFF" />
                    </View>
                    <Text style={styles.revenueValue}>
                        AED {stats?.totalRevenue ?? 0}
                    </Text>
                    <Text style={styles.revenueSub}>Excludes rejected bookings</Text>
                </View>

                {/* OTHER STATS */}
                <View style={styles.cardRow}>
                    <View style={[styles.statCard, styles.flexHalf]}>
                        <View style={[styles.iconBox, { backgroundColor: "#DBEAFE" }]}>
                            <Ionicons name="apps" size={24} color="#2563EB" />
                        </View>
                        <Text style={styles.cardVal}>{stats?.totalServices ?? 0}</Text>
                        <Text style={styles.cardLabel}>Active Services</Text>
                    </View>

                    <View style={[styles.statCard, styles.flexHalf]}>
                        <View style={[styles.iconBox, { backgroundColor: "#DCFCE7" }]}>
                            <Ionicons name="calendar" size={24} color="#16A34A" />
                        </View>
                        <Text style={styles.cardVal}>{stats?.totalBookings ?? 0}</Text>
                        <Text style={styles.cardLabel}>Total Bookings</Text>
                    </View>
                </View>

                {/* PENDING QUEUE */}
                <View style={[styles.statCard, styles.fullWidthRow]}>
                    <View style={styles.fullRowLeft}>
                        <View style={[styles.iconBox, { backgroundColor: "#FEF3C7" }]}>
                            <Ionicons name="time" size={24} color="#D97706" />
                        </View>
                        <View style={{ marginLeft: 14 }}>
                            <Text style={styles.fullRowVal}>{stats?.pendingBookings ?? 0}</Text>
                            <Text style={styles.cardLabel}>Pending Approvals</Text>
                        </View>
                    </View>
                    <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => router.push("/admin/bookings")}
                    >
                        <Text style={styles.actionBtnText}>Review</Text>
                        <Ionicons name="arrow-forward" size={16} color="#2563EB" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Quick Actions Portal */}
            <Text style={styles.sectionTitle}>Operations Portal</Text>
            <View style={styles.actionContainer}>
                <TouchableOpacity
                    style={styles.actionCard}
                    activeOpacity={0.8}
                    onPress={() => router.push("/admin/services")}
                >
                    <View style={[styles.actionIconBox, { backgroundColor: "#EFF6FF" }]}>
                        <Ionicons name="options" size={28} color="#2563EB" />
                    </View>
                    <View style={styles.actionContent}>
                        <Text style={styles.actionTitleLabel}>Manage Services</Text>
                        <Text style={styles.actionDesc}>
                            Edit pricing models, configure required forms, and toggle active status.
                        </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={22} color="#CBD5E1" />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.actionCard}
                    activeOpacity={0.8}
                    onPress={() => router.push("/admin/bookings")}
                >
                    <View style={[styles.actionIconBox, { backgroundColor: "#F0FDF4" }]}>
                        <Ionicons name="checkmark-circle" size={28} color="#16A34A" />
                    </View>
                    <View style={styles.actionContent}>
                        <Text style={styles.actionTitleLabel}>Moderate Bookings</Text>
                        <Text style={styles.actionDesc}>
                            Approve or reject customer booking requests, view location data, and logs.
                        </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={22} color="#CBD5E1" />
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
    },
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F8FAFC",
    },
    header: {
        marginBottom: 26,
    },
    greeting: {
        fontSize: 30,
        fontWeight: "900",
        color: "#0F172A",
        letterSpacing: -0.5,
    },
    subtext: {
        fontSize: 14,
        color: "#64748B",
        marginTop: 4,
    },
    statsGrid: {
        gap: 16,
        marginBottom: 32,
    },
    // Premium Revenue Card
    revenueCard: {
        backgroundColor: "#2563EB",
        borderRadius: 24,
        padding: 22,
        shadowColor: "#2563EB",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 16,
        elevation: 6,
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
    },
    revenueLabel: {
        color: "rgba(255, 255, 255, 0.75)",
        fontWeight: "700",
        fontSize: 12,
        letterSpacing: 1,
    },
    revenueValue: {
        color: "#FFFFFF",
        fontSize: 32,
        fontWeight: "900",
    },
    revenueSub: {
        color: "rgba(255, 255, 255, 0.7)",
        fontSize: 11,
        marginTop: 10,
    },
    // Generic Card Styling
    statCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 16,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 2,
    },
    cardRow: {
        flexDirection: "row",
        gap: 16,
    },
    flexHalf: {
        flex: 1,
    },
    iconBox: {
        width: 46,
        height: 46,
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12,
    },
    cardVal: {
        fontSize: 24,
        fontWeight: "800",
        color: "#0F172A",
    },
    cardLabel: {
        fontSize: 12,
        fontWeight: "600",
        color: "#64748B",
        marginTop: 4,
    },
    // Full width queue card
    fullWidthRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    fullRowLeft: {
        flexDirection: "row",
        alignItems: "center",
    },
    fullRowVal: {
        fontSize: 22,
        fontWeight: "800",
        color: "#0F172A",
    },
    actionBtn: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#EFF6FF",
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 12,
        gap: 4,
    },
    actionBtnText: {
        color: "#2563EB",
        fontWeight: "700",
        fontSize: 13,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "800",
        color: "#0F172A",
        marginBottom: 16,
    },
    actionContainer: {
        gap: 14,
    },
    actionCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 22,
        padding: 16,
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    actionIconBox: {
        width: 58,
        height: 58,
        borderRadius: 16,
        justifyContent: "center",
        alignItems: "center",
        marginRight: 16,
    },
    actionContent: {
        flex: 1,
        marginRight: 10,
    },
    actionTitleLabel: {
        fontSize: 16,
        fontWeight: "700",
        color: "#0F172A",
        marginBottom: 4,
    },
    actionDesc: {
        fontSize: 12,
        color: "#64748B",
        lineHeight: 18,
    },
});
