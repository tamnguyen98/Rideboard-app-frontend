import { registerRootComponent } from 'expo';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './src/theme';
import './src/i18n'; // Initialize i18n
import { AppNavigator } from './src/navigation/AppNavigator';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, View, Platform } from 'react-native';
import { Analytics } from '@vercel/analytics/react';


const queryClient = new QueryClient();

function App() {
    return (

        <SafeAreaProvider>
            <View style={styles.container}>
                <QueryClientProvider client={queryClient}>
                    <ThemeProvider>
                        <StatusBar style="light" />
                         <AppNavigator />
                         {Platform.OS === 'web' && <Analytics />}
                     </ThemeProvider>
                 </QueryClientProvider>
             </View>
         </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0E0E11', // Matches your dark theme
    },
    header: {
        height: 60,
        backgroundColor: 'tomato',
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default registerRootComponent(App);
