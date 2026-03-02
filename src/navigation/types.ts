import { RideEventDto } from '../types/dtos';

export type RootStackParamList = {
    Feed: undefined;
    RideDetail: { rideId: string };
    EditRide: { rideId: string };
    Login: { redirectRoute?: string; onSkip?: () => void } | undefined;
    // Add other screens here
};
