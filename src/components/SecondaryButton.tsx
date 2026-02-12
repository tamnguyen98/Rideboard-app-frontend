import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    ActivityIndicator,
    ViewStyle,
    TextStyle,
} from 'react-native';
import { useTheme } from '@/theme';

interface SecondaryButtonProps {
    title: string;
    onPress: () => void;
    disabled?: boolean;
    loading?: boolean;
    fullWidth?: boolean;
    style?: ViewStyle;
}

export const SecondaryButton: React.FC<SecondaryButtonProps> = ({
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
        backgroundColor: 'transparent',
        borderRadius: theme.radius.button,
        borderWidth: 1,
        borderColor: theme.colors.border.subtle,
        paddingVertical: theme.spacing.md,
        paddingHorizontal: theme.spacing.xl,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 48,
        opacity: isDisabled ? 0.5 : 1,
        width: fullWidth ? '100%' : undefined,
        // NO glow for secondary buttons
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
