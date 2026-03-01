import { RideEventDto } from "@/types/dtos";
import { t } from "i18next";

export function isRideActive(ride: RideEventDto, now: Date): boolean {
    const start = new Date(ride.meetupTimeUtc);
    const end = new Date(ride.endTimeUtc);

    return (
        ride.status === "Scheduled" &&
        start <= now &&
        end > now
    );
}

export function getRideStatusLabel(ride: RideEventDto, now: Date): string {
    if (ride.status === 'Cancelled' || ride.status == 'Completed') return t('ride.status.' + ride.status.toLowerCase());
    if (isRideActive(ride, now)) return t('ride.status.active');
    return t('ride.status.scheduled');
}
