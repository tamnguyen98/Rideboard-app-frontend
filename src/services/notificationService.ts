import api from './api';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

export const notificationService = {
    // TODO: call this after login successfully
    registerForPushNotificationsAsync: async (): Promise<void> => {
        const expoToken = await getExpoPushTokenData();
        console.log('Expo Token:', expoToken);

        if (expoToken) {
            await api.post('/api/device-tokens/register', {
                expoPushToken: expoToken,
                platform: Platform.OS,
            });
        }
    }
}

async function getExpoPushTokenData() {
    if (!Device.isDevice) {
        console.log('Must use physical device for Push Notifications');
        return null;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
    }

    if (finalStatus !== 'granted') {
        console.log('Permission not granted');
        return null;
    }

    const tokenData = await Notifications.getExpoPushTokenAsync({
        projectId: Constants.expoConfig?.extra?.eas?.projectId,
    });

    return tokenData.data; // THIS is the Expo push token
}