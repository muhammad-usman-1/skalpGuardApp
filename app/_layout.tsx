// Polyfills required for Firebase web SDK to run reliably in React Native (Expo)
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { AppState } from 'react-native';
import 'react-native-get-random-values';
import 'react-native-reanimated';
import 'react-native-url-polyfill/auto';

import { useColorScheme } from '@/hooks/use-color-scheme';

export const unstable_settings = {
  initialRouteName: 'splash',
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();

  // Clear persisted navigation state so splash is always first
  React.useEffect(() => {
    const keys = ['NAVIGATION_STATE', 'NAVIGATION_STATE_V1'];
    keys.forEach(key => {
      AsyncStorage.removeItem(key).catch(() => {});
    });
  }, []);

  // Navigate to the splash screen whenever the app becomes active (foreground)
  React.useEffect(() => {
    let prevState = AppState.currentState;
    const sub = AppState.addEventListener('change', nextState => {
      // If app was in background or inactive, and now it's active, show the splash.
      if (prevState.match(/inactive|background/) && nextState === 'active') {
        try {
          router.replace('/splash');
        } catch {
          
        }
      }
      prevState = nextState;
    });
    return () => sub.remove();
  }, [router]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack initialRouteName="splash">
        <Stack.Screen name="splash" options={{ headerShown: false }} />
        <Stack.Screen name="auth" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
