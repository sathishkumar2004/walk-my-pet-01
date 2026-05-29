import React from "react";
import {
    View,
    Text,
    StyleSheet,
    ActivityIndicator,
    TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { useLocation } from "@/hooks/useLocation";

export default function LocationBar() {
    const { location, loading, error, refetch } = useLocation();

    return (
        <TouchableOpacity
            style={styles.locationBar}
            onPress={refetch}
            activeOpacity={0.8}
        >
            <View style={styles.locationIconBox}>
                <Ionicons name="location" size={18} color="#2563EB" />
            </View>

            <View style={styles.locationTextBox}>
                <Text style={styles.locationLabel}>Your Location</Text>

                {loading ? (
                    <ActivityIndicator size="small" color="#2563EB" />
                ) : error ? (
                    <Text style={styles.locationError}>
                        Tap to enable location
                    </Text>
                ) : (
                    <Text
                        style={styles.locationValue}
                        numberOfLines={1}
                    >
                        {location?.address || "Fetching location..."}
                    </Text>
                )}
            </View>

            <Ionicons
                name="chevron-down"
                size={18}
                color="#94A3B8"
            />
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    locationBar: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#EFF6FF",
        borderWidth: 1,
        borderColor: "#BFDBFE",
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: 16,
        marginHorizontal: 20,
        marginBottom: 16,
    },

    locationIconBox: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: "#DBEAFE",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 10,
    },

    locationTextBox: {
        flex: 1,
    },

    locationLabel: {
        fontSize: 11,
        color: "#64748B",
        fontWeight: "500",
        marginBottom: 2,
    },

    locationValue: {
        fontSize: 14,
        fontWeight: "700",
        color: "#0F172A",
    },

    locationError: {
        fontSize: 13,
        fontWeight: "600",
        color: "#EF4444",
    },
});