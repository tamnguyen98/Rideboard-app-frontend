import React, { useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '@/services/firebase';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    ScrollView,
    Alert,
    TouchableOpacity,
    Modal,
    FlatList,
    SafeAreaView,
    ActivityIndicator,
} from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { UserProfileDto, UpdateUserProfileDto } from '@/types/dtos';
import { PrimaryButton } from '@/components/PrimaryButton';
import { SecondaryButton } from '@/components/SecondaryButton';
import { profileService } from '@/services/profileService';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { supportedLanguages, LanguageOption } from '@/config/supportedLanguages';
import { DeleteAccountModal } from '@/components/DeleteAccountModal';
interface EditProfileFormProps {
    profile: UserProfileDto;
    onCancel: () => void;
    onSuccess: () => void;
    isOnboarding?: boolean;
}

export const EditProfileForm: React.FC<EditProfileFormProps> = ({
    profile,
    onCancel,
    onSuccess,
    isOnboarding = false,
}) => {
    const { theme } = useTheme();
    const { t, i18n } = useTranslation();
    const queryClient = useQueryClient();

    const [displayName, setDisplayName] = useState(profile.displayName || '');
    const [bio, setBio] = useState(profile.bio || '');
    const [preferredLanguage, setPreferredLanguage] = useState(profile.preferredLanguage || 'en');
    const [isPickerVisible, setIsPickerVisible] = useState(false);

    // Note: Profile picture upload is not implemented yet. 
    const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl || '');

    // Onboarding additional states
    const [username, setUsername] = useState(profile.username || '');
    const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
    const [isCheckingUsername, setIsCheckingUsername] = useState(false);
    const [usernameError, setUsernameError] = useState<string | null>(null);

    const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);

    const validateUsernameFormat = (val: string) => {
        if (val.length < 3 || val.length > 20) return false;
        return /^[a-zA-Z0-9_]+$/.test(val);
    };

    const handleCheckUsername = async () => {
        if (!validateUsernameFormat(username)) {
            setUsernameError(t('profile.validation.usernameInvalid'));
            return;
        }

        setIsCheckingUsername(true);
        setUsernameError(null);
        try {
            const result = await profileService.checkUsername(username);
            setIsAvailable(result.isAvailable);
            if (!result.isAvailable) {
                setUsernameError(t('profile.validation.usernameTaken'));
            }
        } catch (error) {
            console.error('Check username failed:', error);
            Alert.alert(t('common.error'), t('profile.validation.checkFailed'));
        } finally {
            setIsCheckingUsername(false);
        }
    };

    const updateMutation = useMutation({
        mutationFn: (data: UpdateUserProfileDto) => profileService.updateProfile(data),
        onSuccess: async () => {
            // Immediately update language
            await i18n.changeLanguage(preferredLanguage);

            queryClient.invalidateQueries({ queryKey: ['myProfile'] });
            Alert.alert(t('common.success'), t('profile.profileUpdated'));
            onSuccess();
        },
        onError: (error) => {
            console.error('Failed to update profile:', error);
            Alert.alert(t('common.error'), t('profile.updateFailed'));
        },
    });

    const handleSubmit = () => {
        if (!displayName.trim()) {
            Alert.alert(t('common.error'), t('profile.validation.displayNameRequired'));
            return;
        }

        if (isOnboarding) {
            if (!username.trim()) {
                Alert.alert(t('common.error'), t('profile.validation.usernameRequired'));
                return;
            }
            if (!validateUsernameFormat(username)) {
                Alert.alert(t('common.error'), t('profile.validation.usernameInvalid'));
                return;
            }
            if (isAvailable !== true) {
                Alert.alert(t('common.error'), t('profile.validation.usernameNotAvailable'));
                return;
            }
        }

        const updateData: UpdateUserProfileDto = {
            displayName: displayName.trim(),
            bio: bio.trim(),
            preferredLanguage,
            avatarUrl: avatarUrl || undefined,
            username: isOnboarding ? username.trim() : undefined,
        };

        updateMutation.mutate(updateData);
    };

    const inputStyle = [
        styles.input,
        {
            backgroundColor: theme.colors.background.card,
            borderColor: theme.colors.border.subtle,
            color: theme.colors.text.primary,
            borderRadius: theme.radius.small,
        },
    ];

    const currentLanguage = supportedLanguages.find(l => l.code === preferredLanguage) || supportedLanguages[0];

    return (
        <ScrollView 
            contentContainerStyle={styles.container}
            style={{ backgroundColor: theme.colors.background.base, flex: 1 }}
            bounces={false}
        >
            {isOnboarding && (
                <View style={styles.onboardingHeader}>
                    <Text style={[styles.onboardingTitle, { color: theme.colors.text.primary }]}>
                        {t('profile.onboardingTitle')}
                    </Text>
                    <Text style={[styles.onboardingDescription, { color: theme.colors.text.muted }]}>
                        {t('profile.onboardingDescription')}
                    </Text>
                </View>
            )}

            {isOnboarding && (
                <>
                    <Text style={[styles.label, { color: theme.colors.text.secondary }]}>
                        {t('profile.username')}
                    </Text>
                    <View style={styles.usernameContainer}>
                        <TextInput
                            style={[inputStyle, styles.usernameInput]}
                            value={username}
                            onChangeText={(val) => {
                                setUsername(val);
                                setIsAvailable(null);
                                setUsernameError(null);
                            }}
                            placeholder={t('profile.username')}
                            placeholderTextColor={theme.colors.text.muted}
                            autoCapitalize="none"
                            autoCorrect={false}
                        />
                        <TouchableOpacity
                            style={[
                                styles.checkButton,
                                {
                                    backgroundColor: theme.colors.background.elevated,
                                    borderColor: theme.colors.border.subtle,
                                    borderRadius: theme.radius.small,
                                },
                                !validateUsernameFormat(username) && styles.disabledButton
                            ]}
                            onPress={handleCheckUsername}
                            disabled={isCheckingUsername || !validateUsernameFormat(username)}
                        >
                            {isCheckingUsername ? (
                                <ActivityIndicator size="small" color={theme.colors.primary.base} />
                            ) : isAvailable === true ? (
                                <Ionicons name="checkmark-circle" size={24} color={theme.colors.primary.base} />
                            ) : isAvailable === false ? (
                                <Ionicons name="close-circle" size={24} color={theme.colors.error.base} />
                            ) : (
                                <Text style={{ color: validateUsernameFormat(username) ? theme.colors.primary.base : theme.colors.text.muted, fontWeight: '600' }}>
                                    {t('profile.check')}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>
                    {usernameError && (
                        <Text style={[styles.errorText, { color: theme.colors.error.base }]}>
                            {usernameError}
                        </Text>
                    )}
                </>
            )}

            <Text style={[styles.label, { color: theme.colors.text.secondary, marginTop: isOnboarding ? 16 : 0 }]}>
                {t('profile.displayName')}
            </Text>
            <TextInput
                style={inputStyle}
                value={displayName}
                onChangeText={setDisplayName}
                placeholder={t('profile.displayName')}
                placeholderTextColor={theme.colors.text.muted}
            />

            <Text style={[styles.label, { color: theme.colors.text.secondary }]}>
                {t('profile.bio')}
            </Text>
            <TextInput
                style={[inputStyle, styles.multiline]}
                value={bio}
                onChangeText={setBio}
                multiline
                numberOfLines={4}
                placeholder={t('profile.bio')}
                placeholderTextColor={theme.colors.text.muted}
            />

            <Text style={[styles.label, { color: theme.colors.text.secondary }]}>
                {t('profile.preferredLanguage')}
            </Text>

            <TouchableOpacity
                style={[styles.pickerTrigger, {
                    backgroundColor: theme.colors.background.card,
                    borderColor: theme.colors.border.subtle,
                    borderRadius: theme.radius.small,
                }]}
                onPress={() => setIsPickerVisible(true)}
            >
                <Text style={{ color: theme.colors.text.primary, fontSize: 16 }}>
                    {currentLanguage.label}
                </Text>
                <Ionicons name="chevron-down" size={20} color={theme.colors.text.muted} />
            </TouchableOpacity>

            <Modal
                visible={isPickerVisible}
                transparent={true}
                animationType="slide"
            >
                <TouchableOpacity
                    style={styles.pickerOverlay}
                    activeOpacity={1}
                    onPress={() => setIsPickerVisible(false)}
                >
                    <SafeAreaView style={[styles.pickerContent, { backgroundColor: theme.colors.background.elevated }]}>
                        <View style={styles.pickerHeader}>
                            <Text style={[styles.pickerTitle, { color: theme.colors.text.primary }]}>
                                {t('profile.preferredLanguage')}
                            </Text>
                        </View>
                        <FlatList
                            data={supportedLanguages}
                            keyExtractor={(item) => item.code}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={[
                                        styles.pickerItem,
                                        preferredLanguage === item.code && { backgroundColor: theme.colors.primary.base + '20' }
                                    ]}
                                    onPress={() => {
                                        setPreferredLanguage(item.code);
                                        setIsPickerVisible(false);
                                    }}
                                >
                                    <Text style={{
                                        color: preferredLanguage === item.code ? theme.colors.primary.base : theme.colors.text.primary,
                                        fontSize: 16,
                                        fontWeight: preferredLanguage === item.code ? 'bold' : 'normal'
                                    }}>
                                        {item.label}
                                    </Text>
                                    {preferredLanguage === item.code && (
                                        <Ionicons name="checkmark" size={20} color={theme.colors.primary.base} />
                                    )}
                                </TouchableOpacity>
                            )}
                        />
                    </SafeAreaView>
                </TouchableOpacity>
            </Modal>

            <View style={styles.buttonRow}>
                <SecondaryButton
                    title={isOnboarding ? t('auth.logout') : t('common.cancel')}
                    onPress={async () => {
                        if (isOnboarding) {
                            await signOut(auth);
                            onCancel(); // Trigger any additional cleanup
                        } else {
                            onCancel();
                        }
                    }}
                    style={{ flex: 1, marginRight: 8 }}
                />
                <PrimaryButton
                    title={isOnboarding ? t('profile.completeRegistration') : t('common.save')}
                    onPress={handleSubmit}
                    loading={updateMutation.isPending}
                    disabled={isOnboarding && (isAvailable !== true || !displayName.trim())}
                    style={{ flex: 1, marginLeft: 8 }}
                />
            </View>

            {!isOnboarding && (
                <View style={styles.dangerZone}>
                    <TouchableOpacity 
                        style={styles.deleteAccountButton}
                        onPress={() => setIsDeleteModalVisible(true)}
                    >
                        <Ionicons name="trash-outline" size={20} color={theme.colors.error.base} />
                        <Text style={[styles.deleteAccountText, { color: theme.colors.error.base }]}>
                            {t('profile.deleteAccount', 'Delete Account')}
                        </Text>
                    </TouchableOpacity>
                </View>
            )}

            {!isOnboarding && (
                <DeleteAccountModal
                    visible={isDeleteModalVisible}
                    onClose={() => setIsDeleteModalVisible(false)}
                    currentUsername={profile.username || ''}
                />
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 20,
        flexGrow: 1,
    },
    label: {
        fontSize: 14,
        marginBottom: 8,
        marginTop: 16,
        fontWeight: '500',
    },
    input: {
        borderWidth: 1,
        padding: 12,
        fontSize: 16,
        marginBottom: 4,
    },
    multiline: {
        height: 100,
        textAlignVertical: 'top',
    },
    pickerTrigger: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 12,
        borderWidth: 1,
        marginBottom: 24,
    },
    pickerOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    pickerContent: {
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingBottom: 20,
    },
    pickerHeader: {
        padding: 20,
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.1)',
    },
    pickerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    pickerItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
    },
    buttonRow: {
        flexDirection: 'row',
        marginTop: 24,
        marginBottom: 24,
    },
    dangerZone: {
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.1)',
        paddingTop: 24,
        marginBottom: 40,
        alignItems: 'center',
    },
    deleteAccountButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
    },
    deleteAccountText: {
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 8,
    },
    usernameContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    usernameInput: {
        flex: 1,
        marginRight: 8,
        marginBottom: 0,
    },
    checkButton: {
        width: 80,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
    },
    disabledButton: {
        opacity: 0.5,
    },
    errorText: {
        fontSize: 12,
        marginTop: 4,
    },
    onboardingHeader: {
        marginBottom: 8,
    },
    onboardingTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    onboardingDescription: {
        fontSize: 16,
        lineHeight: 22,
        marginBottom: 16,
    },
});
