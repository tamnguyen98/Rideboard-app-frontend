import api from './api';
import { UserProfileDto } from '@/types/dtos';

export const profileService = {
    // Get current user profile
    getMyProfile: async (): Promise<UserProfileDto> => {
        const response = await api.get<UserProfileDto>('/users/me');
        return response.data;
    },

    // Get other user profile
    getUserProfile: async (userId: string): Promise<UserProfileDto> => {
        const response = await api.get<UserProfileDto>(`/users/${userId}`);
        return response.data;
    },

    // Update profile
    updateProfile: async (data: Partial<UserProfileDto>): Promise<UserProfileDto> => {
        const response = await api.patch<UserProfileDto>('/users/me', data);
        return response.data;
    },

    // Get hosted rides
    getHostedRides: async (userId: string) => {
        const response = await api.get(`/users/${userId}/hosted-rides`);
        return response.data;
    },

    // Get attended rides
    getAttendedRides: async (userId: string) => {
        const response = await api.get(`/users/${userId}/attended-rides`);
        return response.data;
    }
};
