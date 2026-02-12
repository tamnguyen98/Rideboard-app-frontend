import React from 'react';
import { View, TouchableOpacity, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';

interface RatingStarsProps {
    rating: number; // 0 to 5
    size?: number;
    interactive?: boolean;
    onRatingChange?: (rating: number) => void;
    style?: ViewStyle;
}

export const RatingStars: React.FC<RatingStarsProps> = ({
    rating,
    size = 16,
    interactive = false,
    onRatingChange,
    style,
}) => {
    const { theme } = useTheme();
    const maxStars = 5;

    const handlePress = (selectedRating: number) => {
        if (interactive && onRatingChange) {
            onRatingChange(selectedRating);
        }
    };

    const renderStar = (index: number) => {
        const starValue = index + 1;
        let iconName: keyof typeof Ionicons.glyphMap = 'star-outline';

        if (rating >= starValue) {
            iconName = 'star';
        } else if (rating >= starValue - 0.5) {
            iconName = 'star-half';
        }

        // Interactive mode only supports full integers for simplicity in MVP
        if (interactive) {
            return (
                <TouchableOpacity
                    key={index}
                    onPress={() => handlePress(starValue)}
                    activeOpacity={0.7}
                    style={{ marginRight: 4 }}
                >
                    <Ionicons
                        name={rating >= starValue ? 'star' : 'star-outline'}
                        size={size}
                        color={rating >= starValue ? theme.colors.gold.base : theme.colors.text.muted}
                    />
                </TouchableOpacity>
            );
        }

        return (
            <View key={index} style={{ marginRight: 2 }}>
                <Ionicons
                    name={iconName}
                    size={size}
                    color={theme.colors.gold.base}
                />
            </View>
        );
    };

    return (
        <View style={[{ flexDirection: 'row', alignItems: 'center' }, style]}>
            {Array.from({ length: maxStars }).map((_, index) => renderStar(index))}
        </View>
    );
};
