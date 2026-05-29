import { useState, useEffect } from "react";
import * as Location from "expo-location";

export type UserLocation = {
    latitude: number;
    longitude: number;
    address?: string;
};

export function useLocation() {
    const [location, setLocation] = useState < UserLocation | null > (null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState < string | null > (null);

    useEffect(() => {
        fetchLocation();
    }, []);

    const fetchLocation = async () => {
        try {
            setLoading(true);
            setError(null);

            // 1. Ask permission
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== "granted") {
                setError("Location permission denied");
                return;
            }

            // 2. Get coordinates
            const coords = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });

            const { latitude, longitude } = coords.coords;

            // 3. Reverse geocode → human-readable address
            const geocode = await Location.reverseGeocodeAsync({ latitude, longitude });
            const place = geocode[0];
            const address = [place.name, place.street, place.city, place.country]
                .filter(Boolean)
                .join(", ");

            setLocation({ latitude, longitude, address });
        } catch (e) {
            setError("Failed to get location");
        } finally {
            setLoading(false);
        }
    };

    return { location, loading, error, refetch: fetchLocation };
}