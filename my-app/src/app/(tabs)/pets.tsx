import React, { useState, useCallback } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    ScrollView,
    StatusBar,
    ActivityIndicator,
    RefreshControl,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import api from "../../config/api";
export default function PetsScreen() {
    const router = useRouter();

    const [pets, setPets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] =
        useState(false);

    // Fetch Pets
    const fetchPets = async () => {
        try {
            const response = await api.get("/pets");

            if (
                response.data &&
                response.data.success
            ) {
                setPets(response.data.pets);
            }
        } catch (error) {
            console.log(
                "Error fetching pets:",
                error
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Screen Focus Refresh
    useFocusEffect(
        useCallback(() => {
            setLoading(true);
            fetchPets();
        }, [])
    );

    // Pull Refresh
    const onRefresh = () => {
        setRefreshing(true);
        fetchPets();
    };

    return (
        <SafeAreaView
            style={styles.container}
            edges={["top"]}
        >
            <StatusBar
                backgroundColor="#2563EB"
                barStyle="light-content"
            />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerContent}>
                    <Text style={styles.title}>
                        My Pets
                    </Text>

                    <Text style={styles.subtitle}>
                        Manage your furry family
                        members
                    </Text>
                </View>

                <TouchableOpacity
                    style={styles.headerAddBtn}
                    onPress={() =>
                        router.push("/addpet/add-pet")
                    }
                >
                    <Ionicons
                        name="add"
                        size={24}
                        color="#2563EB"
                    />
                </TouchableOpacity>
            </View>

            {/* Content */}
            <ScrollView
                style={styles.scroll}
                contentContainerStyle={
                    styles.scrollContent
                }
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={["#2563EB"]}
                    />
                }
            >
                {/* Loading */}
                {loading ? (
                    <View style={styles.loaderContainer}>
                        <ActivityIndicator
                            size="large"
                            color="#2563EB"
                        />

                        <Text style={styles.loadingText}>
                            Loading pets...
                        </Text>
                    </View>
                ) : pets.length > 0 ? (
                    /* Pets List */
                    <View style={styles.petsList}>
                        {pets.map((pet) => (
                            <TouchableOpacity
                                activeOpacity={0.9}
                                key={pet._id}
                                style={styles.petCard}
                            >
                                {/* Pet Icon */}
                                <View style={styles.petIconBg}>
                                    <Ionicons
                                        name={
                                            pet.type === "Cat"
                                                ? "logo-octocat"
                                                : "paw"
                                        }
                                        size={30}
                                        color="#2563EB"
                                    />
                                </View>

                                {/* Pet Details */}
                                <View style={styles.petInfo}>
                                    <Text style={styles.petName}>
                                        {pet.name}
                                    </Text>

                                    <Text
                                        style={styles.petDetails}
                                    >
                                        {pet.breed
                                            ? `${pet.breed} • `
                                            : ""}
                                        {pet.type}
                                    </Text>

                                    {(pet.age ||
                                        pet.weight) && (
                                            <Text
                                                style={
                                                    styles.petSubDetails
                                                }
                                            >
                                                {pet.age
                                                    ? `${pet.age} old`
                                                    : ""}

                                                {pet.age &&
                                                    pet.weight
                                                    ? " • "
                                                    : ""}

                                                {pet.weight
                                                    ? `${pet.weight} kg`
                                                    : ""}
                                            </Text>
                                        )}
                                </View>

                                {/* Arrow */}
                                <Ionicons
                                    name="chevron-forward"
                                    size={20}
                                    color="#94A3B8"
                                />
                            </TouchableOpacity>
                        ))}
                    </View>
                ) : (
                    /* Empty State */
                    <View style={styles.emptyContainer}>
                        <Image
                            source={{
                                uri: "https://cdn-icons-png.flaticon.com/512/616/616554.png",
                            }}
                            style={styles.emptyImage}
                        />

                        <Text style={styles.emptyTitle}>
                            No pets found
                        </Text>

                        <Text
                            style={styles.emptySubtitle}
                        >
                            Add your first pet to start
                            booking services
                        </Text>

                        <TouchableOpacity
                            style={styles.addCard}
                            onPress={() =>
                                router.push(
                                    "/addpet/add-pet"
                                )
                            }
                        >
                            <View
                                style={
                                    styles.addIconContainer
                                }
                            >
                                <Ionicons
                                    name="add"
                                    size={26}
                                    color="#FFFFFF"
                                />
                            </View>

                            <Text style={styles.addTitle}>
                                Add Pet
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },

    header: {
        backgroundColor: "#2563EB",
        paddingTop: 18,
        paddingBottom: 28,
        paddingHorizontal: 20,

        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",

        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },

    headerContent: {
        flex: 1,
    },

    title: {
        fontSize: 30,
        fontWeight: "800",
        color: "#FFFFFF",
        marginBottom: 6,
    },

    subtitle: {
        fontSize: 15,
        color: "rgba(255,255,255,0.85)",
        fontWeight: "500",
    },

    headerAddBtn: {
        width: 48,
        height: 48,
        borderRadius: 24,

        backgroundColor: "#FFFFFF",

        justifyContent: "center",
        alignItems: "center",
    },

    scroll: {
        flex: 1,
    },

    scrollContent: {
        padding: 20,
        paddingBottom: 120,
    },

    loaderContainer: {
        marginTop: 80,
        alignItems: "center",
    },

    loadingText: {
        marginTop: 14,
        fontSize: 15,
        color: "#64748B",
        fontWeight: "500",
    },

    petsList: {
        gap: 16,
    },

    petCard: {
        backgroundColor: "#FFFFFF",

        borderRadius: 22,
        padding: 16,

        flexDirection: "row",
        alignItems: "center",

        borderWidth: 1,
        borderColor: "#E2E8F0",

        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.05,
        shadowRadius: 8,

        elevation: 3,
    },

    petIconBg: {
        width: 68,
        height: 68,
        borderRadius: 20,

        backgroundColor: "#EFF6FF",

        justifyContent: "center",
        alignItems: "center",

        marginRight: 16,
    },

    petInfo: {
        flex: 1,
    },

    petName: {
        fontSize: 18,
        fontWeight: "700",
        color: "#0F172A",
        marginBottom: 4,
    },

    petDetails: {
        fontSize: 14,
        color: "#64748B",
        marginBottom: 2,
    },

    petSubDetails: {
        fontSize: 13,
        color: "#94A3B8",
    },

    emptyContainer: {
        alignItems: "center",
        marginTop: 60,
    },

    emptyImage: {
        width: 180,
        height: 180,
        opacity: 0.7,
        marginBottom: 20,
    },

    emptyTitle: {
        fontSize: 22,
        fontWeight: "700",
        color: "#0F172A",
        marginBottom: 10,
    },

    emptySubtitle: {
        fontSize: 15,
        color: "#64748B",
        textAlign: "center",
        lineHeight: 22,
        marginBottom: 32,
        paddingHorizontal: 20,
    },

    addCard: {
        backgroundColor: "#2563EB",

        borderRadius: 18,

        paddingHorizontal: 24,
        paddingVertical: 15,

        flexDirection: "row",
        alignItems: "center",

        shadowColor: "#2563EB",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.25,
        shadowRadius: 8,

        elevation: 5,
    },

    addIconContainer: {
    },

    addTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#FFFFFF",
    },
});