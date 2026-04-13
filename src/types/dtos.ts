// Data Transfer Objects (DTOs)

/**
 * EventCategory — string enum matching the backend's serialized values.
 * The backend returns category as a string (e.g. "Ride", "Social"),
 * so this must be a string enum, NOT a numeric enum.
 * Always compare with enum values: ride.category === EventCategory.Social
 */
export enum EventCategory {
    Ride = 'Ride',
    Social = 'Social',
}

export interface MarkdownFileDTO {
    id: string;
    title: string;
    content: string; // Markdown string
    version: string;
    lastUpdated: string; // ISO Date
}

export interface ProfileBaseDto {
    id: string;
    displayName: string;
    username: string | null;
    bio: string;
    preferredLanguage: string | "en";
    email?: string | null;
    avatarUrl?: string | null;
    isNewUser: boolean;
    status: 'Incomplete' | 'Active' | 'Suspended' | 'Banned';
    reputationScore?: number;
    totalRatings: number;
}

export interface UserProfileDto extends ProfileBaseDto {
    RatingSummary: HostRatingSummaryDto;
}

export interface ProfileSummaryDto extends ProfileBaseDto {
    averageRating: number | null;
    isPendingDeletion?: boolean;
}

export interface UpdateUserProfileDto {
    username?: string;
    displayName?: string;
    bio?: string;
    preferredLanguage?: string;
    avatarUrl?: string;
}

export interface HostRatingSummaryDto {
    profileId: string;
    averageOverallRating: number;
    averageCommunicationRating: number;
    averagePaceLeadershipRating: number;
    averageFriendlinessRating: number;
    averagePunctualityRating: number;
    totalRatings: number;
    UpdateAtUtc: string; // ISO 8601
}

export interface RideEventDto {
    id: string;
    host: ProfileSummaryDto;
    title: string;
    description: string;
    meetupLat: number;
    meetupLng: number;
    meetupLocationName: string;
    meetupCity: string;
    meetupState: string;
    meetupPostalCode: string | null;
    meetupCountry: string;
    status: string;
    createdAtUtc: string;
    category: EventCategory;
    meetupTimeUtc: string; // ISO 8601
    kickoffTimeUtc: string | null; // ISO 8601; null for Social events
    endTimeUtc: string; // ISO 8601
    rsvpCount: number;
    eventAck: 'Interested' | 'Going' | 'Not_Going' | 'None';
    isCheckedIn?: boolean;
    rules?: string | null;
    coverImageUrl?: string | null; // Placeholder support
}

export interface CreateRideEventDto {
    category: EventCategory;
    title: string;
    description: string;
    meetupTimeUtc: string;
    kickoffTimeUtc: string | null; // null for Social events
    endTimeUtc: string;
    meetupLat?: number;
    meetupLng?: number;
    meetupLocationName: string;
    meetupCity: string;
    meetupState: string;
    meetupPostalCode: string;
    meetupCountry: string;
    rules?: string;
}

export interface UpdateRideEventDto extends Partial<CreateRideEventDto> { }

export interface RideRsvpDto {
    rideId: string;
    userId: string;
    status: 'INTERESTED' | 'GOING' | 'NOT_GOING';
    timestamp: string;
}

export interface ParticipantDto {
    profileId: string;      // Guid → string
    username: string;
    avatarUrl?: string | null;
}

export interface RideParticipantsDto {
    going: ParticipantDto[];
    interested: ParticipantDto[];
    // attended?: ParticipantDto[]; // Uncomment when backend enables it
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

export enum ReportReason {
    Inappropriate = 0,
    Harassment = 1,
    Spam = 2,
    Safety = 3,
    Fake = 4,
    InvalidLocation = 5,
    Other = 99
}

export enum ReportContentType {
    User = 0,
    Event = 1,
    Discussion = 2
}

export interface SubmitReportDto {
    targetId: string;
    contentType: ReportContentType;
    reason: ReportReason;
    description?: string;
}

export interface PaginatedResponse<T> {
    items: T[];
    totalCount: number;
    page: number;
    pageSize: number;
    hasNextPage: boolean;
}
