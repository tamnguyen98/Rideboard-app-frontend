import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ViewStyle } from 'react-native';
import { useTheme } from '@/theme';
import { Avatar } from './Avatar';
import { Badge } from './Badge';
import { Ionicons } from '@expo/vector-icons';
import { RideEventDto } from '@/types/dtos';
import { format } from 'date-fns';

interface RideEventCardProps {
    ride: RideEventDto;
    onPress: () => void;
    style?: ViewStyle;
}

export const RideEventCard: React.FC<RideEventCardProps> = ({ ride, onPress, style }) => {
    const { theme } = useTheme();

    // Helper to format date
    const formatDate = (dateString: string) => {
        try {
            const date = new Date(dateString);
            return format(date, 'MMM d, h:mm a');
        } catch (e) {
            return dateString;
        }
    };

    return (
        <TouchableOpacity
            style={[
                styles.card,
                {
                    backgroundColor: theme.colors.background.card,
                    borderRadius: theme.radius.card,
                    ...theme.elevation.card,
                },
                style,
            ]}
            onPress={onPress}
            activeOpacity={0.9}
        >
            {/* Cover Image Placeholder */}
            <View style={[styles.coverContainer, { backgroundColor: theme.colors.background.elevated }]}>
                {ride.coverImageUrl ? (
                    <Image source={{ uri: ride.coverImageUrl }} style={styles.coverImage} />
                ) : (
                    <View style={styles.placeholderCover}>
                        <Ionicons name="bicycle" size={48} color={theme.colors.text.muted} />
                    </View>
                )}

                {/* Status Badge */}
                <View style={styles.badgeContainer}>
                    {ride.status === 'IN_PROGRESS' && (
                        <Badge label="Happening Now" variant="accent" />
                    )}
                    {ride.status === 'CANCELLED' && (
                        <Badge label="Cancelled" variant="error" />
                    )}
                </View>
            </View>

            <View style={[styles.content, { padding: theme.spacing.md }]}>
                {/* Title */}
                <Text
                    style={{
                        color: theme.colors.text.primary,
                        fontSize: theme.typography.sectionHeader.size,
                        fontWeight: 'bold',
                        marginBottom: theme.spacing.xs
                    }}
                    numberOfLines={1}
                >
                    {ride.title}
                </Text>

                {/* Host Info */}
                <View style={styles.hostRow}>
                    <Avatar
                        imageUrl="https://thumbs.dreamstime.com/b/businessman-avatar-line-icon-vector-illustration-design-79327237.jpg?w=60"
                        displayName={ride.hostDisplayName}
                        size="sm"
                    />
                    <Text style={{
                        color: theme.colors.text.secondary,
                        fontSize: theme.typography.small.size,
                        marginLeft: theme.spacing.sm
                    }}>
                        Hosted by {ride.hostDisplayName}
                    </Text>
                </View>

                {/* Details */}
                <View style={styles.detailsRow}>
                    <View style={styles.detailItem}>
                        <Ionicons name="time-outline" size={16} color={theme.colors.primary.base} />
                        <Text style={{
                            color: theme.colors.text.secondary,
                            fontSize: theme.typography.body.size,
                            marginLeft: theme.spacing.xs
                        }}>
                            {formatDate(ride.meetupTimeUtc)}
                        </Text>
                    </View>
                </View>

                <View style={[styles.detailsRow, { marginTop: theme.spacing.sm }]}>
                    <View style={styles.detailItem}>
                        <Ionicons name="location-outline" size={16} color={theme.colors.secondary.base} />
                        <Text style={{
                            color: theme.colors.text.secondary,
                            fontSize: theme.typography.body.size,
                            marginLeft: theme.spacing.xs,
                            flex: 1
                        }} numberOfLines={1}>
                            {ride.meetupCity}, {ride.meetupState}
                        </Text>
                    </View>
                </View>

                {/* Attendee Count */}
                <View style={[styles.footer, { borderTopColor: theme.colors.border.subtle, marginTop: theme.spacing.md, paddingTop: theme.spacing.sm }]}>
                    <Text style={{ color: theme.colors.text.muted, fontSize: theme.typography.small.size }}>
                        {ride.attendeeCount} riders going
                    </Text>
                    {ride.isRsvpGoing && (
                        <Badge label="I'm Going" variant="accent" />
                    )}
                </View>

            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        marginVertical: 8,
        overflow: 'hidden',
    },
    coverContainer: {
        height: 140,
        width: '100%',
        position: 'relative',
    },
    coverImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    placeholderCover: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    badgeContainer: {
        position: 'absolute',
        top: 12,
        right: 12,
    },
    content: {
        // padding handled in render
    },
    hostRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    detailsRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
    },
});
