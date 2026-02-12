import React from 'react';
import { View, Text, Image, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '@/theme';

interface AvatarProps {
    imageUrl?: string | null;
    displayName?: string | null;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    style?: ViewStyle;
}

export const Avatar: React.FC<AvatarProps> = ({
    imageUrl,
    displayName,
    size = 'md',
    style,
}) => {
    const { theme } = useTheme();

    // Map size prop to dimensions
    const sizeMap = {
        sm: 32,
        md: 40,
        lg: 56,
        xl: 80,
    };

    const dimension = sizeMap[size];
    const fontSizeMap = {
        sm: 12,
        md: 16,
        lg: 22,
        xl: 32,
    };

    const getInitials = (name?: string | null) => {
        if (!name) return '?';
        const parts = name.trim().split(' ');
        if (parts.length === 1) {
            return parts[0].substring(0, 2).toUpperCase();
        }
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    };

    const containerStyle: ViewStyle = {
        width: dimension,
        height: dimension,
        borderRadius: dimension / 2,
        backgroundColor: theme.colors.background.card,
        borderWidth: 1,
        borderColor: theme.colors.border.subtle,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        ...style,
        // STRICT RULE: No glow on avatars
    };

    const textStyle: TextStyle = {
        color: theme.colors.text.secondary,
        fontSize: fontSizeMap[size],
        fontWeight: '600',
    };

    if (imageUrl) {
        return (
            <View style={containerStyle}>
                <Image
                    source={{ uri: imageUrl }}
                    style={{ width: dimension, height: dimension }}
                    resizeMode="cover"
                />
            </View>
        );
    }

    return (
        <View style={containerStyle}>
            <Text style={textStyle}>{getInitials(displayName)}</Text>
        </View>
    );
};
