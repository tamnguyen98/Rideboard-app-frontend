import { RideEventDto } from '../types/dtos';

export type RootStackParamList = {
    Feed: undefined;
    RideDetail: { rideId: string };
    EditRide: { rideId: string };
    // Add other screens here
};
