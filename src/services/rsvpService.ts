import api from './api';
import { RideRsvpDto, RideCheckInDto, RideParticipantsDto } from '@/types/dtos';

export const rsvpService = {
    // Submit RSVP
    rsvp: async (rideId: string, status: 'Interested' | 'Going' | 'Not_Going'): Promise<RideRsvpDto> => {
        const response = await api.put<RideRsvpDto>(`/api/ride-events/${rideId}/rsvp`, { status });
        return response.data;
    },

    // Check In
    checkIn: async (rideId: string, location?: { latitude: number; longitude: number }): Promise<RideCheckInDto> => {
        const response = await api.post<RideCheckInDto>(`/api/ride-events/${rideId}/check-in`, { location });
        return response.data;
    },

    // Cancel RSVP / Unattend
    unrsvp: async (rideId: string): Promise<void> => {
        await api.put(`/api/ride-events/${rideId}/rsvp`, { status: 'Not_Going' });
    },

    // Get RSVP status
    getRsvpStatus: async (rideId: string): Promise<string | null> => {
        try {
            const response = await api.get<string>(`/api/ride-events/${rideId}/engagement`);
            return response.data;
        } catch (error) {
            return null;
        }
    },

    getRsvpList: async (rideId: string): Promise<RideParticipantsDto | null> => {
        try {
            const response = await api.get<RideParticipantsDto>(`/api/ride-events/${rideId}/participants`);
            return response.data;
        } catch (error) {
            return null;
        }
    },

    // TODO: implement [HttpPost("check-in-response")]


};
