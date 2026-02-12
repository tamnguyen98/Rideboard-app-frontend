import api from './api';
import { SubmitRatingDto, RideRatingDto } from '@/types/dtos';

export const ratingService = {
    // Submit rating for a host of a ride
    submitRating: async (rideId: string, data: SubmitRatingDto): Promise<RideRatingDto> => {
        const response = await api.post<RideRatingDto>(`/rides/${rideId}/rating`, data);
        return response.data;
    }
};
