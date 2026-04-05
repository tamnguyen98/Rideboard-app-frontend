import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView, useWindowDimensions } from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { useRoute } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { legalService } from '@/services';
import Markdown, { MarkdownIt } from 'react-native-markdown-display';

export const MarkdownDocumentScreen: React.FC = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const route = useRoute<any>();
    const { documentType } = route.params;

    const { width } = useWindowDimensions();
    const isDesktop = width >= 768;

    const { data, isLoading, error } = useQuery({
        queryKey: ['legalDocument', documentType],
        queryFn: () => legalService.getDocument(documentType),
    });

    if (isLoading) {
        return (
            <View style={[styles.center, { backgroundColor: theme.colors.background.base }]}>
                <ActivityIndicator color={theme.colors.primary.base} size="large" />
            </View>
        );
    }

    if (error || !data) {
        return (
            <View style={[styles.center, { backgroundColor: theme.colors.background.base }]}>
                <Text style={{ color: theme.colors.error.base }}>{t('common.error')}</Text>
            </View>
        );
    }

    const markdownStyles = StyleSheet.create({
        body: { color: theme.colors.text.secondary, fontSize: 16, lineHeight: 24 },
        heading1: { color: theme.colors.text.primary, borderBottomWidth: 1, borderBottomColor: theme.colors.border.subtle, paddingBottom: 8, marginTop: 12 },
        heading2: { color: theme.colors.text.primary, marginTop: 24, marginBottom: 8, fontSize: 20 },
        heading3: { color: theme.colors.text.primary, marginTop: 16, marginBottom: 6, fontSize: 18 },
        list_item: { color: theme.colors.text.secondary, marginTop: 8 },
        bullet_list: { marginBottom: 16 },
        strong: { color: theme.colors.text.primary, fontWeight: 'bold' },
        link: { color: theme.colors.primary.base },
    });

    return (
        <ScrollView style={{ flex: 1, backgroundColor: theme.colors.background.base }}>
            <View style={[styles.container, isDesktop && { maxWidth: 800, alignSelf: 'center', width: '100%' }]}>
                <Text style={[styles.title, { color: theme.colors.text.primary }]}>{data.title}</Text>
                <Text style={[styles.lastUpdated, { color: theme.colors.text.muted }]}>
                    Last updated: {new Date(data.lastUpdated).toLocaleDateString()}
                </Text>
                
                <Markdown style={markdownStyles}>
                    {data.content}
                </Markdown>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, paddingBottom: 60 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    title: { fontSize: 28, fontWeight: 'bold', marginBottom: 4 },
    lastUpdated: { fontSize: 14, marginBottom: 32, fontStyle: 'italic' },
});
