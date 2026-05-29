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
            morning: number;
            evening: number;
            both: number;
        };
    };
};

export default function PetWalkingForm({ service }: Props) {
    const router = useRouter();
    const [pets, setPets] = useState<Pet[]>([]);
    const [petsLoading, setPetsLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Form inputs state
    const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
    const [date, setDate] = useState("2026-06-10");
    const [walkType, setWalkType] = useState<"morning" | "evening" | "both">("both");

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
    const rates = service.pricing || { morning: 15, evening: 15, both: 30 };
    let price = Number(rates.both) || 30;
    if (walkType === "morning") price = Number(rates.morning) || 15;
    else if (walkType === "evening") price = Number(rates.evening) || 15;

    const handleBookingSubmit = async () => {
        if (!selectedPet) {
            Alert.alert("Missing Pet", "Please select a pet or add one first");
            return;
        }
        if (!date.trim()) {
            Alert.alert("Missing Date", "Please enter a valid date");
            return;
        }

        try {
            setSubmitting(true);

            const bookingPayload = {
                serviceId: service.serviceKey,
                petId: selectedPet._id,
                bookingData: {
                    date,
                    walkType,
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
                <Ionicons name="paw" size={48} color="#2563EB" />
                <Text style={styles.title}>{service.title}</Text>
                <Text style={styles.subtitle}>Book a professional dog walking session</Text>
            </View>

            {/* Select Pet */}
            <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>Select Your Pet</Text>+
                {petsLoading ? (
                    <ActivityIndicator size="small" color="#2563EB" style={{ marginVertical: 12 }} />
                ) : pets.length === 0 ? (
                    <TouchableOpacity style={styles.addPetBtn} onPress={() => router.push("../../app/addpet/add-pet")}>
                        <Ionicons name="add-circle-outline" size={24} color="#2563EB" />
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

            {/* Booking Date */}
            <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>Booking Date</Text>
                <View style={styles.inputContainer}>
                    <Ionicons name="calendar-outline" size={20} color="#64748B" style={styles.inputIcon} />
                    <TextInput
                        style={styles.input}
                        placeholder="YYYY-MM-DD"
                        placeholderTextColor="#94A3B8"
                        value={date}
                        onChangeText={setDate}
                    />
                </View>
            </View>

            {/* Walking Slot */}
            <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>Select Walking Slot</Text>
                <View style={styles.slotContainer}>
                    <TouchableOpacity
                        style={[styles.slotCard, walkType === "morning" && styles.slotCardSelect]}
                        onPress={() => setWalkType("morning")}
                    >
                        <Ionicons name="sunny-outline" size={28} color={walkType === "morning" ? "#FFFFFF" : "#2563EB"} />
                        <Text style={[styles.slotLabel, walkType === "morning" && styles.slotLabelSelect]}>Morning</Text>
                        <Text style={[styles.slotPrice, walkType === "morning" && styles.slotPriceSelect]}>AED {rates.morning || 15}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.slotCard, walkType === "evening" && styles.slotCardSelect]}
                        onPress={() => setWalkType("evening")}
                    >
                        <Ionicons name="moon-outline" size={28} color={walkType === "evening" ? "#FFFFFF" : "#2563EB"} />
                        <Text style={[styles.slotLabel, walkType === "evening" && styles.slotLabelSelect]}>Evening</Text>
                        <Text style={[styles.slotPrice, walkType === "evening" && styles.slotPriceSelect]}>AED {rates.evening || 15}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.slotCard, walkType === "both" && styles.slotCardSelect]}
                        onPress={() => setWalkType("both")}
                    >
                        <Ionicons name="repeat-outline" size={28} color={walkType === "both" ? "#FFFFFF" : "#2563EB"} />
                        <Text style={[styles.slotLabel, walkType === "both" && styles.slotLabelSelect]}>Both</Text>
                        <Text style={[styles.slotPrice, walkType === "both" && styles.slotPriceSelect]}>AED {rates.both || 30}</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Pricing Summary */}
            <View style={styles.summaryCard}>
                <Text style={styles.summaryTitle}>Booking Summary</Text>
                <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Walking Option ({walkType})</Text>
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
        color: "#2563EB",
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
        backgroundColor: "#EFF6FF",
        borderColor: "#2563EB",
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
        backgroundColor: "#2563EB",
    },
    petName: {
        fontSize: 14,
        fontWeight: "600",
        color: "#475569",
    },
    petNameSelect: {
        color: "#2563EB",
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
    slotContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 8,
    },
    slotCard: {
        flex: 1,
        backgroundColor: "#F8FAFC",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        borderRadius: 20,
        paddingVertical: 16,
        alignItems: "center",
    },
    slotCardSelect: {
        backgroundColor: "#2563EB",
        borderColor: "#2563EB",
    },
    slotLabel: {
        fontSize: 13,
        fontWeight: "700",
        color: "#475569",
        marginTop: 8,
    },
    slotLabelSelect: {
        color: "#FFFFFF",
    },
    slotPrice: {
        fontSize: 14,
        fontWeight: "800",
        color: "#2563EB",
        marginTop: 4,
    },
    slotPriceSelect: {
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
        color: "#60A5FA",
        fontWeight: "800",
        fontSize: 20,
    },
    bookBtn: {
        flexDirection: "row",
        backgroundColor: "#2563EB",
        borderRadius: 20,
        height: 56,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#2563EB",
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
