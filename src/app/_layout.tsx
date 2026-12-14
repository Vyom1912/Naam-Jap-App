import { setAudioModeAsync } from 'expo-audio';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DialogProvider } from '@/components/Dialog';
import { SnackbarProvider } from '@/components/Snackbar';
import '@/lib/reminders';
import { StoreProvider } from '@/lib/store';
import { useTheme } from '@/lib/theme';

function ThemedStack() {
  const c = useTheme();

  useEffect(() => {
    // Respect the iPhone silent switch and let bhajans or music keep playing underneath.
    setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
  }, []);

  return (
    <DialogProvider>
      <SnackbarProvider>
        <StatusBar style={c.dark ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg }, animation: 'slide_from_right' }}>
          <Stack.Screen name="welcome" options={{ animation: 'fade', gestureEnabled: false }} />
        </Stack>
      </SnackbarProvider>
    </DialogProvider>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <ThemedStack />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
