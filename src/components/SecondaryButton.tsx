import React from 'react';
import {
    Pressable,
    Text,
    StyleSheet,
    ActivityIndicator,
    ViewStyle,
    TextStyle,
    StyleProp,
    Platform,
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
    };

    const getDynamicStyle = ({ pressed, hovered, focused }: any) => {
        let dynamicStyle: ViewStyle = { ...buttonStyle };
        
        if (pressed) {
            dynamicStyle.backgroundColor = theme.colors.border.subtle; // Pressed state
        } else if (hovered && !isDisabled) {
            dynamicStyle.backgroundColor = theme.colors.border.subtle; // Hover State
        }

        if (focused && !isDisabled) {
            // Web Focus ring
            dynamicStyle.borderColor = theme.colors.primary.base;
            dynamicStyle.borderWidth = 2;
        }

        const glowStyle = theme.glowEnabled && glow && !isDisabled
            ? Platform.OS === 'web'
                ? { filter: `drop-shadow(0px 0px 10px ${theme.colors.secondary.glow})` } as any
                : {
                    shadowColor: theme.colors.secondary.glow,
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: 1,
                    shadowRadius: 10,
                    elevation: 0,
                }
            : {};

        return [dynamicStyle, glowStyle, style];
    };

    const textStyle: TextStyle = {
        color: theme.colors.text.primary,
        fontSize: theme.typography.body.size,
        fontWeight: '500',
        letterSpacing: 0.5,
    };

    return (
        <Pressable
            accessibilityRole="button"
            style={getDynamicStyle}
            onPress={onPress}
            disabled={isDisabled}
        >
            {loading ? (
                <ActivityIndicator color={theme.colors.text.primary} />
            ) : (
                <Text style={textStyle}>{title}</Text>
            )}
        </Pressable>
    );
};
