import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { Avatar } from './Avatar';
import { Badge } from './Badge';
import { Ionicons } from '@expo/vector-icons';
import { RideEventDto, EventCategory } from '@/types/dtos';
import { format } from 'date-fns';
import { getRideStatusLabel, isRideActive } from '@/utils/eventUtils';

interface SearchEventCardProps {
    ride: RideEventDto;
    onPress: () => void;
    style?: ViewStyle;
}

export const SearchEventCard: React.FC<SearchEventCardProps> = ({ ride, onPress, style }) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const [now, setNow] = useState(new Date());

    // Live status heartbeat to keep badges accurate
    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 60000);
        return () => clearInterval(timer);
    }, []);

    const isActive = isRideActive(ride, now);
    const statusLabel = getRideStatusLabel(ride, now);

    const categoryLabel = ride.category === EventCategory.Social
        ? t('ride.category.social')
        : t('ride.category.ride');

    const categoryVariant = ride.category === EventCategory.Social
        ? 'category-social'
        : 'category-ride';

    return (
        <TouchableOpacity
            style={[
                styles.card,
                {
                    backgroundColor: theme.colors.background.card,
                    borderRadius: theme.radius.card,
                    padding: theme.spacing.md
                },
                style,
            ]}
            onPress={onPress}
            activeOpacity={0.85}
        >
            {/* 1. Top Stack: Title */}
            <Text
                style={[styles.title, { color: theme.colors.text.primary, fontSize: theme.typography.title.size }]}
                numberOfLines={1}
            >
                {ride.title}
            </Text>

            {/* 2. Middle Stack: Badge Row (Identical to RideEventCard) */}
            <View style={[styles.badgeRow, { marginVertical: theme.spacing.sm }]}>
                <Badge label={categoryLabel} variant={categoryVariant} />

                {/* Status Badges */}
                {isActive && (
                    <Badge label={statusLabel} variant="accent" style={{ marginLeft: theme.spacing.xs }} />
                )}
                {ride.status === 'Cancelled' && (
                    <Badge label={statusLabel} variant="error" style={{ marginLeft: theme.spacing.xs }} />
                )}

                {/* RSVP Status */}
                {ride.eventAck && ride.eventAck !== 'None' && (
                    <Badge
                        label={t(`ride.rsvp.${ride.eventAck.toLowerCase()}`)}
                        variant="accent"
                        style={{ marginLeft: theme.spacing.xs }}
                    />
                )}
            </View>

            {/* 3. Bottom Stack: Detail Row */}
            <View style={styles.detailRow}>
                {/* Left: Avatar + Date/Time */}
                <View style={styles.leftDetailGroup}>
                    <Avatar
                        imageUrl={ride.host?.avatarUrl || null}
                        displayName={ride.host?.displayName}
                        size="sm"
                    />
                    <Text style={[styles.dateTimeText, { color: theme.colors.text.secondary }]}>
                        {format(new Date(ride.meetupTimeUtc), 'MMM d @ h:mm a')}
                    </Text>
                </View>

                {/* Right: RSVP Count */}
                <View style={styles.rsvpGroup}>
                    <Ionicons name="people-outline" size={14} color={theme.colors.text.muted} />
                    <Text style={[styles.rsvpText, { color: theme.colors.text.muted }]}>
                        {ride.rsvpCount ?? 0}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        marginVertical: 6,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.06)', // border.subtle
    },
    title: {
        fontWeight: '700',
    },
    badgeRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 4,
    },
    leftDetailGroup: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    dateTimeText: {
        marginLeft: 8,
        fontSize: 13, // Small / Meta scale
        fontWeight: '500',
    },
    rsvpGroup: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    rsvpText: {
        marginLeft: 4,
        fontSize: 12,
        fontWeight: '600',
    },
});