import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useNotifications } from '@/hooks/useNotifications';

export default function RootLayout() {
  useNotifications();

  return (
    <>
      <StatusBar style="dark" />
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="load/[id]"
          options={{
            title: 'Load Detail',
            headerStyle:     { backgroundColor: '#ffffff' },
            headerTintColor: '#2563eb',
            headerTitleStyle: { fontWeight: '700' },
          }}
        />
      </Stack>
    </>
  );
}
