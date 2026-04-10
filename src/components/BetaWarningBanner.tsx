import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
} from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { auth } from '@/services';
import { onAuthStateChanged } from 'firebase/auth';

export const BetaWarningBanner: React.FC = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    // Initialize with currentUser state to prevent flicker or missed layout cycles on native
    const [isVisible, setIsVisible] = useState(!!auth.currentUser);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setIsVisible(!!user);
        });
        return unsubscribe;
    }, []);

    if (!isVisible) return null;

    return (
        <View style={[
            styles.container,
            {
                backgroundColor: theme.colors.secondary.base,
            }
        ]}>
            <View style={styles.content}>
                <Ionicons name="flask-outline" size={20} color="#FFFFFF" />
                <Text style={[styles.text, { color: "#FFFFFF" }]}>
                    {t('common.betaWarning')}
                </Text>
                <TouchableOpacity onPress={() => setIsVisible(false)} style={styles.closeButton}>
                    <Ionicons name="close" size={20} color="#FFFFFF" />
                </TouchableOpacity>
            </View>
        </View>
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
