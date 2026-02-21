import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    ActivityIndicator,
    ViewStyle,
    TextStyle,
    StyleProp,
} from 'react-native';
import { useTheme } from '@/theme';

interface PrimaryButtonProps {
    title: string;
    onPress: () => void;
    disabled?: boolean;
    loading?: boolean;
    fullWidth?: boolean;
    style?: StyleProp<ViewStyle>;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
    title,
    onPress,
    disabled = false,
    loading = false,
    fullWidth = true,
    style,
}) => {
    const { theme } = useTheme();
    const isDisabled = disabled || loading;

    const buttonStyle: ViewStyle = {
        backgroundColor: theme.colors.primary.base,
        borderRadius: theme.radius.button,
        paddingVertical: theme.spacing.md,
        paddingHorizontal: theme.spacing.xl,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 48,
        opacity: isDisabled ? 0.5 : 1,
        width: fullWidth ? '100%' : undefined,
        // Glow effect ONLY in Performance Dark theme
        ...(theme.glowEnabled && !isDisabled
            ? {
                shadowColor: theme.colors.primary.glow,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 1,
                shadowRadius: 12,
                elevation: 0, // No elevation on Android, glow only
            }
            : {}),
    };

    const textStyle: TextStyle = {
        color: theme.colors.primary.textOn,
        fontSize: theme.typography.body.size,
        fontWeight: '600',
        letterSpacing: 0.5,
    };

    return (
        <TouchableOpacity
            style={[buttonStyle, style]}
            onPress={onPress}
            disabled={isDisabled}
            activeOpacity={0.8}
        >
            {loading ? (
                <ActivityIndicator color={theme.colors.primary.textOn} />
            ) : (
                <Text style={textStyle}>{title}</Text>
            )}
        </TouchableOpacity>
    );
};
