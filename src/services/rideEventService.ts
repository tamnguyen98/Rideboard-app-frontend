import api from './api';
import {
    RideEventDto,
    CreateRideEventDto,
    UpdateRideEventDto,
    UserProfileDto
} from '@/types/dtos';

export const rideEventService = {
    // Feed: Get nearby rides
    getRideEvents: async (latitude: number, longitude: number): Promise<RideEventDto[]> => {
        const response = await api.get<RideEventDto[]>('/api/ride-events', {
            params: { latitude, longitude },
        });
        return response.data;
    },

    // Detail: Get single ride
    getRideEventById: async (id: string): Promise<RideEventDto> => {
        const response = await api.get<RideEventDto>(`/api/ride-events/${id}`);
        return response.data;
    },

    // Create
    createRideEvent: async (data: CreateRideEventDto): Promise<RideEventDto> => {
        const response = await api.post<RideEventDto>('/api/ride-events', data);
        return response.data;
    },

    // Update
    updateRideEvent: async (id: string, data: UpdateRideEventDto): Promise<RideEventDto> => {
        const response = await api.put<RideEventDto>(`/api/ride-events/${id}`, data);
        return response.data;
    },

    // Delete/Cancel
    deleteRideEvent: async (id: string): Promise<void> => {
        await api.delete(`/api/ride-events/${id}`);
    },

    // Attendees
    getAttendees: async (id: string): Promise<UserProfileDto[]> => {
        const response = await api.get<UserProfileDto[]>(`/api/ride-events/${id}/attendees`);
        return response.data;
    }
};
