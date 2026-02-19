import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { PrimaryButton } from './PrimaryButton';
import { SecondaryButton } from './SecondaryButton';

interface RsvpButtonGroupProps {
    status?: 'Interested' | 'Going' | 'Not_Going' | 'None' | null;
    onRsvp: (status: 'Interested' | 'Going' | 'Not_Going') => void;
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
                onPress={() => onRsvp(status === 'Interested' ? 'Not_Going' : 'Interested')}
                loading={loading}
                style={{
                    flex: 1,
                    marginRight: theme.spacing.sm,
                    backgroundColor: status === 'Interested' ? theme.colors.secondary.tint : 'transparent',
                    borderColor: status === 'Interested' ? theme.colors.secondary.base : theme.colors.border.subtle,
                }}
            />

            {/* Going Button (Primary) */}
            <PrimaryButton
                title={status === 'Going' ? t('ride.rsvp.going') + " ✓" : t('ride.rsvp.going')}
                onPress={() => onRsvp(status === 'Going' ? 'Not_Going' : 'Going')}
                loading={loading}
                style={{
                    flex: 1,
                    marginLeft: theme.spacing.sm,
                    // If already going, maybe change style? Keeping primary for now as per design.
                    opacity: status === 'Going' ? 1 : 0.9,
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
