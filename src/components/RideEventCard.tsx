import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ViewStyle } from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { Avatar } from './Avatar';
import { Badge } from './Badge';
import { RatingStars } from './RatingStars';
import { Ionicons } from '@expo/vector-icons';
import { RideEventDto, EventCategory } from '@/types/dtos';
import { format } from 'date-fns';
import { LinearGradient } from 'expo-linear-gradient';
import { getRideStatusLabel, isRideActive } from '@/utils/eventUtils';
import { auth } from '@/services';

import { onAuthStateChanged, User } from 'firebase/auth';

interface RideEventCardProps {
    ride: RideEventDto;
    onPress: () => void;
    style?: ViewStyle;
    hideDetails?: boolean;
}

export const RideEventCard: React.FC<RideEventCardProps> = ({ ride, onPress, style, hideDetails }) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const [user, setUser] = useState<User | null>(auth.currentUser);

    const formatDate = (dateString: string) => {
        try {
            return format(new Date(dateString), 'MMM d, h:mm a');
        } catch (e) {
            return dateString;
        }
    };

    const [now, setNow] = useState(new Date());
    const isActive = isRideActive(ride, now);
    const statusLabel = getRideStatusLabel(ride, now);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (u) => {
            setUser(u);
        });
        return unsubscribe;
    }, []);

    useEffect(() => {
        // Update the timestamp every minute to keep statuses fresh
        const timer = setInterval(() => {
            setNow(new Date());
        }, 60000);

        return () => clearInterval(timer); // Clean up on unmount
    }, []);

    /** Category badge label resolved from enum value */
    const categoryLabel = ride.category === EventCategory.Social
        ? t('ride.category.social')
        : t('ride.category.ride');

    const categoryVariant: 'category-ride' | 'category-social' = ride.category === EventCategory.Social
        ? 'category-social'
        : 'category-ride';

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
            {/* Cover Image Area */}
            <View style={[styles.coverContainer, { backgroundColor: theme.colors.background.elevated }]}>
                {/* {ride.coverImageUrl ? (
                    <Image source={{ uri: ride.coverImageUrl }} style={styles.coverImage} />
                ) : (
                    // <View style={styles.placeholderCover}>
                    //     <Ionicons
                    //         name={ride.category === EventCategory.Social ? 'people' : 'bicycle'}
                    //         size={48}
                    //         color={theme.colors.text.muted}
                    //     />
                    // </View>
                )} */}
                {ride.category === 'Ride' ? (
                    <Image source={require('@assets/images/event-cover-photos-ride.png')} style={styles.coverImage} />
                ) : (
                    <Image source={require('@assets/images/event-cover-photos-social.png')} style={styles.coverImage} />
                )}

                {/* Title Gradient Overlay */}
                <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.6)', 'rgba(0,0,0,0.9)', 'black']}
                    locations={[0, 0.3, 0.8, 1]}
                    style={styles.gradient}
                >
                    {/* ── Badge Row: [Category Badge] [Status Badge if applicable] ── */}
                    {/* Design spec: badge row above title, both category and status aligned horizontally */}
                    <View style={[styles.badgeRow, { marginBottom: theme.spacing.sm }]}>
                        <Badge label={categoryLabel} variant={categoryVariant} />
                        {/* RSVP ack badges - only show if logged in */}
                        {user && ride.eventAck === 'Going' && (
                            <Badge
                                label={t('ride.rsvp.going')}
                                variant="accent"
                                style={{ marginLeft: theme.spacing.xs }}
                            />
                        )}
                        {user && ride.eventAck === 'Interested' && (
                            <Badge
                                label={t('ride.rsvp.interested')}
                                variant="accent"
                                style={{ marginLeft: theme.spacing.xs }}
                            />
                        )}
                    </View>
                    <Text
                        style={[styles.imageTitle, { color: theme.colors.text.primary, fontSize: theme.typography.title.size }]}
                        numberOfLines={1}
                    >
                        {ride.title}
                    </Text>
                </LinearGradient>

                {/* Status Badge (top-right, over image) */}
                <View style={styles.statusBadgeContainer}>
                    {isActive && <Badge label={statusLabel} variant="accent" />}
                    {ride.status === 'Cancelled' && <Badge label={statusLabel} variant="error" />}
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

                {/* Footer: Rider count */}
                <View style={[styles.footer, { marginTop: theme.spacing.md }]}>
                    <View style={[styles.infoPill, { backgroundColor: theme.colors.background.elevated }]}>
                        <Ionicons name="people-outline" size={14} color={theme.colors.text.muted} />
                        <Text style={{ color: theme.colors.text.secondary, fontSize: theme.typography.small.size, marginLeft: 4 }}>
                            {ride.rsvpCount ?? 0} {t('ride.detail.riders') || 'rider(s)'}
                        </Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        marginVertical: 12,
        overflow: 'hidden',
    },
    coverContainer: {
        height: 180,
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
    imageTitle: {
        fontWeight: '800',
        textShadowColor: 'rgba(0, 0, 0, 0.4)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    statusBadgeContainer: {
        position: 'absolute', // We still keep absolute so it overlays the image
        top: 0,
        left: 0,
        right: 0,
        padding: 12,          // This creates the "offset" from the corner
        flexDirection: 'row',
        justifyContent: 'flex-end', // Pushes the badge to the right
        alignItems: 'flex-start',   // Keeps it at the top
        // zIndex: 10,                 // Forces it above the image on Android
    },
    content: {
        // padding handled in render
    },
    /** Horizontal badge row: [Category Badge] [RSVP Badge if applicable] */
    badgeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'nowrap',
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
    },
});
