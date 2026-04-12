import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';

export const UnavailableView: React.FC = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background.base }]}>
            <View style={[styles.iconContainer, { backgroundColor: theme.colors.background.elevated }]}>
                <Ionicons name="lock-closed-outline" size={48} color={theme.colors.warning.base} />
            </View>
            <Text style={[styles.message, { color: theme.colors.text.secondary }]}>
                {t('common.unavailableContent', 'This profile/event is unavailable. If you are the owner, please contact support.')}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
    },
    iconContainer: {
        width: 96,
        height: 96,
        borderRadius: 48,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    message: {
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 24,
    },
});
