import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { DiscussionEntryDto } from '@/types/dtos';
import { useTheme } from '@/theme';
import { Avatar } from './Avatar';
import { formatDistanceToNow } from 'date-fns';

interface DiscussionEntryItemProps {
    entry: DiscussionEntryDto;
}

export const DiscussionEntryItem: React.FC<DiscussionEntryItemProps> = ({ entry }) => {
    const { theme } = useTheme();

    return (
        <View style={[styles.container, { borderBottomColor: theme.colors.border.subtle }]}>
            <Avatar
                imageUrl={entry.user.avatarUrl}
                displayName={entry.user.displayName}
                size="sm"
                style={{ marginTop: 4 }}
            />
            <View style={styles.content}>
                <View style={styles.header}>
                    <Text style={{ color: theme.colors.text.primary, fontWeight: 'bold' }}>
                        {entry.user.displayName}
                    </Text>
                    <Text style={{ color: theme.colors.text.muted, fontSize: theme.typography.small.size }}>
                        {formatDistanceToNow(new Date(entry.timestamp), { addSuffix: true })}
                    </Text>
                </View>
                <Text style={{ color: theme.colors.text.secondary, marginTop: 4, lineHeight: 20 }}>
                    {entry.content}
                    {entry.isEdited && (
                        <Text style={{ color: theme.colors.text.muted, fontSize: 10, fontStyle: 'italic' }}>
                            {' '}(edited)
                        </Text>
                    )}
                </Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        paddingVertical: 12,
        borderBottomWidth: 1,
    },
    content: {
        flex: 1,
        marginLeft: 12,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    }
});
