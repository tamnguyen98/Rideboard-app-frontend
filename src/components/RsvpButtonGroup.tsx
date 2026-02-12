import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { PrimaryButton } from './PrimaryButton';
import { SecondaryButton } from './SecondaryButton';

interface RsvpButtonGroupProps {
    status?: 'INTERESTED' | 'GOING' | 'NOT_GOING' | null;
    onRsvp: (status: 'INTERESTED' | 'GOING' | 'NOT_GOING') => void;
    loading?: boolean;
    style?: ViewStyle;
}

export const RsvpButtonGroup: React.FC<RsvpButtonGroupProps> = ({
    status,
    onRsvp,
    loading = false,
    style,
}) => {
    const { theme } = useTheme();
    const { t } = useTranslation();

    return (
        <View style={[styles.container, style]}>
            {/* Interested Button */}
            <SecondaryButton
                title={t('ride.rsvp.interested')}
                onPress={() => onRsvp(status === 'INTERESTED' ? 'NOT_GOING' : 'INTERESTED')}
                loading={loading}
                style={{
                    flex: 1,
                    marginRight: theme.spacing.sm,
                    backgroundColor: status === 'INTERESTED' ? theme.colors.secondary.tint : 'transparent',
                    borderColor: status === 'INTERESTED' ? theme.colors.secondary.base : theme.colors.border.subtle,
                }}
            />

            {/* Going Button (Primary) */}
            <PrimaryButton
                title={status === 'GOING' ? t('ride.rsvp.going') + " ✓" : t('ride.rsvp.going')}
                onPress={() => onRsvp(status === 'GOING' ? 'NOT_GOING' : 'GOING')}
                loading={loading}
                style={{
                    flex: 1,
                    marginLeft: theme.spacing.sm,
                    // If already going, maybe change style? Keeping primary for now as per design.
                    opacity: status === 'GOING' ? 1 : 0.9,
                }}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
});
