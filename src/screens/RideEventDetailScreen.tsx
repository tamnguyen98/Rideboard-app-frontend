import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert, Platform } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { rideEventService, rsvpService, reportService } from '@/services';
import { Avatar } from '@/components/Avatar';
import { Badge } from '@/components/Badge';
import { PrimaryButton } from '@/components/PrimaryButton';
import { RsvpButtonGroup } from '@/components/RsvpButtonGroup';
import { CheckInButton } from '@/components/CheckInButton';
import { DiscussionEntryItem } from '@/components/DiscussionEntryItem';
import { ReportModal } from '@/components/ReportModal';
import { RatingStars } from '@/components/RatingStars';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';

type RideDetailScreenRouteProp = RouteProp<{ params: { rideId: string } }, 'params'>;

export const RideEventDetailScreen: React.FC = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const route = useRoute<RideDetailScreenRouteProp>();
    const navigation = useNavigation();
    const queryClient = useQueryClient();
    const { rideId } = route.params;

    const [reportModalVisible, setReportModalVisible] = useState(false);

    // Queries
    const { data: ride, isLoading } = useQuery({
        queryKey: ['ride', rideId],
        queryFn: () => rideEventService.getRideEventById(rideId),
    });

    // Mutations
    const rsvpMutation = useMutation({
        mutationFn: (status: 'INTERESTED' | 'GOING' | 'NOT_GOING') =>
            rsvpService.rsvp(rideId, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['ride', rideId] });
        },
    });

    const checkInMutation = useMutation({
        mutationFn: () => rsvpService.checkIn(rideId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['ride', rideId] });
            Alert.alert(t('ride.checkin.confirmed'), 'You are checked in!');
        },
    });

    const reportMutation = useMutation({
        mutationFn: ({ category, description }: { category: string, description: string }) =>
            reportService.submitReport({ targetType: 'RIDE', targetId: rideId, category, description }),
        onSuccess: () => {
            setReportModalVisible(false);
            Alert.alert(t('common.success'), t('report.success'));
        },
    });

    if (isLoading || !ride) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background.base }]}>
                <Text style={{ color: theme.colors.text.muted }}>{t('common.loading')}</Text>
            </View>
        );
    }

    const handleOpenMap = () => {
        const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
        const latLng = `${ride.meetupLat},${ride.meetupLng}`;
        const label = ride.title;
        const url = Platform.select({
            ios: `${scheme}${label}@${latLng}`,
            android: `${scheme}${latLng}(${label})`
        });
        // Linking.openURL(url!); // Removed Linking import in v1, should add it if needed
    };

    return (
        <View style={{ flex: 1, backgroundColor: theme.colors.background.base }}>
            <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
                {/* Hero Section */}
                <View style={styles.heroContainer}>
                    {ride.coverImageUrl ? (
                        <Image source={{ uri: ride.coverImageUrl }} style={styles.heroImage} />
                    ) : (
                        <View style={[styles.placeholderHero, { backgroundColor: theme.colors.background.elevated }]}>
                            <Ionicons name="bicycle" size={64} color={theme.colors.text.muted} />
                        </View>
                    )}
                    <View style={styles.heroOverlay}>
                        <Badge
                            label={ride.status}
                            variant={ride.status === 'IN_PROGRESS' ? 'accent' : 'default'}
                            style={{ marginBottom: 8 }}
                        />
                        <Text style={[styles.title, { color: theme.colors.text.primary }]}>{ride.title}</Text>
                    </View>
                </View>

                <View style={{ padding: theme.spacing.lg }}>
                    {/* Host Info */}
                    <View style={styles.hostRow}>
                        <Avatar
                            imageUrl="https://thumbs.dreamstime.com/b/businessman-avatar-line-icon-vector-illustration-design-79327237.jpg?w=60"
                            displayName={ride.hostDisplayName}
                            size="md"
                        />
                        <View style={{ marginLeft: theme.spacing.md, flex: 1 }}>
                            <Text style={{ color: theme.colors.text.secondary, fontSize: theme.typography.small.size }}>
                                {t('ride.detail.hostedBy')}
                            </Text>
                            <Text style={{ color: theme.colors.text.primary, fontWeight: 'bold' }}>
                                {ride.hostDisplayName}
                            </Text>
                        </View>
                        {ride.host?.averageRating != null && (
                            <RatingStars rating={ride.host.averageRating} />
                        )}
                    </View>

                    {/* Time & Location */}
                    <View style={[styles.section, { borderColor: theme.colors.border.subtle }]}>
                        <View style={styles.infoRow}>
                            <Ionicons name="time" size={20} color={theme.colors.primary.base} />
                            <View style={{ marginLeft: theme.spacing.md }}>
                                <Text style={{ color: theme.colors.text.muted, fontSize: 12 }}>{t('ride.time.meetupLabel')}</Text>
                                <Text style={{ color: theme.colors.text.primary, fontWeight: '600' }}>
                                    {format(new Date(ride.meetupTimeUtc), 'MMM d, h:mm a')}
                                </Text>
                            </View>
                        </View>

                        <View style={[styles.infoRow, { marginTop: theme.spacing.md }]}>
                            <Ionicons name="flag" size={20} color={theme.colors.secondary.base} />
                            <View style={{ marginLeft: theme.spacing.md }}>
                                <Text style={{ color: theme.colors.text.muted, fontSize: 12 }}>{t('ride.time.kickoffLabel')}</Text>
                                <Text style={{ color: theme.colors.text.primary, fontWeight: '600' }}>
                                    {format(new Date(ride.kickoffTimeUtc), 'h:mm a')}
                                </Text>
                            </View>
                        </View>

                        <TouchableOpacity
                            style={[styles.infoRow, { marginTop: theme.spacing.md }]}
                            onPress={handleOpenMap}
                        >
                            <Ionicons name="location" size={20} color={theme.colors.text.secondary} />
                            <View style={{ marginLeft: theme.spacing.md, flex: 1 }}>
                                <Text style={{ color: theme.colors.text.muted, fontSize: 12 }}>{t('ride.detail.location')}</Text>
                                <Text style={{ color: theme.colors.text.primary, fontWeight: '600' }}>
                                    {ride.meetupLocationName}
                                </Text>
                                <Text style={{ color: theme.colors.text.secondary, fontSize: 12 }}>
                                    {ride.meetupCity}, {ride.meetupState}
                                </Text>
                            </View>
                            <Ionicons name="chevron-forward" size={16} color={theme.colors.text.muted} />
                        </TouchableOpacity>
                    </View>

                    {/* Description & Rules */}
                    <View style={[styles.section, { borderColor: theme.colors.border.subtle }]}>
                        <Text style={{ color: theme.colors.text.secondary, lineHeight: 22 }}>
                            {ride.description}
                        </Text>

                        {/* Rules Section (if any) */}
                        <View style={{ marginTop: theme.spacing.lg }}>
                            <Text style={{ color: theme.colors.text.primary, fontWeight: 'bold', marginBottom: 8 }}>
                                {t('ride.detail.rules')}
                            </Text>
                            <Text style={{ color: theme.colors.text.muted, lineHeight: 20 }}>
                                • Full tank of gas required{'\n'}
                                • Protective gear mandatory{'\n'}
                                • Respect local traffic laws
                            </Text>
                        </View>
                    </View>

                    {/* Report Button */}
                    <TouchableOpacity
                        style={{ alignSelf: 'center', padding: theme.spacing.md }}
                        onPress={() => setReportModalVisible(true)}
                    >
                        <Text style={{ color: theme.colors.text.muted, textDecorationLine: 'underline' }}>
                            {t('report.title')}
                        </Text>
                    </TouchableOpacity>

                </View>
            </ScrollView>

            {/* Sticky Footer */}
            <View style={[
                styles.footer,
                {
                    backgroundColor: theme.colors.background.elevated,
                    borderTopColor: theme.colors.border.subtle,
                    ...theme.elevation.card
                }
            ]}>
                {ride.isCheckedIn ? (
                    <View style={{ flex: 1, alignItems: 'center' }}>
                        <CheckInButton checkedIn={true} onCheckIn={() => { }} style={{ width: '100%' }} />
                    </View>
                ) : (
                    // Check In available if RSVP Going + (Location check logic would be here)
                    ride.isRsvpGoing ? (
                        <CheckInButton
                            checkedIn={false}
                            onCheckIn={() => checkInMutation.mutate()}
                            loading={checkInMutation.isPending}
                            style={{ flex: 1 }}
                        />
                    ) : (
                        <RsvpButtonGroup
                            status={ride.isRsvpInterested ? 'INTERESTED' : (ride.isRsvpGoing ? 'GOING' : null)}
                            onRsvp={(status) => rsvpMutation.mutate(status)}
                            loading={rsvpMutation.isPending}
                            style={{ flex: 1 }}
                        />
                    )
                )}
            </View>

            <ReportModal
                visible={reportModalVisible}
                onClose={() => setReportModalVisible(false)}
                onSubmit={(category, description) => reportMutation.mutate({ category, description })}
                loading={reportMutation.isPending}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    heroContainer: {
        height: 250,
        width: '100%',
        position: 'relative',
    },
    heroImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    placeholderHero: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    heroOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        backgroundColor: 'rgba(0,0,0,0.6)',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    hostRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
    },
    section: {
        paddingVertical: 24,
        borderTopWidth: 1,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 16,
        borderTopWidth: 1,
        flexDirection: 'row',
    }
});
