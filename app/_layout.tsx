/**
 * Root Layout - App entry point with providers
 * Migrated from Swift OneRMApp.swift
 */

import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { AppProvider } from '@/context/AppContext';
import { getThemeColors } from '@/constants/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const scheme = useColorScheme();
  const theme = getThemeColors(scheme === 'light' ? 'light' : 'dark');

  useEffect(() => {
    const timer = setTimeout(() => {
      SplashScreen.hideAsync();
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AppProvider>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="exercise-tracking"
          options={{
            headerShown: true,
            headerTitle: 'Exercise Tracking',
            headerStyle: { backgroundColor: theme.background },
            headerTintColor: theme.text,
            presentation: 'card',
          }}
        />
      </Stack>
    </AppProvider>
  );
}
