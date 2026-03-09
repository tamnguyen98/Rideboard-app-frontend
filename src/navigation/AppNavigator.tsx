import React, { useEffect, useState } from 'react';
import { NavigationContainer, createNavigationContainerRef, NavigationState } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/services/firebase';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import {
    LoginScreen,
    FeedScreen,
    CreateRideScreen,
    NotificationsScreen,
    ProfileScreen,
    RideEventDetailScreen,
    SearchScreen,
} from '@/screens';
import { View } from 'react-native';
import { AppHeader } from '@/components';

// ─── Navigator instances (module-level, stable) ───────────────────────────────
const Tab = createBottomTabNavigator();
const RootStack = createNativeStackNavigator();

// Ref accessible from anywhere for imperative goBack() without needing a hook
export const navigationRef = createNavigationContainerRef();

/** Walk a NavigationState tree to find the deepest active route. */
function getActiveRoute(state: NavigationState | undefined): { name: string; params?: object } | null {
    if (!state) return null;
    const route = state.routes[state.index ?? 0];
    if (route.state) return getActiveRoute(route.state as NavigationState);
    return { name: route.name, params: route.params as object | undefined };
}

// ─── MainTabs — STABLE top-level component ────────────────────────────────────
// IMPORTANT: Must be defined outside AppNavigator so its identity never changes
// between renders. Defining it inside AppNavigator would make React Navigation
// treat it as a new component on every re-render, remounting the tab subtree.
const MainTabs: React.FC = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                unmountOnBlur: false,
                tabBarStyle: {
                    backgroundColor: theme.colors.background.elevated,
                    borderTopColor: theme.colors.border.subtle,
                    borderTopWidth: 1,
                    paddingTop: 8,
                },
                tabBarActiveTintColor: theme.colors.primary.base,
                tabBarInactiveTintColor: theme.colors.text.muted,
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName: keyof typeof Ionicons.glyphMap;

                    if (route.name === 'Feed') {
                        iconName = focused ? 'bicycle' : 'bicycle-outline';
                    } else if (route.name === 'CreateRide') {
                        iconName = focused ? 'add-circle' : 'add-circle-outline';
                    } else if (route.name === 'Search') {
                        iconName = focused ? 'search' : 'search-outline';
                    } else if (route.name === 'Profile') {
                        iconName = focused ? 'person' : 'person-outline';
                    } else {
                        iconName = 'help';
                    }

                    return <Ionicons name={iconName} size={size} color={color} />;
                },
            })}
        >
            <Tab.Screen name="Feed" component={FeedScreen} options={{ tabBarLabel: t('navigation.feed') }} />
            <Tab.Screen name="CreateRide" component={CreateRideScreen} options={{ tabBarLabel: t('navigation.createRide') }} />
            <Tab.Screen name="Search" component={SearchScreen} options={{ tabBarLabel: t('navigation.search') }} />
            <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: t('navigation.profile') }} />
        </Tab.Navigator>
    );
};

// ─── AppNavigator ─────────────────────────────────────────────────────────────
export const AppNavigator: React.FC = () => {
    const { theme } = useTheme();
    const [user, setUser] = useState<User | null>(null);
    const [isSkipped, setIsSkipped] = useState(false);
    const [loading, setLoading] = useState(true);

    // Derived nav state for AppHeader — updated via onStateChange, not hooks
    const [canGoBack, setCanGoBack] = useState(false);
    const [isOnRideDetail, setIsOnRideDetail] = useState(false);
    const [rideDetailId, setRideDetailId] = useState<string | undefined>(undefined);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            if (currentUser) setIsSkipped(false);
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    const handleNavStateChange = (state: NavigationState | undefined) => {
        setCanGoBack(navigationRef.isReady() ? navigationRef.canGoBack() : false);
        const active = getActiveRoute(state);
        setIsOnRideDetail(active?.name === 'RideDetail');
        setRideDetailId(
            active?.name === 'RideDetail' ? (active.params as any)?.rideId : undefined
        );
    };

    if (loading) return null;

    return (
        <NavigationContainer ref={navigationRef} onStateChange={handleNavStateChange}>
            {!user && !isSkipped ? (
                <LoginScreen onSkip={() => setIsSkipped(true)} />
            ) : (
                <View style={{ flex: 1, backgroundColor: theme.colors.background.base }}>
                    <AppHeader
                        canGoBack={canGoBack}
                        isOnRideDetail={isOnRideDetail}
                        rideId={rideDetailId}
                        onGoBack={() => navigationRef.isReady() && navigationRef.goBack()}
                    />
                    <RootStack.Navigator screenOptions={{ headerShown: false, gestureEnabled: true }}>
                        <RootStack.Screen name="MainTabs" component={MainTabs} />
                        <RootStack.Screen name="RideDetail" component={RideEventDetailScreen} />
                        <RootStack.Screen name="Login" component={LoginScreen} />
                        <RootStack.Screen name="EditRide" component={CreateRideScreen} />
                    </RootStack.Navigator>
                </View>
            )}
        </NavigationContainer>
    );
};
