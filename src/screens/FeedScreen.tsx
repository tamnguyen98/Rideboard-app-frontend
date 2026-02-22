import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator, AppState, AppStateStatus } from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { useFeedLocation } from '@/hooks';
import { RideEventCard, SectionHeader } from '@/components';
import { rideEventService } from '@/services';
import { useQuery } from '@tanstack/react-query';
import { RideEventDto } from '@/types/dtos';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useNavigation } from '@react-navigation/native';
import { isAfter, isBefore, addMinutes, subMinutes, startOfTomorrow, parseISO } from 'date-fns';

export const FeedScreen: React.FC = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const { resolvedLocation, isLoading: locationLoading, error: locationError, refreshLocation } = useFeedLocation();
    const navigation = useNavigation();
    const appState = useRef(AppState.currentState);

    // Fetch rides based on resolved city/state
    const {
        data: rides,
        isLoading: ridesLoading,
        error: ridesError,
        refetch
    } = useQuery({
        queryKey: ['rides', resolvedLocation?.city, resolvedLocation?.state],
        queryFn: () => {
            if (!resolvedLocation) return Promise.resolve([]);
            return rideEventService.getRideEvents(resolvedLocation.city, resolvedLocation.state);
        },
        enabled: !!resolvedLocation,
    });

    // AppState listener for auto-refresh
    useEffect(() => {
        const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
            if (
                appState.current.match(/inactive|background/) &&
                nextAppState === 'active'
            ) {
                console.log('App has come to the foreground, refreshing feed...');
                refetch();
            }
            appState.current = nextAppState;
        });

        return () => {
            subscription.remove();
        };
    }, [refetch]);

    const { happeningNow, upcoming } = useMemo(() => {
        if (!rides) return { happeningNow: [], upcoming: [] };

        const now = new Date();
        const winStart = subMinutes(now, 10); // Your 10-minute "buffer"
        const tomorrowStart = startOfTomorrow();

        const happening: RideEventDto[] = [];
        const future: RideEventDto[] = [];

        rides.forEach(ride => {
            /**
             * RIDE CATEGORIZATION TRUTH TABLE
             * ---------------------------------------------------------------------------
             * Scenario             | isActive | isToday | Result (Bucket) | Logic
             * ---------------------|----------|---------|-----------------|-------------
             * Past (Ended >10m ago)| False    | False   | Hidden          | Over & outside buffer
             * Active (In Progress) | TRUE     | False   | HAPPENING NOW   | Keeps Feb record visible
             * Starting Soon (<10m) | False    | TRUE    | HAPPENING NOW   | Within winStart buffer
             * Later Today          | False    | TRUE    | HAPPENING NOW   | Before tomorrowStart
             * Future (Tomorrow+)   | False    | False   | UPCOMING        | March record logic
             * ---------------------------------------------------------------------------
             * isActive: meetup < now < end
             * isToday:  (now - 10m) < meetup < midnight
             */
            const meetup = parseISO(ride.meetupTimeUtc);
            const end = parseISO(ride.endTimeUtc);

            // 1. Is it "Active"? (Started in the past, but hasn't ended yet)
            const isActive = isBefore(meetup, now) && isAfter(end, now);

            // 2. Is it "Starting Soon/Today"? (Meetup is between 10m ago and midnight)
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
        refreshLocation();
        refetch();
    }, [refreshLocation, refetch]);

    const isLoading = locationLoading || ridesLoading;

    const renderHeader = () => (
        <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: theme.colors.text.muted }]}>
                {t('feed.locationPretext')}
            </Text>
            <Text style={[styles.locationText, { color: theme.colors.primary.base }]}>
                {resolvedLocation
                    ? `${resolvedLocation.city}, ${resolvedLocation.state}`
                    : locationLoading ? t('feed.statusLocating') : t('feed.statusUnknown')}
            </Text>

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
                        snapToInterval={320} // Card width + margin
                    />
                </View>
            )}

            {upcoming.length > 0 && <SectionHeader title={t('feed.upcoming')} />}
        </View>
    );

    const renderEmpty = () => {
        if (isLoading) return null;
        if (locationError) {
            return (
                <View style={styles.centerContainer}>
                    <Text style={{ color: theme.colors.error.base, textAlign: 'center', marginBottom: 16 }}>
                        {locationError}
                    </Text>
                    <PrimaryButton title={t('feed.retryLocation')} onPress={refreshLocation} />
                </View>
            );
        }
        if (happeningNow.length === 0 && upcoming.length === 0) {
            return (
                <View style={styles.centerContainer}>
                    <Text style={{ color: theme.colors.text.muted, textAlign: 'center' }}>
                        {t('feed.noRidesFound')}
                    </Text>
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

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background.base }]}>
            <FlatList
                data={upcoming}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <RideEventCard
                        ride={item}
                        onPress={() => navigation.navigate('RideDetail', { rideId: item.id })}
                    />
                )}
                ListHeaderComponent={renderHeader}
                ListEmptyComponent={renderEmpty}
                contentContainerStyle={[
                    styles.listContent,
                    rides && rides.length === 0 ? { flex: 1 } : {}
                ]}
                refreshControl={
                    <RefreshControl
                        refreshing={isLoading}
                        onRefresh={onRefresh}
                        tintColor={theme.colors.primary.base}
                        colors={[theme.colors.primary.base]}
                    />
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    listContent: {
        padding: 16,
        paddingBottom: 100,
    },
    header: {
        marginBottom: 8,
        marginTop: 40,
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
        // marginHorizontal: -16, // Bleed to edges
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
    }
});
