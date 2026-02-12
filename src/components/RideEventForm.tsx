import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, Alert, Platform, TouchableOpacity } from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { CreateRideEventDto, UpdateRideEventDto, RideEventDto } from '@/types/dtos';
import { PrimaryButton } from '@/components/PrimaryButton';
import { SecondaryButton } from '@/components/SecondaryButton';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';

interface RideEventFormProps {
    initialData?: RideEventDto;
    onSubmit: (data: CreateRideEventDto | UpdateRideEventDto) => void;
    loading?: boolean;
}

export const RideEventForm: React.FC<RideEventFormProps> = ({
    initialData,
    onSubmit,
    loading = false,
}) => {
    const { theme } = useTheme();
    const { t } = useTranslation();

    const [title, setTitle] = useState(initialData?.title || '');
    const [description, setDescription] = useState(initialData?.description || '');
    const [locationName, setLocationName] = useState(initialData?.meetupLocation?.address || ''); // Simplified for MVP
    const [city, setCity] = useState(initialData?.meetupLocation?.city || '');
    const [state, setState] = useState(initialData?.meetupLocation?.state || '');

    const [meetupTime, setMeetupTime] = useState(initialData ? new Date(initialData.meetupTimeUtc) : new Date());
    const [kickoffTime, setKickoffTime] = useState(initialData ? new Date(initialData.kickoffTimeUtc) : new Date(Date.now() + 3600000)); // +1 hour
    const [endTime, setEndTime] = useState(initialData ? new Date(initialData.endTimeUtc) : new Date(Date.now() + 10800000)); // +3 hours

    const [rules, setRules] = useState(''); // initialData might not have rules prop in DTO currently, but can add

    // Date picker state
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [currentDateField, setCurrentDateField] = useState<'meetup' | 'kickoff' | 'end' | null>(null);

    const handleDateChange = (event: any, selectedDate?: Date) => {
        // 1. Check if the user dismissed it first
        if (event.type === 'dismissed') {
            setShowDatePicker(false);
            setCurrentDateField(null);
            return;
        }

        // 2. If it's a valid change, hide the picker THEN update the time
        // This order is critical on Android to avoid the "dismiss" crash
        setShowDatePicker(false);

        if (selectedDate && currentDateField) {
            if (currentDateField === 'meetup') setMeetupTime(selectedDate);
            if (currentDateField === 'kickoff') setKickoffTime(selectedDate);
            if (currentDateField === 'end') setEndTime(selectedDate);
        }

        setCurrentDateField(null);
    };

    const openDatePicker = (field: 'meetup' | 'kickoff' | 'end') => {
        setCurrentDateField(field);
        setShowDatePicker(true);
    };

    const validate = () => {
        if (!title.trim()) return t('ride.create.rideName') + ' is required';
        if (!description.trim()) return t('ride.create.description') + ' is required';
        if (!locationName.trim() || !city.trim() || !state.trim()) return 'Location fields are required'; // Simplified

        // Time validation
        if (meetupTime >= kickoffTime) return 'Meetup time must be before Kickstands Up';
        if (kickoffTime >= endTime) return 'Kickstands Up must be before End Time';

        return null;
    };

    const handleSubmit = () => {
        const error = validate();
        if (error) {
            Alert.alert(t('common.error'), error);
            return;
        }

        const formData: CreateRideEventDto = {
            title,
            description,
            meetupLocation: {
                address: locationName,
                city,
                state,
                latitude: 0, // Mock for MVP, normally from map picker
                longitude: 0,
            },
            meetupTimeUtc: meetupTime.toISOString(),
            kickoffTimeUtc: kickoffTime.toISOString(),
            endTimeUtc: endTime.toISOString(),
            rules: rules || undefined,
        };

        onSubmit(formData);
    };

    return (
        <ScrollView style={styles.container}>
            <Text style={[styles.label, { color: theme.colors.text.secondary }]}>
                {t('ride.create.rideName')}
            </Text>
            <TextInput
                style={[styles.input, {
                    backgroundColor: theme.colors.background.card,
                    borderColor: theme.colors.border.subtle,
                    color: theme.colors.text.primary,
                    borderRadius: theme.radius.small
                }]}
                value={title}
                onChangeText={setTitle}
                placeholder="My Awesome Ride"
                placeholderTextColor={theme.colors.text.muted}
            />

            <Text style={[styles.label, { color: theme.colors.text.secondary }]}>
                {t('ride.create.description')}
            </Text>
            <TextInput
                style={[styles.input, {
                    backgroundColor: theme.colors.background.card,
                    borderColor: theme.colors.border.subtle,
                    color: theme.colors.text.primary,
                    borderRadius: theme.radius.small,
                    height: 100,
                    textAlignVertical: 'top'
                }]}
                value={description}
                onChangeText={setDescription}
                multiline
                placeholder="Describe the route, pace, and vibe..."
                placeholderTextColor={theme.colors.text.muted}
            />

            {/* Simplified Location Inputs */}
            <Text style={[styles.label, { color: theme.colors.text.secondary }]}>Location</Text>
            <TextInput
                style={[styles.input, { backgroundColor: theme.colors.background.card, borderColor: theme.colors.border.subtle, color: theme.colors.text.primary, borderRadius: theme.radius.small }]}
                value={locationName}
                onChangeText={setLocationName}
                placeholder="Address / Spot Name"
                placeholderTextColor={theme.colors.text.muted}
            />
            <View style={{ flexDirection: 'row', gap: 12 }}>
                <TextInput
                    style={[styles.input, { flex: 1, backgroundColor: theme.colors.background.card, borderColor: theme.colors.border.subtle, color: theme.colors.text.primary, borderRadius: theme.radius.small }]}
                    value={city}
                    onChangeText={setCity}
                    placeholder="City"
                    placeholderTextColor={theme.colors.text.muted}
                />
                <TextInput
                    style={[styles.input, { flex: 1, backgroundColor: theme.colors.background.card, borderColor: theme.colors.border.subtle, color: theme.colors.text.primary, borderRadius: theme.radius.small }]}
                    value={state}
                    onChangeText={setState}
                    placeholder="State"
                    placeholderTextColor={theme.colors.text.muted}
                />
            </View>

            {/* Time Pickers */}
            <Text style={[styles.label, { color: theme.colors.text.secondary }]}>Timings</Text>

            {['meetup', 'kickoff', 'end'].map((type) => {
                const label = type === 'meetup' ? t('ride.time.meetupLabel') :
                    type === 'kickoff' ? t('ride.time.kickoffLabel') :
                        t('ride.time.endLabel');
                const dateVal = type === 'meetup' ? meetupTime :
                    type === 'kickoff' ? kickoffTime :
                        endTime;

                return (
                    <TouchableOpacity
                        key={type}
                        style={[styles.timePicker, { backgroundColor: theme.colors.background.card, borderColor: theme.colors.border.subtle, borderRadius: theme.radius.small }]}
                        onPress={() => openDatePicker(type as any)}
                    >
                        <Text style={{ color: theme.colors.text.secondary }}>{label}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ color: theme.colors.text.primary, fontWeight: 'bold', marginRight: 8 }}>
                                {format(dateVal, 'MMM d, h:mm a')}
                            </Text>
                            <Ionicons name="calendar" size={20} color={theme.colors.primary.base} />
                        </View>
                    </TouchableOpacity>
                );
            })}

            {showDatePicker && (
                <View>
                    <DateTimePicker
                        value={
                            currentDateField === 'meetup' ? meetupTime :
                                currentDateField === 'kickoff' ? kickoffTime :
                                    endTime
                        }
                        mode="date" // Test with "date" only first to see if the crash stops
                        display="default"
                        onChange={handleDateChange}
                    />
                </View>
            )}

            <PrimaryButton
                title={initialData ? t('ride.create.submitEdit') : t('ride.create.submit')}
                onPress={handleSubmit}
                loading={loading}
                style={{ marginTop: 24, marginBottom: 40 }}
            />
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 20,
    },
    label: {
        fontSize: 14,
        marginBottom: 8,
        marginTop: 16,
        fontWeight: '500',
    },
    input: {
        borderWidth: 1,
        padding: 12,
        fontSize: 16,
        marginBottom: 4,
    },
    timePicker: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderWidth: 1,
        marginBottom: 12,
    }
});
