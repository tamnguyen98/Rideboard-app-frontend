import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { useTranslation } from 'react-i18next';

export interface LocationData {
    latitude: number;
    longitude: number;
}

let lastKnownLocation: LocationData | null = null;

export const useLocation = () => {
    const { t } = useTranslation();
    const [location, setLocation] = useState<LocationData | null>(lastKnownLocation);
    const [loading, setLoading] = useState(!lastKnownLocation);
    const [error, setError] = useState<string | null>(null);

    const requestLocation = async () => {
        if (!lastKnownLocation) {
            setLoading(true);
        }
        setError(null);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setError(t('feed.errorPermissionDenied'));
                setLoading(false);
                return;
            }

            const currentLocation = await Location.getCurrentPositionAsync({});

            setLocation({
                latitude: currentLocation.coords.latitude,
                longitude: currentLocation.coords.longitude,
            });
        } catch (err: any) {
            setError(err.message || t('feed.errorFailedToGetLocation'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        requestLocation();
    }, []);

    return { location, loading, error, refreshLocation: requestLocation };
};
