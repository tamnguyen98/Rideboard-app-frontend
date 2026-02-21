import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, Alert, Platform, TouchableOpacity } from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { CreateRideEventDto, UpdateRideEventDto, RideEventDto } from '@/types/dtos';
import { PrimaryButton } from '@/components/PrimaryButton';
import { SecondaryButton } from '@/components/SecondaryButton';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { format, addMinutes, addHours, set } from 'date-fns';
import { locationCache } from '@/utils/locationUtils';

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
    const [locationName, setLocationName] = useState(initialData?.meetupLocationName || '');
    const [city, setCity] = useState(initialData?.meetupCity || '');
    const [state, setState] = useState(initialData?.meetupState || '');
    const [postalCode, setPostalCode] = useState(''); // New fields per spec update
    const [country, setCountry] = useState('USA');

    const [meetupTime, setMeetupTime] = useState(initialData ? new Date(initialData.meetupTimeUtc) : new Date());
    const [kickoffTime, setKickoffTime] = useState(initialData ? new Date(initialData.kickoffTimeUtc) : addMinutes(new Date(), 30));
    const [endTime, setEndTime] = useState(initialData ? new Date(initialData.endTimeUtc) : addHours(new Date(), 4));

    const [rules, setRules] = useState(initialData?.rules || '');

    // Reset form when initialData changes or when reset requested
    useEffect(() => {
        if (initialData) {
            setTitle(initialData.title);
            setDescription(initialData.description);
            setLocationName(initialData.meetupLocationName);
            setCity(initialData.meetupCity);
            setState(initialData.meetupState);
            setPostalCode(initialData.meetupPostalCode || '');
            setCountry(initialData.meetupCountry);
            setMeetupTime(new Date(initialData.meetupTimeUtc));
            setKickoffTime(new Date(initialData.kickoffTimeUtc));
            setEndTime(new Date(initialData.endTimeUtc));
            setRules(initialData.rules || '');
        } else {
            // Reset to defaults for Create mode
            setTitle('');
            setDescription('');
            setLocationName('');
            setCity(locationCache.current?.city || '');
            setState(locationCache.current?.state || '');
            setPostalCode('');
            setCountry('USA');
            setMeetupTime(new Date());
            setKickoffTime(addMinutes(new Date(), 30));
            setEndTime(addHours(new Date(), 4));
            setRules('');
        }
    }, [initialData]);

    // Mount-time location autofill (already handled by the reset useEffect)
    // Removed old redundant mount-time effect to keep logic unified in one place.

    // Picker state
    const [pickerMode, setPickerMode] = useState<'date' | 'time'>('date');
    const [showPicker, setShowPicker] = useState(false);
    const [activeField, setActiveField] = useState<'meetup' | 'kickoff' | 'end' | null>(null);

    const handleDateChange = (event: any, selectedValue?: Date) => {
        if (event.type === 'dismissed') {
            setShowPicker(false);
            setActiveField(null);
            return;
        }

        if (selectedValue && activeField) {
            if (pickerMode === 'date') {
                // Keep the current time but update the date
                const currentVal = activeField === 'meetup' ? meetupTime :
                    activeField === 'kickoff' ? kickoffTime : endTime;

                const updatedDate = set(currentVal, {
                    year: selectedValue.getFullYear(),
                    month: selectedValue.getMonth(),
                    date: selectedValue.getDate(),
                });

                if (activeField === 'meetup') setMeetupTime(updatedDate);
                else if (activeField === 'kickoff') setKickoffTime(updatedDate);
                else setEndTime(updatedDate);

                // Now transition to time picker
                setPickerMode('time');
                if (Platform.OS === 'android') {
                    // Android needs a small delay or it won't show the second picker sometimes
                    setTimeout(() => setShowPicker(true), 100);
                }
            } else {
                // Handle time pick
                const currentVal = activeField === 'meetup' ? meetupTime :
                    activeField === 'kickoff' ? kickoffTime : endTime;

                const updatedTime = set(currentVal, {
                    hours: selectedValue.getHours(),
                    minutes: selectedValue.getMinutes(),
                });

                if (activeField === 'meetup') {
                    setMeetupTime(updatedTime);
                    // AUTO-CALCULATION logic:
                    // KSU: same date, meetupTime + 30 mins
                    // End: same date, meetupTime + 4 hours
                    setKickoffTime(addMinutes(updatedTime, 30));
                    setEndTime(addHours(updatedTime, 4));
                } else if (activeField === 'kickoff') {
                    setKickoffTime(updatedTime);
                } else {
                    setEndTime(updatedTime);
                }

                setShowPicker(false);
                setActiveField(null);
            }
        } else {
            setShowPicker(false);
            setActiveField(null);
        }
    };

    const openPicker = (field: 'meetup' | 'kickoff' | 'end') => {
        setActiveField(field);
        setPickerMode('date');
        setShowPicker(true);
    };

    const validate = () => {
        if (!title.trim()) return t('ride.create.validation.nameRequired');
        if (!description.trim()) return t('ride.create.validation.descriptionRequired');
        if (!locationName.trim() || !city.trim() || !state.trim()) return t('ride.create.validation.locationRequired');

        if (meetupTime >= kickoffTime) return t('ride.create.validation.timeOrderMeetup');
        if (kickoffTime >= endTime) return t('ride.create.validation.timeOrderKickoff');

        return null;
    };

    const handleSubmit = () => {
        const error = validate();
        if (error) {
            Alert.alert(t('common.error'), error);
            return;
        }

        // Match the NEW flattened structure requested
        const formData: CreateRideEventDto = {
            title,
            description,
            meetupTimeUtc: meetupTime.toISOString(),
            kickoffTimeUtc: kickoffTime.toISOString(),
            endTimeUtc: endTime.toISOString(),
            meetupLat: 0,
            meetupLng: 0,
            meetupLocationName: locationName,
            meetupCity: city,
            meetupState: state,
            meetupPostalCode: postalCode,
            meetupCountry: country,
            rules: rules || undefined,
        };

        onSubmit(formData);
    };

    return (
        <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={styles.container}
            showsVerticalScrollIndicator={false}
        >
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
                placeholder={t('ride.create.namePlaceholder')}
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
                placeholder={t('ride.create.descriptionPlaceholder')}
                placeholderTextColor={theme.colors.text.muted}
            />

            <Text style={[styles.label, { color: theme.colors.text.secondary }]}>{t('ride.create.location')}</Text>
            <TextInput
                style={[styles.input, { backgroundColor: theme.colors.background.card, borderColor: theme.colors.border.subtle, color: theme.colors.text.primary, borderRadius: theme.radius.small }]}
                value={locationName}
                onChangeText={(text) => {
                    setLocationName(text);
                    // Silently try to parse address: Street, City, ST ZIP (USA?)
                    const match = text.match(/^(.+?),\s*(.+?),\s*([A-Z]{2})(?:,?\s+|\s*)(\d{5}(?:-\d{4})?)?(?:,?\s*USA)?$/i);
                    if (match) {
                        const [full, street, cityPart, statePart, zipPart] = match;
                        if (cityPart) setCity(cityPart.trim());
                        if (statePart) setState(statePart.trim().toUpperCase());
                        if (zipPart) setPostalCode(zipPart.trim());
                    }
                }}
                placeholder={t('ride.create.locationPlaceholder')}
                placeholderTextColor={theme.colors.text.muted}
            />
            {/* Row: City & State */}
            <View style={styles.inputRow}>
                <View style={{ flex: 1 }}>
                    <TextInput
                        style={[styles.input, { backgroundColor: theme.colors.background.card, borderColor: theme.colors.border.subtle, color: theme.colors.text.primary, borderRadius: theme.radius.small }]}
                        value={city}
                        onChangeText={setCity}
                        placeholder={t('ride.create.city')}
                        placeholderTextColor={theme.colors.text.muted}
                    />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                    <TextInput
                        style={[styles.input, { backgroundColor: theme.colors.background.card, borderColor: theme.colors.border.subtle, color: theme.colors.text.primary, borderRadius: theme.radius.small }]}
                        value={state}
                        onChangeText={setState}
                        placeholder={t('ride.create.state')}
                        placeholderTextColor={theme.colors.text.muted}
                    />
                </View>
            </View>

            {/* Row: Postal Code & Country */}
            <View style={styles.inputRow}>
                <View style={{ flex: 1 }}>
                    <TextInput
                        style={[styles.input, { backgroundColor: theme.colors.background.card, borderColor: theme.colors.border.subtle, color: theme.colors.text.primary, borderRadius: theme.radius.small }]}
                        value={postalCode}
                        onChangeText={setPostalCode}
                        placeholder={t('ride.create.postalCode')}
                        placeholderTextColor={theme.colors.text.muted}
                        keyboardType="numeric"
                    />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                    <TextInput
                        style={[styles.input, { backgroundColor: theme.colors.background.card, borderColor: theme.colors.border.subtle, color: theme.colors.text.primary, borderRadius: theme.radius.small }]}
                        value={country}
                        onChangeText={setCountry}
                        placeholder={t('ride.create.country')}
                        placeholderTextColor={theme.colors.text.muted}
                    />
                </View>
            </View>

            <Text style={[styles.label, { color: theme.colors.text.secondary }]}>{t('ride.time.timings')}</Text>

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
                        onPress={() => openPicker(type as any)}
                    >
                        <Text style={{ color: theme.colors.text.secondary }}>{label}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ color: theme.colors.text.primary, fontWeight: 'bold', marginRight: 8 }}>
                                {format(dateVal, 'MMM d, h:mm a')}
                            </Text>
                            <Ionicons name="time" size={20} color={theme.colors.primary.base} />
                        </View>
                    </TouchableOpacity>
                );
            })}

            {showPicker && (
                <DateTimePicker
                    value={
                        activeField === 'meetup' ? meetupTime :
                            activeField === 'kickoff' ? kickoffTime : endTime
                    }
                    mode={pickerMode}
                    is24Hour={false}
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={handleDateChange}
                />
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
        paddingBottom: 60,
    },
    inputRow: {
        flexDirection: 'row',
        width: '100%',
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
