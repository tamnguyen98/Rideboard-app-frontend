import api from './api';
import {
    RideEventDto,
    CreateRideEventDto,
    UpdateRideEventDto,
    UserProfileDto,
    EventCategory,
    PaginatedResponse,
} from '@/types/dtos';

export interface GetRideEventsParams {
    city?: string;
    state?: string;
    skip?: number;
    take?: number;
    /** Optional category filter. If undefined, no filter is applied (returns all). */
    category?: EventCategory;
}

export interface SearchRideEventsParams {
    query?: string;
    city?: string;
    state?: string;
    page?: number;
    pageSize?: number;
}

export const rideEventService = {
    // Feed: Get nearby rides or global rides if city/state omitted
    getRideEvents: async ({ city, state, skip, take, category }: GetRideEventsParams): Promise<RideEventDto[]> => {
        const params: Record<string, unknown> = {};
        if (city) params.city = city;
        if (state) params.state = state;
        if (skip !== undefined) params.skip = skip;
        if (take !== undefined) params.take = take;
        // Only append category param when explicitly defined — undefined = no filter
        if (category !== undefined) params.category = category;

        const response = await api.get<RideEventDto[]>('/api/ride-events', { params });
        return response.data;
    },

    // Search: New endpoint for searching rides
    searchRideEvents: async (params: SearchRideEventsParams): Promise<PaginatedResponse<RideEventDto>> => {
        // Axios handles query serialization, any undefined fields in params object are ignored
        const response = await api.get<PaginatedResponse<RideEventDto>>('/api/ride-events/search', { params });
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
