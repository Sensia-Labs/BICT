import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { AuthProvider, useAuth } from '../services/auth';
import { StoreProvider } from '../services/store';
import { useTheme } from '../theme';

function RootStack() {
  const t = useTheme();
  const { ready, session } = useAuth();
  if (!ready) return <View style={{ flex: 1, backgroundColor: t.canvas }} />;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.canvas } }}>
      <Stack.Protected guard={!!session}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="zone/[id]" />
        <Stack.Screen name="cardiac" />
      </Stack.Protected>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StoreProvider>
        <StatusBar style="auto" />
        <RootStack />
      </StoreProvider>
    </AuthProvider>
  );
}
