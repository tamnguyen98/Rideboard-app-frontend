import React, { useMemo, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    Modal,
    ScrollView,
    Keyboard,
    useWindowDimensions,
} from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useSearch, SearchHistoryItem } from '@/hooks/useSearch';
import { SearchEventCard } from '@/components/SearchEventCard';
import { RideEventDto } from '@/types/dtos';
import { useNavigation } from '@react-navigation/native';
import { auth } from '@/services';

// Simple Skeleton Component
const SkeletonCard = () => {
    const { theme } = useTheme();
    return (
        <View style={[styles.skeletonCard, { backgroundColor: theme.colors.background.card, borderRadius: theme.radius.card }]}>
            <View style={[styles.skeletonImage, { backgroundColor: theme.colors.background.elevated }]} />
            <View style={styles.skeletonContent}>
                <View style={[styles.skeletonLine, { width: '60%', backgroundColor: theme.colors.background.elevated }]} />
                <View style={[styles.skeletonLine, { width: '40%', backgroundColor: theme.colors.background.elevated, marginTop: 8 }]} />
            </View>
        </View>
    );
};

const MemoizedRideCard = React.memo(SearchEventCard);

export const SearchScreen: React.FC = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const navigation = useNavigation<any>();
    const [locationModalVisible, setLocationModalVisible] = useState(false);
    const user = auth.currentUser;
    const isGuest = !user;

    const { width } = useWindowDimensions();
    const isDesktop = width >= 768;

    const {
        query,
        setQuery,
        city,
        setCity,
        state,
        setState,
        results,
        isLoading,
        isLoadingMore,
        hasNextPage,
        error,
        recentSearches,
        clearRecentSearches,
        loadMore,
        retry,
    } = useSearch();

    const [tempCity, setTempCity] = useState(city || '');
    const [tempState, setTempState] = useState(state || '');

    const handleApplyLocation = () => {
        setCity(tempCity || undefined);
        setState(tempState || undefined);
        setLocationModalVisible(false);
    };

    const renderHeader = () => (
        <View style={[styles.header, { borderBottomColor: theme.colors.border.subtle }]}>
            <View style={[styles.searchBox, { backgroundColor: theme.colors.background.elevated }]}>
                <Ionicons name="search" size={20} color={theme.colors.text.muted} />
                <TextInput
                    style={[styles.input, { color: theme.colors.text.primary }]}
                    placeholder={t('search.placeholder')}
                    placeholderTextColor={theme.colors.text.muted}
                    value={query}
                    onChangeText={setQuery}
                    returnKeyType="search"
                    onSubmitEditing={() => Keyboard.dismiss()}
                />
                {query.length > 0 && (
                    <TouchableOpacity onPress={() => setQuery('')}>
                        <Ionicons name="close-circle" size={20} color={theme.colors.text.muted} />
                    </TouchableOpacity>
                )}
            </View>

            <TouchableOpacity
                style={styles.locationTrigger}
                onPress={() => setLocationModalVisible(true)}
            >
                <Ionicons name="location-outline" size={16} color={theme.colors.primary.base} />
                <Text style={[styles.locationText, { color: theme.colors.text.secondary }]}>
                    {city || state ? `${city || ''}${city && state ? ', ' : ''}${state || ''}` : t('search.anywhere')}
                </Text>
                <Ionicons name="chevron-down" size={16} color={theme.colors.text.muted} />
            </TouchableOpacity>
        </View>
    );

    const renderRecentSearches = () => (
        <View style={styles.recentContainer}>
            <View style={styles.recentHeader}>
                <Text style={[styles.sectionTitle, { color: theme.colors.text.primary }]}>
                    {t('search.recentSearches')}
                </Text>
                {recentSearches.length > 0 && (
                    <TouchableOpacity onPress={clearRecentSearches}>
                        <Text style={{ color: theme.colors.primary.base }}>{t('search.clearAll')}</Text>
                    </TouchableOpacity>
                )}
            </View>
            {recentSearches.map((item, index) => (
                <TouchableOpacity
                    key={`${index}-${item.query}`}
                    style={[styles.recentItem, { borderBottomColor: theme.colors.border.subtle }]}
                    onPress={() => {
                        setQuery(item.query);
                        setCity(item.city);
                        setState(item.state);
                    }}
                >
                    <Ionicons name="time-outline" size={18} color={theme.colors.text.muted} />
                    <View style={{ marginLeft: 12 }}>
                        <Text style={{ color: theme.colors.text.primary }}>{item.query}</Text>
                        {(item.city || item.state) && (
                            <Text style={{ color: theme.colors.text.muted, fontSize: 12 }}>
                                {item.city}{item.city && item.state ? ', ' : ''}{item.state}
                            </Text>
                        )}
                    </View>
                </TouchableOpacity>
            ))}
        </View>
    );

    const renderEmpty = () => {
        if (query.length < 2) {
            return renderRecentSearches();
        }
        return (
            <View style={styles.center}>
                <Ionicons name="search-outline" size={64} color={theme.colors.text.muted} />
                <Text style={[styles.emptyText, { color: theme.colors.text.muted }]}>
                    {t('search.noResults')}
                </Text>
            </View>
        );
    };

    const renderFooter = () => {
        if (!isLoadingMore) return <View style={{ height: 40 }} />;
        return (
            <View style={{ paddingVertical: 20 }}>
                <ActivityIndicator color={theme.colors.primary.base} />
            </View>
        );
    };

    if (error && results.length === 0) {
        return (
            <View style={[styles.container, { backgroundColor: theme.colors.background.base }]}>
                {renderHeader()}
                <View style={styles.center}>
                    <Text style={{ color: theme.colors.error.base, marginBottom: 16 }}>{error}</Text>
                    <TouchableOpacity
                        style={[styles.retryButton, { backgroundColor: theme.colors.primary.base }]}
                        onPress={retry}
                    >
                        <Text style={{ color: theme.colors.primary.textOn }}>{t('common.retry')}</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    return (
        <View style={{ flex: 1, backgroundColor: theme.colors.background.base }}>
            <View style={[styles.container, { backgroundColor: theme.colors.background.base }, isDesktop && { maxWidth: 800, alignSelf: 'center', width: '100%' }]}>
                {renderHeader()}

            {isGuest ? (
                <View style={styles.center}>
                    <Ionicons name="lock-closed-outline" size={64} color={theme.colors.text.muted} />
                    <Text style={[styles.emptyText, { color: theme.colors.text.muted, marginTop: 24 }]}>
                        {t('common.loginRequired')} {/* Or use a specific guest search message if added to en.json */}
                        {"\n"}{t('common.loginRequiredMessage')}
                    </Text>
                    <TouchableOpacity
                        style={[styles.retryButton, { backgroundColor: theme.colors.primary.base, marginTop: 24 }]}
                        onPress={() => navigation.navigate('Login', { redirectRoute: 'Search' })}
                    >
                        <Text style={{ color: theme.colors.primary.textOn, fontWeight: 'bold' }}>{t('auth.login')}</Text>
                    </TouchableOpacity>
                </View>
            ) : isLoading && query.length >= 2 ? (
                <View style={{ padding: 16 }}>
                    <SkeletonCard />
                    <SkeletonCard />
                    <SkeletonCard />
                </View>
            ) : (
                <FlatList
                    data={results}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <MemoizedRideCard
                            ride={item}
                            onPress={() => navigation.navigate('RideDetail', { rideId: item.id })}
                            style={{ marginHorizontal: 16 }}
                        />
                    )}
                    ListEmptyComponent={renderEmpty}
                    onEndReached={loadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={renderFooter}
                    contentContainerStyle={results.length === 0 ? { flex: 1 } : null}
                />
            )}

            <Modal
                visible={locationModalVisible}
                animationType="slide"
                transparent={true}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: theme.colors.background.elevated }]}>
                        <View style={styles.modalHeader}>
                            <Text style={[styles.modalTitle, { color: theme.colors.text.primary }]}>
                                {t('search.location.select')}
                            </Text>
                            <TouchableOpacity onPress={() => setLocationModalVisible(false)}>
                                <Ionicons name="close" size={24} color={theme.colors.text.primary} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.modalBody}>
                            <Text style={[styles.label, { color: theme.colors.text.muted }]}>{t('search.location.city')}</Text>
                            <TextInput
                                style={[styles.modalInput, { backgroundColor: theme.colors.background.card, color: theme.colors.text.primary }]}
                                value={tempCity}
                                onChangeText={setTempCity}
                                placeholder="e.g. Los Angeles"
                                placeholderTextColor={theme.colors.text.muted}
                            />

                            <Text style={[styles.label, { color: theme.colors.text.muted, marginTop: 16 }]}>{t('search.location.state')}</Text>
                            <TextInput
                                style={[styles.modalInput, { backgroundColor: theme.colors.background.card, color: theme.colors.text.primary }]}
                                value={tempState}
                                onChangeText={setTempState}
                                placeholder="e.g. CA"
                                placeholderTextColor={theme.colors.text.muted}
                                autoCapitalize="characters"
                            />
                        </View>

                        <TouchableOpacity
                            style={[styles.applyButton, { backgroundColor: theme.colors.primary.base }]}
                            onPress={handleApplyLocation}
                        >
                            <Text style={{ color: theme.colors.primary.textOn, fontWeight: 'bold' }}>
                                {t('common.confirm')}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        padding: 16,
        borderBottomWidth: 1,
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        height: 44,
        borderRadius: 12,
    },
    input: {
        flex: 1,
        marginLeft: 8,
        fontSize: 16,
    },
    locationTrigger: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 12,
    },
    locationText: {
        marginLeft: 4,
        marginRight: 4,
        fontSize: 14,
    },
    recentContainer: {
        padding: 16,
    },
    recentHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    recentItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    emptyText: {
        marginTop: 16,
        textAlign: 'center',
        fontSize: 16,
    },
    retryButton: {
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 24,
    },
    skeletonCard: {
        height: 200,
        marginBottom: 16,
        overflow: 'hidden',
    },
    skeletonImage: {
        height: 120,
    },
    skeletonContent: {
        padding: 12,
    },
    skeletonLine: {
        height: 14,
        borderRadius: 4,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        minHeight: 400,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    modalBody: {
        flex: 1,
    },
    label: {
        fontSize: 14,
        marginBottom: 8,
    },
    modalInput: {
        height: 48,
        borderRadius: 12,
        paddingHorizontal: 16,
        fontSize: 16,
    },
    applyButton: {
        height: 52,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 24,
    },
});
