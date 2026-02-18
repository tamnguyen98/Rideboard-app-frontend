import React, { useEffect, useState } from 'react';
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
} from '@/screens';

const Tab = createBottomTabNavigator();
const FeedStack = createNativeStackNavigator();

// Feed Stack (Feed -> Detail -> Edit)
const FeedStackNavigator = () => {
    const { theme } = useTheme();
    return (
        <FeedStack.Navigator
            screenOptions={{
                headerStyle: { backgroundColor: theme.colors.background.elevated },
                headerTintColor: theme.colors.text.primary,
                headerTitleStyle: { fontWeight: 'bold' },
            }}
        >
            <FeedStack.Screen
                name="FeedList"
                component={FeedScreen}
                options={{ headerShown: false }}
            />
            <FeedStack.Screen
                name="RideDetail"
                component={RideEventDetailScreen}
                options={{ title: 'Ride Details' }}
            />
            <FeedStack.Screen
                name="EditRide"
                component={CreateRideScreen}
                options={{ title: 'Edit Ride' }}
            />
        </FeedStack.Navigator>
    );
};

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

    if (!user && !isSkipped) {
        return <LoginScreen onSkip={() => setIsSkipped(true)} />;
    }

    return (
        <NavigationContainer>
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
                        } else if (route.name === 'Notifications') {
                            iconName = focused ? 'notifications' : 'notifications-outline';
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
                    component={FeedStackNavigator}
                    options={{ tabBarLabel: t('navigation.feed') }}
                />
                <Tab.Screen
                    name="CreateRide"
                    component={CreateRideScreen}
                    options={{ tabBarLabel: t('navigation.createRide') }}
                />
                <Tab.Screen
                    name="Notifications"
                    component={NotificationsScreen}
                    options={{ tabBarLabel: t('navigation.notifications') }}
                />
                <Tab.Screen
                    name="Profile"
                    component={ProfileScreen}
                    options={{ tabBarLabel: t('navigation.profile') }}
                />
            </Tab.Navigator>
        </NavigationContainer>
    );
};
