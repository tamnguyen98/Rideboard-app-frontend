import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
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

const FeedStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const RootStack = createNativeStackNavigator();

import { AppHeader, GuestWarningBanner } from '@/components';

export const AppNavigator: React.FC = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const [user, setUser] = useState<User | null>(null);
    const [isSkipped, setIsSkipped] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            if (currentUser) {
                setIsSkipped(false); // Reset skip if user logs in
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    if (loading) {
        return null;
    }

    const MainTabs = () => (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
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
            <Tab.Screen
                name="Feed"
                component={FeedScreen}
                options={{ tabBarLabel: t('navigation.feed') }}
            />
            <Tab.Screen
                name="CreateRide"
                component={CreateRideScreen}
                options={{ tabBarLabel: t('navigation.createRide') }}
            />
            <Tab.Screen
                name="Search"
                component={SearchScreen}
                options={{ tabBarLabel: t('navigation.search') }}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{ tabBarLabel: t('navigation.profile') }}
            />
        </Tab.Navigator>
    );

    return (
        <NavigationContainer>
            {!user && !isSkipped ? (
                <LoginScreen onSkip={() => setIsSkipped(true)} />
            ) : (
                <View style={{ flex: 1, backgroundColor: theme.colors.background.base }}>
                    <AppHeader />
                    <RootStack.Navigator
                        screenOptions={{
                            headerStyle: { backgroundColor: theme.colors.background.elevated },
                            headerTintColor: theme.colors.text.primary,
                            headerTitleStyle: { fontWeight: 'bold' },
                        }}
                    >
                        <RootStack.Screen
                            name="MainTabs"
                            component={MainTabs}
                            options={{ headerShown: false }}
                        />
                        <RootStack.Screen
                            name="RideDetail"
                            component={RideEventDetailScreen}
                            options={{ title: t('ride.detail.title') || 'Ride Details' }}
                        />
                        <RootStack.Screen
                            name="Login"
                            component={LoginScreen}
                        />
                        <RootStack.Screen
                            name="EditRide"
                            component={CreateRideScreen}
                            options={{ title: t('ride.edit.title') || 'Edit Ride' }}
                        />
                    </RootStack.Navigator>
                </View>
            )}
        </NavigationContainer>
    );
};
