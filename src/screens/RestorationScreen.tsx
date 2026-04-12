import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, SafeAreaView } from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { PrimaryButton, SecondaryButton } from '@/components';
import { profileService } from '@/services/profileService';
import { auth, authService } from '@/services';
import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';

interface RestorationScreenProps {
    navigation: any;
}

export const RestorationScreen: React.FC<RestorationScreenProps> = ({ navigation }) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const [loading, setLoading] = useState(false);

    const handleRestore = async () => {
        setLoading(true);
        try {
            await profileService.restoreMyProfile();
            
            // Re-sync session to get the updated profile without isPendingDeletion flag
            await authService.syncSession();
            queryClient.invalidateQueries();

            Alert.alert(t('common.success'), t('profile.accountRestored', 'Your account has been successfully restored. Welcome back!'));
            
            navigation.reset({
                index: 0,
                routes: [{ name: 'MainTabs' }],
            });
        } catch (error: any) {
            console.error('Failed to restore account:', error);
            Alert.alert(t('common.error'), t('profile.restoreError', 'Failed to restore account.'));
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await auth.signOut();
            navigation.reset({
                index: 0,
                routes: [{ name: 'Login' }],
            });
        } catch (error) {
            console.error('Logout failed', error);
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background.base }]}>
            <View style={styles.content}>
                <View style={[styles.iconContainer, { backgroundColor: theme.colors.background.elevated, borderColor: theme.colors.border.subtle }]}>
                    <Ionicons name="time-outline" size={48} color={theme.colors.warning.base} />
                </View>
                
                <Text style={[styles.title, { color: theme.colors.text.primary }]}>
                    {t('profile.accountPendingDeletion', 'Account Pending Deletion')}
                </Text>

                <View style={[styles.infoCard, { backgroundColor: theme.colors.background.card, borderRadius: theme.radius.card }]}>
                    <Text style={[styles.description, { color: theme.colors.text.secondary }]}>
                        {t('profile.accountPendingDeletionDesc', 'Your account is currently scheduled for deletion. During the 30-day grace period, your data remains hidden but can be restored.')}
                    </Text>
                    <Text style={[styles.description, { color: theme.colors.text.secondary, marginTop: 12 }]}>
                        {t('profile.restorePrompt', 'Would you like to restore your account and cancel the deletion process?')}
                    </Text>
                </View>

                <View style={styles.actions}>
                    <PrimaryButton
                        title={t('profile.restoreAccount', 'Restore Account')}
                        onPress={handleRestore}
                        loading={loading}
                        style={{ marginBottom: 16 }}
                    />
                    <SecondaryButton
                        title={t('auth.logout', 'Log Out')}
                        onPress={handleLogout}
                        disabled={loading}
                    />
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        padding: 24,
        justifyContent: 'center',
        alignItems: 'center',
        maxWidth: 480,
        width: '100%',
        alignSelf: 'center',
    },
    iconContainer: {
        width: 96,
        height: 96,
        borderRadius: 48,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 24,
    },
    infoCard: {
        width: '100%',
        padding: 20,
        marginBottom: 32,
    },
    description: {
        fontSize: 16,
        lineHeight: 24,
        textAlign: 'center',
    },
    actions: {
        width: '100%',
        gap: 16,
    },
});
