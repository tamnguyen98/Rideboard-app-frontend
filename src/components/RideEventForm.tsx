import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    ScrollView,
    Platform,
    TouchableOpacity,
} from 'react-native';
import { useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';
import { CreateRideEventDto, UpdateRideEventDto, RideEventDto, EventCategory } from '@/types/dtos';
import { PrimaryButton } from '@/components/PrimaryButton';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { format, addMinutes, addHours, set } from 'date-fns';
import { locationCache } from '@/utils/locationUtils';

interface RideEventFormProps {
    initialData?: RideEventDto;
    onSubmit: (data: CreateRideEventDto | UpdateRideEventDto) => void;
    loading?: boolean;
}

// ─── Validation ────────────────────────────────────────────────────────────

interface ValidationErrors {
    title?: string;
    description?: string;
    location?: string;
    /** kickoffTime constraint: kickoffTimeUtc >= meetupTimeUtc */
    kickoffOrder?: string;
    /** endTime constraint: endTimeUtc > meetupTimeUtc */
    endOrder?: string;
    /** Ride category requires kickoffTime to be set */
    kickoffRequired?: string;
}

function validate(
    title: string,
    description: string,
    locationName: string,
    city: string,
    state: string,
    category: EventCategory,
    meetupTime: Date,
    kickoffTime: Date,
    endTime: Date,
): ValidationErrors {
    const errors: ValidationErrors = {};

    if (!title.trim()) errors.title = 'ride.create.validation.nameRequired';
    if (!description.trim()) errors.description = 'ride.create.validation.descriptionRequired';
    if (!locationName.trim() || !city.trim() || !state.trim())
        errors.location = 'ride.create.validation.locationRequired';

    if (category === EventCategory.Ride) {
        // Rule 1: kickoffTimeUtc >= meetupTimeUtc
        if (kickoffTime <= meetupTime) errors.kickoffOrder = 'ride.create.validation.timeOrderMeetup';
        // Rule 2: endTimeUtc > meetupTimeUtc
        if (endTime <= meetupTime) errors.endOrder = 'ride.create.validation.timeOrderKickoff';
    } else {
        // Social: kickoff must be null. endTime must still be after meetupTime.
        if (endTime <= meetupTime) errors.endOrder = 'ride.create.validation.timeOrderKickoff';
    }

    return errors;
}

function hasErrors(errors: ValidationErrors): boolean {
    return Object.keys(errors).length > 0;
}

// ─── Component ─────────────────────────────────────────────────────────────

export const RideEventForm: React.FC<RideEventFormProps> = ({
    initialData,
    onSubmit,
    loading = false,
}) => {
    const { theme } = useTheme();
    const { t } = useTranslation();

    // ── Form State ──────────────────────────────────────────────────────────
    const [title, setTitle] = useState(initialData?.title || '');
    const [description, setDescription] = useState(initialData?.description || '');
    const [locationName, setLocationName] = useState(initialData?.meetupLocationName || '');
    const [city, setCity] = useState(initialData?.meetupCity || '');
    const [state, setState] = useState(initialData?.meetupState || '');
    const [postalCode, setPostalCode] = useState(initialData?.meetupPostalCode || '');
    const [country, setCountry] = useState(initialData?.meetupCountry || 'USA');

    const [meetupTime, setMeetupTime] = useState(
        initialData ? new Date(initialData.meetupTimeUtc) : new Date()
    );
    const [kickoffTime, setKickoffTime] = useState(
        initialData?.kickoffTimeUtc
            ? new Date(initialData.kickoffTimeUtc)
            : addMinutes(new Date(), 30)
    );
    const [endTime, setEndTime] = useState(
        initialData ? new Date(initialData.endTimeUtc) : addHours(new Date(), 4)
    );
    const [rules, setRules] = useState(initialData?.rules || '');

    /**
     * Category: defaults to Ride (EventCategory.Ride = 0).
     * If editing an existing event, restore the saved category.
     */
    const [category, setCategory] = useState<EventCategory>(
        initialData?.category ?? EventCategory.Ride
    );

    // ── Validation State (reactive) ─────────────────────────────────────────
    const [errors, setErrors] = useState<ValidationErrors>({});
    const [touched, setTouched] = useState(false);

    const revalidate = useCallback(() => {
        if (touched) {
            setErrors(validate(title, description, locationName, city, state, category, meetupTime, kickoffTime, endTime));
        }
    }, [touched, title, description, locationName, city, state, category, meetupTime, kickoffTime, endTime]);

    useEffect(() => {
        revalidate();
    }, [revalidate]);

    // ── initialData sync ────────────────────────────────────────────────────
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
            setKickoffTime(
                initialData.kickoffTimeUtc
                    ? new Date(initialData.kickoffTimeUtc)
                    : addMinutes(new Date(), 30)
            );
            setEndTime(new Date(initialData.endTimeUtc));
            setRules(initialData.rules || '');
            setCategory(initialData.category ?? EventCategory.Ride);
        } else {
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
            setCategory(EventCategory.Ride);
        }
        setTouched(false);
        setErrors({});
    }, [initialData]);

    // ── Date Picker State ───────────────────────────────────────────────────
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
                const currentVal = activeField === 'meetup' ? meetupTime
                    : activeField === 'kickoff' ? kickoffTime : endTime;

                const updatedDate = set(currentVal, {
                    year: selectedValue.getFullYear(),
                    month: selectedValue.getMonth(),
                    date: selectedValue.getDate(),
                });

                if (activeField === 'meetup') setMeetupTime(updatedDate);
                else if (activeField === 'kickoff') setKickoffTime(updatedDate);
                else setEndTime(updatedDate);

                setPickerMode('time');
                if (Platform.OS === 'android') {
                    setTimeout(() => setShowPicker(true), 100);
                }
            } else {
                const currentVal = activeField === 'meetup' ? meetupTime
                    : activeField === 'kickoff' ? kickoffTime : endTime;

                const updatedTime = set(currentVal, {
                    hours: selectedValue.getHours(),
                    minutes: selectedValue.getMinutes(),
                });

                if (activeField === 'meetup') {
                    setMeetupTime(updatedTime);
                    // Auto-calculate kickoff (+30m) and end (+4h) when meetup changes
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

    // ── Submit ──────────────────────────────────────────────────────────────
    const handleSubmit = () => {
        setTouched(true);
        const currentErrors = validate(
            title, description, locationName, city, state, category, meetupTime, kickoffTime, endTime
        );
        setErrors(currentErrors);
        if (hasErrors(currentErrors)) return;

        const formData: CreateRideEventDto = {
            category,
            title,
            description,
            meetupTimeUtc: meetupTime.toISOString(),
            // Rule: Social events must send null, not undefined
            kickoffTimeUtc: category === EventCategory.Social ? null : kickoffTime.toISOString(),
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

    // ── Style Helpers ───────────────────────────────────────────────────────
    const inputStyle = [
        styles.input,
        {
            backgroundColor: theme.colors.background.card,
            borderColor: theme.colors.border.subtle,
            color: theme.colors.text.primary,
            borderRadius: theme.radius.small,
        },
    ];

    const renderError = (key: keyof ValidationErrors) =>
        errors[key] ? (
            <Text style={[styles.errorText, { color: theme.colors.error.base }]}>
                {t(errors[key]!)}
            </Text>
        ) : null;

    const isSocial = category === EventCategory.Social;

    return (
        <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={styles.container}
            showsVerticalScrollIndicator={false}
        >
            {/* ── Ride Name ── */}
            <Text style={[styles.label, { color: theme.colors.text.secondary }]}>
                {t('ride.create.rideName')}
            </Text>
            <TextInput
                style={[inputStyle, errors.title && { borderColor: theme.colors.error.base, borderWidth: 1 }]}
                value={title}
                onChangeText={(v) => { setTitle(v); setTouched(true); }}
                placeholder={t('ride.create.namePlaceholder')}
                placeholderTextColor={theme.colors.text.muted}
            />
            {renderError('title')}

            {/* ── Description ── */}
            <Text style={[styles.label, { color: theme.colors.text.secondary }]}>
                {t('ride.create.description')}
            </Text>
            <TextInput
                style={[inputStyle, styles.multiline, errors.description && { borderColor: theme.colors.error.base, borderWidth: 1 }]}
                value={description}
                onChangeText={(v) => { setDescription(v); setTouched(true); }}
                multiline
                placeholder={t('ride.create.descriptionPlaceholder')}
                placeholderTextColor={theme.colors.text.muted}
            />
            {renderError('description')}

            {/* ── Location ── */}
            <Text style={[styles.label, { color: theme.colors.text.secondary }]}>{t('ride.create.location')}</Text>
            <TextInput
                style={[inputStyle, errors.location && { borderColor: theme.colors.error.base, borderWidth: 1 }]}
                value={locationName}
                onChangeText={(text) => {
                    setLocationName(text);
                    setTouched(true);
                    const match = text.match(/^(.+?),\s*(.+?),\s*([A-Z]{2})(?:,?\s+|\s*)(\d{5}(?:-\d{4})?)?(?:,?\s*USA)?$/i);
                    if (match) {
                        const [, , cityPart, statePart, zipPart] = match;
                        if (cityPart) setCity(cityPart.trim());
                        if (statePart) setState(statePart.trim().toUpperCase());
                        if (zipPart) setPostalCode(zipPart.trim());
                    }
                }}
                placeholder={t('ride.create.locationPlaceholder')}
                placeholderTextColor={theme.colors.text.muted}
            />
            {renderError('location')}

            <View style={styles.inputRow}>
                <View style={{ flex: 1 }}>
                    <TextInput style={inputStyle} value={city} onChangeText={setCity}
                        placeholder={t('ride.create.city')} placeholderTextColor={theme.colors.text.muted} />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                    <TextInput style={inputStyle} value={state} onChangeText={setState}
                        placeholder={t('ride.create.state')} placeholderTextColor={theme.colors.text.muted} />
                </View>
            </View>
            <View style={styles.inputRow}>
                <View style={{ flex: 1 }}>
                    <TextInput style={inputStyle} value={postalCode} onChangeText={setPostalCode}
                        placeholder={t('ride.create.postalCode')} placeholderTextColor={theme.colors.text.muted}
                        keyboardType="numeric" />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                    <TextInput style={inputStyle} value={country} onChangeText={setCountry}
                        placeholder={t('ride.create.country')} placeholderTextColor={theme.colors.text.muted} />
                </View>
            </View>

            {/* ────────────────────────────────────────────────────────────
                CATEGORY SELECTION — Must be mutually exclusive.
                Stores a single EventCategory value (never an array).
                Default: EventCategory.Ride
            ──────────────────────────────────────────────────────────── */}
            <Text style={[styles.sectionLabel, { color: theme.colors.text.secondary }]}>
                {t('ride.create.category')}
            </Text>
            <View style={[styles.segmentedControl, { backgroundColor: theme.colors.background.card, borderColor: theme.colors.border.subtle }]}>
                <TouchableOpacity
                    style={[
                        styles.segment,
                        category === EventCategory.Ride && {
                            backgroundColor: theme.colors.secondary.tint,
                            borderRadius: theme.radius.small - 2,
                        },
                    ]}
                    onPress={() => { setCategory(EventCategory.Ride); setTouched(true); }}
                    activeOpacity={0.8}
                >
                    <Ionicons
                        name="bicycle"
                        size={16}
                        color={category === EventCategory.Ride ? theme.colors.secondary.base : theme.colors.text.muted}
                        style={{ marginRight: 6 }}
                    />
                    <Text style={[
                        styles.segmentText,
                        { color: category === EventCategory.Ride ? theme.colors.secondary.base : theme.colors.text.muted },
                    ]}>
                        {t('ride.create.categoryRide')}
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[
                        styles.segment,
                        category === EventCategory.Social && {
                            backgroundColor: theme.colors.orange.tint,
                            borderRadius: theme.radius.small - 2,
                        },
                    ]}
                    onPress={() => { setCategory(EventCategory.Social); setTouched(true); }}
                    activeOpacity={0.8}
                >
                    <Ionicons
                        name="people"
                        size={16}
                        color={category === EventCategory.Social ? theme.colors.orange.base : theme.colors.text.muted}
                        style={{ marginRight: 6 }}
                    />
                    <Text style={[
                        styles.segmentText,
                        { color: category === EventCategory.Social ? theme.colors.orange.base : theme.colors.text.muted },
                    ]}>
                        {t('ride.create.categorySocial')}
                    </Text>
                </TouchableOpacity>
            </View>

            {/* ── Timings ── */}
            <Text style={[styles.sectionLabel, { color: theme.colors.text.secondary }]}>
                {t('ride.time.timings')}
            </Text>

            {/* Meetup Time — always shown */}
            <TouchableOpacity
                style={[styles.timePicker, { backgroundColor: theme.colors.background.card, borderColor: theme.colors.border.subtle, borderRadius: theme.radius.small }]}
                onPress={() => openPicker('meetup')}
            >
                <Text style={{ color: theme.colors.text.secondary }}>{t('ride.time.meetupLabel')}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={{ color: theme.colors.text.primary, fontWeight: 'bold', marginRight: 8 }}>
                        {format(meetupTime, 'MMM d, h:mm a')}
                    </Text>
                    <Ionicons name="time" size={20} color={theme.colors.primary.base} />
                </View>
            </TouchableOpacity>

            {/* Kickoff Time — only shown for Ride category */}
            {!isSocial && (
                <>
                    <TouchableOpacity
                        style={[
                            styles.timePicker,
                            {
                                backgroundColor: theme.colors.background.card,
                                borderRadius: theme.radius.small,
                                borderColor: errors.kickoffOrder ? theme.colors.error.base : theme.colors.border.subtle,
                                borderWidth: errors.kickoffOrder ? 1 : 0,
                            },
                        ]}
                        onPress={() => openPicker('kickoff')}
                    >
                        <Text style={{ color: theme.colors.text.secondary }}>{t('ride.time.kickoffLabel')}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ color: theme.colors.text.primary, fontWeight: 'bold', marginRight: 8 }}>
                                {format(kickoffTime, 'MMM d, h:mm a')}
                            </Text>
                            <Ionicons name="time" size={20} color={theme.colors.primary.base} />
                        </View>
                    </TouchableOpacity>
                    {renderError('kickoffOrder')}
                </>
            )}

            {/* End Time — always shown */}
            <TouchableOpacity
                style={[
                    styles.timePicker,
                    {
                        backgroundColor: theme.colors.background.card,
                        borderRadius: theme.radius.small,
                        borderColor: errors.endOrder ? theme.colors.error.base : theme.colors.border.subtle,
                        borderWidth: errors.endOrder ? 1 : 0,
                    },
                ]}
                onPress={() => openPicker('end')}
            >
                <Text style={{ color: theme.colors.text.secondary }}>{t('ride.time.endLabel')}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={{ color: theme.colors.text.primary, fontWeight: 'bold', marginRight: 8 }}>
                        {format(endTime, 'MMM d, h:mm a')}
                    </Text>
                    <Ionicons name="time" size={20} color={theme.colors.primary.base} />
                </View>
            </TouchableOpacity>
            {renderError('endOrder')}

            {showPicker && (
                <DateTimePicker
                    value={
                        activeField === 'meetup' ? meetupTime
                            : activeField === 'kickoff' ? kickoffTime : endTime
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
                disabled={touched && hasErrors(errors)}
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
    sectionLabel: {
        fontSize: 14,
        marginBottom: 12,
        marginTop: 24,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    input: {
        borderWidth: 1,
        padding: 12,
        fontSize: 16,
        marginBottom: 4,
    },
    multiline: {
        height: 100,
        textAlignVertical: 'top',
    },
    timePicker: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderWidth: 1,
        marginBottom: 12,
    },
    /** Segmented control wraps both category chips */
    segmentedControl: {
        flexDirection: 'row',
        borderWidth: 1,
        borderRadius: 12,
        padding: 4,
        gap: 4,
    },
    segment: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        paddingHorizontal: 8,
    },
    segmentText: {
        fontSize: 14,
        fontWeight: '600',
    },
    errorText: {
        fontSize: 12,
        marginBottom: 4,
        marginTop: 2,
    },
});
