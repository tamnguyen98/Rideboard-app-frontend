import React from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '@/theme';

interface BadgeProps {
    label: string;
    variant?: 'default' | 'outline' | 'accent' | 'gold' | 'warning' | 'error' | 'category-ride' | 'category-social';
    /** Override border radius. Used for pill shape (category badges). */
    pill?: boolean;
    style?: ViewStyle;
}

export const Badge: React.FC<BadgeProps> = ({
    label,
    variant = 'default',
    style,
}) => {
    const { theme } = useTheme();

    let backgroundColor = theme.colors.background.elevated;
    let borderColor = 'transparent';
    let textColor = theme.colors.text.secondary;
    let borderWidth = 0;

    switch (variant) {
        case 'outline':
            backgroundColor = 'transparent';
            borderColor = theme.colors.border.subtle;
            borderWidth = 1;
            textColor = theme.colors.text.secondary;
            break;
        case 'accent':
            backgroundColor = theme.colors.secondary.tint;
            textColor = theme.colors.secondary.base;
            break;
        case 'gold':
            // Gold tint
            backgroundColor = 'rgba(250, 204, 21, 0.15)';
            textColor = theme.colors.gold.base;
            break;
        case 'warning':
            backgroundColor = 'rgba(245, 158, 11, 0.15)';
            textColor = theme.colors.warning.base;
            break;
        case 'error':
            backgroundColor = 'rgba(239, 68, 68, 0.15)';
            textColor = theme.colors.error.base;
            break;
        /**
         * DESIGN EXCEPTION: Category badges use pill shape (high border radius).
         * Documented in rideboard-ui-design-system.md § Pill Badge Exception.
         */
        case 'category-ride':
            // Ride → secondary.base (purple) per design spec
            backgroundColor = theme.colors.secondary.tint;
            textColor = theme.colors.secondary.base;
            break;
        case 'category-social':
            // Social → orange token (Classic Warm primary alignment) per design spec
            backgroundColor = theme.colors.orange.tint;
            textColor = theme.colors.orange.base;
            break;
        default:
            // Default is elevated background
            backgroundColor = theme.colors.background.elevated;
            textColor = theme.colors.text.secondary;
            break;
    }

    const containerStyle: ViewStyle = {
        paddingHorizontal: theme.spacing.sm,
        paddingVertical: theme.spacing.xs,
        borderRadius: 6, // Rounded rectangle (not pill)
        backgroundColor,
        borderWidth,
        borderColor,
        alignSelf: 'flex-start',
        ...style,
        // STRICT RULE: No glow on badges
    };

    const textStyle: TextStyle = {
        color: textColor,
        fontSize: 12, // small
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    };

    return (
        <View style={containerStyle}>
            <Text style={textStyle}>{label}</Text>
        </View>
    );
};
