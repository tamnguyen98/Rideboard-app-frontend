import React, { useState } from 'react';
import {
    View,
    StyleSheet,
    TouchableOpacity,
    Platform,
} from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { SettingsSubPanel } from './SettingsSubPanel';
import { BlurView } from 'expo-blur';
import { useNavigation, useRoute } from '@react-navigation/native';

interface AppHeaderProps {
    onEditProfile?: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({ onEditProfile }) => {
    const { theme } = useTheme();
    const navigation = useNavigation<any>();
    const [settingsVisible, setSettingsVisible] = useState(false);

    const handleEditProfile = () => {
        if (onEditProfile) {
            onEditProfile();
        } else {
            // If not on Profile screen, navigate there
            navigation.navigate('Profile', { openEdit: true });
        }
    };

    return (
        <View style={[styles.safeArea, { backgroundColor: theme.colors.background.elevated }]}>
            <View style={styles.container}>
                <View style={styles.content}>
                    <View style={{ flex: 1 }} />
                    <View style={styles.rightButtons}>
                        <TouchableOpacity style={styles.iconButton} onPress={() => {/* Notifications placeholder */ }}>
                            <Ionicons name="notifications-outline" size={24} color={theme.colors.text.primary} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.iconButton} onPress={() => setSettingsVisible(true)}>
                            <Ionicons name="settings-outline" size={24} color={theme.colors.text.primary} />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            <SettingsSubPanel
                visible={settingsVisible}
                onClose={() => setSettingsVisible(false)}
                onEditProfile={handleEditProfile}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        zIndex: 1000,
    },
    container: {
        height: 60,
        overflow: 'hidden',
    },
    content: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    rightButtons: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconButton: {
        padding: 8,
        marginLeft: 8,
    },
});
