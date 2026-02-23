// RideBoard Theme Types
export type ThemeName = 'performanceDark' | 'classicWarm';

export interface ColorTokens {
    // Background Layers
    background: {
        base: string;
        elevated: string;
        card: string;
    };
    border: {
        subtle: string;
    };
    // Primary (Action)
    primary: {
        base: string;
        pressed: string;
        textOn: string;
        glow: string; // Only used in Performance Dark
    };
    // Secondary (Premium Emphasis)
    secondary: {
        base: string;
        pressed: string;
        tint: string;
        glow: string; // Used for secondary interactions in Performance Dark
    };
    // Semantic Colors
    warning: {
        base: string;
    };
    error: {
        base: string;
    };
    gold: {
        base: string; // Reputation/Achievement
    };
    // Orange — used for Social category badge (Classic Warm primary alignment)
    orange: {
        base: string;
        tint: string;
    };
    // Text
    text: {
        primary: string;
        secondary: string;
        muted: string;
    };
}

export interface SpacingTokens {
    xs: number;    // 4
    sm: number;    // 8
    smd: number;   // 12
    md: number;    // 16
    lg: number;    // 20
    xl: number;    // 24
    xxl: number;   // 32
    xxxl: number;  // 40
}

export interface RadiusTokens {
    small: number;  // 12
    button: number; // 14
    card: number;   // 16
    hero: number;   // 20
}

export interface TypographyTokens {
    display: {
        size: number;
        weight: '700' | 'bold';
    };
    title: {
        size: number;
        weight: '700' | 'bold';
    };
    sectionHeader: {
        size: number;
        weight: '600' | 'semi-bold';
    };
    body: {
        size: number;
        weight: '400' | 'normal';
    };
    small: {
        size: number;
        weight: '500' | 'medium';
    };
}

export interface ElevationTokens {
    card: {
        shadowColor: string;
        shadowOffset: { width: number; height: number };
        shadowOpacity: number;
        shadowRadius: number;
        elevation: number; // Android
    };
    modal: {
        shadowColor: string;
        shadowOffset: { width: number; height: number };
        shadowOpacity: number;
        shadowRadius: number;
        elevation: number;
    };
}

export interface Theme {
    name: ThemeName;
    glowEnabled: boolean;
    colors: ColorTokens;
    spacing: SpacingTokens;
    radius: RadiusTokens;
    typography: TypographyTokens;
    elevation: ElevationTokens;
}
