import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert, Platform, Dimensions, ActivityIndicator } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { rideEventService, rsvpService, reportService } from '@/services';
import { Avatar, Badge, PrimaryButton, RsvpButtonGroup, CheckInButton, DiscussionEntryItem, ReportModal, RatingStars } from '@/components';
import { Ionicons } from '@expo/vector-icons';
import { format, isAfter } from 'date-fns';
import { LinearGradient } from 'expo-linear-gradient';
import { profileService } from '@/services/profileService';
import { SecondaryButton } from '@/components/SecondaryButton';

type RideDetailScreenRouteProp = RouteProp<{ params: { rideId: string } }, 'params'>;

const { width } = Dimensions.get('window');

export const RideEventDetailScreen: React.FC = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const route = useRoute<RideDetailScreenRouteProp>();
    const navigation = useNavigation();
    const queryClient = useQueryClient();
    const { rideId } = route.params;

    const [activeTab, setActiveTab] = useState<'details' | 'chat' | 'media'>('details');
    const [reportModalVisible, setReportModalVisible] = useState(false);

    // Queries
    const { data: ride, isLoading } = useQuery({
        queryKey: ['ride', rideId],
        queryFn: () => rideEventService.getRideEventById(rideId),
    });

    const { data: profile } = useQuery({
        queryKey: ['myProfile'],
        queryFn: profileService.getMyProfile,
    });

    // Mutations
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

    const reportMutation = useMutation({
        mutationFn: ({ category, description }: { category: string, description: string }) =>
            reportService.submitReport({ targetType: 'RIDE', targetId: rideId, category, description }),
        onSuccess: () => {
            setReportModalVisible(false);
            Alert.alert(t('common.success'), t('report.success'));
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

    if (isLoading || !ride) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background.base }]}>
                <ActivityIndicator color={theme.colors.primary.base} />
            </View>
        );
    }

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
        const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
        const latLng = `${ride.meetupLat},${ride.meetupLng}`;
        const label = ride.title;
        const url = Platform.select({
            ios: `${scheme}${label}@${latLng}`,
            android: `${scheme}${latLng}(${label})`
        });
        // Linking.openURL(url!);
    };

    const renderDetailsTab = () => (
        <View style={styles.tabContent}>
            {/* Description Island */}
            <View style={[styles.island, { backgroundColor: theme.colors.background.elevated, borderRadius: theme.radius.hero }]}>
                <Text style={[styles.islandTitle, { color: theme.colors.text.primary }]}>{t('ride.detail.about')}</Text>
                <Text style={{ color: theme.colors.text.secondary, lineHeight: 22, fontSize: 15 }}>
                    {ride.description}
                </Text>
            </View>

            {/* Rules Island */}
            <View style={[styles.island, { backgroundColor: theme.colors.background.elevated, borderRadius: theme.radius.hero }]}>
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
            </View>

            {/* Map Preview Island */}
            <TouchableOpacity
                activeOpacity={0.9}
                onPress={handleOpenMap}
                style={[styles.island, styles.mapIsland, { backgroundColor: theme.colors.background.elevated, borderRadius: theme.radius.hero }]}
            >
                <View style={[styles.mapPlaceholder, { backgroundColor: theme.colors.background.card }]}>
                    <Ionicons name="map" size={40} color={theme.colors.text.muted} />
                    <Text style={{ color: theme.colors.text.muted, marginTop: 8 }}>{t('ride.detail.mapUnavailable')}</Text>
                </View>
                <View style={styles.mapInfo}>
                    <Text style={{ color: theme.colors.text.primary, fontWeight: '700', fontSize: 16 }}>{ride.meetupLocationName}</Text>
                    <Text style={{ color: theme.colors.text.secondary, fontSize: 14 }}>{ride.meetupCity}, {ride.meetupState}</Text>
                    <View style={styles.mapAction}>
                        <Text style={{ color: theme.colors.primary.base, fontWeight: '600' }}>{t('ride.detail.getDirections')}</Text>
                        <Ionicons name="arrow-forward" size={16} color={theme.colors.primary.base} />
                    </View>
                </View>
            </TouchableOpacity>

            <TouchableOpacity
                style={{ alignSelf: 'center', paddingVertical: 24 }}
                onPress={() => setReportModalVisible(true)}
            >
                <Text style={{ color: theme.colors.text.muted, textDecorationLine: 'underline' }}>
                    {t('report.title')}
                </Text>
            </TouchableOpacity>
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
            <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
                {/* Hero Section */}
                <View style={styles.heroContainer}>
                    <View style={[styles.heroImageWrapper, { borderRadius: theme.radius.hero }]}>
                        {ride.coverImageUrl ? (
                            <Image source={{ uri: ride.coverImageUrl }} style={styles.heroImage} />
                        ) : (
                            <View style={[styles.placeholderHero, { backgroundColor: theme.colors.background.elevated }]}>
                                <Ionicons name="bicycle" size={64} color={theme.colors.text.muted} />
                            </View>
                        )}
                        <LinearGradient
                            colors={['transparent', 'rgba(14, 14, 17, 0.95)']}
                            style={styles.heroGradient}
                        />
                    </View>
                    <View style={styles.heroContent}>
                        <Badge
                            label={ride.status}
                            variant={ride.status === 'IN_PROGRESS' ? 'accent' : 'default'}
                            style={{ alignSelf: 'flex-start', marginBottom: 12 }}
                        />
                        <Text style={[styles.title, { color: theme.colors.text.primary }]}>{ride.title}</Text>
                    </View>
                </View>

                {/* Information Islands (Horizontal Scroll or Fixed?) - Specification says and depicts islands */}
                <View style={styles.islandsRow}>
                    <View style={[styles.infoIslandSmall, { backgroundColor: theme.colors.background.elevated, borderRadius: theme.radius.hero }]}>
                        <Ionicons name="enter-outline" size={24} color={theme.colors.primary.base} />
                        <Text style={[styles.islandValue, { color: theme.colors.text.primary }]}>
                            {format(new Date(ride.meetupTimeUtc), 'h:mm a')}
                        </Text>
                        <Text style={[styles.islandLabel, { color: theme.colors.text.muted }]}>{t('ride.time.meetupLabel')}</Text>
                    </View>

                    <View style={[styles.infoIslandSmall, { backgroundColor: theme.colors.background.elevated, borderRadius: theme.radius.hero }]}>
                        <Ionicons name="exit-outline" size={24} color={theme.colors.gold.base} />
                        <Text style={[styles.islandValue, { color: theme.colors.text.primary }]}>{format(new Date(ride.kickoffTimeUtc), 'h:mm a')}</Text>
                        <Text style={[styles.islandLabel, { color: theme.colors.text.muted }]}>{t('ride.time.kickoffLabel')}</Text>
                    </View>

                    <View style={[styles.infoIslandSmall, { backgroundColor: theme.colors.background.elevated, borderRadius: theme.radius.hero }]}>
                        <Ionicons name="people" size={24} color={theme.colors.secondary.base} />
                        <Text style={[styles.islandValue, { color: theme.colors.text.primary }]}>{ride.rsvpCount ?? 0}</Text>
                        <Text style={[styles.islandLabel, { color: theme.colors.text.muted }]}>{t('ride.detail.riders')}</Text>
                    </View>
                </View>

                {/* Host Card Refinement */}
                <View style={styles.contentPadding}>
                    <View style={[styles.hostCard, { backgroundColor: theme.colors.background.elevated, borderRadius: theme.radius.hero, padding: 16 }]}>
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
                            {ride.host?.averageRating != null && (
                                <RatingStars rating={ride.host.averageRating} size={14} style={{ marginTop: 4 }} />
                            )}
                        </View>
                        <TouchableOpacity style={[styles.messageIcon, { backgroundColor: theme.colors.background.card }]}>
                            <Ionicons name="chatbubble-ellipses" size={20} color={theme.colors.primary.base} />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Tabs Navigation */}
                <View style={styles.tabsContainer}>
                    <TouchableOpacity
                        onPress={() => setActiveTab('details')}
                        style={[styles.tabItem, activeTab === 'details' && { borderBottomColor: theme.colors.primary.base, borderBottomWidth: 2 }]}
                    >
                        <Text style={[styles.tabText, { color: activeTab === 'details' ? theme.colors.text.primary : theme.colors.text.muted }]}>{t('ride.detail.detailsTab')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setActiveTab('chat')}
                        style={[styles.tabItem, activeTab === 'chat' && { borderBottomColor: theme.colors.primary.base, borderBottomWidth: 2 }]}
                    >
                        <Text style={[styles.tabText, { color: activeTab === 'chat' ? theme.colors.text.primary : theme.colors.text.muted }]}>{t('ride.detail.chatTab')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setActiveTab('media')}
                        style={[styles.tabItem, activeTab === 'media' && { borderBottomColor: theme.colors.primary.base, borderBottomWidth: 2 }]}
                    >
                        <Text style={[styles.tabText, { color: activeTab === 'media' ? theme.colors.text.primary : theme.colors.text.muted }]}>{t('ride.detail.mediaTab')}</Text>
                    </TouchableOpacity>
                </View>

                {/* Active Tab Content */}
                <View style={styles.contentPadding}>
                    {activeTab === 'details' && renderDetailsTab()}
                    {activeTab === 'chat' && renderChatTab()}
                    {activeTab === 'media' && renderMediaTab()}
                </View>

            </ScrollView>

            {/* Sticky Footer with Neon Glow - Conditional Rendering */}
            <View style={[
                styles.footer,
                {
                    backgroundColor: theme.colors.background.elevated,
                    borderTopColor: theme.colors.border.subtle,
                }
            ]}>
                {profile?.id === ride.host.id ? (
                    /* HOST ACTIONS: Edit and Archive */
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
                        // Native PrimaryButton already has neon green glow enabled by default
                        />
                    </View>
                ) : (
                    /* RIDER ACTIONS: RSVP, Unattend, Check-In */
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
        marginTop: -30, // Hover over hero partially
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
    }
});
