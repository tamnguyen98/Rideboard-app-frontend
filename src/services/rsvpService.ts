import api from './api';
import { RideRsvpDto, RideCheckInDto } from '@/types/dtos';

export const rsvpService = {
    // Submit RSVP
    rsvp: async (rideId: string, status: 'INTERESTED' | 'GOING' | 'NOT_GOING'): Promise<RideRsvpDto> => {
        const response = await api.post<RideRsvpDto>(`/rides/${rideId}/rsvp`, { status });
        return response.data;
    },

    // Check In
    checkIn: async (rideId: string, location?: { latitude: number; longitude: number }): Promise<RideCheckInDto> => {
        const response = await api.post<RideCheckInDto>(`/rides/${rideId}/checkin`, { location });
        return response.data;
    },

    // Get RSVP status
    getRsvpStatus: async (rideId: string): Promise<RideRsvpDto | null> => {
        try {
            const response = await api.get<RideRsvpDto>(`/rides/${rideId}/rsvp/me`);
            return response.data;
        } catch (error) {
            return null;
        }
    }
};
