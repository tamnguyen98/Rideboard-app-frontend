import React, { createContext, useContext, ReactNode } from 'react';
import { Theme } from './types';
import { performanceDarkTheme } from './themes';

interface ThemeContextType {
    theme: Theme;
    // Future: setTheme function for theme switching
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
    children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
    // Default theme: Performance Dark
    // Future: Add state management for theme switching
    const theme = performanceDarkTheme;

    return (
        <ThemeContext.Provider value={{ theme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = (): ThemeContextType => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};
