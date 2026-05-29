import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import axios from "axios";


const SERVICES = [
    {
        id: "pet_walking",
        title: "Pet Walking",
        subtitle: "Morning & evening walks",
        icon: "paw",
        color: "#2563EB",
    },
    {
        id: "pet_sitting",
        title: "Pet Sitting",
        subtitle: "Daily care & overnight stay",
        icon: "home",
        color: "#16A34A",
    },
    {
        id: "pet_taxi",
        title: "Pet Taxi",
        subtitle: "Pick up, drop off & transport",
        icon: "car",
        color: "#EA580C",
    },
];

export default function ServicesScreen() {
    const router = useRouter();

    const [services, setServices] = useState([])

    const fetchServices = async () => {
        try {
            const response = await axios.get(`BASE_URL +"/api/services"`);
            return setServices(response.data.services)
        } catch (error) {
            console.log(error, " Error fetching services")
        }
    }

    useEffect(() => {
        fetchServices()
    }, [])

    return (
        <SafeAreaView style={styles.container} edges={["top"]}>
            {/* Blue Curved Header - Same as Booking Screen */}
            <View style={styles.header}>
                <View style={styles.headerContent}>
                    <Text style={styles.title}>Select Service</Text>
                    <Text style={styles.subtitle}>Choose a service for your pet</Text>
                </View>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Services */}
                <View style={styles.servicesContainer}>
                    {SERVICES.map((service) => {
                        return (
                            <TouchableOpacity
                                key={service.id}
                                activeOpacity={0.9}
                                style={styles.serviceCard}
                                onPress={() =>
                                    router.push(
                                        `/service/${service.id}` as any
                                    )
                                }
                            >
                                {/* Icon */}
                                <View
                                    style={[
                                        styles.iconContainer,
                                        {
                                            backgroundColor:
                                                `${service.color}15`,
                                        },
                                    ]}
                                >
                                    <Ionicons
                                        name={service.icon as any}
                                        size={30}
                                        color={service.color}
                                    />
                                </View>

                                {/* Content */}
                                <View style={styles.content}>
                                    <Text style={styles.serviceTitle}>
                                        {service.title}
                                    </Text>

                                    <Text style={styles.serviceSubtitle}>
                                        {service.subtitle}
                                    </Text>
                                </View>

                                {/* Arrow */}
                                <Ionicons
                                    name="chevron-forward"
                                    size={24}
                                    color="#94A3B8"
                                />
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </ScrollView>
        </SafeAreaView>

    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },

    /* Blue Curved Header - Exactly like Booking Screen */
    header: {
        backgroundColor: "#2563EB",
        paddingTop: 20,
        paddingBottom: 30,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    headerContent: {
        width: "100%",
    },
    title: {
        fontSize: 28,
        fontWeight: "800",
        color: "#FFFFFF",
        marginBottom: 6,
    },
    subtitle: {
        fontSize: 15,
        color: "rgba(255,255,255,0.85)",
        fontWeight: "500",
    },

    scrollContent: {
        paddingBottom: 40,
    },

    servicesContainer: {
        paddingHorizontal: 20,
        paddingTop: 20,
        gap: 18,
    },

    serviceCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        padding: 18,
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.06,
        shadowRadius: 10,
        elevation: 4,
    },

    iconContainer: {
        width: 68,
        height: 68,
        borderRadius: 22,
        justifyContent: "center",
        alignItems: "center",
        marginRight: 16,
    },

    content: {
        flex: 1,
    },

    serviceTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#0F172A",
        marginBottom: 6,
    },

    serviceSubtitle: {
        fontSize: 14,
        color: "#64748B",
        lineHeight: 20,
    },
});