import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    ScrollView,
    ActivityIndicator,
    Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import api from "../config/api";

type Pet = {
    _id: string;
    name: string;
    type: string;
    breed: string;
    weight: string;
    imageUrl: string;
};

type Props = {
    service: {
        serviceKey: string;
        title: string;
        pricing: {
            pickup: number;
            drop: number;
            both: number;
        };
    };
};

export default function PetTaxiForm({ service }: Props) {
    const router = useRouter();
    const [pets, setPets] = useState<Pet[]>([]);
    const [petsLoading, setPetsLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Form inputs state
    const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
    const [destination, setDestination] = useState("Dubailand Pet Grooming Center");
    const [transportType, setTransportType] = useState<"pickup" | "drop" | "both">("both");

    useEffect(() => {
        fetchPets();
    }, []);

    const fetchPets = async () => {
        try {
            setPetsLoading(true);
            const response = await api.get("/pets");
            if (response.data?.success) {
                setPets(response.data.pets);
                if (response.data.pets.length > 0) {
                    setSelectedPet(response.data.pets[0]);
                }
            }
        } catch (error) {
            console.error("Error fetching pets for form:", error);
        } finally {
            setPetsLoading(false);
        }
    };

    // Calculate pricing in real-time
    const rates = service.pricing || { pickup: 20, drop: 20, both: 35 };
    const pickupRate = Number(rates.pickup) || 20;
    const dropRate = Number(rates.drop) || 20;
    const bothRate = Number(rates.both) || 35;

    let price = bothRate;
    if (transportType === "pickup") {
        price = pickupRate;
    } else if (transportType === "drop") {
        price = dropRate;
    }

    const handleBookingSubmit = async () => {
        if (!selectedPet) {
            Alert.alert("Missing Pet", "Please select a pet or add one first");
            return;
        }
        if (!destination.trim()) {
            Alert.alert("Missing Destination", "Please enter a destination address");
            return;
        }

        try {
            setSubmitting(true);

            const bookingPayload = {
                serviceId: service.serviceKey,
                petId: selectedPet._id,
                bookingData: {
                    destination,
                    transportType,
                },
            };

            const response = await api.post("/bookings", bookingPayload);

            if (response.data?.success) {
                Alert.alert(
                    "Booking Request Sent",
                    `Your booking for ${service.title} has been submitted. Status: pending.`,
                    [{ text: "View Bookings", onPress: () => router.push("/booking") }]
                );
            } else {
                Alert.alert("Booking Failed", response.data?.message || "Please try again");
            }
        } catch (error: any) {
            console.error("Booking submission error:", error);
            Alert.alert("Error", error.response?.data?.message || "Failed to submit booking");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.contentContainer}>
            {/* Header */}
            <View style={styles.headerCard}>
                <Ionicons name="car" size={48} color="#EA580C" />
                <Text style={styles.title}>{service.title}</Text>
                <Text style={styles.subtitle}>Safe and reliable transport for your pets</Text>
            </View>

            {/* Select Pet */}
            <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>Select Your Pet</Text>
                {petsLoading ? (
                    <ActivityIndicator size="small" color="#EA580C" style={{ marginVertical: 12 }} />
                ) : pets.length === 0 ? (
                    <TouchableOpacity style={styles.addPetBtn} onPress={() => router.push("/addpet")}>
                        <Ionicons name="add-circle-outline" size={24} color="#EA580C" />
                        <Text style={styles.addPetText}>Add a Pet First</Text>
                    </TouchableOpacity>
                ) : (
                    <View style={styles.petsRow}>
                        {pets.map((pet) => {
                            const isSelected = selectedPet?._id === pet._id;
                            return (
                                <TouchableOpacity
                                    key={pet._id}
                                    style={[styles.petItem, isSelected && styles.petItemSelect]}
                                    onPress={() => setSelectedPet(pet)}
                                >
                                    <View style={[styles.petIconBg, isSelected && styles.petIconBgSelect]}>
                                        <Ionicons name="paw" size={22} color={isSelected ? "#FFFFFF" : "#64748B"} />
                                    </View>
                                    <Text style={[styles.petName, isSelected && styles.petNameSelect]}>{pet.name}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}
            </View>

            {/* Destination Address */}
            <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>Grooming Center / Destination</Text>
                <View style={styles.inputContainer}>
                    <Ionicons name="location-outline" size={20} color="#64748B" style={styles.inputIcon} />
                    <TextInput
                        style={styles.input}
                        placeholder="Destination address"
                        placeholderTextColor="#94A3B8"
                        value={destination}
                        onChangeText={setDestination}
                    />
                </View>
            </View>

            {/* Transport Type Selector */}
            <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>Select Transport Type</Text>
                <View style={styles.typeRow}>
                    <TouchableOpacity
                        style={[styles.typeCard, transportType === "pickup" && styles.typeCardSelect]}
                        onPress={() => setTransportType("pickup")}
                    >
                        <Ionicons name="log-in-outline" size={24} color={transportType === "pickup" ? "#FFFFFF" : "#EA580C"} />
                        <Text style={[styles.typeLabel, transportType === "pickup" && styles.typeLabelSelect]}>Pickup Only</Text>
                        <Text style={[styles.typePrice, transportType === "pickup" && styles.typePriceSelect]}>AED {rates.pickup}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.typeCard, transportType === "drop" && styles.typeCardSelect]}
                        onPress={() => setTransportType("drop")}
                    >
                        <Ionicons name="log-out-outline" size={24} color={transportType === "drop" ? "#FFFFFF" : "#EA580C"} />
                        <Text style={[styles.typeLabel, transportType === "drop" && styles.typeLabelSelect]}>Drop Only</Text>
                        <Text style={[styles.typePrice, transportType === "drop" && styles.typePriceSelect]}>AED {rates.drop}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.typeCard, transportType === "both" && styles.typeCardSelect]}
                        onPress={() => setTransportType("both")}
                    >
                        <Ionicons name="git-compare-outline" size={24} color={transportType === "both" ? "#FFFFFF" : "#EA580C"} />
                        <Text style={[styles.typeLabel, transportType === "both" && styles.typeLabelSelect]}>Pickup & Drop</Text>
                        <Text style={[styles.typePrice, transportType === "both" && styles.typePriceSelect]}>AED {rates.both}</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Pricing Summary */}
            <View style={styles.summaryCard}>
                <Text style={styles.summaryTitle}>Booking Summary</Text>
                <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Transport Type ({transportType})</Text>
                    <Text style={styles.summaryVal}>AED {price}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.summaryRow}>
                    <Text style={styles.totalLabel}>Total Price</Text>
                    <Text style={styles.totalVal}>AED {price}</Text>
                </View>
            </View>

            {/* Book Now Button */}
            <TouchableOpacity style={styles.bookBtn} onPress={handleBookingSubmit} disabled={submitting}>
                {submitting ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                    <>
                        <Text style={styles.bookBtnText}>Book Now</Text>
                        <Ionicons name="arrow-forward" size={20} color="#FFFFFF" style={{ marginLeft: 6 }} />
                    </>
                )}
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    scrollContainer: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    contentContainer: {
        padding: 20,
        paddingBottom: 40,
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
    title: {
        fontSize: 24,
        fontWeight: "800",
        color: "#0F172A",
        marginTop: 10,
    },
    subtitle: {
        fontSize: 14,
        color: "#64748B",
        marginTop: 4,
        textAlign: "center",
    },
    sectionCard: {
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
    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#0F172A",
        marginBottom: 16,
    },
    addPetBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderStyle: "dashed",
        borderColor: "#CBD5E1",
    },
    addPetText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#EA580C",
        marginLeft: 8,
    },
    petsRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
    },
    petItem: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F1F5F9",
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "transparent",
    },
    petItemSelect: {
        backgroundColor: "#FDF2F8",
        borderColor: "#EA580C",
    },
    petIconBg: {
        width: 32,
        height: 32,
        borderRadius: 10,
        backgroundColor: "#E2E8F0",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 8,
    },
    petIconBgSelect: {
        backgroundColor: "#EA580C",
    },
    petName: {
        fontSize: 14,
        fontWeight: "600",
        color: "#475569",
    },
    petNameSelect: {
        color: "#EA580C",
    },
    inputContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F8FAFC",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        borderRadius: 16,
        paddingHorizontal: 16,
        height: 52,
    },
    inputIcon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: "#0F172A",
        fontWeight: "500",
    },
    typeRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 8,
    },
    typeCard: {
        flex: 1,
        backgroundColor: "#F8FAFC",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        borderRadius: 20,
        paddingVertical: 16,
        alignItems: "center",
    },
    typeCardSelect: {
        backgroundColor: "#EA580C",
        borderColor: "#EA580C",
    },
    typeLabel: {
        fontSize: 13,
        fontWeight: "700",
        color: "#475569",
        marginTop: 8,
    },
    typeLabelSelect: {
        color: "#FFFFFF",
    },
    typePrice: {
        fontSize: 12,
        fontWeight: "800",
        color: "#EA580C",
        marginTop: 4,
    },
    typePriceSelect: {
        color: "#FFFFFF",
    },
    summaryCard: {
        backgroundColor: "#0F172A",
        borderRadius: 24,
        padding: 20,
        marginBottom: 24,
    },
    summaryTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#FFFFFF",
        marginBottom: 16,
    },
    summaryRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginVertical: 4,
    },
    summaryLabel: {
        color: "#94A3B8",
        fontSize: 14,
    },
    summaryVal: {
        color: "#FFFFFF",
        fontWeight: "600",
        fontSize: 14,
    },
    divider: {
        height: 1,
        backgroundColor: "#334155",
        marginVertical: 12,
    },
    totalLabel: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 16,
    },
    totalVal: {
        color: "#FB923C",
        fontWeight: "800",
        fontSize: 20,
    },
    bookBtn: {
        flexDirection: "row",
        backgroundColor: "#EA580C",
        borderRadius: 20,
        height: 56,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#EA580C",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.15,
        shadowRadius: 15,
        elevation: 3,
    },
    bookBtnText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },
});
