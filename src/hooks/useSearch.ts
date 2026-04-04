import { useState, useEffect, useCallback, useRef } from 'react';
import { rideEventService, SearchRideEventsParams } from '@/services/rideEventService';
import { RideEventDto } from '@/types/dtos';
import { auth } from '@/services';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { debounce } from 'lodash';

const BASE_HISTORY_KEY = 'rideboard_recent_searches';
const CACHE_TTL = 20000; // 20 seconds

interface CacheEntry {
    data: RideEventDto[];
    expiresAt: number;
    page: number;
    hasNextPage: boolean;
}

export type SearchHistoryItem = {
    query: string;
    city?: string;
    state?: string;
    timestamp: number;
};

export const useSearch = () => {
    const [userIdentifier, setUserIdentifier] = useState<string>('guest');
    const [query, setQuery] = useState('');
    const [city, setCity] = useState<string | undefined>();
    const [state, setState] = useState<string | undefined>();

    const [results, setResults] = useState<RideEventDto[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [hasNextPage, setHasNextPage] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [recentSearches, setRecentSearches] = useState<SearchHistoryItem[]>([]);

    const cache = useRef<Record<string, CacheEntry>>({});
    const pageSize = 15;

    // Get the unique key for the current user
    const getHistoryKey = (id: string) => `${BASE_HISTORY_KEY}_${id}`;

    // Track user identity changes
    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((user) => {
            const newId = user?.email || user?.uid || 'guest';
            setUserIdentifier(newId);
        });
        return unsubscribe;
    }, []);

    // Load recent searches when identity changes
    useEffect(() => {
        loadRecentSearches(userIdentifier);
    }, [userIdentifier]);

    const loadRecentSearches = async (id: string) => {
        try {
            const stored = await AsyncStorage.getItem(getHistoryKey(id));
            if (stored) {
                setRecentSearches(JSON.parse(stored));
            } else {
                setRecentSearches([]);
            }
        } catch (e) {
            console.error('Failed to load recent searches', e);
        }
    };

    const saveSearch = async (q: string, c?: string, s?: string) => {
        if (q.trim().length < 2) return;

        try {
            const newItem: SearchHistoryItem = {
                query: q.trim(),
                city: c,
                state: s,
                timestamp: Date.now(),
            };

            const updated = [
                newItem,
                ...recentSearches.filter(
                    (item) => !(item.query === newItem.query && item.city === newItem.city && item.state === newItem.state)
                ),
            ].slice(0, 5);

            setRecentSearches(updated);
            await AsyncStorage.setItem(getHistoryKey(userIdentifier), JSON.stringify(updated));
        } catch (e) {
            console.error('Failed to save search', e);
        }
    };

    const clearRecentSearches = async () => {
        try {
            await AsyncStorage.removeItem(getHistoryKey(userIdentifier));
            setRecentSearches([]);
        } catch (e) {
            console.error('Failed to clear searches', e);
        }
    };

    const getCacheKey = (q: string, lCity?: string, lState?: string) => `${q}_${lCity || ''}_${lState || ''}`;

    const executeSearch = async (
        searchQuery: string,
        searchCity?: string,
        searchState?: string,
        targetPage: number = 1,
        isLoadMore: boolean = false
    ) => {
        if (searchQuery.length < 2) {
            setResults([]);
            setHasNextPage(false);
            return;
        }

        const cacheKey = getCacheKey(searchQuery, searchCity, searchState);
        const cached = cache.current[cacheKey];

        if (!isLoadMore && cached && cached.expiresAt > Date.now()) {
            setResults(cached.data);
            setHasNextPage(cached.hasNextPage);
            setPage(cached.page);
            return;
        }

        if (isLoadMore) {
            setIsLoadingMore(true);
        } else {
            setIsLoading(true);
        }
        setError(null);

        try {
            const params: SearchRideEventsParams = {
                query: searchQuery,
                city: searchCity,
                state: searchState,
                page: targetPage,
                pageSize,
            };

            // Note: Backend recommendation is to return PaginatedResponse.
            // Currently rideEventService returns RideEventDto[].
            // We simulate hasNextPage logic for now if backend doesn't provide it.
            const data = (await rideEventService.searchRideEvents(params)).items;

            const newResults = isLoadMore ? [...results, ...data] : data;
            const hasMore = data.length === pageSize;

            setResults(newResults);
            console.log(results);
            setHasNextPage(hasMore);
            setPage(targetPage);

            // Update cache for the first page
            if (targetPage === 1) {
                cache.current[cacheKey] = {
                    data,
                    expiresAt: Date.now() + CACHE_TTL,
                    page: 1,
                    hasNextPage: hasMore,
                };
            }

            if (!isLoadMore) {
                saveSearch(searchQuery, searchCity, searchState);
            }
        } catch (e) {
            setError('Failed to fetch results. Please try again.');
            console.error(e);
        } finally {
            setIsLoading(false);
            setIsLoadingMore(false);
        }
    };

    // Debounced search for query changes
    const debouncedSearch = useCallback(
        debounce((q: string, c?: string, s?: string) => {
            executeSearch(q, c, s, 1, false);
        }, 400),
        []
    );

    useEffect(() => {
        if (query.length >= 2) {
            debouncedSearch(query, city, state);
        } else {
            setResults([]);
            setHasNextPage(false);
        }
    }, [query]);

    // Handle location changes immediately if query exists
    useEffect(() => {
        if (query.length >= 2) {
            executeSearch(query, city, state, 1, false);
        }
    }, [city, state]);

    const loadMore = () => {
        if (hasNextPage && !isLoadingMore && !isLoading) {
            executeSearch(query, city, state, page + 1, true);
        }
    };

    return {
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
        retry: () => executeSearch(query, city, state, page, false),
    };
};
