import React, { useState } from 'react';
import {
    View,
    StyleSheet,
    TouchableOpacity,
    Platform,
    Share,
    Alert,
    Modal,
    SafeAreaView,
    Text,
} from 'react-native';
import { useTheme } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { SettingsSubPanel } from './SettingsSubPanel';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { API_BASE_URL } from '@/config';
import { navigationRef } from '@/navigation/navigationRef';
import { EditProfileForm } from './EditProfileForm';
import { useQuery } from '@tanstack/react-query';
import { profileService } from '@/services/profileService';
import { useTranslation } from 'react-i18next';
import { auth } from '@/services';

interface AppHeaderProps {
    onEditProfile?: () => void;
    /** True when there is a screen to navigate back to */
    canGoBack?: boolean;
    /** Called when the back button is pressed */
    onGoBack?: () => void;
    /** True when the current screen is RideDetail */
    isOnRideDetail?: boolean;
    /** The rideId of the current RideDetail screen, used for the share action */
    rideId?: string;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
    onEditProfile,
    canGoBack = false,
    onGoBack,
    isOnRideDetail = false,
    rideId,
}) => {
    const insets = useSafeAreaInsets();
    const { theme } = useTheme();
    const { t } = useTranslation();
    const [settingsVisible, setSettingsVisible] = useState(false);
    const [isEditProfileVisible, setIsEditProfileVisible] = useState(false);
    const user = auth.currentUser;

    const { data: profile } = useQuery({
        queryKey: ['myProfile'],
        queryFn: profileService.getMyProfile,
        enabled: !!user,
    });

    const handleEditProfile = () => {
        if (onEditProfile) {
            onEditProfile();
        } else {
            // Open the global edit profile modal
            setIsEditProfileVisible(true);
        }
    };

    const handleShare = async () => {
        if (!rideId) return;
        const shareUrl = `https://rideboard.app/ride/${rideId}`;
        const message = `Check out this ride event on RideBoard!\n\n${shareUrl}`;
        try {
            await Share.share({
                message,
                url: Platform.OS === 'ios' ? shareUrl : undefined,
            });
        } catch (error: any) {
            if (error.message !== 'cancelled') {
                Alert.alert('Error', error.message);
            }
        }
    };

    return (
        <View style={[styles.safeArea, { backgroundColor: theme.colors.background.base, paddingTop: insets.top }]}>
            <View style={styles.container}>
                <View style={styles.content}>
                    {/* Left: Back button or App Name */}
                    <View style={styles.leftButtons}>
                        {canGoBack ? (
                            <TouchableOpacity style={styles.iconButton} onPress={onGoBack}>
                                <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity onPress={() => navigationRef.navigate('MainTabs')}>
                                <Text style={[styles.appName, { color: theme.colors.primary.base }]}>
                                    {t('common.appName')}
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    <View style={{ flex: 1 }} />

                    {/* Right: Share (RideDetail only) + Notifications + Settings */}
                    <View style={styles.rightButtons}>
                        {isOnRideDetail && rideId && (
                            <TouchableOpacity style={styles.iconButton} onPress={handleShare}>
                                <Ionicons name="share-outline" size={24} color={theme.colors.text.primary} />
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity style={styles.iconButton} onPress={() => { /* Notifications placeholder */ }}>
                            <Ionicons name="notifications-outline" size={24} color={theme.colors.text.primary} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.iconButton} onPress={() => setSettingsVisible(true)}>
                            <Ionicons name="settings-outline" size={24} color={theme.colors.text.primary} />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            <SettingsSubPanel
                visible={settingsVisible}
                onClose={() => setSettingsVisible(false)}
                onEditProfile={handleEditProfile}
            />

            {/* Global Edit Profile Modal */}
            <Modal
                visible={isEditProfileVisible}
                animationType="slide"
                transparent={false}
                onRequestClose={() => setIsEditProfileVisible(false)}
            >
                <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background.base }}>
                    <View style={styles.modalHeader}>
                        <TouchableOpacity onPress={() => setIsEditProfileVisible(false)} style={styles.closeButton}>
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
                            onCancel={() => setIsEditProfileVisible(false)}
                            onSuccess={() => setIsEditProfileVisible(false)}
                        />
                    )}
                </SafeAreaView>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        zIndex: 1000,
    },
    container: {
        height: 60,
        overflow: 'hidden',
    },
    content: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    leftButtons: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    rightButtons: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconButton: {
        padding: 8,
        marginLeft: 8,
    },
    appName: {
        fontSize: 22,
        fontWeight: 'bold',
        letterSpacing: 0.5,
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
