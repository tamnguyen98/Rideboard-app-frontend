import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { RideEventForm } from '@/components/RideEventForm';
import { rideEventService } from '@/services';
import { CreateRideEventDto, UpdateRideEventDto, RideEventDto } from '@/types/dtos';
import { useQueryClient, useMutation, useQuery } from '@tanstack/react-query';
import { RootStackParamList } from '@/navigation/types';

// Union type for route props: either default (Tab) or EditRide (Stack)
type CreateRideScreenRouteProp = RouteProp<RootStackParamList, 'EditRide'>;

export const CreateRideScreen: React.FC = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const navigation = useNavigation();
    const route = useRoute<CreateRideScreenRouteProp>();
    const queryClient = useQueryClient();

    // Set dynamic header title
    React.useLayoutEffect(() => {
        const isEdit = !!route.params?.rideId;
        navigation.setOptions({
            title: isEdit ? t('ride.edit.title') : t('ride.create.title')
        });
    }, [navigation, route.params, t]);

    // Check if we are in Edit Mode
    const rideId = route.params?.rideId;
    const isEditMode = !!rideId;

    const { data: rideData, isLoading: isFetching } = useQuery({
        queryKey: ['ride', rideId],
        queryFn: () => rideEventService.getRideEventById(rideId!),
        enabled: isEditMode,
    });

    const createMutation = useMutation({
        mutationFn: (data: CreateRideEventDto) => rideEventService.createRideEvent(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['rides'] });
            Alert.alert(t('common.success'), t('ride.create.success'), [
                {
                    text: 'OK',
                    onPress: () => {
                        // Use reset to go back to Feed and clear the current stack
                        navigation.reset({
                            index: 0,
                            routes: [{ name: 'Feed' as any }],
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
