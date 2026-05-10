import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    RefreshControl,
    ActivityIndicator,
    AppState,
    AppStateStatus,
    TouchableOpacity,
    Platform,
    useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { useFeedLocation } from '@/hooks';
import { GuestWarningBanner, BetaWarningBanner, RideEventCard, SectionHeader } from '@/components';
import { rideEventService } from '@/services';
import { useQuery } from '@tanstack/react-query';
import { RideEventDto, EventCategory } from '@/types/dtos';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useNavigation } from '@react-navigation/native';
import { isAfter, isBefore, subMinutes, startOfTomorrow, parseISO } from 'date-fns';
import { isRideActive } from '@/utils/eventUtils';

// ── Category Filter ─────────────────────────────────────────────────────────

/** Null = "All" (no filter applied) */
type CategoryFilter = EventCategory | null;

const FILTER_ALL = null;

// ── Component ───────────────────────────────────────────────────────────────

export const FeedScreen: React.FC = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const { resolvedLocation, isLoading: locationLoading, error: locationError, refreshLocation } = useFeedLocation();
    const navigation = useNavigation();
    const appState = useRef(AppState.currentState);

    /**
     * Category filter state.
     * - null  → "All" (default, no query param sent)
     * - 0     → Ride only
     * - 1     → Social only
     *
     * Mutual exclusivity: only one may be active at a time.
     */
    const [activeFilter, setActiveFilter] = useState<CategoryFilter>(FILTER_ALL);
    const [isGlobalMode, setIsGlobalMode] = useState(true);
    
    // Web Layout Constraint
    const { width } = useWindowDimensions();
    const isDesktop = width >= 768;

    // ── Data Fetching ─────────────────────────────────────────────────────────
    const {
        data: rides,
        isLoading: ridesLoading,
        error: ridesError,
        refetch,
    } = useQuery({
        queryKey: ['rides', isGlobalMode ? 'global' : resolvedLocation?.city, isGlobalMode ? 'global' : resolvedLocation?.state, activeFilter],
        queryFn: () => {
            if (!resolvedLocation && !isGlobalMode) return Promise.resolve([]);
            return rideEventService.getRideEvents({
                city: isGlobalMode ? undefined : resolvedLocation?.city,
                state: isGlobalMode ? undefined : resolvedLocation?.state,
                // Only include category if not "All"
                category: activeFilter !== null ? activeFilter : undefined,
            });
        },
        enabled: isGlobalMode || !!resolvedLocation,
    });

    // AppState listener for auto-refresh
    useEffect(() => {
        const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
            if (
                appState.current.match(/inactive|background/) &&
                nextAppState === 'active'
            ) {
                refetch();
            }
            appState.current = nextAppState;
        });
        return () => subscription.remove();
    }, [refetch]);

    // ── Categorization ────────────────────────────────────────────────────────
    const { happeningNow, upcoming } = useMemo(() => {
        if (!rides) return { happeningNow: [], upcoming: [] };

        const now = new Date();
        const winStart = subMinutes(now, 10);
        const tomorrowStart = startOfTomorrow();

        const happening: RideEventDto[] = [];
        const future: RideEventDto[] = [];

        rides.forEach(ride => {
            const meetup = parseISO(ride.meetupTimeUtc);
            const end = parseISO(ride.endTimeUtc);

            const isActive = isRideActive(ride, now);
            const isToday = isAfter(meetup, winStart) && isBefore(meetup, tomorrowStart);

            if (isActive || isToday) {
                happening.push(ride);
            } else if (isAfter(meetup, tomorrowStart)) {
                future.push(ride);
            }
        });

        return { happeningNow: happening, upcoming: future };
    }, [rides]);

    const onRefresh = useCallback(() => {
        setIsGlobalMode(true);
        refreshLocation();
        refetch();
    }, [refreshLocation, refetch]);

    const isLoading = locationLoading || ridesLoading;

    // ── Chip Selection ────────────────────────────────────────────────────────
    /**
     * Selecting a chip:
     * - Replaces the previous selection.
     * - Triggers a feed refetch via queryKey change.
     * - Default is "All" (null).
     */
    const handleFilterPress = (filter: CategoryFilter) => {
        setActiveFilter(filter);
    };

    // ── Render ────────────────────────────────────────────────────────────────
    const renderHeader = () => (
        <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: theme.colors.text.muted }]}>
                {t('feed.locationPretext')}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={[styles.locationText, { color: theme.colors.primary.base }]}>
                    {isGlobalMode ? t('feed.globalTitle', 'Global Events') : resolvedLocation
                        ? `${resolvedLocation.city}, ${resolvedLocation.state}`
                        : locationLoading ? t('feed.statusLocating') : t('feed.statusUnknown')}
                </Text>
                <TouchableOpacity onPress={() => setIsGlobalMode(!isGlobalMode)} style={{ marginBottom: 12 }}>
                    <Text style={{ color: theme.colors.secondary.base, fontWeight: 'bold' }}>
                        {isGlobalMode ? t('feed.viewLocal', 'View Near Me') : t('feed.viewGlobal', 'View Global')}
                    </Text>
                </TouchableOpacity>
            </View>

            {happeningNow.length > 0 && (
                <View style={styles.carouselSection}>
                    <SectionHeader title={t('feed.happeningNow')} />
                    <FlatList
                        horizontal
                        data={happeningNow}
                        keyExtractor={(item) => `happening-${item.id}`}
                        renderItem={({ item }) => (
                            <RideEventCard
                                ride={item}
                                style={styles.carouselCard}
                                hideDetails={true}
                                onPress={() => navigation.navigate('RideDetail', { rideId: item.id })}
                            />
                        )}
                        showsHorizontalScrollIndicator={false}
                        snapToAlignment="start"
                        decelerationRate="fast"
                        snapToInterval={320}
                    />
                </View>
            )}

            {upcoming.length > 0 && <SectionHeader title={t('feed.upcoming')} />}
        </View>
    );

    const renderEmpty = () => {
        if (isLoading) return null;
        if (locationError && !isGlobalMode) {
            return (
                <View style={styles.centerContainer}>
                    <Text style={{ color: theme.colors.error.base, textAlign: 'center', marginBottom: 16 }}>
                        {locationError}
                    </Text>
                    <PrimaryButton title={t('feed.retryLocation')} onPress={refreshLocation} style={{ minWidth: 200, marginBottom: 16 }} />
                    <TouchableOpacity onPress={() => setIsGlobalMode(true)}>
                        <Text style={{ color: theme.colors.primary.base, fontWeight: '600' }}>
                            {t('feed.viewGlobal', 'View Global')}
                        </Text>
                    </TouchableOpacity>
                </View>
            );
        }
        if (happeningNow.length === 0 && upcoming.length === 0) {
            return (
                <View style={styles.centerContainer}>
                    <Text style={{ color: theme.colors.text.muted, textAlign: 'center', marginBottom: 16 }}>
                        {isGlobalMode ? 'No rides are happening anywhere right now.' : t('feed.noRidesFound')}
                    </Text>
                    <PrimaryButton 
                        title={t('navigation.createRide', 'Create Ride Event')}
                        onPress={() => navigation.navigate('CreateRide' as never)}
                        style={{ alignSelf: 'center', minWidth: 200, marginBottom: 12 }}
                    />
                    <TouchableOpacity onPress={() => setIsGlobalMode(!isGlobalMode)}>
                        <Text style={{ color: theme.colors.primary.base, fontWeight: '600' }}>
                            {isGlobalMode ? t('feed.viewLocal', 'View Near Me') : t('feed.viewGlobal', 'View Global')}
                        </Text>
                    </TouchableOpacity>
                </View>
            );
        }
        return null;
    };

    if (isLoading && !rides) {
        return (
            <View style={[styles.container, { backgroundColor: theme.colors.background.base, justifyContent: 'center' }]}>
                <ActivityIndicator size="large" color={theme.colors.primary.base} />
            </View>
        );
    }

    /**
     * Floating chip group sits above the bottom nav bar.
     * Bottom offset = bottom safe area inset + bottom nav bar height (~49px) + spacing.
     * This is overlay UI — NOT part of the ScrollView.
     */
    const chipGroupBottom = 16;

    return (
        <View style={{ flex: 1, backgroundColor: theme.colors.background.base }}>
            <View style={[styles.container, { backgroundColor: theme.colors.background.base }, isDesktop && { maxWidth: 800, alignSelf: 'center', width: '100%' }]}>
                <GuestWarningBanner />
                <BetaWarningBanner />

                <FlatList
                    data={upcoming}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <RideEventCard
                            ride={item}
                            onPress={() => navigation.navigate('RideDetail', { rideId: item.id })} />
                    )}
                    ListHeaderComponent={renderHeader}
                    ListEmptyComponent={renderEmpty}
                    contentContainerStyle={[
                        styles.listContent,
                        // Extra bottom padding to prevent content hiding behind the floating chips
                        { paddingBottom: chipGroupBottom + 60 },
                        rides && rides.length === 0 ? { flex: 1 } : {},
                    ]}
                    refreshControl={<RefreshControl
                        refreshing={isLoading}
                        onRefresh={onRefresh}
                        tintColor={theme.colors.primary.base}
                        colors={[theme.colors.primary.base]} />} />

                {/*
     * ── Floating Category Chip Group ───────────────────────────────
     * Position: absolute, above bottom navigation bar.
     * Respects safeAreaInsets + bottom nav height + spacing.
     * Overlay UI — not part of ScrollView content.
     * Selection: mutually exclusive, only one chip active at a time.
     */}
                <View
                    style={[
                        styles.chipGroupWrapper,
                        {
                            bottom: chipGroupBottom,
                            backgroundColor: theme.colors.background.elevated,
                            borderColor: theme.colors.border.subtle,
                        },
                    ]}
                >
                    {/* "All" chip */}
                    <TouchableOpacity
                        style={[
                            styles.chip,
                            activeFilter === FILTER_ALL && {
                                backgroundColor: theme.colors.primary.base,
                            },
                        ]}
                        onPress={() => handleFilterPress(FILTER_ALL)}
                        activeOpacity={0.8}
                    >
                        <Text style={[
                            styles.chipText,
                            {
                                color: activeFilter === FILTER_ALL
                                    ? theme.colors.primary.textOn
                                    : theme.colors.text.muted,
                            },
                        ]}>
                            {t('feed.filterAll')}
                        </Text>
                    </TouchableOpacity>

                    <View style={[styles.chipDivider, { backgroundColor: theme.colors.border.subtle }]} />

                    {/* "Rides" chip */}
                    <TouchableOpacity
                        style={[
                            styles.chip,
                            activeFilter === EventCategory.Ride && {
                                backgroundColor: theme.colors.secondary.tint,
                            },
                        ]}
                        onPress={() => handleFilterPress(EventCategory.Ride)}
                        activeOpacity={0.8}
                    >
                        <Text style={[
                            styles.chipText,
                            {
                                color: activeFilter === EventCategory.Ride
                                    ? theme.colors.secondary.base
                                    : theme.colors.text.muted,
                            },
                        ]}>
                            {t('feed.filterRides')}
                        </Text>
                    </TouchableOpacity>

                    <View style={[styles.chipDivider, { backgroundColor: theme.colors.border.subtle }]} />

                    {/* "Social" chip */}
                    <TouchableOpacity
                        style={[
                            styles.chip,
                            activeFilter === EventCategory.Social && {
                                backgroundColor: theme.colors.orange.tint,
                            },
                        ]}
                        onPress={() => handleFilterPress(EventCategory.Social)}
                        activeOpacity={0.8}
                    >
                        <Text style={[
                            styles.chipText,
                            {
                                color: activeFilter === EventCategory.Social
                                    ? theme.colors.orange.base
                                    : theme.colors.text.muted,
                            },
                        ]}>
                            {t('feed.filterSocial')}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    listContent: {
        padding: 16,
    },
    header: {
        marginBottom: 8,
    },
    headerTitle: {
        fontSize: 14,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    locationText: {
        fontSize: 28,
        fontWeight: '800',
        marginTop: 4,
        marginBottom: 16,
    },
    carouselSection: {
        marginBottom: 24,
    },
    carouselCard: {
        width: 300,
        marginHorizontal: 16,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    /**
     * Floating chip group container.
     * - position: absolute so it floats above content.
     * - alignSelf: center to horizontally center.
     * - Does NOT nest inside FlatList (prevents nested scroll / layout issues).
     */
    chipGroupWrapper: {
        position: 'absolute',
        alignSelf: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 999,
        borderWidth: 1,
        paddingHorizontal: 4,
        paddingVertical: 4,
        // Elevation for Android
        elevation: 8,
        // Shadow for iOS
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 999,
        minWidth: 64,
        alignItems: 'center',
    },
    chipText: {
        fontSize: 13,
        fontWeight: '600',
        letterSpacing: 0.3,
    },
    chipDivider: {
        width: 1,
        height: 16,
        marginHorizontal: 2,
    },
});
