import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, KeyboardAvoidingView, Platform, TouchableOpacity, ScrollView, useWindowDimensions } from 'react-native';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, GoogleAuthProvider, FacebookAuthProvider, OAuthProvider, signInWithCredential, sendPasswordResetEmail } from 'firebase/auth';
import { useTranslation } from 'react-i18next';
import { auth, authService, profileService } from '@/services';
import { useTheme } from '@/theme';
import { PrimaryButton, SecondaryButton } from '@/components';
import { Ionicons } from '@expo/vector-icons';
import i18n from '@/i18n';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { LoginManager, AccessToken } from 'react-native-fbsdk-next';
import { GOOGLE_CONFIG, FACEBOOK_CONFIG } from '@/config';

WebBrowser.maybeCompleteAuthSession();



interface LoginScreenProps {
    onSkip?: () => void;
    navigation?: any;
    route?: any;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onSkip, navigation, route }) => {
    const { t } = useTranslation();
    const { theme } = useTheme();

    // Override back button behavior (only if in a navigator)
    React.useLayoutEffect(() => {
        if (navigation?.setOptions) {
            navigation.setOptions({
                headerLeft: () => (
                    <TouchableOpacity onPress={() => navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] })}>
                        <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} style={{ marginLeft: 16 }} />
                    </TouchableOpacity>
                )
            });
        }
    }, [navigation, theme]);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    // Responsive Dimensions
    const { width } = useWindowDimensions();
    const isDesktop = width >= 768;

    const redirectRoute = route?.params?.redirectRoute || 'MainTabs';
    const handleOnSkip = onSkip || route?.params?.onSkip;

    // Clear error when user types
    React.useEffect(() => {
        if (error) setError(null);
    }, [email, password]);

    const handleSuccessLogin = async () => {
        try {
            // After successful firebase login, sync session with backend
            const profile = await authService.syncSession();
            console.log(profile);
            await i18n.changeLanguage(profile.preferredLanguage || 'en');
            
            // Intercept if account is pending deletion
            if (profile.isPendingDeletion) {
                if (navigation?.reset) {
                    navigation.reset({
                        index: 0,
                        routes: [{ name: 'Restoration' }],
                    });
                } else if (navigation?.navigate) {
                    navigation.navigate('Restoration');
                }
                return;
            }

            // Navigate and reset stack to prevent back-trap from Protected screens (only if in nav)
            // Navigate/Redirection logic
            if (navigation) {
                const tabScreens = ['Feed', 'CreateRide', 'Search', 'Profile', 'MainTabs'];
                const redirectParams = route?.params?.params;

                // If we can just go back, we avoid resetting the whole stack and remounting MainTabs.
                // This preserves the Feed scroll position and internal state.
                if (navigation.canGoBack()) {
                    navigation.goBack();
                    return;
                }

                let routes: any[] = [{ name: 'MainTabs' }];

                if (redirectRoute && redirectRoute !== 'MainTabs') {
                    if (tabScreens.includes(redirectRoute)) {
                        // Nested tab navigation
                        routes = [{
                            name: 'MainTabs',
                            params: {
                                screen: redirectRoute,
                                params: redirectParams
                            }
                        }];
                    } else {
                        // Push detail screen on top of MainTabs
                        routes.push({
                            name: redirectRoute,
                            params: redirectParams
                        });
                    }
                }

                if (navigation.reset) {
                    navigation.reset({
                        index: routes.length - 1,
                        routes: routes,
                    });
                } else if (navigation.navigate) {
                    navigation.navigate(redirectRoute, redirectParams);
                }
            }
        } catch (err: any) {
            console.error('Session sync failed:', err);
            setError(err.message || t('auth.loginError'));
        }
    };

    const handleLogin = async () => {
        if (!email || !password) {
            setError(t('auth.pleaseEnterEmailPassword'));
            return;
        }

        setError(null);
        setLoading(true);
        try {
            await signInWithEmailAndPassword(auth, email, password);
            await handleSuccessLogin();
        } catch (err: any) {
            console.error('Login failed:', err);
            // Translate common firebase errors
            let msg = t('auth.loginError');
            if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
                msg = t('auth.invalidCredentials', 'Invalid email or password');
            } else if (err.code === 'auth/too-many-requests') {
                msg = t('auth.tooManyRequests', 'Too many failed attempts. Please try again later.');
            }
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleSignUp = async () => {
        if (!email || !password) {
            setError(t('auth.pleaseEnterEmailPassword'));
            return;
        }

        setError(null);
        setLoading(true);
        try {
            await createUserWithEmailAndPassword(auth, email, password);
            await handleSuccessLogin();
        } catch (err: any) {
            console.error('Sign up failed:', err);
            setError(err.message || t('auth.signUpError', 'Failed to create account'));
        } finally {
            setLoading(false);
        }
    };

    const handleForgotPassword = async () => {
        if (!email) {
            setError(t('auth.enterEmailToReset'));
            return;
        }

        setError(null);
        setLoading(true);
        try {
            await sendPasswordResetEmail(auth, email);
            Alert.alert(t('common.success'), t('auth.passwordResetSent'));
        } catch (err: any) {
            console.error('Forgot password failed:', err);
            setError(err.message || t('auth.passwordResetError'));
        } finally {
            setLoading(false);
        }
    };

    /* 
    // TODO: Finalize Google Native Redirect logic
    const [request, response, promptAsync] = Google.useAuthRequest({
        iosClientId: GOOGLE_CONFIG.iosClientId,
        androidClientId: GOOGLE_CONFIG.androidClientId,
        webClientId: GOOGLE_CONFIG.webClientId,
        // For Expo Go / Proxy, you might need:
        // redirectUri: makeRedirectUri({ scheme: 'rideboard' }),
    });

    React.useEffect(() => {
        if (response?.type === 'success') {
            const { id_token } = response.params;
            const credential = GoogleAuthProvider.credential(id_token);
            setLoading(true);
            signInWithCredential(auth, credential)
                .then(handleSuccessLogin)
                .catch(err => Alert.alert(t('common.error'), err.message))
                .finally(() => setLoading(false));
        }
    }, [response]);
    */

    const handleSocialLogin = async (provider: 'google' | 'facebook' | 'apple') => {
        // NOTE: Social logins are currently disabled for the base release.
        // Re-enable these in the Firebase Console (Auth > Sign-in Method) and update client IDs.
        Alert.alert('Info', 'Social login is currently disabled.');
        return;

        /*
        if (provider === 'google') {
            // promptAsync(); 
            return;
        }

        if (provider === 'facebook') {
            setLoading(true);
            try {
                const result = await LoginManager.logInWithPermissions(['public_profile', 'email']);

                if (result.isCancelled) {
                    throw new Error('User cancelled the login');
                }

                const data = await AccessToken.getCurrentAccessToken();
                if (!data) {
                    throw new Error('Something went wrong obtaining access token');
                }

                const credential = FacebookAuthProvider.credential(data.accessToken);
                await signInWithCredential(auth, credential);
                await handleSuccessLogin();
            } catch (error: any) {
                Alert.alert(t('common.error'), error.message);
            } finally {
                setLoading(false);
            }
            return;
        }

        if (provider === 'apple') {
            Alert.alert('Info', 'Apple login triggered. (Implementation pending keys)');
        }
        */
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={[styles.container, { backgroundColor: theme.colors.background.base }]}
        >
            <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
                <View style={[
                    styles.content, 
                    isDesktop && { maxWidth: 480, width: '100%', alignSelf: 'center', paddingVertical: 80, backgroundColor: theme.colors.background.card, borderRadius: 24, marginTop: 40, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10 }
                ]}>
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
                                marginBottom: error ? theme.spacing.md : theme.spacing.xl,
                            },
                        ]}
                        placeholder={t('auth.password')}
                        placeholderTextColor={theme.colors.text.muted}
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />

                    {/* Login Error Indicator */}
                    {error && (
                        <View style={styles.errorContainer}>
                            <Ionicons name="alert-circle" size={18} color={theme.colors.error.base} />
                            <Text style={[styles.errorText, { color: theme.colors.error.base }]}>
                                {error}
                            </Text>
                        </View>
                    )}

                    {/* Forgot Password Link */}
                    <TouchableOpacity
                        onPress={handleForgotPassword}
                        disabled={loading}
                        style={styles.forgotPasswordContainer}
                    >
                        <Text style={[styles.forgotPasswordText, { color: theme.colors.primary.base }]}>
                            {t('auth.forgotPassword')}
                        </Text>
                    </TouchableOpacity>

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

                    {/* Social Logins - DISABLED FOR RELEASE (Re-enable in Firebase Console) */}
                    {/* 
                    <View style={styles.dividerContainer}>
                        <View style={[styles.dividerLine, { backgroundColor: theme.colors.border.subtle }]} />
                        <Text style={[styles.dividerText, { color: theme.colors.text.muted }]}>{t('common.or')}</Text>
                        <View style={[styles.dividerLine, { backgroundColor: theme.colors.border.subtle }]} />
                    </View>

                    <View style={styles.socialContainer}>
                        <TouchableOpacity
                            style={[styles.socialButton, { backgroundColor: '#FFFFFF' }]}
                            onPress={() => handleSocialLogin('google')}
                            disabled={loading}
                        >
                            <Ionicons name="logo-google" size={24} color="#000000" />
                            <Text style={styles.socialButtonTextBlack}>{t('auth.continueWithGoogle')}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.socialButton, { backgroundColor: '#1877F2' }]}
                            onPress={() => handleSocialLogin('facebook')}
                            disabled={loading}
                        >
                            <Ionicons name="logo-facebook" size={24} color="#FFFFFF" />
                            <Text style={styles.socialButtonTextWhite}>{t('auth.continueWithFacebook')}</Text>
                        </TouchableOpacity>

                        {Platform.OS === 'ios' && (
                            <TouchableOpacity
                                style={[styles.socialButton, { backgroundColor: '#000000' }]}
                                onPress={() => handleSocialLogin('apple')}
                                disabled={loading}
                            >
                                <Ionicons name="logo-apple" size={24} color="#FFFFFF" />
                                <Text style={styles.socialButtonTextWhite}>{t('auth.continueWithApple')}</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                    */}

                    {/* Skip Login Button */}
                    {handleOnSkip && (
                        <TouchableOpacity
                            style={styles.skipButton}
                            onPress={handleOnSkip}
                            disabled={loading}
                        >
                            <Text style={[styles.skipButtonText, { color: theme.colors.text.muted }]}>
                                {t('auth.skipForNow')}
                            </Text>
                            <Ionicons name="arrow-forward" size={16} color={theme.colors.text.muted} />
                        </TouchableOpacity>
                    )}
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
    },
    content: {
        paddingHorizontal: 20,
        paddingVertical: 40,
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
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 30,
    },
    dividerLine: {
        flex: 1,
        height: 1,
    },
    dividerText: {
        marginHorizontal: 16,
        fontSize: 12,
        fontWeight: '600',
    },
    socialContainer: {
        gap: 12,
    },
    socialButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: 52,
        borderRadius: 12,
        gap: 12,
        // No glow for secondary/social actions (rule)
    },
    socialButtonTextWhite: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    socialButtonTextBlack: {
        color: '#000000',
        fontSize: 16,
        fontWeight: '600',
    },
    skipButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 30,
        gap: 8,
        paddingBottom: 20,
    },
    skipButtonText: {
        fontSize: 14,
        fontWeight: '600',
    },
    forgotPasswordContainer: {
        alignSelf: 'flex-end',
        marginBottom: 24,
        marginTop: -16, // Bridge the gap between password field and this link
    },
    forgotPasswordText: {
        fontSize: 14,
        fontWeight: '600',
    },
    errorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 24,
        paddingHorizontal: 4,
    },
    errorText: {
        fontSize: 13,
        fontWeight: '500',
        flex: 1,
    },
});
