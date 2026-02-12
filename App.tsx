import { registerRootComponent } from 'expo';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './src/theme';
import './src/i18n'; // Initialize i18n
import { AppNavigator } from './src/navigation/AppNavigator';

const queryClient = new QueryClient();

function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider>
                <StatusBar style="light" />
                <AppNavigator />
            </ThemeProvider>
        </QueryClientProvider>
    );
}

export default registerRootComponent(App);
