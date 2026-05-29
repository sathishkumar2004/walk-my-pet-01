import React, { useEffect, useRef, useState } from "react";
import { useUser } from "../../context/UserContext";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    FlatList,
    TouchableOpacity,
    Dimensions,
    NativeScrollEvent,
    NativeSyntheticEvent,
    ActivityIndicator,
    StatusBar,
    Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import api from "../../config/api";
import { useLocation } from "../../hooks/useLocation";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const BANNER_WIDTH = SCREEN_WIDTH - 40; // 20px padding on each side
const BANNER_GAP = 16;

const BANNERS = [
    { id: "1", title: "Professional Dog Walking", subtitle: "Trusted walkers in your neighbourhood", bg: "#2563EB", icon: "footsteps-outline" as const },
    { id: "2", title: "Instant Walk Booking", subtitle: "Get a walker in under 15 minutes", bg: "#10B981", icon: "paw-outline" as const },
    { id: "3", title: "Pet Sitting & Boarding", subtitle: "Safe & loving care when you're away", bg: "#8B5CF6", icon: "home-outline" as const },
];

type Service = {
    _id: string;
    title: string;
    serviceKey: string;
    active: boolean;
    pricing: Record<string, number>;
};

export default function HomeTab() {
    const router = useRouter();
    const { user } = useUser();
    const { location, loading: locationLoading, error: locationError, refetch } = useLocation();

    const [services, setServices] = useState<Service[]>([]);
    const [servicesLoading, setServicesLoading] = useState(true);
    const [activeBanner, setActiveBanner] = useState(0);
    const bannerRef = useRef<FlatList>(null);

    const fetchServices = async () => {
        try {
            setServicesLoading(true);
            const response = await api.get("/services");
            if (response.data?.success) {
                if (response.data.services.length === 0) {
                    await api.post("/services/seed");
                    const refetched = await api.get("/services");
                    if (refetched.data?.success) {
                        setServices(refetched.data.services.filter((s: Service) => s.active));
                    }
                } else {
                    setServices(response.data.services.filter((s: Service) => s.active));
                }
            }
        } catch (error) {
            console.error("Error loading services:", error);
        } finally {
            setServicesLoading(false);
        }
    };

    useEffect(() => {
        fetchServices();
    }, []);

    const handleBannerScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        const offsetX = e.nativeEvent.contentOffset.x;
        const index = Math.round(offsetX / (BANNER_WIDTH + BANNER_GAP));
        setActiveBanner(index);
    };

    const getServiceIcon = (key: string) => {
        const map: Record<string, { name: any; color: string; bg: string }> = {
            pet_walking: { name: "walk", color: "#2563EB", bg: "#EFF6FF" },
            pet_sitting: { name: "home", color: "#10B981", bg: "#ECFDF5" },
            pet_taxi: { name: "car", color: "#EA580C", bg: "#FFF4ED" },
        };
        return map[key] || { name: "paw", color: "#6366F1", bg: "#F0F9FF" };
    };

    const getServicePriceString = (service: Service) => {
        const pricing = service.pricing || {};
        const key = service.serviceKey;
        if (key === "pet_walking") return `From AED ${pricing.morning || pricing.both || "—"}`;
        if (key === "pet_sitting") return `From AED ${pricing.hourly || "—"}/hr`;
        if (key === "pet_taxi") return `From AED ${pricing.pickup || pricing.both || "—"}`;
        // Dynamic fallback for unknown services
        const firstVal = Object.values(pricing)[0];
        return firstVal ? `From AED ${firstVal}` : "Contact for price";
    };

    return (
        <SafeAreaView style={styles.container} edges={["top"]}>
            <StatusBar backgroundColor="#2563EB" barStyle="light-content" />

            {/* HEADER */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Image
                        source={{ uri: user?.profileImage || "https://cdn-icons-png.flaticon.com/512/4140/4140048.png" }}
                        style={styles.avatar}
                    />
                    <View>
                        <Text style={styles.greeting}>Hello, {user?.displayName || "Pet Parent"}</Text>
                        <Text style={styles.subGreeting}>Welcome back 👋</Text>
                    </View>
                </View>
                <TouchableOpacity style={styles.cartBtn} onPress={() => router.push("./cart")}>
                    <Ionicons name="cart-outline" size={24} color="#FFFFFF" />
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>2</Text>
                    </View>
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* ✅ LOCATION BAR */}
                <TouchableOpacity style={styles.locationBar} onPress={refetch}>
                    <View style={styles.locationIconBox}>
                        <Ionicons name="location" size={18} color="#2563EB" />
                    </View>
                    <View style={styles.locationTextBox}>
                        <Text style={styles.locationLabel}>Your Location</Text>
                        {locationLoading ? (
                            <ActivityIndicator size="small" color="#2563EB" />
                        ) : locationError ? (
                            <Text style={styles.locationError}>Tap to enable location</Text>
                        ) : (
                            <Text style={styles.locationValue} numberOfLines={1}>
                                {location?.address || "Fetching location..."}
                            </Text>
                        )}
                    </View>
                    <Ionicons name="chevron-down" size={18} color="#94A3B8" />
                </TouchableOpacity>

                {/* BANNER CAROUSEL WITH GAPS */}
                {/* <FlatList
                    ref={bannerRef}
                    data={BANNERS}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(item) => item.id}
                    onScroll={handleBannerScroll}
                    scrollEventThrottle={16}
                    snapToInterval={BANNER_WIDTH + BANNER_GAP}
                    decelerationRate="fast"
                    contentContainerStyle={{
                        paddingHorizontal: 20,
                        gap: BANNER_GAP
                    }}
                    renderItem={({ item }) => (
                        <View style={[styles.bannerCard, { backgroundColor: item.bg, width: BANNER_WIDTH }]}>
                            <Ionicons
                                name={item.icon}
                                size={110}
                                color="rgba(255,255,255,0.15)"
                                style={styles.bannerBgIcon}
                            />
                            <Text style={styles.bannerTitle}>{item.title}</Text>
                            <Text style={styles.bannerSubtitle}>{item.subtitle}</Text>
                            <TouchableOpacity style={styles.bannerBtn} onPress={() => router.push("/services")}>
                                <Text style={styles.bannerBtnText}>Book Now →</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                /> */}

                {/* DOTS */}
                {/* <View style={styles.dotsRow}>
                    {BANNERS.map((_, i) => (
                        <View
                            key={i}
                            style={[
                                styles.dot,
                                {
                                    backgroundColor: i === activeBanner ? "#2563EB" : "#CBD5E1",
                                    width: i === activeBanner ? 20 : 7
                                }
                            ]}
                        />
                    ))}
                </View> */}

                {/* ✅ DYNAMIC SERVICES */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Our Services</Text>
                    {servicesLoading ? (
                        <ActivityIndicator size="large" color="#2563EB" style={{ marginTop: 20 }} />
                    ) : (
                        services.map((service) => {
                            const iconConfig = getServiceIcon(service.serviceKey);
                            return (
                                <TouchableOpacity
                                    key={service._id}
                                    style={styles.serviceCard}
                                    onPress={() => router.push(`/service/${service.serviceKey}` as any)}
                                >
                                    <View style={[styles.serviceIconContainer, { backgroundColor: iconConfig.bg }]}>
                                        <View style={[styles.serviceIconBox, { backgroundColor: iconConfig.color }]}>
                                            <Ionicons name={iconConfig.name} size={28} color="#FFFFFF" />
                                        </View>
                                    </View>
                                    <View style={styles.serviceInfo}>
                                        <Text style={styles.serviceLabel}>{service.title}</Text>
                                        <Text style={styles.serviceDesc}>
                                            <Text style={styles.price}>{getServicePriceString(service)}</Text>
                                        </Text>
                                    </View>
                                    <View style={[styles.activeBadge, { backgroundColor: service.active ? "#ECFDF5" : "#FEF2F2" }]}>
                                        <Text style={[styles.activeBadgeText, { color: service.active ? "#16A34A" : "#EF4444" }]}>
                                            {service.active ? "Available" : "Unavailable"}
                                        </Text>
                                    </View>
                                    <Ionicons name="chevron-forward" size={22} color="#94A3B8" style={{ marginLeft: 6 }} />
                                </TouchableOpacity>
                            );
                        })
                    )}
                </View>

                {/* CTA */}
                <View style={styles.ctaSection}>
                    <View style={styles.ctaCard}>
                        <Ionicons name="paw" size={52} color="#2563EB" />
                        <Text style={styles.ctaTitle}>Complete Pet Care Platform</Text>
                        <Text style={styles.ctaSubtitle}>Join thousands of happy pet parents who trust Walk My Pet</Text>
                        <TouchableOpacity style={styles.bigBookButton} onPress={() => router.push("/services")}>
                            <Text style={styles.bigBookButtonText}>Browse All Services</Text>
                        </TouchableOpacity>
                        <Text style={styles.trustText}>✓ Live GPS Tracking • ✓ Instant Chat • ✓ 24/7 Support</Text>
                    </View>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F8FAFC" },

    // Header
    header: {
        backgroundColor: "#2563EB",
        paddingTop: 10,
        paddingBottom: 22,
        paddingHorizontal: 20,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28,
    },
    headerLeft: { flexDirection: "row", alignItems: "center" },
    avatar: { width: 54, height: 54, borderRadius: 27, marginRight: 14, borderWidth: 2, borderColor: "rgba(255,255,255,0.3)" },
    greeting: { fontSize: 22, fontWeight: "800", color: "#FFFFFF" },
    subGreeting: { fontSize: 13, color: "rgba(255,255,255,0.85)", marginTop: 4 },
    cartBtn: { width: 52, height: 52, borderRadius: 16, backgroundColor: "rgba(255,255,255,0.15)", justifyContent: "center", alignItems: "center" },
    badge: { position: "absolute", top: -4, right: -4, width: 20, height: 20, borderRadius: 10, backgroundColor: "#EF4444", justifyContent: "center", alignItems: "center", borderWidth: 2, borderColor: "#2563EB" },
    badgeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "700" },

    scrollContent: { paddingBottom: 40 },

    // Location Bar
    locationBar: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#EFF6FF",
        borderWidth: 1,
        borderColor: "#BFDBFE",
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: 16,
        gap: 10,
        marginHorizontal: 10,
        marginTop: 16,
        marginBottom: 5,
    },
    locationIconBox: { width: 36, height: 36, borderRadius: 10, backgroundColor: "#DBEAFE", justifyContent: "center", alignItems: "center" },
    locationTextBox: { flex: 1 },
    locationLabel: { fontSize: 11, color: "#64748B", fontWeight: "500", marginBottom: 2 },
    locationValue: { fontSize: 14, fontWeight: "700", color: "#0F172A" },
    locationError: { fontSize: 13, fontWeight: "600", color: "#EF4444" },

    bannerCard: {
        paddingHorizontal: 28,
        paddingVertical: 32,
        overflow: "hidden",
        borderRadius: 24,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
    bannerBgIcon: {
        position: "absolute",
        right: -10,
        top: -10,
    },
    bannerTitle: {
        fontSize: 24,
        fontWeight: "800",
        color: "#FFFFFF",
        marginBottom: 8,
    },
    bannerSubtitle: {
        fontSize: 14,
        color: "rgba(255,255,255,0.9)",
        lineHeight: 22,
        marginBottom: 24,
        width: "70%",
    },
    bannerBtn: {
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 22,
        paddingVertical: 11,
        borderRadius: 12,
        alignSelf: "flex-start",
    },
    bannerBtnText: {
        fontWeight: "700",
        fontSize: 14,
        color: "#1E40AF",
    },

    dotsRow: {
        flexDirection: "row",
        justifyContent: "center",
        paddingVertical: 14,
        gap: 6
    },
    dot: {
        height: 7,
        borderRadius: 4,
        transition: 'width 0.3s ease'
    },

    // Services
    section: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 20 },
    sectionTitle: { fontSize: 22, fontWeight: "800", color: "#0F172A", marginBottom: 14 },
    serviceCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        padding: 16,
        marginBottom: 14,
        borderRadius: 20,
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
        elevation: 4,
    },
    serviceIconContainer: { borderRadius: 16, padding: 4 },
    serviceIconBox: { width: 52, height: 52, borderRadius: 14, justifyContent: "center", alignItems: "center" },
    serviceInfo: { flex: 1, marginLeft: 14 },
    serviceLabel: { fontSize: 16, fontWeight: "700", color: "#0F172A", marginBottom: 4 },
    serviceDesc: { fontSize: 13, color: "#64748B" },
    price: { fontWeight: "700", color: "#2563EB" },
    activeBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    activeBadgeText: { fontSize: 11, fontWeight: "700" },

    // CTA
    ctaSection: { paddingHorizontal: 20, paddingBottom: 30 },
    ctaCard: { backgroundColor: "#FFFFFF", borderRadius: 24, padding: 28, alignItems: "center", shadowColor: "#0F172A", shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.1, shadowRadius: 16, elevation: 6, borderWidth: 1, borderColor: "#E0E7FF" },
    ctaTitle: { fontSize: 22, fontWeight: "800", color: "#0F172A", textAlign: "center", marginTop: 16, marginBottom: 10 },
    ctaSubtitle: { fontSize: 15, color: "#64748B", textAlign: "center", lineHeight: 24, marginBottom: 24 },
    bigBookButton: { backgroundColor: "#2563EB", paddingVertical: 16, borderRadius: 16, width: "100%", alignItems: "center" },
    bigBookButtonText: { color: "#FFFFFF", fontSize: 17, fontWeight: "700" },
    trustText: { marginTop: 20, fontSize: 13, color: "#64748B", textAlign: "center" },
});