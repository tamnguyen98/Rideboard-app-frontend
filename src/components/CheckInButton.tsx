import React from 'react';
import { View, Text, StyleSheet, ViewStyle, Modal, ActivityIndicator } from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { PrimaryButton } from './PrimaryButton';
import { Ionicons } from '@expo/vector-icons';

interface CheckInButtonProps {
    checkedIn: boolean;
    onCheckIn: () => void;
    loading?: boolean;
    disabled?: boolean;
    style?: ViewStyle;
}

export const CheckInButton: React.FC<CheckInButtonProps> = ({
    checkedIn,
    onCheckIn,
    loading = false,
    disabled = false,
    style,
}) => {
    const { theme } = useTheme();
    const { t } = useTranslation();

    if (checkedIn) {
        return (
            <View style={[styles.checkedInContainer, { backgroundColor: theme.colors.secondary.tint, borderColor: theme.colors.secondary.base }, style]}>
                <Ionicons name="checkmark-circle" size={24} color={theme.colors.secondary.base} />
                <Text style={[styles.checkedInText, { color: theme.colors.secondary.base, marginLeft: theme.spacing.sm }]}>
                    {t('ride.checkin.confirmed')}
                </Text>
            </View>
        );
    }

    return (
        <PrimaryButton
            title={t('ride.checkin.button')}
            onPress={onCheckIn}
            loading={loading}
            disabled={disabled}
            style={style}
        // You might want a distinct style for Check In vs RSVP if they appear together
        />
    );
};

const styles = StyleSheet.create({
    checkedInContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
    },
    checkedInText: {
        fontWeight: '700',
        fontSize: 16,
    },
});
