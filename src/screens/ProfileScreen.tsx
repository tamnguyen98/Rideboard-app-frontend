import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView, RefreshControl, Modal, SafeAreaView, useWindowDimensions } from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { profileService, auth } from '@/services';
import { useQuery } from '@tanstack/react-query';
import { Avatar } from '@/components/Avatar';
import { RideEventCard } from '@/components/RideEventCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { SecondaryButton } from '@/components/SecondaryButton';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { RideEventDto } from '@/types/dtos';
import { RatingStars, EditProfileForm, UnavailableView } from '@/components';
import { onAuthStateChanged, User } from 'firebase/auth';
import { LoginScreen } from './LoginScreen';
import { ActivityIndicator } from 'react-native';

export const ProfileScreen: React.FC = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const userIdParam = route.params?.userId; // Optional userId from navigation
    const [activeTab, setActiveTab] = useState<'HOSTED' | 'ATTENDED'>('HOSTED');
    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const [currentUser, setCurrentUser] = useState<User | null>(auth.currentUser);
    
    const { width: windowWidth } = useWindowDimensions();
    const isDesktop = windowWidth >= 768;

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user: User | null) => {
            setCurrentUser(user);
        });
        return unsubscribe;
    }, []);

    const isGuest = !currentUser;

    const { data: profile, isLoading: isProfileLoading, refetch: refetchProfile } = useQuery({
        queryKey: ['profile', userIdParam || 'me'],
        queryFn: () => userIdParam ? profileService.getUserProfile(userIdParam) : profileService.getMyProfile(),
        enabled: !isGuest || !!userIdParam,
    });

    const isOwnProfile = !userIdParam || (currentUser && profile && profile.id === currentUser.uid);

    const { data: hostedRides, isLoading: isHostedLoading, refetch: refetchHosted } = useQuery({
        queryKey: ['hostedRides', profile?.id],
        queryFn: () => profileService.getHostedRides(profile!.id),
        enabled: !!profile?.id && activeTab === 'HOSTED',
    });

    const { data: attendedRides, isLoading: isAttendedLoading, refetch: refetchAttended } = useQuery({
        queryKey: ['attendedRides', profile?.id],
        queryFn: () => profileService.getAttendedRides(profile!.id),
        enabled: !!profile?.id && activeTab === 'ATTENDED',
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
                navigation.navigate('RideDetail' as any, { rideId: item.id });
            }}
        />
    );

    const isLoading = isProfileLoading || (activeTab === 'HOSTED' ? isHostedLoading : isAttendedLoading);
    const rides = activeTab === 'HOSTED' ? hostedRides : attendedRides;

    if (isGuest && !userIdParam) {
        return <LoginScreen onSkip={() => navigation.navigate('Feed')} navigation={navigation} route={route} />;
    }

    if (isProfileLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background.base }}>
                <ActivityIndicator color={theme.colors.primary.base} size="large" />
            </View>
        );
    }

    if (profile?.status === 'Suspended' || profile?.status === 'Banned') {
        return <UnavailableView />;
    }

    return (
        <View style={{ flex: 1, backgroundColor: theme.colors.background.base }}>
            <View style={[styles.container, { backgroundColor: theme.colors.background.base }, isDesktop && { maxWidth: 800, alignSelf: 'center', width: '100%' }]}>
                <View style={[styles.header, { backgroundColor: theme.colors.background.elevated }]}>
                <View style={styles.profileSection}>
                    <View style={styles.profileInfo}>
                        <Avatar
                            imageUrl={profile?.avatarUrl}
                            displayName={profile?.displayName || 'User'}
                            size="lg"
                        />
                        <View style={{ marginLeft: theme.spacing.md, flex: 1 }}>
                            <Text style={{ color: theme.colors.text.primary, fontSize: 20, fontWeight: 'bold' }}>
                                {profile?.displayName || t('common.loading')}
                            </Text>
                            {/* <RatingStars rating={profile?.RatingSummary?.averageOverallRating || 0} size={16} style={{ marginTop: 2 }} /> */}
                            <Text style={{ color: theme.colors.text.secondary, fontSize: 13, marginTop: 2 }}>
                                {t('profile.totalRatings')}: {profile?.RatingSummary?.totalRatings || 0}
                            </Text>

                            {isOwnProfile && (
                                <TouchableOpacity
                                    style={[styles.editButton, { borderColor: theme.colors.border.subtle }]}
                                    onPress={() => setIsEditModalVisible(true)}
                                >
                                    <Ionicons name="pencil-outline" size={14} color={theme.colors.primary.base} />
                                    <Text style={[styles.editButtonText, { color: theme.colors.text.primary }]}>
                                        {t('profile.editProfile')}
                                    </Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>

                    {isOwnProfile && (
                        <TouchableOpacity onPress={handleLogout} style={{ padding: 8 }}>
                            <Ionicons name="log-out-outline" size={24} color={theme.colors.text.muted} />
                        </TouchableOpacity>
                    )}
                </View>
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
                        {t('profile.hostedRides')}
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
                        {t('profile.attendedRides')}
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
                            {activeTab === 'HOSTED' ? t('profile.noHostedRides') : t('profile.noAttendedRides')}
                        </Text>
                    ) : null
                }
            />

            <Modal
                visible={isEditModalVisible}
                animationType="slide"
                transparent={false}
            >
                <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background.base }}>
                    <View style={styles.modalHeader}>
                        <TouchableOpacity onPress={() => setIsEditModalVisible(false)} style={styles.closeButton}>
                            <Ionicons name="close" size={28} color={theme.colors.text.primary} />
                        </TouchableOpacity>
                        <Text style={[styles.modalTitle, { color: theme.colors.text.primary }]}>
                            {t('profile.editProfile')}
                        </Text>
                        <View style={{ width: 44 }} />
                    </View>
                    {profile && (
                        <EditProfileForm
                            profile={profile}
                            onCancel={() => setIsEditModalVisible(false)}
                            onSuccess={() => setIsEditModalVisible(false)}
                        />
                    )}
                </SafeAreaView>
            </Modal>
        </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        padding: 20,
    },
    profileSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    profileInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    editButton: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 6,
        marginTop: 10,
        alignSelf: 'flex-start',
    },
    editButtonText: {
        fontSize: 12,
        fontWeight: '600',
        marginLeft: 6,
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
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    closeButton: {
        padding: 8,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
});
