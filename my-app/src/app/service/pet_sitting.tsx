import React, { useEffect, useState } from "react";
import { View, StyleSheet, ActivityIndicator, Text } from "react-native";
import api from "../../config/api";
import PetSittingForm from "../../components/PetSittingForm";

export default function PetSittingScreen() {
    const [service, setService] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchServiceConfig = async () => {
            try {
                setLoading(true);
                const response = await api.get("/services");
                if (response.data?.success) {
                    const found = response.data.services.find(
                        (s: any) => s.serviceKey === "pet_sitting"
                    );
                    if (found) {
                        setService(found);
                    } else {
                        setError("Pet Sitting service config not found in DB.");
                    }
                }
            } catch (err: any) {
                console.error("Error loading Pet Sitting service configuration:", err);
                setError(err.response?.data?.message || "Failed to load service configuration.");
            } finally {
                setLoading(false);
            }
        };

        fetchServiceConfig();
    }, []);

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#16A34A" />
            </View>
        );
    }

    if (error || !service) {
        return (
            <View style={styles.center}>
                <Text style={styles.errorText}>{error || "Failed to load service data"}</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <PetSittingForm service={service} />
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
        padding: 20,
    },
    errorText: {
        fontSize: 16,
        color: "#EF4444",
        fontWeight: "600",
        textAlign: "center",
    },
});
