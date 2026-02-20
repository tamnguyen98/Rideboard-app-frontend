import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { Avatar } from '@/components/Avatar';
import { Badge } from '@/components/Badge';
import { formatDistanceToNow } from 'date-fns';
import { Ionicons } from '@expo/vector-icons';

// Mock Notification Data for MVP
interface NotificationDto {
    id: string;
    type: 'RSVP' | 'COMMENT' | 'RIDE_UPDATE' | 'REMINDER';
    title: string;
    body: string;
    timestamp: string;
    read: boolean;
    sender?: {
        avatarUrl?: string;
        displayName: string;
    };
    rideId?: string;
}

const MOCK_NOTIFICATIONS: NotificationDto[] = [
    {
        id: '1',
        type: 'RSVP',
        title: 'New RSVP',
        body: 'Alice is going to your ride "Sunset Cruise"',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        read: false,
        sender: { displayName: 'Alice' },
        rideId: 'ride-1'
    },
    {
        id: '2',
        type: 'COMMENT',
        title: 'New Comment',
        body: 'Bob commented: "Where exactly are we meeting?"',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        read: true,
        sender: { displayName: 'Bob' },
        rideId: 'ride-2'
    },
    {
        id: '3',
        type: 'RIDE_UPDATE',
        title: 'Ride Updated',
        body: 'The time for "Sunday Morning Blast" has changed.',
        timestamp: new Date(Date.now() - 172800000).toISOString(),
        read: true,
        rideId: 'ride-3'
    }
];

export const NotificationsScreen: React.FC = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const [notifications, setNotifications] = useState<NotificationDto[]>(MOCK_NOTIFICATIONS);
    const [refreshing, setRefreshing] = useState(false);

    const onRefresh = () => {
        setRefreshing(true);
        // Simulate fetch
        setTimeout(() => setRefreshing(false), 1000);
    };

    const markAsRead = (id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const renderItem = ({ item }: { item: NotificationDto }) => (
        <TouchableOpacity
            style={[
                styles.itemContainer,
                {
                    backgroundColor: item.read ? theme.colors.background.base : theme.colors.background.elevated,
                    borderBottomColor: theme.colors.border.subtle
                }
            ]}
            onPress={() => markAsRead(item.id)}
        >
            <View style={styles.iconContainer}>
                {item.type === 'RSVP' && <Ionicons name="people-circle" size={32} color={theme.colors.primary.base} />}
                {item.type === 'COMMENT' && <Ionicons name="chatbubble" size={32} color={theme.colors.secondary.base} />}
                {item.type === 'RIDE_UPDATE' && <Ionicons name="alert-circle" size={32} color={theme.colors.warning.base} />}
                {item.type === 'REMINDER' && <Ionicons name="alarm" size={32} color={theme.colors.gold.base} />}
            </View>

            <View style={{ flex: 1, marginLeft: 12 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                    <Text style={{
                        color: theme.colors.text.primary,
                        fontWeight: item.read ? 'normal' : 'bold',
                        fontSize: 16
                    }}>
                        {item.title}
                    </Text>
                    <Text style={{ color: theme.colors.text.muted, fontSize: 12 }}>
                        {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                    </Text>
                </View>
                <Text style={{ color: theme.colors.text.secondary }} numberOfLines={2}>
                    {item.body}
                </Text>
            </View>

            {!item.read && (
                <View style={{ justifyContent: 'center', paddingLeft: 8 }}>
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.primary.base }} />
                </View>
            )}
        </TouchableOpacity>
    );

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background.base }]}>
            <FlatList
                data={notifications}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary.base} />
                }
                ListEmptyComponent={
                    <View style={{ padding: 40, alignItems: 'center' }}>
                        <Ionicons name="notifications-off-outline" size={48} color={theme.colors.text.muted} />
                        <Text style={{ color: theme.colors.text.muted, marginTop: 16 }}>
                            {t('notifications.noNotifications')}
                        </Text>
                    </View>
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    itemContainer: {
        flexDirection: 'row',
        padding: 16,
        borderBottomWidth: 1,
    },
    iconContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        width: 40,
    }
});
