import React, { useState } from 'react';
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

interface EditProfileFormProps {
    profile: UserProfileDto;
    onCancel: () => void;
    onSuccess: () => void;
}

export const EditProfileForm: React.FC<EditProfileFormProps> = ({
    profile,
    onCancel,
    onSuccess,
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

        const updateData: UpdateUserProfileDto = {
            displayName: displayName.trim(),
            bio: bio.trim(),
            preferredLanguage,
            avatarUrl: avatarUrl || undefined,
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
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={[styles.label, { color: theme.colors.text.secondary }]}>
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
                    title={t('common.cancel')}
                    onPress={onCancel}
                    style={{ flex: 1, marginRight: 8 }}
                />
                <PrimaryButton
                    title={t('common.save')}
                    onPress={handleSubmit}
                    loading={updateMutation.isPending}
                    style={{ flex: 1, marginLeft: 8 }}
                />
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 20,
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
        marginBottom: 40,
    },
});
