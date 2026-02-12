import React, { useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { useLocation } from '@/hooks/useLocation';
import { RideEventCard } from '@/components/RideEventCard';
import { rideEventService } from '@/services';
import { useQuery } from '@tanstack/react-query';
import { RideEventDto } from '@/types/dtos';
import { useNavigation } from '@react-navigation/native';
import { PrimaryButton } from '@/components/PrimaryButton';

export const FeedScreen: React.FC = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const { location, loading: locationLoading, error: locationError, refreshLocation } = useLocation();
    const navigation = useNavigation();

    // Fetch rides based on location
    const {
        data: rides,
        isLoading: ridesLoading,
        error: ridesError,
        refetch
    } = useQuery({
        queryKey: ['rides', location?.latitude, location?.longitude],
        queryFn: () => {
            if (!location) return Promise.resolve([]);
            return rideEventService.getRideEvents(location.latitude, location.longitude);
        },
        enabled: !!location,
    });

    const onRefresh = useCallback(() => {
        refreshLocation();
        refetch();
    }, [refreshLocation, refetch]);

    const isLoading = locationLoading || ridesLoading;

    const renderHeader = () => (
        <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: theme.colors.text.muted }]}>
                Rides near
            </Text>
            <Text style={[styles.locationText, { color: theme.colors.primary.base }]}>
                {location?.city && location?.region
                    ? `${location.city}, ${location.region}`
                    : locationLoading ? 'Locating...' : 'Unknown Location'}
            </Text>
        </View>
    );

    const renderEmpty = () => {
        if (isLoading) return null; // Handled by main loader
        if (locationError) {
            return (
                <View style={styles.centerContainer}>
                    <Text style={{ color: theme.colors.error.base, textAlign: 'center', marginBottom: 16 }}>
                        {locationError}
                    </Text>
                    <PrimaryButton title="Retry Location" onPress={refreshLocation} />
                </View>
            );
        }
        return (
            <View style={styles.centerContainer}>
                <Text style={{ color: theme.colors.text.muted, textAlign: 'center' }}>
                    No rides found nearby. Be the first to create one!
                </Text>
            </View>
        );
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
                data={rides}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <RideEventCard
                        ride={item}
                        onPress={() => {
                            // Navigate to detail
                            // navigation.navigate('RideDetail', { rideId: item.id });
                            console.log('Navigate to ride', item.id);
                        }}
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
        paddingBottom: 100, // Space for bottom tab bar if needed
    },
    header: {
        marginBottom: 24,
        marginTop: 40, // Safe area top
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
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    }
});
