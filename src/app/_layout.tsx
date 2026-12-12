import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CoachProvider } from '../context/coach';
import { AuthProvider } from '../context/auth';
import '../global.css';

export default function RootLayout() { return <AuthProvider><CoachProvider><StatusBar style="dark" /><Stack screenOptions={{ headerShown: false, animation: 'fade' }} /></CoachProvider></AuthProvider>; }
