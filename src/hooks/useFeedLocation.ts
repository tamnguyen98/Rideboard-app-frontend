import { useState, useEffect } from 'react';
import { useLocation } from './useLocation';
import { calculateDistance, reverseGeocode, locationCache } from '@/utils/locationUtils';

export const useFeedLocation = () => {
    const { location: coords, loading: coordsLoading, error: coordsError, refreshLocation } = useLocation();
    const [resolvedLocation, setResolvedLocation] = useState<{ city: string; state: string } | null>(null);
    const [isResolving, setIsResolving] = useState(false);

    useEffect(() => {
        if (!coords) return;

        const resolve = async () => {
            const { latitude, longitude } = coords;

            // Check if we can use cached results (20-mile rule)
            if (locationCache.current) {
                const dist = calculateDistance(latitude, longitude, locationCache.current.lat, locationCache.current.lon);
                if (dist <= 20) {
                    setResolvedLocation({ city: locationCache.current.city, state: locationCache.current.state });
                    return;
                }
            }

            // Perform new reverse geocode via Nominatim
            setIsResolving(true);
            const result = await reverseGeocode(latitude, longitude);

            // Update global cache
            locationCache.current = { lat: latitude, lon: longitude, ...result };

            setResolvedLocation(result);
            setIsResolving(false);
        };

        resolve();
    }, [coords]);

    return {
        resolvedLocation,
        isLoading: coordsLoading || isResolving,
        error: coordsError,
        refreshLocation
    };
};
