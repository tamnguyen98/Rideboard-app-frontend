import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert, Platform, Dimensions, ActivityIndicator, Linking, Share } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { rideEventService, rsvpService, reportService, auth } from '@/services';
import { Avatar, Badge, PrimaryButton, RsvpButtonGroup, CheckInButton, DiscussionEntryItem, ReportActionSheet, UnavailableView, RatingStars, GuestWarningBanner, BetaWarningBanner } from '@/components';
import { Ionicons } from '@expo/vector-icons';
import { format, isAfter } from 'date-fns';
import { LinearGradient } from 'expo-linear-gradient';
import { profileService } from '@/services/profileService';
import { SecondaryButton } from '@/components/SecondaryButton';
import { EventCategory, ReportContentType } from '@/types/dtos';
import { buildAddressString } from '@/utils/locationUtils';
import { getRideStatusLabel, isRideActive } from '@/utils/eventUtils';
import { onAuthStateChanged, User } from 'firebase/auth';
import { API_BASE_URL } from '@/config';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type RideDetailScreenRouteProp = RouteProp<{ params: { rideId: string } }, 'params'>;

const { width } = Dimensions.get('window');

export const RideEventDetailScreen: React.FC = () => {
    const insets = useSafeAreaInsets();
    const { theme } = useTheme();
    const { t } = useTranslation();
    const route = useRoute<any>();
    const navigation = useNavigation();
    const queryClient = useQueryClient();
    const { rideId } = route.params;

    const [activeTab, setActiveTab] = useState<'details' | 'chat' | 'media'>('details');
    const [reportModalVisible, setReportModalVisible] = useState(false);
    const [now, setNow] = useState(new Date());
    const [isGuest, setIsGuest] = useState(true);

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 60000); // Update every minute
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setIsGuest(!user);
        });
        return unsubscribe;
    }, []);
    // ── Queries ──────────────────────────────────────────────────────────────
    const { data: ride, isLoading } = useQuery({
        queryKey: ['ride', rideId],
        queryFn: () => rideEventService.getRideEventById(rideId),
    });

    const { data: profile } = useQuery({
        queryKey: ['myProfile'],
        queryFn: profileService.getMyProfile,
        enabled: !isGuest,
    });

    // ── Mutations ────────────────────────────────────────────────────────────
    const rsvpMutation = useMutation({
        mutationFn: (status: 'Interested' | 'Going' | 'Not_Going') =>
            rsvpService.rsvp(rideId, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['ride', rideId] });
        },
    });

    const checkInMutation = useMutation({
        mutationFn: () => rsvpService.checkIn(rideId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['ride', rideId] });
            Alert.alert(t('ride.checkin.confirmed'), t('ride.checkin.success'));
        },
    });

    const unrsvpMutation = useMutation({
        mutationFn: () => rsvpService.unrsvp(rideId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['ride', rideId] });
        },
    });

    const archiveMutation = useMutation({
        mutationFn: () => rideEventService.deleteRideEvent(rideId),
        onSuccess: () => {
            navigation.goBack();
            Alert.alert(t('common.success'), t('ride.archive.success'));
        },
    });

    const handleShare = async () => {
        if (!ride) return;

        const shareUrl = `${API_BASE_URL}/ride/${ride.id}`;
        const message = `Check out this ride event on RideBoard!\n\nRide Details:\n${ride.title}\n\n${shareUrl}`;

        try {
            await Share.share({
                message,
                url: Platform.OS === 'ios' ? shareUrl : undefined,
                title: ride.title,
            });
        } catch (error: any) {
            console.error('Share failed', error);
            // No alert for cancel, only for real errors
            if (error.message !== 'cancelled') {
                Alert.alert(t('common.error'), error.message);
            }
        }
    };



    if (isLoading || !ride) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background.base }]}>
                <ActivityIndicator color={theme.colors.primary.base} />
            </View>
        );
    }

    if (ride.host?.status === 'Suspended' || ride.host?.status === 'Banned' || ride.status === 'Suspended' || ride.status === 'Banned') {
        console.log('Ride is unavailable', ride);
        return <UnavailableView />;
    }

    const isSocial = ride.category === EventCategory.Social;

    const handleArchive = () => {
        Alert.alert(
            t('ride.archive.confirmTitle'),
            t('ride.archive.confirmMessage'),
            [
                { text: t('common.cancel'), style: 'cancel' },
                {
                    text: t('ride.archive.confirmButton'),
                    style: 'destructive',
                    onPress: () => archiveMutation.mutate()
                }
            ]
        );
    };

    const handleEdit = () => {
        navigation.navigate('EditRide' as any, { rideId: ride.id });
    };

    const handleOpenMap = () => {
        const { meetupLat, meetupLng, meetupLocationName } = ride;
        // Check if we have valid coordinates (avoiding 0,0 which is usually a default/missing value)
        const hasCoords = meetupLat != null && meetupLng != null && (meetupLat !== 0 || meetupLng !== 0);

        let url = '';
        if (hasCoords) {
            if (Platform.OS === 'ios') {
                // Apple Maps: ll for center, q for the marker/label
                url = `maps:0,0?q=${encodeURIComponent(meetupLocationName)}&ll=${meetupLat},${meetupLng}`;
            } else {
                // Google Maps: q=lat,lng(label) for precise coordinate with a name
                url = `geo:0,0?q=${meetupLat},${meetupLng}(${encodeURIComponent(meetupLocationName)})`;
            }
        } else {
            const addressString = buildAddressString({
                street: ride.meetupLocationName,
                city: ride.meetupCity,
                state: ride.meetupState,
                zip: ride.meetupPostalCode,
                country: ride.meetupCountry,
            });
            const encodedAddress = encodeURIComponent(addressString);
            url = Platform.select({
                ios: `maps:0,0?q=${encodedAddress}`,
                android: `geo:0,0?q=${encodedAddress}`,
            }) || '';
        }

        if (url) {
            Linking.openURL(url).catch((err) => {
                console.error('Failed to open maps', err);
                Alert.alert(t('common.error'), t('ride.detail.mapOpenError') || 'Could not open map application');
            });
        }
    };

    // Category badge label & variant
    const categoryLabel = isSocial ? t('ride.category.social') : t('ride.category.ride');
    const categoryVariant: 'category-ride' | 'category-social' = isSocial ? 'category-social' : 'category-ride';

    const renderDetailsTab = () => (
        <View style={styles.tabContent}>
            {/* Description Island */}
            <View style={[styles.island, { backgroundColor: theme.colors.background.elevated, borderRadius: theme.radius.hero }]}>
                <Text style={[styles.islandTitle, { color: theme.colors.text.primary }]}>{t('ride.detail.about')}</Text>
                <Text
                    style={{ color: theme.colors.text.secondary, lineHeight: 22, fontSize: 15 }}
                    selectable={true}
                >
                    {ride.description}
                </Text>
            </View>

            {/* Rules Island */}
            {/* <View style={[styles.island, { backgroundColor: theme.colors.background.elevated, borderRadius: theme.radius.hero }]}>
                <Text style={[styles.islandTitle, { color: theme.colors.text.primary }]}>{t('ride.detail.rulesGear')}</Text>
                <View style={styles.ruleItem}>
                    <Ionicons name="checkmark-circle" size={18} color={theme.colors.primary.base} />
                    <Text style={[styles.ruleText, { color: theme.colors.text.secondary }]}>Protective gear mandatory</Text>
                </View>
                <View style={styles.ruleItem}>
                    <Ionicons name="checkmark-circle" size={18} color={theme.colors.primary.base} />
                    <Text style={[styles.ruleText, { color: theme.colors.text.secondary }]}>Full tank of gas required</Text>
                </View>
                <View style={styles.ruleItem}>
                    <Ionicons name="checkmark-circle" size={18} color={theme.colors.primary.base} />
                    <Text style={[styles.ruleText, { color: theme.colors.text.secondary }]}>Respect local traffic laws</Text>
                </View>
            </View> */}

            {/* Map Preview Island */}
            {/* TODO: Implement Map Preview with real coordinates */}
            <TouchableOpacity
                activeOpacity={0.9}
                onPress={handleOpenMap}
                style={[styles.island, styles.mapIsland, { backgroundColor: theme.colors.background.elevated, borderRadius: theme.radius.hero }]}
            >
                {/* <View style={[styles.mapPlaceholder, { backgroundColor: theme.colors.background.card }]}>
                    <Ionicons name="map" size={40} color={theme.colors.text.muted} />
                    <Text style={{ color: theme.colors.text.muted, marginTop: 8 }}>{t('ride.detail.mapUnavailable')}</Text>
                </View> */}
                <View style={styles.mapInfo}>
                    <Text style={[styles.islandTitle, { color: theme.colors.text.primary }]}>{t('ride.detail.directions')}</Text>
                    <Text style={{ color: theme.colors.text.primary, fontWeight: '700', fontSize: 16 }}>{ride.meetupLocationName}</Text>
                    <Text style={{ color: theme.colors.text.secondary, fontSize: 14 }}>{ride.meetupCity}, {ride.meetupState}</Text>
                    <View style={styles.mapAction}>
                        <Text style={{ color: theme.colors.primary.base, fontWeight: '600' }}>{t('ride.detail.getDirections')}</Text>
                        <Ionicons name="arrow-forward" size={16} color={theme.colors.primary.base} />
                    </View>
                </View>
            </TouchableOpacity>

            {(!profile || profile.id !== ride.host.id) && (
                <TouchableOpacity
                    style={{ alignSelf: 'center', paddingVertical: 24 }}
                    onPress={() => setReportModalVisible(true)}
                >
                    <Text style={{ color: theme.colors.error.base, fontWeight: '600', textDecorationLine: 'underline' }}>
                        {t('report.title')}
                    </Text>
                </TouchableOpacity>
            )}
        </View>
    );

    const renderChatTab = () => (
        <View style={styles.tabContent}>
            <Text style={{ color: theme.colors.text.muted, textAlign: 'center', marginTop: 40 }}>
                {t('ride.detail.discussionComingSoon')}
            </Text>
        </View>
    );

    const renderMediaTab = () => (
        <View style={styles.tabContent}>
            <Text style={{ color: theme.colors.text.muted, textAlign: 'center', marginTop: 40 }}>
                {t('ride.detail.mediaComingSoon')}
            </Text>
        </View>
    );



    return (
        <View style={{ flex: 1, backgroundColor: theme.colors.background.base }}>
            <GuestWarningBanner />
            <BetaWarningBanner />
            <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
                {/* Hero Section */}
                <View style={styles.heroContainer}>
                    <View style={[styles.heroImageWrapper, { borderRadius: theme.radius.hero }]}>
                        {/* {ride.coverImageUrl ? (
                            <Image source={{ uri: ride.coverImageUrl }} style={styles.heroImage} />
                        ) : (
                            <View style={[styles.placeholderHero, { backgroundColor: theme.colors.background.elevated }]}>
                                <Ionicons
                                    name={isSocial ? 'people' : 'bicycle'}
                                    size={64}
                                    color={theme.colors.text.muted}
                                />
                            </View>
                        )} */}
                        {ride.category === 'Ride' ? (
                            <Image source={require('@assets/images/event-cover-photos-ride.png')} style={styles.heroImage} />
                        ) : (
                            <Image source={require('@assets/images/event-cover-photos-social.png')} style={styles.heroImage} />
                        )}
                        <LinearGradient
                            colors={['transparent', 'rgba(14, 14, 17, 0.95)']}
                            style={styles.heroGradient}
                        />
                    </View>
                    <View style={styles.heroContent}>
                        {/*
                         * Badge row: [Category Badge] [Status Badge]
                         * Same row, equal visual weight per spec.
                         */}
                        <View style={styles.heroBadgeRow}>
                            <Badge
                                label={categoryLabel}
                                variant={categoryVariant}
                                style={{ marginRight: theme.spacing.xs }}
                            />
                            <Badge
                                label={getRideStatusLabel(ride, now)}
                                variant={isRideActive(ride, now) ? 'accent' : 'default'}
                            />
                        </View>
                        <Text style={[styles.title, { color: theme.colors.text.primary }]}>{ride.title}</Text>
                    </View>
                </View>

                {/*
                 * Timing Islands
                 * Layout depends on category:
                 *   Ride    → Meetup | Kickoff | RSVP Count
                 *   Social  → Meetup | End Time | RSVP Count (Kickoff removed entirely)
                 *
                 * We always render 3 islands to maintain consistent spacing.
                 */}
                <View style={styles.islandsRow}>
                    {/* Island 1: Meetup Time — always shown */}
                    <View style={[
                        styles.infoIslandSmall,
                        {
                            backgroundColor: theme.colors.background.elevated,
                            borderRadius: theme.radius.hero,
                            alignItems: 'center', // Centers children horizontally
                            justifyContent: 'center' // Centers children vertically
                        }
                    ]}>
                        <Ionicons name="enter-outline" size={24} color={theme.colors.primary.base} />

                        <Text style={[styles.islandValue, { color: theme.colors.text.primary, textAlign: 'center' }]}>
                            {/* Month/Day Row - Smaller font */}
                            <Text style={{ fontSize: theme.spacing.smd, lineHeight: 12 }}>
                                {format(new Date(ride.meetupTimeUtc), "MMM d")}{'\n'}
                            </Text>
                            {/* Time Row - Standard size */}
                            <Text style={{ fontSize: theme.spacing.md, fontWeight: 'bold' }}>
                                {format(new Date(ride.meetupTimeUtc), "h:mm a")}
                            </Text>
                        </Text>

                        <Text style={[styles.islandLabel, { color: theme.colors.text.muted, textAlign: 'center' }]}>
                            {t('ride.time.meetupLabel')}
                        </Text>
                    </View>

                    {/* Island 2: Kickoff (Ride) or End Time (Social) */}
                    {isSocial ? (
                        <View style={[styles.infoIslandSmall, { backgroundColor: theme.colors.background.elevated, borderRadius: theme.radius.hero, alignItems: 'center', justifyContent: 'center' }]}>
                            <Ionicons name="flag-outline" size={24} color={theme.colors.warning.base} />
                            <Text style={[styles.islandValue, { color: theme.colors.text.primary, textAlign: 'center' }]}>
                                <Text style={{ fontSize: theme.spacing.smd, lineHeight: 12 }}>
                                    {format(new Date(ride.endTimeUtc), "MMM d")}{'\n'}
                                </Text>
                                <Text style={{ fontSize: theme.spacing.md, fontWeight: 'bold' }}>
                                    {format(new Date(ride.endTimeUtc), 'h:mm a')}
                                </Text>
                            </Text>
                            <Text style={[styles.islandLabel, { color: theme.colors.text.muted, textAlign: 'center' }]}>{t('ride.time.endLabel')}</Text>
                        </View>
                    ) : (
                        <View style={[styles.infoIslandSmall, { backgroundColor: theme.colors.background.elevated, borderRadius: theme.radius.hero, alignItems: 'center', justifyContent: 'center' }]}>
                            <Ionicons name="exit-outline" size={24} color={theme.colors.gold.base} />
                            <Text style={[styles.islandValue, { color: theme.colors.text.primary, textAlign: 'center' }]}>
                                {ride.kickoffTimeUtc ? (
                                    <>
                                        <Text style={{ fontSize: theme.spacing.smd, lineHeight: 12 }}>
                                            {format(new Date(ride.kickoffTimeUtc), "MMM d")}{'\n'}
                                        </Text>
                                        <Text style={{ fontSize: theme.spacing.md, fontWeight: 'bold' }}>
                                            {format(new Date(ride.kickoffTimeUtc), 'h:mm a')}
                                        </Text>
                                    </>
                                ) : (
                                    <Text style={{ fontSize: theme.spacing.md, fontWeight: 'bold' }}>—</Text>
                                )}
                            </Text>
                            <Text style={[styles.islandLabel, { color: theme.colors.text.muted, textAlign: 'center' }]}>{t('ride.time.kickoffLabel')}</Text>
                        </View>
                    )}

                    {/* Island 3: RSVP Count — always shown */}
                    {/* For the mean time, we'll use a random number generator from 5-11 as our count. */}
                    <View style={[styles.infoIslandSmall, { backgroundColor: theme.colors.background.elevated, borderRadius: theme.radius.hero }]}>
                        <Ionicons name="people" size={24} color={theme.colors.secondary.base} />
                        <Text style={[styles.islandValue, { color: theme.colors.text.primary }]}>{Math.floor(Math.random() * (11 - 5 + 1)) + 5}</Text>
                        <Text style={[styles.islandLabel, { color: theme.colors.text.muted }]}>{t('ride.detail.riders')}</Text>
                    </View>
                </View>

                {/* Host Card */}
                <View style={styles.contentPadding}>
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => navigation.navigate('MemberProfile' as any, { userId: ride.host.id })}
                        style={[styles.hostCard, { backgroundColor: theme.colors.background.elevated, borderRadius: theme.radius.hero, padding: 16 }]}
                    >
                        <Avatar
                            imageUrl="https://thumbs.dreamstime.com/b/businessman-avatar-line-icon-vector-illustration-design-79327237.jpg?w=60"
                            displayName={ride.host.displayName}
                            size="md"
                        />
                        <View style={{ marginLeft: 16, flex: 1 }}>
                            <Text style={{ color: theme.colors.text.muted, fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 2 }}>
                                {t('ride.detail.organizer')}
                            </Text>
                            <Text style={{ color: theme.colors.text.primary, fontSize: 18, fontWeight: '700' }}>
                                {ride.host.displayName}
                            </Text>
                            {/* Ratings */}
                            {/* {ride.host?.averageRating != null && (
                                <RatingStars rating={ride.host.averageRating} size={14} style={{ marginTop: 4 }} />
                            )} */}
                        </View>
                        {/* Chat */}
                        {/* <TouchableOpacity style={[styles.messageIcon, { backgroundColor: theme.colors.background.card }]}>
                            <Ionicons name="chatbubble-ellipses" size={20} color={theme.colors.primary.base} />
                        </TouchableOpacity> */}
                    </TouchableOpacity>
                </View>

                {/* Tabs */}
                <View style={styles.tabsContainer}>
                    <TouchableOpacity
                        onPress={() => setActiveTab('details')}
                        style={[styles.tabItem, activeTab === 'details' && { borderBottomColor: theme.colors.primary.base, borderBottomWidth: 2 }]}
                    >
                        <Text style={[styles.tabText, { color: activeTab === 'details' ? theme.colors.text.primary : theme.colors.text.muted }]}>{t('ride.detail.detailsTab')}</Text>
                    </TouchableOpacity>
                    {/* <View style={styles.tabItem}>
                        <Text style={[styles.tabText, { color: theme.colors.text.muted, opacity: 0.5 }]}>
                            {t('ride.detail.chatTab')}
                        </Text>
                    </View>
                    <View style={styles.tabItem}>
                        <Text style={[styles.tabText, { color: theme.colors.text.muted, opacity: 0.5 }]}>
                            {t('ride.detail.mediaTab')}
                        </Text>
                    </View> */}
                </View>

                <View style={styles.contentPadding}>
                    {activeTab === 'details' && renderDetailsTab()}
                    {activeTab === 'chat' && renderChatTab()}
                    {activeTab === 'media' && renderMediaTab()}
                </View>
            </ScrollView>

            {/* Sticky Footer */}
            <View style={[
                styles.footer,
                {
                    backgroundColor: theme.colors.background.elevated,
                    borderTopColor: theme.colors.border.subtle,
                    paddingBottom: insets.bottom,
                }
            ]}>
                {(!isGuest && profile?.id === ride.host.id) ? (
                    /* HOST ACTIONS */
                    <View style={{ flexDirection: 'row', gap: 12 }}>
                        <SecondaryButton
                            title={t('ride.archive.button')}
                            onPress={handleArchive}
                            loading={archiveMutation.isPending}
                            style={{ flex: 1, borderColor: theme.colors.error.base }}
                        />
                        <PrimaryButton
                            title={t('ride.edit.button')}
                            onPress={handleEdit}
                            style={{ flex: 1 }}
                        />
                    </View>
                ) : isGuest ? (
                    /* GUEST ACTIONS */
                    <PrimaryButton
                        title={t('auth.loginToRsvp') || 'Login to RSVP'}
                        onPress={() => navigation.navigate('Login' as any, {
                            redirectRoute: 'RideDetail',
                            params: { rideId: ride.id }
                        })}
                        style={{ width: '100%' }}
                        disabled={ride.status !== 'Scheduled'} // Disable if not scheduled
                    />
                ) : (
                    /* RIDER ACTIONS */
                    ride.status === 'Scheduled' ? (
                        <View style={{ gap: 12 }}>
                            {ride.eventAck === 'Going' && (
                                <View style={{ flexDirection: 'row', gap: 12 }}>
                                    {(!ride.isCheckedIn &&
                                        isAfter(new Date(), new Date(ride.meetupTimeUtc)) &&
                                        !isAfter(new Date(), new Date(ride.endTimeUtc))) && (
                                            <CheckInButton
                                                checkedIn={false}
                                                onCheckIn={() => checkInMutation.mutate()}
                                                loading={checkInMutation.isPending}
                                                style={{ flex: 1 }}
                                            />
                                        )}
                                    <SecondaryButton
                                        title={t('ride.rsvp.unattend')}
                                        onPress={() => unrsvpMutation.mutate()}
                                        loading={unrsvpMutation.isPending}
                                        glow={true}
                                        style={{ flex: 1 }}
                                    />
                                </View>
                            )}

                            {ride.eventAck !== 'Going' && ride.eventAck !== 'None' ? (
                                <RsvpButtonGroup
                                    status={ride.eventAck}
                                    onRsvp={(status) => rsvpMutation.mutate(status)}
                                    loading={rsvpMutation.isPending}
                                    style={{ width: '100%' }}
                                />
                            ) : ride.eventAck === 'None' ? (
                                <RsvpButtonGroup
                                    status="None"
                                    onRsvp={(status) => rsvpMutation.mutate(status)}
                                    loading={rsvpMutation.isPending}
                                    style={{ width: '100%' }}
                                />
                            ) : null}

                            {ride.isCheckedIn && (
                                <View style={[styles.checkedInBadge, { backgroundColor: theme.colors.background.card, borderRadius: theme.radius.small }]}>
                                    <Ionicons name="checkmark-circle" size={20} color={theme.colors.primary.base} />
                                    <Text style={{ color: theme.colors.text.primary, fontWeight: '700', marginLeft: 8 }}>
                                        {t('ride.checkin.confirmed')}
                                    </Text>
                                </View>
                            )}
                        </View>
                    ) : (
                        /* Inactive / Completed / Cancelled - Show status message instead */
                        <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 8 }}>
                            <Text style={{ color: theme.colors.text.muted, fontWeight: '600' }}>
                                {t('ride.status.inactiveMessage', 'This event is no longer active for RSVPs.')}
                            </Text>
                        </View>
                    )
                )}
            </View>

            <ReportActionSheet
                visible={reportModalVisible}
                onClose={() => setReportModalVisible(false)}
                targetId={rideId}
                contentType={ReportContentType.Event}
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
        height: 380,
        width: '100%',
        padding: 16,
    },
    heroImageWrapper: {
        flex: 1,
        overflow: 'hidden',
        position: 'relative',
    },
    heroImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    heroGradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '60%',
    },
    heroContent: {
        position: 'absolute',
        bottom: 40,
        left: 32,
        right: 32,
    },
    /** Badge row in hero: Category badge + Status badge on same row */
    heroBadgeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        flexWrap: 'nowrap',
    },
    placeholderHero: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        textShadowColor: 'rgba(0, 0, 0, 0.5)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    islandsRow: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        justifyContent: 'space-between',
        marginTop: -30,
    },
    infoIslandSmall: {
        width: (width - 64) / 3,
        padding: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    islandValue: {
        fontSize: 16,
        fontWeight: '800',
        marginTop: 8,
    },
    islandLabel: {
        fontSize: 11,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginTop: 2,
        textAlign: 'center',
    },
    contentPadding: {
        paddingHorizontal: 16,
    },
    hostCard: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 24,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    messageIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabsContainer: {
        flexDirection: 'row',
        marginTop: 32,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.05)',
        paddingHorizontal: 16,
    },
    tabItem: {
        paddingVertical: 12,
        marginRight: 24,
    },
    tabText: {
        fontSize: 16,
        fontWeight: '700',
    },
    tabContent: {
        paddingVertical: 20,
    },
    island: {
        padding: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    islandTitle: {
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 12,
    },
    ruleItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    ruleText: {
        marginLeft: 10,
        fontSize: 14,
    },
    mapIsland: {
        padding: 0,
        overflow: 'hidden',
    },
    mapPlaceholder: {
        height: 150,
        alignItems: 'center',
        justifyContent: 'center',
    },
    mapInfo: {
        padding: 16,
    },
    mapAction: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        paddingBottom: Platform.OS === 'ios' ? 40 : 20,
        borderTopWidth: 1,
    },
    checkedInBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
});
