import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    Platform,
} from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { auth } from '@/services';
import { onAuthStateChanged } from 'firebase/auth';

export const GuestWarningBanner: React.FC = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const navigation = useNavigation<any>();
    const [isVisible, setIsVisible] = useState(false);
    const [fadeAnim] = useState(new Animated.Value(0));

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (!user) {
                setIsVisible(true);
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 500,
                    useNativeDriver: true,
                }).start();
            } else {
                setIsVisible(false);
                fadeAnim.setValue(0);
            }
        });
        return unsubscribe;
    }, [fadeAnim]);

    const handleDismiss = () => {
        Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
        }).start(() => setIsVisible(false));
    };

    if (!isVisible) return null;

    return (
        <Animated.View style={[
            styles.container,
            {
                backgroundColor: theme.colors.warning.base,
                opacity: fadeAnim,
            }
        ]}>
            <View style={styles.content}>
                <Ionicons name="warning-outline" size={20} color={theme.colors.primary.textOn} />
                <Text style={[styles.text, { color: theme.colors.primary.textOn }]}>
                    {t('common.guestWarning')}
                </Text>
                <TouchableOpacity onPress={handleDismiss} style={styles.closeButton}>
                    <Ionicons name="close" size={20} color={theme.colors.primary.textOn} />
                </TouchableOpacity>
            </View>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginHorizontal: 16,
        marginTop: 8,
        zIndex: 999,
        borderRadius: 12,
        padding: 12,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    text: {
        flex: 1,
        marginHorizontal: 10,
        fontSize: 13,
        fontWeight: 'bold',
    },
    closeButton: {
        padding: 4,
    },
});
