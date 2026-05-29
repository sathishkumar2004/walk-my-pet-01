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
            hourly: number;
            oneDay: number;
            overnightExtra: number;
        };
    };
};

export default function PetSittingForm({ service }: Props) {
    const router = useRouter();
    const [pets, setPets] = useState<Pet[]>([]);
    const [petsLoading, setPetsLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Form inputs state
    const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
    const [date, setDate] = useState("2026-06-10");
    const [bookingType, setBookingType] = useState<"hourly" | "oneDay" | "overnight">("hourly");
    const [hours, setHours] = useState(3);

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
    const rates = service.pricing || { hourly: 15, oneDay: 80, overnightExtra: 25 };
    const hourlyRate = Number(rates.hourly) || 15;
    const oneDayRate = Number(rates.oneDay) || 80;
    const overnightExtraRate = Number(rates.overnightExtra) || 25;

    let basePrice = 0;
    let total = 0;

    if (bookingType === "hourly") {
        basePrice = hourlyRate;
        total = hourlyRate * hours;
    } else if (bookingType === "oneDay") {
        basePrice = oneDayRate;
        total = oneDayRate;
    } else if (bookingType === "overnight") {
        basePrice = oneDayRate + overnightExtraRate;
        total = oneDayRate + overnightExtraRate;
    }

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
                    bookingType,
                    hours: bookingType === "hourly" ? hours : undefined,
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
                <Ionicons name="home" size={48} color="#16A34A" />
                <Text style={styles.title}>{service.title}</Text>
                <Text style={styles.subtitle}>Safe and loving care for your pets at home</Text>
            </View>

            {/* Select Pet */}
            <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>Select Your Pet</Text>
                {petsLoading ? (
                    <ActivityIndicator size="small" color="#16A34A" style={{ marginVertical: 12 }} />
                ) : pets.length === 0 ? (
                    <TouchableOpacity style={styles.addPetBtn} onPress={() => router.push("")}>
                        <Ionicons name="add-circle-outline" size={24} color="#16A34A" />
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

            {/* Sitting Type Selector */}
            <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>Select Sitting Type</Text>
                <View style={styles.typeRow}>
                    <TouchableOpacity
                        style={[styles.typeCard, bookingType === "hourly" && styles.typeCardSelect]}
                        onPress={() => setBookingType("hourly")}
                    >
                        <Ionicons name="time-outline" size={24} color={bookingType === "hourly" ? "#FFFFFF" : "#16A34A"} />
                        <Text style={[styles.typeLabel, bookingType === "hourly" && styles.typeLabelSelect]}>Hourly</Text>
                        <Text style={[styles.typePrice, bookingType === "hourly" && styles.typePriceSelect]}>AED {rates.hourly}/hr</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.typeCard, bookingType === "oneDay" && styles.typeCardSelect]}
                        onPress={() => setBookingType("oneDay")}
                    >
                        <Ionicons name="today-outline" size={24} color={bookingType === "oneDay" ? "#FFFFFF" : "#16A34A"} />
                        <Text style={[styles.typeLabel, bookingType === "oneDay" && styles.typeLabelSelect]}>One Day</Text>
                        <Text style={[styles.typePrice, bookingType === "oneDay" && styles.typePriceSelect]}>AED {rates.oneDay}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.typeCard, bookingType === "overnight" && styles.typeCardSelect]}
                        onPress={() => setBookingType("overnight")}
                    >
                        <Ionicons name="moon-outline" size={24} color={bookingType === "overnight" ? "#FFFFFF" : "#16A34A"} />
                        <Text style={[styles.typeLabel, bookingType === "overnight" && styles.typeLabelSelect]}>Overnight</Text>
                        <Text style={[styles.typePrice, bookingType === "overnight" && styles.typePriceSelect]}>AED {rates.oneDay + rates.overnightExtra}</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Hourly counter (only when hourly booking is selected) */}
            {bookingType === "hourly" && (
                <View style={styles.sectionCard}>
                    <Text style={styles.sectionTitle}>Duration (Hours)</Text>
                    <View style={styles.counterRow}>
                        <TouchableOpacity
                            style={styles.counterBtn}
                            onPress={() => setHours(Math.max(1, hours - 1))}
                        >
                            <Ionicons name="remove" size={24} color="#16A34A" />
                        </TouchableOpacity>
                        <Text style={styles.counterVal}>{hours}</Text>
                        <TouchableOpacity
                            style={styles.counterBtn}
                            onPress={() => setHours(hours + 1)}
                        >
                            <Ionicons name="add" size={24} color="#16A34A" />
                        </TouchableOpacity>
                    </View>
                </View>
            )}

            {/* Pricing Summary */}
            <View style={styles.summaryCard}>
                <Text style={styles.summaryTitle}>Booking Summary</Text>

                {bookingType === "hourly" && (
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Hourly Sitting ({hours} hours @ AED {hourlyRate}/hr)</Text>
                        <Text style={styles.summaryVal}>AED {total}</Text>
                    </View>
                )}

                {bookingType === "oneDay" && (
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>One Day Sitting Rate</Text>
                        <Text style={styles.summaryVal}>AED {total}</Text>
                    </View>
                )}

                {bookingType === "overnight" && (
                    <>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>One Day sitting base</Text>
                            <Text style={styles.summaryVal}>AED {oneDayRate}</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Overnight stay surcharge</Text>
                            <Text style={styles.summaryVal}>+ AED {overnightExtraRate}</Text>
                        </View>
                    </>
                )}

                <View style={styles.divider} />
                <View style={styles.summaryRow}>
                    <Text style={styles.totalLabel}>Total Price</Text>
                    <Text style={styles.totalVal}>AED {total}</Text>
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
        color: "#16A34A",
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
        backgroundColor: "#E8F5E9",
        borderColor: "#16A34A",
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
        backgroundColor: "#16A34A",
    },
    petName: {
        fontSize: 14,
        fontWeight: "600",
        color: "#475569",
    },
    petNameSelect: {
        color: "#16A34A",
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
        backgroundColor: "#16A34A",
        borderColor: "#16A34A",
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
        color: "#16A34A",
        marginTop: 4,
    },
    typePriceSelect: {
        color: "#FFFFFF",
    },
    counterRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 20,
    },
    counterBtn: {
        width: 48,
        height: 48,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        backgroundColor: "#F8FAFC",
        justifyContent: "center",
        alignItems: "center",
    },
    counterVal: {
        fontSize: 20,
        fontWeight: "800",
        color: "#0F172A",
        minWidth: 40,
        textAlign: "center",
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
        color: "#4ADE80",
        fontWeight: "800",
        fontSize: 20,
    },
    bookBtn: {
        flexDirection: "row",
        backgroundColor: "#16A34A",
        borderRadius: 20,
        height: 56,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#16A34A",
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
