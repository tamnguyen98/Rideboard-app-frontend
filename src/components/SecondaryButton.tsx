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

interface SecondaryButtonProps {
    title: string;
    onPress: () => void;
    disabled?: boolean;
    loading?: boolean;
    fullWidth?: boolean;
    glow?: boolean;
    style?: StyleProp<ViewStyle>;
}

export const SecondaryButton: React.FC<SecondaryButtonProps> = ({
    title,
    onPress,
    disabled = false,
    loading = false,
    fullWidth = true,
    glow = false,
    style,
}) => {
    const { theme } = useTheme();
    const isDisabled = disabled || loading;

    const buttonStyle: ViewStyle = {
        backgroundColor: 'transparent',
        borderRadius: theme.radius.button,
        borderWidth: 1,
        borderColor: glow ? theme.colors.secondary.base : theme.colors.border.subtle,
        paddingVertical: theme.spacing.md,
        paddingHorizontal: theme.spacing.xl,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 48,
        opacity: isDisabled ? 0.5 : 1,
        width: fullWidth ? '100%' : undefined,
        // Optional glow effect for specific secondary actions
        ...(theme.glowEnabled && glow && !isDisabled
            ? {
                shadowColor: theme.colors.secondary.glow,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 1,
                shadowRadius: 10,
                elevation: 0,
            }
            : {}),
    };

    const textStyle: TextStyle = {
        color: theme.colors.text.primary,
        fontSize: theme.typography.body.size,
        fontWeight: '500',
        letterSpacing: 0.5,
    };

    return (
        <TouchableOpacity
            style={[buttonStyle, style]}
            onPress={onPress}
            disabled={isDisabled}
            activeOpacity={0.7}
        >
            {loading ? (
                <ActivityIndicator color={theme.colors.text.primary} />
            ) : (
                <Text style={textStyle}>{title}</Text>
            )}
        </TouchableOpacity>
    );
};
