import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, useWindowDimensions } from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

export const AboutScreen: React.FC = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const navigation = useNavigation<any>();
    
    const { width } = useWindowDimensions();
    const isDesktop = width >= 768;

    const options = [
        { title: 'Privacy Policy', documentType: 'privacy-policy' },
        { title: 'Terms of Service', documentType: 'terms-of-service' },
    ];

    return (
        <View style={{ flex: 1, backgroundColor: theme.colors.background.base }}>
            <View style={[styles.container, isDesktop && { maxWidth: 800, alignSelf: 'center', width: '100%' }]}>
                <Text style={[styles.title, { color: theme.colors.text.primary }]}>{t('common.about')}</Text>
                
                <View style={[styles.listWrapper, { backgroundColor: theme.colors.background.card, borderColor: theme.colors.border.subtle }]}>
                    {options.map((item, index) => (
                        <TouchableOpacity
                            key={item.documentType}
                            style={[styles.item, { 
                                borderBottomWidth: index < options.length - 1 ? 1 : 0,
                                borderBottomColor: theme.colors.border.subtle,
                            }]}
                            onPress={() => navigation.navigate('MarkdownDocument', { documentType: item.documentType })}
                        >
                            <Text style={[styles.itemText, { color: theme.colors.text.primary }]}>{item.title}</Text>
                            <Ionicons name="chevron-forward" size={20} color={theme.colors.text.muted} />
                        </TouchableOpacity>
                    ))}
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16 },
    title: { fontSize: 24, fontWeight: 'bold', marginBottom: 24, paddingLeft: 8 },
    listWrapper: { borderRadius: 16, overflow: 'hidden', borderWidth: 1 },
    item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
    itemText: { fontSize: 16, fontWeight: '500' },
});
