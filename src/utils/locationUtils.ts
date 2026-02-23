/**
 * Calculates the distance between two points in miles using the Haversine formula.
 */
export const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 3958.8; // Radius of the Earth in miles
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

export interface GeocodedLocation {
    city: string;
    state: string;
}

export interface LocationCache extends GeocodedLocation {
    lat: number;
    lon: number;
}

/**
 * Global in-memory cache for the last geocoded location.
 * Shared between FeedScreen and RideEventForm.
 */
export const locationCache = {
    current: null as LocationCache | null
};

/**
 * Performs reverse geocoding using Nominatim (OpenStreetMap).
 * Falls back to Vancouver, WA if it fails.
 */
export const reverseGeocode = async (lat: number, lon: number): Promise<GeocodedLocation> => {
    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
            {
                headers: {
                    'User-Agent': 'RideBoard-App/1.0 (https://rideboard.app)',
                },
            }
        );

        if (!response.ok) throw new Error('Geocoding service unavailable');

        const data = await response.json();

        // Nominatim returns address object with varying fields depending on locale
        // We try to find city/town/village and state/region
        const { address } = data;
        const city = address.city || address.town || address.village || address.suburb || "Vancouver";
        const state = address.state || address.region || "WA";

        return { city, state };
    } catch (error) {
        console.error('Reverse geocoding error:', error);
        return { city: "Vancouver", state: "WA" };
    }
};


export const buildAddressString = ({
    street,
    city,
    state,
    zip,
    country,
}: {
    street: string;
    city: string;
    state: string;
    zip?: string | null;
    country?: string | null;
}) => {
    return [
        street,
        city,
        state,
        zip,
        country,
    ]
        .filter(Boolean)
        .join(', ');
};