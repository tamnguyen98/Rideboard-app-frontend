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
import { SecondaryButton } from '@/components/SecondaryButton';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { format, addMinutes, addHours, set } from 'date-fns';
import { locationCache, buildAddressString } from '@/utils/locationUtils';
import { Modal, Alert as RNAlert } from 'react-native';

type LocationMode = 'ADDRESS' | 'LINK' | 'COORDS';

interface SuggestedLocation {
    city: string;
    state: string;
    zip: string;
    lat?: number;
    lng?: number;
    locationName?: string;
}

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

    // ── Location Entry Mode State ───────────────────────────────────────────
    const [entryMode, setEntryMode] = useState<LocationMode>('ADDRESS');
    const [mapLink, setMapLink] = useState('');
    const [coordsInput, setCoordsInput] = useState(
        initialData?.meetupLat && initialData?.meetupLng
            ? `${initialData.meetupLat}, ${initialData.meetupLng}`
            : ''
    );
    const [isVerifyingLocation, setIsVerifyingLocation] = useState(false);
    const [suggestion, setSuggestion] = useState<SuggestedLocation | null>(null);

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

    // ── Location Helpers ───────────────────────────────────────────────────
    const reverseGeocode = async (lat: number, lng: number) => {
        try {
            const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`;
            const response = await fetch(url, { headers: { 'User-Agent': 'RideBoard-App' } });
            const data = await response.json();

            if (data && data.address) {
                const addr = data.address;
                const newSuggestion: SuggestedLocation = {
                    city: addr.city || addr.town || addr.village || addr.suburb || '',
                    state: addr.state || '',
                    zip: addr.postcode || '',
                    lat,
                    lng,
                    locationName: addr.road || data.display_name?.split(',')[0] || '',
                };
                setSuggestion(newSuggestion);
                setIsVerifyingLocation(true);
            } else {
                RNAlert.alert(t('common.error'), 'Could not find address for these coordinates');
            }
        } catch (e) {
            console.error('Reverse geocoding failed', e);
            RNAlert.alert(t('common.error'), 'Failed to reverse geocode');
        }
    };

    // const handleLinkParse = async () => {
    //     if (!mapLink.trim()) return;

    //     let targetUrl = mapLink;

    //     // Handle short links (maps.app.goo.gl)
    //     if (mapLink.includes('goo.gl')) {
    //         try {
    //             // id="todo_shortlink"
    //             // TODO: Short Google Maps links cannot be resolved reliably client-side 
    //             // if the final URL contains coordinates in the path but fetch() doesn't expose it.
    //             // Requires backend URL expansion or paid geocoding service.
    //             const response = await fetch(mapLink, { method: 'HEAD', redirect: 'follow' });
    //             // In some RN versions, response.url is the final destination.
    //             if (response.url && response.url !== mapLink) {
    //                 targetUrl = response.url;
    //             }
    //         } catch (e) {
    //             console.warn('Could not resolve short link', e);
    //         }
    //     }

    //     // Extract lat, lng from common maps links
    //     const coordMatch = targetUrl.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) ||
    //         targetUrl.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/) ||
    //         targetUrl.match(/[?&]ll=(-?\d+\.\d+),(-?\d+\.\d+)/);

    //     if (coordMatch) {
    //         const lat = parseFloat(coordMatch[1]);
    //         const lng = parseFloat(coordMatch[2]);
    //         await reverseGeocode(lat, lng);
    //     } else {
    //         RNAlert.alert(
    //             t('common.error'),
    //             'Could not extract coordinates from link. Ensure it is a direct Google/Apple maps link (e.g. includes @lat,long).'
    //         );
    //     }
    // };

    const handleCoordsSubmit = async () => {
        // Parse input: "lat, lng" or "lat lng"
        const parts = coordsInput.split(/[,\s]+/).filter(Boolean);
        if (parts.length < 2) {
            RNAlert.alert(t('common.error'), 'Please enter both latitude and longitude (e.g. 40.71, -74.00)');
            return;
        }

        const lat = parseFloat(parts[0]);
        const lng = parseFloat(parts[1]);

        if (isNaN(lat) || isNaN(lng)) {
            RNAlert.alert(t('common.error'), 'Invalid coordinate format');
            return;
        }

        // Validation
        if (lat < -90 || lat > 90) {
            RNAlert.alert(t('common.error'), 'Latitude must be between -90 and 90');
            return;
        }
        if (lng < -180 || lng > 180) {
            RNAlert.alert(t('common.error'), 'Longitude must be between -180 and 180');
            return;
        }

        await reverseGeocode(lat, lng);
    };

    const applySuggestion = () => {
        if (suggestion) {
            setCity(suggestion.city);
            setState(suggestion.state);
            setPostalCode(suggestion.zip);
            if (suggestion.locationName) setLocationName(suggestion.locationName);
            setIsVerifyingLocation(false);
            setEntryMode('ADDRESS'); // Switch back to address to show results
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
            meetupLat: suggestion?.lat || (entryMode === 'COORDS' ? parseFloat(coordsInput.split(/[,\s]+/)[0]) : 0),
            meetupLng: suggestion?.lng || (entryMode === 'COORDS' ? parseFloat(coordsInput.split(/[,\s]+/)[1]) : 0),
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

            {/* ── Location Entry Mode Selector ── */}
            <Text style={[styles.sectionLabel, { color: theme.colors.text.secondary }]}>
                {t('ride.create.locationEntryMode')}
            </Text>
            <View style={styles.chipRow}>
                {(['ADDRESS', /*'LINK', */'COORDS'] as LocationMode[]).map((mode) => (
                    <TouchableOpacity
                        key={mode}
                        style={[
                            styles.modeChip,
                            {
                                backgroundColor: entryMode === mode ? theme.colors.primary.base : theme.colors.background.card,
                                borderColor: theme.colors.border.subtle,
                            }
                        ]}
                        onPress={() => setEntryMode(mode)}
                    >
                        <Text style={[
                            styles.chipText,
                            { color: entryMode === mode ? theme.colors.primary.textOn : theme.colors.text.muted }
                        ]}>
                            {t(`ride.create.locationMode.${mode.toLowerCase()}`)}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* ── Mode Specific Inputs ── */}
            <View style={{ marginBottom: 16 }}>
                {entryMode === 'ADDRESS' && (
                    <>
                        <Text style={[styles.label, { color: theme.colors.text.secondary }]}>{t('ride.create.location')}</Text>
                        <TextInput
                            style={[inputStyle, errors.location && { borderColor: theme.colors.error.base, borderWidth: 1 }]}
                            value={locationName}
                            onChangeText={(text) => {
                                setLocationName(text);
                                setTouched(true);
                                const match = text.match(/^(.+?),\s*(.+?),\s*([A-Z]{2})(?:,?\s+|\s*)(\d{5}(?:-\d{4})?)?(?:,?\s*USA)?$/i);
                                if (match) {
                                    let [full, streetPart, cityPart, statePart, zipPart] = match;
                                    if (cityPart) setCity(cityPart.trim());
                                    if (statePart) setState(statePart.trim().toUpperCase());
                                    if (zipPart) setPostalCode(zipPart.trim());

                                    // NEW: Remove city, state, zip from locationName
                                    setLocationName(streetPart.trim());
                                }
                            }}
                            placeholder={t('ride.create.locationPlaceholder')}
                            placeholderTextColor={theme.colors.text.muted}
                        />
                    </>
                )}

                {/* {entryMode === 'LINK' && (
                    <View>
                        <Text style={[styles.label, { color: theme.colors.text.secondary }]}>Map Link</Text>
                        <View style={styles.inputWithAction}>
                            <TextInput
                                style={[inputStyle, { flex: 1, marginBottom: 0 }]}
                                value={mapLink}
                                onChangeText={setMapLink}
                                placeholder="Paste Google/Apple Maps link"
                                placeholderTextColor={theme.colors.text.muted}
                            />
                            <TouchableOpacity
                                style={[styles.actionButton, { backgroundColor: theme.colors.primary.base }]}
                                onPress={handleLinkParse}
                            >
                                <Ionicons name="arrow-forward" size={20} color={theme.colors.primary.textOn} />
                            </TouchableOpacity>
                        </View>
                    </View>
                )} */}

                {entryMode === 'COORDS' && (
                    <View>
                        <Text style={[styles.label, { color: theme.colors.text.secondary }]}>Coordinates (Lat, Lng)</Text>
                        <TextInput
                            style={inputStyle}
                            value={coordsInput}
                            onChangeText={setCoordsInput}
                            placeholder="e.g. 40.7128, -74.0060"
                            placeholderTextColor={theme.colors.text.muted}
                        />
                        <PrimaryButton
                            title="Lookup Address"
                            onPress={handleCoordsSubmit}
                            style={{ marginTop: 8 }}
                        />
                    </View>
                )}
            </View>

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

            {/* ── Location Verification Modal ── */}
            <Modal
                visible={isVerifyingLocation}
                transparent={true}
                animationType="fade"
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: theme.colors.background.elevated }]}>
                        <Text style={[styles.modalTitle, { color: theme.colors.text.primary }]}>
                            {t('ride.create.geoCoding.verificationTitle')}
                        </Text>
                        <Text style={[styles.modalText, { color: theme.colors.text.secondary }]}>
                            {t('ride.create.geoCoding.verificationMessage')}
                        </Text>

                        <View style={[styles.suggestionBox, { backgroundColor: theme.colors.background.card }]}>
                            {/* Street address */}
                            <Text style={{ color: theme.colors.text.primary, fontWeight: 'bold' }}>{suggestion?.locationName}</Text>
                            <Text style={{ color: theme.colors.text.secondary }}>{suggestion?.city}, {suggestion?.state} {suggestion?.zip}</Text>
                        </View>

                        <View style={styles.modalActions}>
                            <SecondaryButton
                                title={t('ride.create.geoCoding.cancel')}
                                onPress={() => setIsVerifyingLocation(false)}
                                style={{ flex: 1, marginRight: 8 }}
                            />
                            <PrimaryButton
                                title={t('ride.create.geoCoding.confirm')}
                                onPress={applySuggestion}
                                style={{ flex: 1, marginLeft: 8 }}
                            />
                        </View>
                    </View>
                </View>
            </Modal>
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
    chipRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 8,
    },
    modeChip: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
    },
    chipText: {
        fontSize: 12,
        fontWeight: '600',
    },
    inputWithAction: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    actionButton: {
        width: 48,
        height: 48,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContent: {
        borderRadius: 20,
        padding: 24,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 12,
    },
    modalText: {
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 20,
    },
    suggestionBox: {
        padding: 16,
        borderRadius: 12,
        marginBottom: 24,
    },
    modalActions: {
        flexDirection: 'row',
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
