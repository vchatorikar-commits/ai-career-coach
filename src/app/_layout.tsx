import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CoachProvider } from '../context/coach';
import { AuthProvider, useAuth } from '../context/auth';
import '../global.css';

export default function RootLayout() { return <AuthProvider><CoachProvider><StatusBar style="dark" /><Routes /></CoachProvider></AuthProvider>; }

function Routes() {
  const { user } = useAuth();
  return <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
    <Stack.Screen name="index" />
    <Stack.Protected guard={!user}>
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="auth" />
    </Stack.Protected>
    <Stack.Protected guard={!!user}>
      <Stack.Screen name="assessment" />
      <Stack.Screen name="recommendations" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="lesson/[id]" />
    </Stack.Protected>
  </Stack>;
}
