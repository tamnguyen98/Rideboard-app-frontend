import { Theme } from './types';

// Performance Dark Theme (Default)
export const performanceDarkTheme: Theme = {
    name: 'performanceDark',
    glowEnabled: true,

    colors: {
        background: {
            base: '#0E0E11',
            elevated: '#16161C',
            card: '#1C1C23',
        },
        border: {
            subtle: 'rgba(255, 255, 255, 0.06)',
        },
        primary: {
            base: '#39FF14',
            pressed: '#2BE80F',
            textOn: '#000000',
            glow: 'rgba(57, 255, 20, 0.25)',
        },
        secondary: {
            base: '#8B5CF6',
            pressed: '#7C3AED',
            tint: 'rgba(139, 92, 246, 0.15)',
            glow: 'rgba(139, 92, 246, 0.25)',
        },
        warning: {
            base: '#F59E0B',
        },
        error: {
            base: '#EF4444',
        },
        gold: {
            base: '#FACC15',
        },
        // Orange: Social category badge — consistent with Classic Warm primary
        orange: {
            base: '#FF6B35',
            tint: 'rgba(255, 107, 53, 0.15)',
        },
        text: {
            primary: '#FFFFFF',
            secondary: 'rgba(255, 255, 255, 0.85)',
            muted: 'rgba(255, 255, 255, 0.45)',
        },
    },

    spacing: {
        xs: 4,
        sm: 8,
        smd: 12,
        md: 16,
        lg: 20,
        xl: 24,
        xxl: 32,
        xxxl: 40,
    },

    radius: {
        small: 12,
        button: 14,
        card: 16,
        hero: 20,
    },

    typography: {
        display: {
            size: 30,
            weight: '700',
        },
        title: {
            size: 22,
            weight: '700',
        },
        sectionHeader: {
            size: 18,
            weight: '600',
        },
        body: {
            size: 15,
            weight: '400',
        },
        small: {
            size: 12,
            weight: '500',
        },
    },

    elevation: {
        card: {
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.12,
            shadowRadius: 8,
            elevation: 2,
        },
        modal: {
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 12,
            elevation: 5,
        },
    },
};

// Classic Warm Theme (Future)
export const classicWarmTheme: Theme = {
    name: 'classicWarm',
    glowEnabled: false, // No glow in Classic Warm

    colors: {
        background: {
            base: '#1A1512',
            elevated: '#221C18',
            card: '#2A241E',
        },
        border: {
            subtle: 'rgba(255, 255, 255, 0.06)',
        },
        primary: {
            base: '#FF6B35',
            pressed: '#E55A2B',
            textOn: '#FFFFFF',
            glow: 'rgba(0, 0, 0, 0)', // Disabled
        },
        secondary: {
            base: '#FFB347',
            pressed: '#FFA533',
            tint: 'rgba(255, 179, 71, 0.15)',
            glow: 'rgba(0, 0, 0, 0)',
        },
        warning: {
            base: '#F59E0B',
        },
        error: {
            base: '#EF4444',
        },
        gold: {
            base: '#FACC15',
        },
        // Orange: same as primary in Classic Warm
        orange: {
            base: '#FF6B35',
            tint: 'rgba(255, 107, 53, 0.15)',
        },
        text: {
            primary: '#FFFFFF',
            secondary: 'rgba(255, 255, 255, 0.85)',
            muted: 'rgba(255, 255, 255, 0.45)',
        },
    },

    spacing: {
        xs: 4,
        sm: 8,
        smd: 12,
        md: 16,
        lg: 20,
        xl: 24,
        xxl: 32,
        xxxl: 40,
    },

    radius: {
        small: 12,
        button: 14,
        card: 16,
        hero: 20,
    },

    typography: {
        display: {
            size: 30,
            weight: '700',
        },
        title: {
            size: 22,
            weight: '700',
        },
        sectionHeader: {
            size: 18,
            weight: '600',
        },
        body: {
            size: 15,
            weight: '400',
        },
        small: {
            size: 12,
            weight: '500',
        },
    },

    elevation: {
        card: {
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.12,
            shadowRadius: 8,
            elevation: 2,
        },
        modal: {
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 12,
            elevation: 5,
        },
    },
};
