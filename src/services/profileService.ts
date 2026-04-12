import api from './api';
import { UserProfileDto, RideEventDto, UpdateUserProfileDto } from '@/types/dtos';

export const profileService = {
    // Get current user profile
    getMyProfile: async (): Promise<UserProfileDto> => {
        const response = await api.get<UserProfileDto>('/api/profile/me');
        return response.data;
    },

    // Get other user profile
    getUserProfile: async (userId: string): Promise<UserProfileDto> => {
        const response = await api.get<UserProfileDto>(`/api/profile/${userId}`);
        return response.data;
    },

    // Update profile
    updateProfile: async (data: UpdateUserProfileDto): Promise<UserProfileDto> => {
        const response = await api.patch<UserProfileDto>('/api/profile/me', data);
        return response.data;
    },

    // Check username availability
    checkUsername: async (username: string): Promise<{ isAvailable: boolean }> => {
        const response = await api.get<{ isAvailable: boolean }>(`/api/profile/check-username?username=${username}`);
        return response.data;
    },

    // Get hosted rides
    getHostedRides: async (userId: string): Promise<RideEventDto[]> => {
        const response = await api.get<RideEventDto[]>(`/api/profile/${userId}/hosted`);
        return response.data;
    },

    getAttendedRides: async (userId: string): Promise<RideEventDto[]> => {
        const response = await api.get<RideEventDto[]>(`/api/profile/${userId}/rsvps`);
        return response.data;
    },

    // Soft delete profile
    softDeleteMyProfile: async (): Promise<void> => {
        await api.delete('/api/profile/me');
    },

    // Restore soft-deleted profile
    restoreMyProfile: async (): Promise<void> => {
        await api.post('/api/profile/restore');
    }
};
