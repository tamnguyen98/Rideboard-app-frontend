import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { useTranslation } from 'react-i18next';
import { auth } from '@/services/firebase';
import { useTheme } from '@/theme';
import { PrimaryButton, SecondaryButton } from '@/components';

export const LoginScreen: React.FC = () => {
    const { t } = useTranslation();
    const { theme } = useTheme();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert(t('common.error'), 'Please enter email and password');
            return;
        }

        setLoading(true);
        try {
            await signInWithEmailAndPassword(auth, email, password);
            // Navigation will be handled by auth state listener
        } catch (error: any) {
            Alert.alert(t('common.error'), error.message || t('auth.loginError'));
        } finally {
            setLoading(false);
        }
    };

    const handleSignUp = async () => {
        if (!email || !password) {
            Alert.alert(t('common.error'), 'Please enter email and password');
            return;
        }

        setLoading(true);
        try {
            await createUserWithEmailAndPassword(auth, email, password);
        } catch (error: any) {
            Alert.alert(t('common.error'), error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={[styles.container, { backgroundColor: theme.colors.background.base }]}
        >
            <View style={styles.content}>
                {/* App Title */}
                <Text style={[styles.title, { color: theme.colors.text.primary, fontSize: theme.typography.display.size }]}>
                    {t('common.appName')}
                </Text>
                <View style={[styles.accentLine, { backgroundColor: theme.colors.primary.base }]} />

                {/* Email Input */}
                <TextInput
                    style={[
                        styles.input,
                        {
                            backgroundColor: theme.colors.background.card,
                            borderColor: theme.colors.border.subtle,
                            color: theme.colors.text.primary,
                            borderRadius: theme.radius.button,
                            paddingHorizontal: theme.spacing.md,
                            marginBottom: theme.spacing.md,
                        },
                    ]}
                    placeholder={t('auth.email')}
                    placeholderTextColor={theme.colors.text.muted}
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                />

                {/* Password Input */}
                <TextInput
                    style={[
                        styles.input,
                        {
                            backgroundColor: theme.colors.background.card,
                            borderColor: theme.colors.border.subtle,
                            color: theme.colors.text.primary,
                            borderRadius: theme.radius.button,
                            paddingHorizontal: theme.spacing.md,
                            marginBottom: theme.spacing.xl,
                        },
                    ]}
                    placeholder={t('auth.password')}
                    placeholderTextColor={theme.colors.text.muted}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />

                {/* Login Button (Primary with glow) */}
                <PrimaryButton
                    title={t('auth.login')}
                    onPress={handleLogin}
                    loading={loading}
                    style={{ marginBottom: theme.spacing.md }}
                />

                {/* Sign Up Button (Secondary, no glow) */}
                <SecondaryButton
                    title={t('auth.signUp')}
                    onPress={handleSignUp}
                    disabled={loading}
                />
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: 20,
    },
    title: {
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 8,
    },
    accentLine: {
        height: 3,
        width: 60,
        alignSelf: 'center',
        marginBottom: 40,
    },
    input: {
        height: 52,
        borderWidth: 1,
        fontSize: 15,
    },
});
