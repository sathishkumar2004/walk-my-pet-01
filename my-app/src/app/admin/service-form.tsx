import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    Alert,
    Switch,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import api from "../../config/api";

type Service = {
    _id: string;
    title: string;
    serviceKey: string;
    active: boolean;
    pricing: any;
};

export default function ConfigureService() {
    const router = useRouter();
    const { serviceKey } = useLocalSearchParams<{ serviceKey: string }>();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [service, setService] = useState<Service | null>(null);

    // Form inputs state
    const [title, setTitle] = useState("");
    const [active, setActive] = useState(true);
    
    // Pricing specific states
    const [priceFields, setPriceFields] = useState<Record<string, string>>({});

    useEffect(() => {
        if (serviceKey) {
            loadServiceData(serviceKey);
        } else {
            Alert.alert("Error", "No service key provided", [
                { text: "Go Back", onPress: () => router.back() }
            ]);
        }
    }, [serviceKey]);

    const loadServiceData = async (key: string) => {
        try {
            setLoading(true);
            const response = await api.get("/services");
            if (response.data?.success) {
                const found = response.data.services.find((s: any) => s.serviceKey === key);
                if (found) {
                    setService(found);
                    setTitle(found.title);
                    setActive(found.active);
                    
                    // Populate initial price field values
                    const pricing = found.pricing || {};
                    const fields: Record<string, string> = {};
                    Object.keys(pricing).forEach((k) => {
                        fields[k] = String(pricing[k]);
                    });
                    setPriceFields(fields);
                } else {
                    Alert.alert("Error", "Service not found in database");
                    router.back();
                }
            }
        } catch (error) {
            console.error("Error loading service details:", error);
            Alert.alert("Error", "Failed to load service details");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!serviceKey) return;

        // Validation
        const newPricing: Record<string, number> = {};
        for (const k of Object.keys(priceFields)) {
            const val = parseFloat(priceFields[k]);
            if (isNaN(val) || val < 0) {
                Alert.alert("Validation Error", `Please enter a valid price for ${k}`);
                return;
            }
            newPricing[k] = val;
        }

        try {
            setSaving(true);
            const payload = {
                title,
                active,
                pricing: newPricing,
            };

            const response = await api.put(`/services/${serviceKey}`, payload);

            if (response.data?.success) {
                Alert.alert("Success", "Pricing updated successfully", [
                    { text: "OK", onPress: () => router.push("/admin/services") }
                ]);
            } else {
                Alert.alert("Error", response.data?.message || "Failed to update service");
            }
        } catch (error: any) {
            console.error("Error saving service changes:", error);
            Alert.alert("Error", error.response?.data?.message || "Failed to save configuration");
        } finally {
            setSaving(false);
        }
    };

    const getServiceColor = () => {
        if (serviceKey === "pet_walking") return "#2563EB";
        if (serviceKey === "pet_sitting") return "#16A34A";
        if (serviceKey === "pet_taxi") return "#EA580C";
        return "#4F46E5";
    };

    const getServiceIcon = () => {
        if (serviceKey === "pet_walking") return "walk";
        if (serviceKey === "pet_sitting") return "home";
        if (serviceKey === "pet_taxi") return "car";
        return "settings";
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={getServiceColor()} />
            </View>
        );
    }

    const sColor = getServiceColor();

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
            {/* Header Box */}
            <View style={styles.headerCard}>
                <View style={[styles.iconContainer, { backgroundColor: `${sColor}15` }]}>
                    <Ionicons name={getServiceIcon() as any} size={36} color={sColor} />
                </View>
                <Text style={styles.headerTitle}>Edit {title}</Text>
                <Text style={styles.headerSubtitle}>Key: {serviceKey}</Text>
            </View>

            {/* Service Toggle */}
            <View style={styles.card}>
                <View style={styles.switchRow}>
                    <View>
                        <Text style={styles.cardTitle}>Service Status</Text>
                        <Text style={styles.cardSubtitle}>Enable or disable this service for booking</Text>
                    </View>
                    <Switch
                        value={active}
                        onValueChange={setActive}
                        trackColor={{ false: "#E2E8F0", true: `${sColor}30` }}
                        thumbColor={active ? sColor : "#94A3B8"}
                    />
                </View>
            </View>

            {/* Pricing Section */}
            <View style={styles.card}>
                <Text style={styles.cardTitle}>Pricing Configurations</Text>
                <Text style={styles.cardSubtitle}>Set the rates in AED for this service</Text>

                <View style={styles.fieldsContainer}>
                    {Object.keys(priceFields).map((fieldName) => (
                        <View key={fieldName} style={styles.fieldRow}>
                            <Text style={styles.fieldName}>
                                {fieldName.charAt(0).toUpperCase() + fieldName.slice(1).replace(/([A-Z])/g, ' $1')}
                            </Text>
                            <View style={styles.inputContainer}>
                                <Text style={styles.currencyPrefix}>AED</Text>
                                <TextInput
                                    style={styles.input}
                                    keyboardType="numeric"
                                    value={priceFields[fieldName]}
                                    onChangeText={(val) =>
                                        setPriceFields((prev) => ({ ...prev, [fieldName]: val }))
                                    }
                                />
                            </View>
                        </View>
                    ))}
                </View>
            </View>

            {/* Save Buttons */}
            <View style={styles.btnRow}>
                <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={() => router.back()}
                    disabled={saving}
                >
                    <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.saveBtn, { backgroundColor: sColor }]}
                    onPress={handleSave}
                    disabled={saving}
                >
                    {saving ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                        <>
                            <Ionicons name="checkmark-sharp" size={20} color="#FFFFFF" style={{ marginRight: 6 }} />
                            <Text style={styles.saveText}>Save Changes</Text>
                        </>
                    )}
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
    contentContainer: {
        padding: 20,
        paddingBottom: 40,
    },
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F8FAFC",
    },
    headerCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        padding: 24,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
        marginBottom: 20,
    },
    iconContainer: {
        width: 72,
        height: 72,
        borderRadius: 24,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: "800",
        color: "#0F172A",
    },
    headerSubtitle: {
        fontSize: 12,
        color: "#64748B",
        fontWeight: "600",
        marginTop: 4,
    },
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        padding: 20,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
        marginBottom: 20,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#0F172A",
    },
    cardSubtitle: {
        fontSize: 12,
        color: "#64748B",
        marginTop: 4,
    },
    switchRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    fieldsContainer: {
        marginTop: 18,
        gap: 16,
    },
    fieldRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    fieldName: {
        fontSize: 14,
        fontWeight: "600",
        color: "#334155",
        flex: 1,
    },
    inputContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F8FAFC",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        borderRadius: 12,
        width: 140,
        height: 44,
        paddingHorizontal: 12,
    },
    currencyPrefix: {
        fontSize: 12,
        fontWeight: "700",
        color: "#64748B",
        marginRight: 6,
    },
    input: {
        flex: 1,
        fontSize: 14,
        fontWeight: "700",
        color: "#0F172A",
        textAlign: "right",
    },
    btnRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 12,
        marginTop: 10,
    },
    cancelBtn: {
        flex: 1,
        borderWidth: 1.5,
        borderColor: "#E2E8F0",
        borderRadius: 16,
        height: 52,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
    },
    cancelText: {
        color: "#64748B",
        fontWeight: "700",
        fontSize: 15,
    },
    saveBtn: {
        flex: 2,
        flexDirection: "row",
        borderRadius: 16,
        height: 52,
        justifyContent: "center",
        alignItems: "center",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 2,
    },
    saveText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 15,
    },
});
