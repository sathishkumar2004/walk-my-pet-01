import { Stack } from "expo-router";

export default function ServiceLayout() {
    return (
        <Stack
            screenOptions={{
                headerStyle: { backgroundColor: "#F8FAFC" },
                headerTintColor: "#0F172A",
                headerTitleStyle: { fontWeight: "700" },
                headerShadowVisible: false,
            }}
        >
            <Stack.Screen
                name="pet_walking"
                options={{ title: "Pet Walking" }}
            />
            <Stack.Screen
                name="pet_sitting"
                options={{ title: "Pet Sitting" }}
            />
            <Stack.Screen
                name="[serviceKey]"
                options={{ title: "Service" }}
            />

        </Stack>
    );
}
