import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme';

interface SectionHeaderProps {
    title: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ title }) => {
    const { theme } = useTheme();

    return (
        <View style={styles.container}>
            <Text style={[styles.text, { color: theme.colors.text.primary, fontSize: theme.typography.sectionHeader.size }]}>
                {title}
            </Text>
            <View style={[styles.line, { backgroundColor: theme.colors.primary.base }]} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 16,
        paddingHorizontal: 4,
    },
    text: {
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1.2,
    },
    line: {
        flex: 1,
        height: 1,
        marginLeft: 12,
        opacity: 0.3,
    },
});
