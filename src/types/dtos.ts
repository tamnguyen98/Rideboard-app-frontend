// Data Transfer Objects (DTOs)

export interface UserProfileDto {
    id: string;
    displayName: string;
    avatarUrl?: string | null;
    reputationScore?: number;
    averageRating?: number; // 0-5
}

export interface RideEventDto {
    id: string;
    hostId: string;
    host: UserProfileDto;
    title: string;
    description: string;
    meetupLocation: {
        latitude: number;
        longitude: number;
        address: string;
        city: string;
        state: string;
    };
    meetupTimeUtc: string; // ISO 8601
    kickoffTimeUtc: string; // ISO 8601
    endTimeUtc: string; // ISO 8601
    status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
    attendeeCount: number;
    isRsvpInterested?: boolean;
    isRsvpGoing?: boolean;
    isCheckedIn?: boolean;
    coverImageUrl?: string | null; // Placeholder support
}

export interface CreateRideEventDto {
    title: string;
    description: string;
    meetupLocation: {
        latitude: number;
        longitude: number;
        address: string;
        city: string;
        state: string;
    };
    meetupTimeUtc: string;
    kickoffTimeUtc: string;
    endTimeUtc: string;
    rules?: string;
}

export interface UpdateRideEventDto extends Partial<CreateRideEventDto> { }

export interface RideRsvpDto {
    rideId: string;
    userId: string;
    status: 'INTERESTED' | 'GOING' | 'NOT_GOING';
    timestamp: string;
}

export interface RideCheckInDto {
    rideId: string;
    userId: string;
    timestamp: string;
    locationVerified: boolean;
}

export interface DiscussionEntryDto {
    id: string;
    rideId: string;
    userId: string;
    user: UserProfileDto;
    content: string;
    timestamp: string;
    isEdited: boolean;
}

export interface CreateDiscussionEntryDto {
    content: string;
}

export interface RideRatingDto {
    id: string;
    rideId: string;
    raterUserId: string;
    hostUserId: string;
    overallRating: number; // 1-5
    communicationRating?: number;
    paceLeadershipRating?: number;
    friendlinessRating?: number;
    punctualityRating?: number;
    comment?: string;
}

export interface SubmitRatingDto {
    overallRating: number;
    communicationRating?: number;
    paceLeadershipRating?: number;
    friendlinessRating?: number;
    punctualityRating?: number;
    comment?: string;
}

export interface SubmitReportDto {
    targetType: 'RIDE' | 'USER' | 'DISCUSSION';
    targetId: string;
    category: string;
    description?: string;
}
