import React from "react";
import { Stack, useRouter } from "expo-router";
import { TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function AdminLayout() {
  const router = useRouter();
    return (
        <Stack
            screenOptions={{

                headerStyle: {
                    backgroundColor: "#2563EB",
                },
                headerTintColor: "#FFFFFF",
                headerTitleStyle: {
                    fontWeight: "800",
                    fontSize: 18,
                },
                headerBackTitleVisible: false,
                headerShadowVisible: false,
                headerRight: () => (
                    <TouchableOpacity onPress={() => {
                        // Implement logout logic, e.g., clear auth and navigate to login
                        router.replace("/login");
                    }} style={{ marginRight: 12 }}>
                        <Ionicons name="log-out-outline" size={24} color="#FFFFFF" />
                    </TouchableOpacity>
                ),
            }}
        >
            <Stack.Screen
                name="index"
                options={{
                    title: "Admin Dashboard",
                }}
            />
            <Stack.Screen
                name="services"
                options={{
                    title: "Manage Services",
                }}
            />
            <Stack.Screen
                name="add-service"
                options={{
                    title: "Add Service",
                }}
            />
            <Stack.Screen
                name="service-form"
                options={{
                    title: "Configure Service",
                }}
            />
            <Stack.Screen
                name="bookings"
                options={{
                    title: "Moderate Bookings",
                }}
            />
        </Stack>
    );
}
