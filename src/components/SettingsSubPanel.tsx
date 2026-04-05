import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Modal,
    TouchableWithoutFeedback,
    Dimensions,
} from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { navigationRef } from '@/navigation/navigationRef';
import { auth } from '@/services';
import { onAuthStateChanged, User } from 'firebase/auth';
import { useQueryClient } from '@tanstack/react-query';

interface SettingsSubPanelProps {
    visible: boolean;
    onClose: () => void;
    onEditProfile: () => void;
}

export const SettingsSubPanel: React.FC<SettingsSubPanelProps> = ({
    visible,
    onClose,
    onEditProfile,
}) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const [user, setUser] = useState<User | null>(auth.currentUser);

    React.useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
        return unsubscribe;
    }, []);

    const handleSignOut = async () => {
        try {
            await auth.signOut();
            // Specifically invalidate profile and personal data 
            // but NOT the 'rides' feed to avoid a harsh switch/loading state
            queryClient.invalidateQueries({ queryKey: ['myProfile'] });
            queryClient.removeQueries({ queryKey: ['attendedRides'] });
            onClose();
            // Reset to Feed after logout using global ref
            if (navigationRef.isReady()) {
                navigationRef.reset({
                    index: 0,
                    routes: [{ name: 'MainTabs' }],
                });
            }
        } catch (error) {
            console.error('Sign out failed', error);
        }
    };

    const handleSignIn = () => {
        if (navigationRef.isReady()) {
            navigationRef.navigate('Login' as any);
        }
        onClose();
    };

    if (!visible) return null;

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.overlay}>
                    <TouchableWithoutFeedback>
                        <View style={[styles.panel, { backgroundColor: theme.colors.background.elevated, borderColor: theme.colors.border.subtle }]}>
                            {user ? (
                                <>
                                    <TouchableOpacity style={styles.item} onPress={() => { onEditProfile(); onClose(); }}>
                                        <Ionicons name="pencil-outline" size={20} color={theme.colors.primary.base} />
                                        <Text style={[styles.itemText, { color: theme.colors.text.primary }]}>{t('profile.editProfile')}</Text>
                                    </TouchableOpacity>
                                    <View style={[styles.divider, { backgroundColor: theme.colors.border.subtle }]} />
                                </>
                            ) : null}

                            <TouchableOpacity style={styles.item} onPress={() => { navigationRef.navigate('About' as never); onClose(); }}>
                                <Ionicons name="information-circle-outline" size={20} color={theme.colors.text.muted} />
                                <Text style={[styles.itemText, { color: theme.colors.text.primary }]}>{t('common.about')}</Text>
                            </TouchableOpacity>

                            <View style={[styles.divider, { backgroundColor: theme.colors.border.subtle }]} />

                            {user ? (
                                <TouchableOpacity style={styles.item} onPress={handleSignOut}>
                                    <Ionicons name="log-out-outline" size={20} color={theme.colors.error.base} />
                                    <Text style={[styles.itemText, { color: theme.colors.text.primary }]}>{t('auth.logout')}</Text>
                                </TouchableOpacity>
                            ) : (
                                <TouchableOpacity style={styles.item} onPress={handleSignIn}>
                                    <Ionicons name="log-in-outline" size={20} color={theme.colors.primary.base} />
                                    <Text style={[styles.itemText, { color: theme.colors.text.primary }]}>{t('auth.login')}</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'flex-start',
        alignItems: 'flex-end',
        paddingTop: 100,
        paddingRight: 20,
    },
    panel: {
        width: 200,
        borderRadius: 12,
        borderWidth: 1,
        padding: 8,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
    },
    itemText: {
        marginLeft: 12,
        fontSize: 16,
        fontWeight: '500',
    },
    divider: {
        height: 1,
        marginHorizontal: 8,
    },
});
