import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ViewStyle } from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { Avatar } from './Avatar';
import { Badge } from './Badge';
import { RatingStars } from './RatingStars';
import { Ionicons } from '@expo/vector-icons';
import { RideEventDto } from '@/types/dtos';
import { format } from 'date-fns';
import { LinearGradient } from 'expo-linear-gradient';

interface RideEventCardProps {
    ride: RideEventDto;
    onPress: () => void;
    style?: ViewStyle;
    hideDetails?: boolean;
}

export const RideEventCard: React.FC<RideEventCardProps> = ({ ride, onPress, style, hideDetails }) => {
    const { theme } = useTheme();
    const { t } = useTranslation();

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

                {/* Title Gradient Overlay */}
                <LinearGradient
                    colors={['transparent', 'rgba(14, 14, 17, 0.9)']}
                    style={styles.gradient}
                >
                    <Text
                        style={[styles.title, { color: theme.colors.text.primary, fontSize: theme.typography.title.size }]}
                        numberOfLines={1}
                    >
                        {ride.title}
                    </Text>
                </LinearGradient>

                {/* Status Badge */}
                <View style={styles.badgeContainer}>
                    {ride.status === 'IN_PROGRESS' && (
                        <Badge label={t('feed.happeningNow')} variant="accent" />
                    )}
                    {ride.status === 'CANCELLED' && (
                        <Badge label={t('ride.status.cancelled')} variant="error" />
                    )}
                </View>
            </View>

            <View style={[styles.content, { padding: theme.spacing.md }]}>
                {/* Host Info */}
                {!hideDetails && (
                    <View style={styles.hostRow}>
                        <Avatar
                            imageUrl="https://thumbs.dreamstime.com/b/businessman-avatar-line-icon-vector-illustration-design-79327237.jpg?w=60"
                            displayName={ride.host?.displayName}
                            size="sm"
                        />
                        <View style={{ marginLeft: theme.spacing.sm, flex: 1 }}>
                            <Text style={{
                                color: theme.colors.text.secondary,
                                fontSize: theme.typography.small.size,
                                fontWeight: '600'
                            }}>
                                {ride.host?.displayName}
                            </Text>
                            {ride.host?.averageRating != null && (
                                <RatingStars rating={ride.host.averageRating} size={10} style={{ marginTop: 2 }} />
                            )}
                        </View>
                    </View>
                )}

                {/* Details Pillar */}
                <View style={[styles.infoPillar, { backgroundColor: theme.colors.background.elevated, padding: theme.spacing.sm, borderRadius: theme.radius.small }]}>
                    <View style={styles.detailItem}>
                        <Ionicons name="time-outline" size={16} color={theme.colors.primary.base} />
                        <Text style={{
                            color: theme.colors.text.primary,
                            fontSize: theme.typography.body.size,
                            marginLeft: theme.spacing.xs,
                            fontWeight: '600'
                        }}>
                            {formatDate(ride.meetupTimeUtc)}
                        </Text>
                    </View>
                    {!hideDetails && (
                        <View style={[styles.detailItem, { marginTop: theme.spacing.xs }]}>
                            <Ionicons name="location-outline" size={16} color={theme.colors.secondary.base} />
                            <Text style={{
                                color: theme.colors.text.secondary,
                                fontSize: theme.typography.small.size,
                                marginLeft: theme.spacing.xs,
                                flex: 1
                            }} numberOfLines={1}>
                                {ride.meetupCity}, {ride.meetupState}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Footer / RSVP Info Pillar */}
                <View style={[styles.footer, { marginTop: theme.spacing.md }]}>
                    <View style={[styles.infoPill, { backgroundColor: theme.colors.background.elevated }]}>
                        <Ionicons name="people-outline" size={14} color={theme.colors.text.muted} />
                        <Text style={{ color: theme.colors.text.secondary, fontSize: theme.typography.small.size, marginLeft: 4 }}>
                            {ride.rsvpCount ?? 0} {t('ride.detail.riders') || 'rider(s)'}
                        </Text>
                    </View>
                    {ride.eventAck === 'Going' ? (
                        <Badge
                            label={t('ride.rsvp.going')}
                            variant="accent"
                        />
                    ) : ride.eventAck === 'Interested' ? (
                        <Badge
                            label={t('ride.rsvp.interested')}
                            variant="accent"
                        />
                    ) : null}
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        marginVertical: 12, // Increased margin for visual separation
        overflow: 'hidden',
    },
    coverContainer: {
        height: 180, // Increased height for better visual impact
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
    gradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '50%',
        justifyContent: 'flex-end',
        padding: 16,
    },
    title: {
        fontWeight: '800',
        textShadowColor: 'rgba(0, 0, 0, 0.4)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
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
        marginBottom: 16,
    },
    infoPillar: {
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.03)',
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    infoPill: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 20,
    }
});
