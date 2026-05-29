import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    Switch,
    ActivityIndicator,
    Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import api from "../../config/api";

type Service = {
    _id: string;
    title: string;
    serviceKey: string;
    active: boolean;
    pricing: any;
};

export default function ManageServices() {
    const router = useRouter();
    const [services, setServices] = useState<Service[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchServices();
    }, []);

    const fetchServices = async () => {
        try {
            setLoading(true);
            const response = await api.get("/services");
            if (response.data?.success) {
                setServices(response.data.services); // ✅ No filter — shows all
            }
        } catch (error) {
            console.error("Error loading services:", error);
            Alert.alert("Error", "Failed to load services");
        } finally {
            setLoading(false);
        }
    };

    const handleToggleActive = async (serviceKey: string, currentVal: boolean) => {
        try {
            setServices((prev) =>
                prev.map((s) => (s.serviceKey === serviceKey ? { ...s, active: !currentVal } : s))
            );
            const response = await api.put(`/services/${serviceKey}`, { active: !currentVal });
            if (!response.data?.success) {
                setServices((prev) =>
                    prev.map((s) => (s.serviceKey === serviceKey ? { ...s, active: currentVal } : s))
                );
                Alert.alert("Error", "Failed to update service status");
            }
        } catch (error) {
            setServices((prev) =>
                prev.map((s) => (s.serviceKey === serviceKey ? { ...s, active: currentVal } : s))
            );
            Alert.alert("Error", "Failed to update status");
        }
    };

    const getServiceIcon = (key: string) => {
        const icons: Record<string, string> = {
            pet_walking: "walk",
            pet_sitting: "home",
            pet_taxi: "car",
        };
        return icons[key] || "paw";
    };

    const getServiceColor = (key: string) => {
        const colors: Record<string, string> = {
            pet_walking: "#2563EB",
            pet_sitting: "#16A34A",
            pet_taxi: "#EA580C",
        };
        return colors[key] || "#4F46E5";
    };

    // ✅ Fully dynamic — works for any service with any pricing keys
    const renderPricingInfo = (item: Service) => {
        const pricing = item.pricing || {};
        const entries = Object.entries(pricing);

        if (entries.length === 0) return null;

        return (
            <View style={styles.pricingContainer}>
                {entries.map(([key, val]) => (
                    <Text key={key} style={styles.priceItem}>
                        {key.charAt(0).toUpperCase() + key.slice(1)}:{" "}
                        <Text style={styles.priceVal}>AED {String(val)}</Text>
                    </Text>
                ))}
            </View>
        );
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#2563EB" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Services Config</Text>
                <Text style={styles.headerSubtitle}>Enable/disable services and manage pricing</Text>
                <TouchableOpacity style={styles.addBtn} onPress={() => router.push("/admin/add-service")}>
                    <Ionicons name="add-circle-outline" size={24} color="#2563EB" />
                    <Text style={styles.addBtnText}>Add Service</Text>
                </TouchableOpacity>
            </View>

            {services.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Ionicons name="cloud-offline" size={54} color="#94A3B8" />
                    <Text style={styles.emptyText}>No services found in DB</Text>
                    <TouchableOpacity
                        style={styles.seedBtn}
                        onPress={async () => {
                            try {
                                setLoading(true);
                                await api.post("/services/seed");
                                await fetchServices();
                            } catch (e) {
                                Alert.alert("Seeding failed", "Could not seed default services");
                            } finally {
                                setLoading(false);
                            }
                        }}
                    >
                        <Text style={styles.seedText}>Seed Default Services</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={services}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item }) => {
                        const sColor = getServiceColor(item.serviceKey);
                        return (
                            <View style={[styles.card, !item.active && styles.cardInactive]}>
                                {/* Card Header */}
                                <View style={styles.cardHeader}>
                                    <View style={styles.headerLeft}>
                                        <View style={[styles.iconBox, { backgroundColor: `${sColor}15` }]}>
                                            <Ionicons
                                                name={getServiceIcon(item.serviceKey) as any}
                                                size={24}
                                                color={sColor}
                                            />
                                        </View>
                                        <View>
                                            <Text style={styles.title}>{item.title}</Text>
                                            <Text style={styles.serviceKey}>{item.serviceKey}</Text>
                                        </View>
                                    </View>
                                    <Switch
                                        value={item.active}
                                        onValueChange={() => handleToggleActive(item.serviceKey, item.active)}
                                        trackColor={{ false: "#E2E8F0", true: `${sColor}40` }}
                                        thumbColor={item.active ? sColor : "#94A3B8"}
                                    />
                                </View>

                                {/* Status Badge */}
                                <View style={[
                                    styles.statusBadge,
                                    { backgroundColor: item.active ? "#ECFDF5" : "#FEF2F2" }
                                ]}>
                                    <View style={[
                                        styles.statusDot,
                                        { backgroundColor: item.active ? "#16A34A" : "#EF4444" }
                                    ]} />
                                    <Text style={[
                                        styles.statusText,
                                        { color: item.active ? "#16A34A" : "#EF4444" }
                                    ]}>
                                        {item.active ? "Active" : "Disabled"}
                                    </Text>
                                </View>

                                <View style={styles.divider} />

                                {/* Pricing — fully dynamic */}
                                {renderPricingInfo(item)}

                                <View style={styles.divider} />

                                {/* Edit Button */}
                                <TouchableOpacity
                                    style={[styles.editBtn, { borderColor: sColor }]}
                                    onPress={() => router.push(`/admin/service-form?serviceKey=${encodeURIComponent(item.serviceKey)}`)}
                                >
                                    <Ionicons name="settings-outline" size={16} color={sColor} />
                                    <Text style={[styles.editText, { color: sColor }]}>Edit Pricing</Text>
                                </TouchableOpacity>
                            </View>
                        );
                    }}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F8FAFC",
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 10,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: "800",
        color: "#0F172A",
    },
    headerSubtitle: {
        fontSize: 13,
        color: "#64748B",
        marginTop: 4,
    },
    addBtn: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 12,
        gap: 6,
    },
    addBtnText: {
        fontSize: 15,
        fontWeight: "600",
        color: "#2563EB",
    },
    listContent: {
        padding: 20,
        paddingBottom: 40,
    },
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        padding: 20,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    cardInactive: {
        opacity: 0.7,
        backgroundColor: "#FAFAFA",
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    headerLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        flex: 1,
    },
    iconBox: {
        width: 48,
        height: 48,
        borderRadius: 16,
        justifyContent: "center",
        alignItems: "center",
    },
    title: {
        fontSize: 17,
        fontWeight: "800",
        color: "#0F172A",
    },
    serviceKey: {
        fontSize: 11,
        color: "#94A3B8",
        fontWeight: "500",
        marginTop: 2,
    },
    statusBadge: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
        gap: 6,
    },
    statusDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
    },
    statusText: {
        fontSize: 12,
        fontWeight: "700",
    },
    divider: {
        height: 1,
        backgroundColor: "#F1F5F9",
        marginVertical: 14,
    },
    pricingContainer: {
        backgroundColor: "#F8FAFC",
        borderRadius: 16,
        padding: 14,
        gap: 8,
    },
    priceItem: {
        fontSize: 13,
        fontWeight: "600",
        color: "#475569",
    },
    priceVal: {
        color: "#0F172A",
        fontWeight: "800",
    },
    editBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1.5,
        borderRadius: 16,
        height: 48,
        gap: 8,
    },
    editText: {
        fontWeight: "700",
        fontSize: 14,
    },
    emptyContainer: {
        alignItems: "center",
        marginTop: 80,
        padding: 20,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#64748B",
        marginTop: 14,
        marginBottom: 20,
    },
    seedBtn: {
        backgroundColor: "#2563EB",
        paddingHorizontal: 22,
        paddingVertical: 12,
        borderRadius: 14,
    },
    seedText: {
        color: "#FFFFFF",
        fontWeight: "700",
    },
});