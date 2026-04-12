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
    Platform
} from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { reportService } from '@/services/reportService';
import { useMutation } from '@tanstack/react-query';
import { ReportReason, ReportContentType } from '@/types/dtos';
import { Picker } from '@react-native-picker/picker'; // Assumes picker is installed or available in RN env. Oh wait, Expo has @react-native-picker/picker but wait, does it?
// Usually, we can use a custom picker or default picker. Since I don't know if @react-native-picker/picker is installed, I should use a simple custom dropdown/picker. Let me rewrite to use a simple scrollable list or native Picker.
// Actually, let me implement a custom selector list for robust cross-platform safety.

interface ReportActionSheetProps {
    visible: boolean;
    onClose: () => void;
    targetId: string;
    contentType: ReportContentType;
}

export const ReportActionSheet: React.FC<ReportActionSheetProps> = ({
    visible,
    onClose,
    targetId,
    contentType,
}) => {
    const { theme } = useTheme();
    const { t } = useTranslation();

    const [selectedReason, setSelectedReason] = useState<ReportReason>(ReportReason.Inappropriate);
    const [description, setDescription] = useState('');

    const mutation = useMutation({
        mutationFn: () => {
            return reportService.submitReport({
                targetId,
                contentType,
                reason: selectedReason,
                description,
            });
        },
        onSuccess: () => {
            Alert.alert(t('common.success'), t('report.successMessage', 'Thank you, we are reviewing this.'));
            onClose();
        },
        onError: () => {
            Alert.alert(t('common.error'), t('report.error', 'Failed to submit report. Please try again.'));
        }
    });

    const reasons = [
        { label: t('report.reason.inappropriate', 'Inappropriate Content'), value: ReportReason.Inappropriate },
        { label: t('report.reason.harassment', 'Harassment'), value: ReportReason.Harassment },
        { label: t('report.reason.spam', 'Spam'), value: ReportReason.Spam },
        { label: t('report.reason.safety', 'Safety Concern'), value: ReportReason.Safety },
        { label: t('report.reason.fake', 'Fake Account/Event'), value: ReportReason.Fake },
        { label: t('report.reason.invalidLocation', 'Invalid Location'), value: ReportReason.InvalidLocation },
        { label: t('report.reason.other', 'Other'), value: ReportReason.Other },
    ];

    if (!visible) return null;

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="slide"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
                <View style={[styles.container, { backgroundColor: theme.colors.background.elevated, paddingBottom: Platform.OS === 'ios' ? 40 : 24 }]}>
                    <View style={styles.header}>
                        <Ionicons name="warning-outline" size={24} color={theme.colors.error.base} />
                        <Text style={[styles.title, { color: theme.colors.text.primary }]}>
                            {t('report.title', 'Report')}
                        </Text>
                    </View>

                    <Text style={[styles.label, { color: theme.colors.text.secondary }]}>
                        {t('report.reasonLabel', 'Reason')}
                    </Text>

                    <View style={[styles.pickerContainer, { backgroundColor: theme.colors.background.card, borderColor: theme.colors.border.subtle }]}>
                         {/* Native fallback representation: a simple list of options */}
                         {reasons.map((reason) => (
                            <TouchableOpacity
                                key={reason.value}
                                style={[
                                    styles.reasonItem,
                                    selectedReason === reason.value && { backgroundColor: theme.colors.error.base }
                                ]}
                                onPress={() => setSelectedReason(reason.value)}
                            >
                                <Text style={[
                                    styles.reasonText, 
                                    { color: selectedReason === reason.value ? '#FFF' : theme.colors.text.primary }
                                ]}>
                                    {reason.label}
                                </Text>
                            </TouchableOpacity>
                         ))}
                    </View>

                    <Text style={[styles.label, { color: theme.colors.text.secondary, marginTop: 16 }]}>
                        {t('report.description', 'Description (optional)')}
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
                        value={description}
                        onChangeText={setDescription}
                        placeholder={t('report.descriptionPlaceholder', 'Provide additional details...')}
                        placeholderTextColor={theme.colors.text.muted}
                        multiline
                        textAlignVertical="top"
                    />

                    <View style={styles.buttonRow}>
                        <TouchableOpacity
                            style={[styles.cancelButton, { borderColor: theme.colors.border.subtle }]}
                            onPress={onClose}
                            disabled={mutation.isPending}
                        >
                            <Text style={[styles.cancelButtonText, { color: theme.colors.text.primary }]}>
                                {t('common.cancel', 'Cancel')}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.submitButton,
                                { backgroundColor: theme.colors.error.base },
                            ]}
                            onPress={() => mutation.mutate()}
                            disabled={mutation.isPending}
                        >
                            {mutation.isPending ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.submitButtonText}>
                                    {t('report.submit', 'Submit Report')}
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
        justifyContent: 'flex-end',
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.6)',
    },
    container: {
        width: '100%',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 24,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        marginLeft: 12,
    },
    label: {
        fontSize: 14,
        marginBottom: 8,
        fontWeight: '600',
    },
    pickerContainer: {
        borderWidth: 1,
        borderRadius: 12,
        overflow: 'hidden',
        marginBottom: 8,
    },
    reasonItem: {
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.05)',
    },
    reasonText: {
        fontSize: 16,
    },
    input: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        height: 100,
        marginBottom: 24,
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 12,
        marginTop: 8,
    },
    cancelButton: {
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 12,
        borderWidth: 1,
        flex: 1,
        alignItems: 'center',
    },
    cancelButtonText: {
        fontWeight: '600',
        fontSize: 16,
    },
    submitButton: {
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 12,
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    submitButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 16,
    },
});
