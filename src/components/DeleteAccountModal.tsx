import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    Modal,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { profileService } from '@/services/profileService';
import { auth } from '@/services/firebase';
import { useQueryClient } from '@tanstack/react-query';
import { navigationRef } from '@/navigation/navigationRef';

interface DeleteAccountModalProps {
    visible: boolean;
    onClose: () => void;
    currentUsername: string;
}

export const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({
    visible,
    onClose,
    currentUsername,
}) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const queryClient = useQueryClient();

    const [usernameInput, setUsernameInput] = useState('');
    const [loading, setLoading] = useState(false);

    const isMatch = usernameInput === currentUsername;

    const handleDelete = async () => {
        if (!isMatch) return;

        setLoading(true);
        try {
            await profileService.softDeleteMyProfile();
            await auth.signOut();
            queryClient.invalidateQueries({ queryKey: ['myProfile'] });
            
            Alert.alert(t('common.success'), t('profile.accountDeletedSuccess', 'Your account has been deleted. You have 30 days to restore it.'));
            
            if (navigationRef.isReady()) {
                navigationRef.reset({
                    index: 0,
                    routes: [{ name: 'Login' }],
                });
            }
        } catch (error: any) {
            console.error('Failed to delete account:', error);
            Alert.alert(t('common.error'), t('profile.accountDeleteError', 'Failed to delete account.'));
        } finally {
            setLoading(false);
            onClose();
        }
    };

    if (!visible) return null;

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={[styles.container, { backgroundColor: theme.colors.background.elevated }]}>
                    <View style={styles.header}>
                        <Ionicons name="warning" size={28} color={theme.colors.error.base} />
                        <Text style={[styles.title, { color: theme.colors.text.primary }]}>
                            {t('profile.deleteAccountTitle', 'Delete Account')}
                        </Text>
                    </View>

                    <Text style={[styles.description, { color: theme.colors.text.muted }]}>
                        {t('profile.deleteAccountWarning', 'Are you sure you want to delete your account? This action will queue your account for deletion. You have 30 days to restore it before your data is permanently removed.')}
                    </Text>

                    <Text style={[styles.label, { color: theme.colors.text.secondary }]}>
                        {t('profile.typeUsernameToConfirm', 'Please type your username to confirm:')} <Text style={{ fontWeight: 'bold', color: theme.colors.text.primary }}>{currentUsername}</Text>
                    </Text>

                    <TextInput
                        style={[
                            styles.input,
                            {
                                backgroundColor: theme.colors.background.card,
                                borderColor: theme.colors.border.subtle,
                                color: theme.colors.text.primary,
                            }
                        ]}
                        value={usernameInput}
                        onChangeText={setUsernameInput}
                        placeholder={currentUsername}
                        placeholderTextColor={theme.colors.text.muted}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <View style={styles.buttonRow}>
                        <TouchableOpacity
                            style={[styles.cancelButton, { borderColor: theme.colors.border.subtle }]}
                            onPress={onClose}
                            disabled={loading}
                        >
                            <Text style={[styles.cancelButtonText, { color: theme.colors.text.primary }]}>
                                {t('common.cancel')}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.deleteButton,
                                { backgroundColor: theme.colors.error.base },
                                !isMatch && { opacity: 0.5 }
                            ]}
                            onPress={handleDelete}
                            disabled={!isMatch || loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.deleteButtonText}>
                                    {t('profile.confirmDelete', 'Confirm Delete')}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    container: {
        width: '100%',
        maxWidth: 400,
        borderRadius: 16,
        padding: 24,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        marginLeft: 12,
    },
    description: {
        fontSize: 15,
        lineHeight: 22,
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        marginBottom: 24,
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 12,
    },
    cancelButton: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 8,
        borderWidth: 1,
    },
    cancelButtonText: {
        fontWeight: '600',
    },
    deleteButton: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 8,
        minWidth: 120,
        alignItems: 'center',
        justifyContent: 'center',
    },
    deleteButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
});
