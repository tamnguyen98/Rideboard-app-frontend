import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { Alert } from 'react-native';

export interface LocationData {
    latitude: number;
    longitude: number;
    city?: string | null;
    region?: string | null; // State
}

export const useLocation = () => {
    const [location, setLocation] = useState<LocationData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const requestLocation = async () => {
        setLoading(true);
        setError(null);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setError('Permission to access location was denied');
                setLoading(false);
                return;
            }

            const currentLocation = await Location.getCurrentPositionAsync({});

            // Reverse geocode to get city/state
            let city = null;
            let region = null;

            try {
                const reverseGeocode = await Location.reverseGeocodeAsync({
                    latitude: currentLocation.coords.latitude,
                    longitude: currentLocation.coords.longitude,
                });

                if (reverseGeocode.length > 0) {
                    city = reverseGeocode[0].city;
                    region = reverseGeocode[0].region;
                }
            } catch (e) {
                console.warn('Reverse geocoding failed', e);
            }

            setLocation({
                latitude: currentLocation.coords.latitude,
                longitude: currentLocation.coords.longitude,
                city,
                region,
            });
        } catch (err: any) {
            setError(err.message || 'Failed to get location');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        requestLocation();
    }, []);

    return { location, loading, error, refreshLocation: requestLocation };
};
