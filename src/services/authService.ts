import { ProfileSummaryDto } from '@/types/dtos';
import api from './api';

export const authService = {
    /**
     * Synchronizes the user session with the backend after a successful login.
     * This ensures the backend has the latest user info and session state.
     */
    syncSession: async (): Promise<ProfileSummaryDto> => {
        // Interceptor in api.ts will handle adding the Bearer token automatically
        // as long as auth.currentUser exists.
        const response = await api.post<ProfileSummaryDto>('/api/auth/session', {});
        return response.data;
    }
};
