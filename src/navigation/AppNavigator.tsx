import React, { useEffect, useState } from 'react';
import { NavigationContainer, NavigationState } from '@react-navigation/native';
import { navigationRef } from './navigationRef';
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
    AboutScreen,
    MarkdownDocumentScreen,
    RestorationScreen,
} from '@/screens';
import { View, TouchableOpacity, GestureResponderEvent, Modal } from 'react-native';
import { AppHeader, EditProfileForm } from '@/components';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { profileService } from '@/services/profileService';

// ─── Navigator instances (module-level, stable) ───────────────────────────────
const Tab = createBottomTabNavigator();
const RootStack = createNativeStackNavigator();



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
    const [user, setUser] = useState<User | null>(auth.currentUser);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
        return unsubscribe;
    }, []);

    const isGuest = !user;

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

                    const opacity = (route.name === 'CreateRide' && isGuest) ? 0.4 : 1;
                    return <Ionicons name={iconName} size={size} color={color} style={{ opacity }} />;
                },
                tabBarLabelStyle: {
                    opacity: (route.name === 'CreateRide' && isGuest) ? 0.4 : 1,
                },
            })}
        >
            <Tab.Screen name="Feed" component={FeedScreen} options={{ tabBarLabel: t('navigation.feed') }} />
            <Tab.Screen
                name="CreateRide"
                component={CreateRideScreen}
                options={{
                    tabBarLabel: t('navigation.createRide'),
                    tabBarButton: (props) => {
                        const { style, children, onPress, ...rest } = props;
                        return (
                            <TouchableOpacity
                                style={style}
                                disabled={isGuest}
                                activeOpacity={isGuest ? 1 : 0.7}
                                onPress={(e: GestureResponderEvent) => {
                                    if (isGuest) {
                                        e.preventDefault();
                                    } else if (onPress) {
                                        onPress(e);
                                    }
                                }}
                            >
                                {children}
                            </TouchableOpacity>
                        );
                    }
                }}
            />
            <Tab.Screen name="Search" component={SearchScreen} options={{ tabBarLabel: t('navigation.search') }} />
            <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: t('navigation.profile') }} />
        </Tab.Navigator>
    );
};

// ─── AppNavigator ─────────────────────────────────────────────────────────────
export const AppNavigator: React.FC = () => {
    const insets = useSafeAreaInsets();
    const { theme } = useTheme();
    const [user, setUser] = useState<User | null>(null);
    const [isSkipped, setIsSkipped] = useState(false);
    const [loading, setLoading] = useState(true);

    // Derived nav state for AppHeader — updated via onStateChange, not hooks
    const [canGoBack, setCanGoBack] = useState(false);
    const [isOnRideDetail, setIsOnRideDetail] = useState(false);
    const [rideDetailId, setRideDetailId] = useState<string | undefined>(undefined);

    const [activeRouteName, setActiveRouteName] = useState<string | undefined>();
    const queryClient = useQueryClient();

    const { data: profile, isLoading: isProfileLoading } = useQuery({
        queryKey: ['myProfile'],
        queryFn: () => profileService.getMyProfile(),
        enabled: !!user,
    });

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
        setActiveRouteName(active?.name);
        setIsOnRideDetail(active?.name === 'RideDetail');
        setRideDetailId(
            active?.name === 'RideDetail' ? (active.params as any)?.rideId : undefined
        );
    };

    if (loading) return null;

    const linking = {
        prefixes: ['rideboard://', 'https://rideboard.app'],
        config: {
            screens: {
                MainTabs: {
                    initialRouteName: 'Feed',
                    screens: {
                        Feed: 'feed',
                        CreateRide: 'create',
                        Search: 'search',
                        Profile: 'profile',
                    }
                },
                About: 'about',
                MarkdownDocument: 'about/:documentType',
                RideDetail: 'ride/:rideId',
                Login: 'login',
                EditRide: 'ride/edit/:rideId',
            }
        }
    };

    const isPublicRoute = activeRouteName === 'About' || activeRouteName === 'MarkdownDocument';
    const isLoginScreen = activeRouteName === 'LoginOnboarding' || activeRouteName === 'Login' || (!activeRouteName && !user && !isSkipped);

    return (
        <NavigationContainer ref={navigationRef} onStateChange={handleNavStateChange} linking={linking as any}>
            <View style={{ flex: 1, backgroundColor: theme.colors.background.base }}>
                {!isLoginScreen && (
                    <AppHeader
                        canGoBack={canGoBack}
                        isOnRideDetail={isOnRideDetail}
                        rideId={rideDetailId}
                        onGoBack={() => navigationRef.isReady() && navigationRef.goBack()}
                    />
                )}
                <RootStack.Navigator screenOptions={{ headerShown: false, gestureEnabled: true }}>
                    {(!user && !isSkipped) && (
                        <RootStack.Screen 
                            name="LoginOnboarding" 
                            options={{ animationTypeForReplace: 'pop' }}
                        >
                            {(props) => <LoginScreen {...props} onSkip={() => setIsSkipped(true)} />}
                        </RootStack.Screen>
                    )}
                    <RootStack.Screen name="MainTabs" component={MainTabs} />
                    <RootStack.Screen name="RideDetail" component={RideEventDetailScreen} />
                    <RootStack.Screen name="MemberProfile" component={ProfileScreen} />
                    <RootStack.Screen name="About" component={AboutScreen} />
                    <RootStack.Screen name="MarkdownDocument" component={MarkdownDocumentScreen} />
                    <RootStack.Screen name="Login" component={LoginScreen} />
                    <RootStack.Screen name="Restoration" component={RestorationScreen} />
                    <RootStack.Screen name="EditRide" component={CreateRideScreen} />
                </RootStack.Navigator>
            </View>

            {user && profile?.status === 'Incomplete' && !isPublicRoute && (
                <Modal
                    visible={true}
                    animationType="slide"
                    transparent={false}
                    presentationStyle="fullScreen"
                >
                    <View style={{ flex: 1, backgroundColor: theme.colors.background.base, paddingTop: insets.top }}>
                        <EditProfileForm
                            profile={profile}
                            isOnboarding={true}
                            onCancel={() => {
                                // Cancel currently logs out in EditProfileForm
                                queryClient.setQueryData(['myProfile'], null);
                            }}
                            onSuccess={() => {
                                queryClient.invalidateQueries({ queryKey: ['myProfile'] });
                            }}
                        />
                    </View>
                </Modal>
            )}
        </NavigationContainer>
    );
};
