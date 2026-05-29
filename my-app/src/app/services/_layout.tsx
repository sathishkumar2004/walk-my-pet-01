import { Stack } from "expo-router";

export default function ServicesLayout() {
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
                name="dog-walking"
                options={{ title: "Dog Walking" }}
            />
            <Stack.Screen
                name="pet-sitting"
                options={{ title: "Pet Sitting" }}
            />
            <Stack.Screen
                name="pet-taxi"
                options={{ title: "Pet Taxi" }}
            />
        </Stack>
    );
}
