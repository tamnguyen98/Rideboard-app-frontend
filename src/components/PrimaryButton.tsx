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
    };

    const getDynamicStyle = ({ pressed, hovered, focused }: any) => {
        let dynamicStyle: ViewStyle = { ...buttonStyle };
        
        if (pressed) {
            dynamicStyle.backgroundColor = theme.colors.primary.pressed;
            dynamicStyle.opacity = isDisabled ? 0.5 : 0.9;
        } else if (hovered && !isDisabled) {
            dynamicStyle.backgroundColor = theme.colors.primary.pressed; // Hover state mapped to pressed color for Web
        }

        if (focused && !isDisabled) {
            // Web Focus ring
            dynamicStyle.borderColor = theme.colors.primary.base;
            dynamicStyle.borderWidth = 2;
        }

        const glowStyle = theme.glowEnabled && !isDisabled
            ? Platform.OS === 'web'
                ? { filter: `drop-shadow(0px 0px 12px ${theme.colors.primary.glow})` } as any
                : {
                    shadowColor: theme.colors.primary.glow,
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: 1,
                    shadowRadius: 12,
                    elevation: 0, // No elevation on Android, glow only
                }
            : {};

        return [dynamicStyle, glowStyle, style];
    };

    const textStyle: TextStyle = {
        color: theme.colors.primary.textOn,
        fontSize: theme.typography.body.size,
        fontWeight: '600',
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
                <ActivityIndicator color={theme.colors.primary.textOn} />
            ) : (
                <Text style={textStyle}>{title}</Text>
            )}
        </Pressable>
    );
};
