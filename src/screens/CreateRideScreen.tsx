import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { RideEventForm } from '@/components/RideEventForm';
import { rideEventService, auth } from '@/services';
import { CreateRideEventDto, UpdateRideEventDto } from '@/types/dtos';
import { useQueryClient, useMutation, useQuery } from '@tanstack/react-query';
import { RootStackParamList } from '@/navigation/types';
import { onAuthStateChanged } from 'firebase/auth';

// Union type for route props: either default (Tab) or EditRide (Stack)
type CreateRideScreenRouteProp = RouteProp<RootStackParamList, 'EditRide'>;

export const CreateRideScreen: React.FC = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const navigation = useNavigation<any>();
    const route = useRoute<CreateRideScreenRouteProp>();
    const queryClient = useQueryClient();
    const rideId = route.params?.rideId;
    const isEditMode = !!rideId;
    const [isGuest, setIsGuest] = useState(false);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (!user) {
                setIsGuest(true);
                navigation.navigate('Login', { redirectRoute: 'CreateRide' });
            } else {
                setIsGuest(false);
            }
        });
        return unsubscribe;
    }, [navigation]);

    // Set dynamic header title
    React.useLayoutEffect(() => {
        navigation.setOptions({
            title: isEditMode ? t('ride.edit.title') : t('ride.create.title')
        });
    }, [navigation, isEditMode, t]);

    const { data: rideData, isLoading: isFetching } = useQuery({
        queryKey: ['ride', rideId],
        queryFn: () => rideEventService.getRideEventById(rideId!),
        enabled: isEditMode && !isGuest,
    });

    const createMutation = useMutation({
        mutationFn: (data: CreateRideEventDto) => rideEventService.createRideEvent(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['rides'] });
            Alert.alert(t('common.success'), t('ride.create.success'), [
                {
                    text: 'OK',
                    onPress: () => {
                        navigation.reset({
                            index: 0,
                            routes: [{ name: 'MainTabs', params: { screen: 'Feed' } }],
                        });
                    }
                }
            ]);
        },
        onError: (error: any) => {
            Alert.alert(t('common.error'), error.message || t('ride.create.validation.createFailed'));
        }
    });

    const updateMutation = useMutation({
        mutationFn: (data: UpdateRideEventDto) => rideEventService.updateRideEvent(rideId!, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['ride', rideId] });
            queryClient.invalidateQueries({ queryKey: ['rides'] });
            Alert.alert(t('common.success'), t('ride.create.updateSuccess'), [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        },
        onError: (error: any) => {
            Alert.alert(t('common.error'), error.message || t('ride.create.validation.updateFailed'));
        }
    });

    const handleSubmit = (data: CreateRideEventDto | UpdateRideEventDto) => {
        if (isEditMode) {
            updateMutation.mutate(data);
        } else {
            createMutation.mutate(data as CreateRideEventDto);
        }
    };

    if (isGuest) return null;

    if (isEditMode && isFetching) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background.base }]}>
                <ActivityIndicator size="large" color={theme.colors.primary.base} />
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background.base }]}>
            <RideEventForm
                initialData={rideData}
                onSubmit={handleSubmit}
                loading={createMutation.isPending || updateMutation.isPending}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    }
});
