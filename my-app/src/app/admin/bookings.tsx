import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    ActivityIndicator,
    Alert,
    RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import api from "../../config/api";

type Booking = {
    _id: string;
    serviceId: string;
    userId: string;
    petId: {
        _id: string;
        name: string;
        type: string;
        breed: string;
        weight: string;
        imageUrl: string;
    } | null;
    bookingData: any;
    totalPrice: number;
    status: "pending" | "approved" | "rejected" | "completed";
    paymentStatus: string;
    createdAt: string;
    user?: {
        displayName: string;
        phone: string;
        email: string;
    };
};

export default function ModerateBookings() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState<"pending" | "approved" | "rejected" | "all">("pending");

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            const response = await api.get("/bookings");
            if (response.data?.success) {
                setBookings(response.data.bookings);
            }
        } catch (error) {
            console.error("Error fetching bookings:", error);
            Alert.alert("Error", "Failed to load bookings");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleUpdateStatus = async (id: string, nextStatus: "approved" | "rejected") => {
        try {
            // Optimistic UI update
            setBookings((prev) =>
                prev.map((b) => (b._id === id ? { ...b, status: nextStatus } : b))
            );

            const response = await api.put(`/bookings/${id}/status`, { status: nextStatus });
            if (response.data?.success) {
                Alert.alert(
                    "Success",
                    `Booking status updated to ${nextStatus === "approved" ? "approved" : "rejected"}`
                );
            } else {
                fetchBookings(); // Rollback
                Alert.alert("Error", response.data?.message || "Failed to update status");
            }
        } catch (error) {
            fetchBookings(); // Rollback
            console.error("Error updating booking status:", error);
            Alert.alert("Error", "Failed to update status");
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchBookings();
    };

    const filteredBookings = bookings.filter((b) => {
        if (activeTab === "all") return true;
        return b.status === activeTab;
    });

    const getStatusStyle = (status: string) => {
        switch (status) {
            case "approved":
                return { bg: "#ECFDF5", text: "#10B981" };
            case "rejected":
                return { bg: "#FEF2F2", text: "#EF4444" };
            case "completed":
                return { bg: "#F0F9FF", text: "#0284C7" };
            default:
                return { bg: "#FFFBEB", text: "#D97706" };
        }
    };

    const renderBookingItem = ({ item }: { item: Booking }) => {
        const statusConfig = getStatusStyle(item.status);
        const data = item.bookingData || {};
        const formattedDate = new Date(item.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });

        return (
            <View style={styles.card}>
                {/* Header info */}
                <View style={styles.cardHeader}>
                    <View style={styles.headerLeft}>
                        <View style={styles.serviceTag}>
                            <Ionicons name="paw" size={13} color="#2563EB" />
                            <Text style={styles.serviceText}>
                                {item.serviceId.toUpperCase().replace("_", " ")}
                            </Text>
                        </View>
                        <Text style={styles.dateLabel}>{formattedDate}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: statusConfig.bg }]}>
                        <Text style={[styles.statusText, { color: statusConfig.text }]}>
                            {item.status.toUpperCase()}
                        </Text>
                    </View>
                </View>

                {/* Customer Details */}
                <View style={styles.userSection}>
                    <Ionicons name="person" size={16} color="#64748B" />
                    <Text style={styles.customerName}>
                        {item.user?.displayName || "Pet Parent"}{" "}
                        <Text style={styles.customerPhone}>
                            ({item.user?.phone || "Phone not available"})
                        </Text>
                    </Text>
                </View>

                {/* Pet details */}
                <View style={styles.petRow}>
                    <View style={styles.petIconBox}>
                        <Ionicons name="paw" size={18} color="#2563EB" />
                    </View>
                    <View>
                        <Text style={styles.petName}>
                            Pet: {item.petId?.name || "Unselected Furry Friend"}
                        </Text>
                        <Text style={styles.petBreed}>
                            {item.petId?.breed || item.petId?.type || "Dog"} (
                            {item.petId?.weight ? `${item.petId?.weight} kg` : "Medium"})
                        </Text>
                    </View>
                </View>

                {/* Configuration Summary details */}
                <View style={styles.detailsBox}>
                    <Text style={styles.detailsTitle}>Booking Specifications:</Text>
                    
                    {data.date && <Text style={styles.detailLine}>• Date: {data.date}</Text>}
                    
                    {data.startDate && (
                        <Text style={styles.detailLine}>
                            • Range: {data.startDate} to {data.endDate}
                        </Text>
                    )}

                    {data.walkType && (
                        <Text style={styles.detailLine}>
                            • Schedule: {data.walkType.toUpperCase()}
                        </Text>
                    )}

                    {data.bookingType && (
                        <Text style={styles.detailLine}>
                            • Sitting Type: {data.bookingType.toUpperCase()}
                        </Text>
                    )}

                    {data.hours && (
                        <Text style={styles.detailLine}>
                            • Hours: {data.hours} hours
                        </Text>
                    )}

                    {data.serviceOption && (
                        <Text style={styles.detailLine}>
                            • Option: {data.serviceOption.replace("_", " & ").toUpperCase()}
                        </Text>
                    )}

                    {data.groomingRequired !== undefined && (
                        <Text style={styles.detailLine}>
                            • Grooming: {data.groomingRequired ? "Yes" : "No"}
                        </Text>
                    )}

                    {data.pickupAddress && (
                        <Text style={styles.detailLine} numberOfLines={1}>
                            • Pickup: {data.pickupAddress}
                        </Text>
                    )}

                    {data.dropAddress && (
                        <Text style={styles.detailLine} numberOfLines={1}>
                            • Drop: {data.dropAddress}
                        </Text>
                    )}

                    {data.distanceKm !== undefined && data.distanceKm > 0 && (
                        <Text style={styles.detailLine}>
                            • Distance: {data.distanceKm} km (+ AED {data.extraDistancePrice || 0})
                        </Text>
                    )}
                </View>

                {/* Pricing Summary */}
                <View style={styles.priceRow}>
                    <Text style={styles.priceLabel}>Collected Price:</Text>
                    <Text style={styles.priceValue}>AED {item.totalPrice}</Text>
                </View>

                {/* Moderation Buttons */}
                {item.status === "pending" && (
                    <View style={styles.actionButtons}>
                        <TouchableOpacity
                            style={[styles.actionBtn, styles.rejectBtn]}
                            onPress={() => handleUpdateStatus(item._id, "rejected")}
                        >
                            <Ionicons name="close-circle-outline" size={18} color="#EF4444" />
                            <Text style={styles.rejectBtnText}>Reject Request</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.actionBtn, styles.approveBtn]}
                            onPress={() => handleUpdateStatus(item._id, "approved")}
                        >
                            <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
                            <Text style={styles.approveBtnText}>Approve booking</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        );
    };

    if (loading && !refreshing) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#2563EB" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Tab Selector */}
            <View style={styles.tabBar}>
                {(["pending", "approved", "rejected", "all"] as const).map((tab) => {
                    const isSelected = activeTab === tab;
                    return (
                        <TouchableOpacity
                            key={tab}
                            style={[styles.tabItem, isSelected && styles.tabItemActive]}
                            onPress={() => setActiveTab(tab)}
                        >
                            <Text style={[styles.tabText, isSelected && styles.tabTextActive]}>
                                {tab.toUpperCase()}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {/* List */}
            {filteredBookings.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Ionicons name="documents-outline" size={54} color="#94A3B8" />
                    <Text style={styles.emptyText}>No {activeTab} bookings found</Text>
                </View>
            ) : (
                <FlatList
                    data={filteredBookings}
                    keyExtractor={(item) => item._id}
                    renderItem={renderBookingItem}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#2563EB"]} />
                    }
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
    tabBar: {
        flexDirection: "row",
        backgroundColor: "#FFFFFF",
        paddingVertical: 12,
        paddingHorizontal: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#E2E8F0",
        gap: 6,
    },
    tabItem: {
        flex: 1,
        paddingVertical: 8,
        alignItems: "center",
        borderRadius: 10,
        backgroundColor: "#F1F5F9",
    },
    tabItemActive: {
        backgroundColor: "#2563EB",
    },
    tabText: {
        fontSize: 11,
        fontWeight: "700",
        color: "#64748B",
    },
    tabTextActive: {
        color: "#FFFFFF",
    },
    listContent: {
        padding: 16,
        paddingBottom: 40,
    },
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 22,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    headerLeft: {
        gap: 4,
    },
    serviceTag: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#EFF6FF",
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        gap: 4,
        alignSelf: "flex-start",
    },
    serviceText: {
        fontSize: 10.5,
        fontWeight: "700",
        color: "#2563EB",
    },
    dateLabel: {
        fontSize: 11,
        color: "#94A3B8",
        fontWeight: "500",
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 10,
    },
    statusText: {
        fontSize: 10.5,
        fontWeight: "800",
        letterSpacing: 0.5,
    },
    userSection: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12,
        backgroundColor: "#F8FAFC",
        padding: 8,
        borderRadius: 10,
        gap: 6,
    },
    customerName: {
        fontSize: 13.5,
        fontWeight: "700",
        color: "#334155",
    },
    customerPhone: {
        fontWeight: "500",
        color: "#64748B",
    },
    petRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 14,
    },
    petIconBox: {
        width: 38,
        height: 38,
        borderRadius: 10,
        backgroundColor: "#EFF6FF",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 10,
    },
    petName: {
        fontSize: 14.5,
        fontWeight: "700",
        color: "#0F172A",
    },
    petBreed: {
        fontSize: 11.5,
        color: "#64748B",
        marginTop: 2,
    },
    detailsBox: {
        backgroundColor: "#F8FAFC",
        borderRadius: 16,
        padding: 12,
        borderWidth: 1,
        borderColor: "#F1F5F9",
        marginBottom: 14,
    },
    detailsTitle: {
        fontSize: 12,
        fontWeight: "700",
        color: "#475569",
        marginBottom: 6,
    },
    detailLine: {
        fontSize: 12.5,
        color: "#64748B",
        lineHeight: 18,
    },
    priceRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: "#F1F5F9",
        marginBottom: 14,
    },
    priceLabel: {
        fontSize: 14,
        fontWeight: "700",
        color: "#334155",
    },
    priceValue: {
        fontSize: 18,
        fontWeight: "800",
        color: "#2563EB",
    },
    actionButtons: {
        flexDirection: "row",
        gap: 10,
    },
    actionBtn: {
        flex: 1,
        height: 44,
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "row",
        gap: 6,
    },
    rejectBtn: {
        backgroundColor: "#FEF2F2",
        borderWidth: 1,
        borderColor: "#FCA5A5",
    },
    rejectBtnText: {
        color: "#EF4444",
        fontWeight: "700",
        fontSize: 13,
    },
    approveBtn: {
        backgroundColor: "#2563EB",
    },
    approveBtnText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 13,
    },
    emptyContainer: {
        alignItems: "center",
        marginTop: 100,
        padding: 20,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#64748B",
        marginTop: 14,
    },
});
