import React, { useState } from 'react';
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableWithoutFeedback,
    KeyboardAvoidingView,
    Platform,
    TouchableOpacity,
} from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { PrimaryButton } from './PrimaryButton';
import { SecondaryButton } from './SecondaryButton';
import { Ionicons } from '@expo/vector-icons';

interface ReportModalProps {
    visible: boolean;
    onClose: () => void;
    onSubmit: (category: string, description: string) => void;
    loading?: boolean;
}

const REPORT_CATEGORIES = [
    'Spam',
    'Inappropriate Content',
    'Harassment',
    'Misleading Information',
    'Other',
];

export const ReportModal: React.FC<ReportModalProps> = ({
    visible,
    onClose,
    onSubmit,
    loading = false,
}) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [description, setDescription] = useState('');

    const handleSubmit = () => {
        if (selectedCategory) {
            onSubmit(selectedCategory, description);
            // Reset form on submit (optional, depends on UX preference)
            setSelectedCategory(null);
            setDescription('');
        }
    };

    const handleClose = () => {
        onClose();
        // Reset form on close
        setSelectedCategory(null);
        setDescription('');
    }

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={handleClose}
        >
            <TouchableWithoutFeedback onPress={handleClose}>
                <View style={styles.overlay}>
                    <TouchableWithoutFeedback onPress={() => { }}>
                        <KeyboardAvoidingView
                            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                            style={[
                                styles.modalContainer,
                                {
                                    backgroundColor: theme.colors.background.elevated,
                                    borderRadius: theme.radius.card,
                                    borderColor: theme.colors.border.subtle,
                                    borderWidth: 1,
                                    ...theme.elevation.modal,
                                },
                            ]}
                        >
                            <View style={styles.header}>
                                <Text style={{ color: theme.colors.text.primary, fontSize: theme.typography.title.size, fontWeight: 'bold' }}>
                                    {t('report.title')}
                                </Text>
                                <TouchableOpacity onPress={handleClose}>
                                    <Ionicons name="close" size={24} color={theme.colors.text.muted} />
                                </TouchableOpacity>
                            </View>

                            <Text style={{ color: theme.colors.text.secondary, marginBottom: theme.spacing.md }}>
                                Please select a reason for reporting:
                            </Text>

                            <View style={styles.categories}>
                                {REPORT_CATEGORIES.map((category) => (
                                    <TouchableOpacity
                                        key={category}
                                        style={[
                                            styles.categoryItem,
                                            {
                                                borderColor: selectedCategory === category ? theme.colors.primary.base : theme.colors.border.subtle,
                                                backgroundColor: selectedCategory === category ? 'rgba(57, 255, 20, 0.1)' : 'transparent', // minimal tint
                                            }
                                        ]}
                                        onPress={() => setSelectedCategory(category)}
                                    >
                                        <View style={[
                                            styles.radioOuter,
                                            { borderColor: selectedCategory === category ? theme.colors.primary.base : theme.colors.text.muted }
                                        ]}>
                                            {selectedCategory === category && (
                                                <View style={[styles.radioInner, { backgroundColor: theme.colors.primary.base }]} />
                                            )}
                                        </View>
                                        <Text style={{
                                            color: selectedCategory === category ? theme.colors.primary.base : theme.colors.text.primary,
                                            marginLeft: theme.spacing.sm
                                        }}>
                                            {category}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <TextInput
                                style={[
                                    styles.input,
                                    {
                                        backgroundColor: theme.colors.background.card,
                                        borderColor: theme.colors.border.subtle,
                                        color: theme.colors.text.primary,
                                        borderRadius: theme.radius.small,
                                        padding: theme.spacing.md,
                                    },
                                ]}
                                placeholder={t('report.description')}
                                placeholderTextColor={theme.colors.text.muted}
                                multiline
                                numberOfLines={3}
                                value={description}
                                onChangeText={setDescription}
                            />

                            <View style={styles.footer}>
                                <SecondaryButton
                                    title={t('common.cancel')}
                                    onPress={handleClose}
                                    style={{ flex: 1, marginRight: theme.spacing.sm }}
                                />
                                <PrimaryButton
                                    title={t('report.submit')}
                                    onPress={handleSubmit}
                                    loading={loading}
                                    disabled={!selectedCategory}
                                    style={{ flex: 1, marginLeft: theme.spacing.sm }}
                                />
                            </View>

                        </KeyboardAvoidingView>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)', // Darker overlay
        justifyContent: 'center',
        padding: 20,
    },
    modalContainer: {
        padding: 24,
        width: '100%',
        maxWidth: 400,
        alignSelf: 'center',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    categories: {
        marginBottom: 20,
    },
    categoryItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderRadius: 12,
        marginBottom: 8,
    },
    radioOuter: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    radioInner: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    input: {
        height: 80,
        textAlignVertical: 'top',
        marginBottom: 24,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    }
});
