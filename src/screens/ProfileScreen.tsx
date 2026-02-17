import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { profileService, auth } from '@/services';
import { useQuery } from '@tanstack/react-query';
import { Avatar } from '@/components/Avatar';
import { RideEventCard } from '@/components/RideEventCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { SecondaryButton } from '@/components/SecondaryButton';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { RideEventDto } from '@/types/dtos';

export const ProfileScreen: React.FC = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const navigation = useNavigation();
    const [activeTab, setActiveTab] = useState<'HOSTED' | 'ATTENDED'>('HOSTED');

    const { data: profile, isLoading: isProfileLoading, refetch: refetchProfile } = useQuery({
        queryKey: ['myProfile'],
        queryFn: profileService.getMyProfile,
    });

    const { data: hostedRides, isLoading: isHostedLoading, refetch: refetchHosted } = useQuery({
        queryKey: ['hostedRides', profile?.userId],
        queryFn: () => profileService.getHostedRides(profile!.userId),
        enabled: !!profile?.userId && activeTab === 'HOSTED',
    });

    const { data: attendedRides, isLoading: isAttendedLoading, refetch: refetchAttended } = useQuery({
        queryKey: ['attendedRides', profile?.userId],
        queryFn: () => profileService.getAttendedRides(profile!.userId),
        enabled: !!profile?.userId && activeTab === 'ATTENDED',
    });

    const onRefresh = () => {
        refetchProfile();
        if (activeTab === 'HOSTED') refetchHosted();
        else refetchAttended();
    };

    const handleLogout = async () => {
        try {
            await auth.signOut();
        } catch (error) {
            console.error('Logout failed', error);
        }
    };

    const renderRideItem = ({ item }: { item: RideEventDto }) => (
        <RideEventCard
            ride={item}
            onPress={() => {
                // Navigation logic would go here.
                // Since Profile is a Tab, we might need a stack inside Profile to go to details,
                // OR navigate to FeedStack > RideDetail if desired (but that switches tabs).
                // Ideally Profile should have its own stack.
                console.log('Navigate to ride', item.id);
            }}
        />
    );

    const isLoading = isProfileLoading || (activeTab === 'HOSTED' ? isHostedLoading : isAttendedLoading);
    const rides = activeTab === 'HOSTED' ? hostedRides : attendedRides;

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background.base }]}>
            <View style={[styles.header, { backgroundColor: theme.colors.background.elevated }]}>
                <View style={styles.profileInfo}>
                    <Avatar
                        imageUrl={profile?.avatarUrl}
                        displayName={profile?.displayName || 'User'}
                        size="lg"
                    />
                    <View style={{ marginLeft: theme.spacing.md }}>
                        <Text style={{ color: theme.colors.text.primary, fontSize: 20, fontWeight: 'bold' }}>
                            {profile?.displayName || 'Loading...'}
                        </Text>
                        <Text style={{ color: theme.colors.text.secondary }}>
                            Reputation Score: {profile?.reputationScore || 0}
                        </Text>
                    </View>
                </View>

                <TouchableOpacity onPress={handleLogout} style={{ padding: 8 }}>
                    <Ionicons name="log-out-outline" size={24} color={theme.colors.text.muted} />
                </TouchableOpacity>
            </View>

            {/* Tabs */}
            <View style={[styles.tabContainer, { borderBottomColor: theme.colors.border.subtle }]}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'HOSTED' && { borderBottomColor: theme.colors.primary.base }]}
                    onPress={() => setActiveTab('HOSTED')}
                >
                    <Text style={{
                        color: activeTab === 'HOSTED' ? theme.colors.primary.base : theme.colors.text.muted,
                        fontWeight: activeTab === 'HOSTED' ? 'bold' : 'normal'
                    }}>
                        Hosted Rides
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'ATTENDED' && { borderBottomColor: theme.colors.primary.base }]}
                    onPress={() => setActiveTab('ATTENDED')}
                >
                    <Text style={{
                        color: activeTab === 'ATTENDED' ? theme.colors.primary.base : theme.colors.text.muted,
                        fontWeight: activeTab === 'ATTENDED' ? 'bold' : 'normal'
                    }}>
                        Ride History
                    </Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={rides || []}
                keyExtractor={(item) => item.id}
                renderItem={renderRideItem}
                contentContainerStyle={{ padding: 16 }}
                refreshControl={
                    <RefreshControl refreshing={isLoading} onRefresh={onRefresh} tintColor={theme.colors.primary.base} />
                }
                ListEmptyComponent={
                    !isLoading ? (
                        <Text style={{ color: theme.colors.text.muted, textAlign: 'center', marginTop: 40 }}>
                            {activeTab === 'HOSTED' ? "You haven't hosted any rides yet." : "You haven't attended any rides yet."}
                        </Text>
                    ) : null
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        padding: 20,
        paddingTop: 60, // Safe area
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    profileInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    tabContainer: {
        flexDirection: 'row',
        borderBottomWidth: 1,
    },
    tab: {
        flex: 1,
        paddingVertical: 16,
        alignItems: 'center',
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    }
});
