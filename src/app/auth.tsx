import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { PrimaryButton, colors } from '../components/ui';
import { supabase } from '../lib/supabase';

async function continueForUser(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('onboarding_completed')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  router.replace(data?.onboarding_completed ? '/(tabs)' : '/assessment');
}

export default function Auth() {
  const { mode: requestedMode } = useLocalSearchParams<{ mode?: string }>();
  const initialMode = requestedMode === 'signIn' ? 'signIn' : 'signUp';
  const [mode, setMode] = useState<'signUp' | 'signIn'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setMode(requestedMode === 'signIn' ? 'signIn' : 'signUp');
  }, [requestedMode]);

  const submit = async () => {
    if (!email.includes('@') || password.length < 8) return Alert.alert('Check your details', 'Use a valid email address and a password with at least 8 characters.');
    setBusy(true); setMessage('');
    try {
      const result = mode === 'signUp'
        ? await supabase.auth.signUp({ email: email.trim().toLowerCase(), password })
        : await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
      if (result.error) {
        if (mode === 'signIn') {
          Alert.alert(
            'Could not sign in',
            'We could not find an account with those details. Check your email and password, or create a new account.',
            [
              { text: 'Try again', style: 'cancel' },
              { text: 'Create account', onPress: () => setMode('signUp') },
            ],
          );
          return;
        }
        return Alert.alert('Could not continue', result.error.message);
      }
      if (mode === 'signUp' && !result.data.session) {
        setMessage('Check your email and confirm your account. Then return here and sign in.');
        return;
      }
      if (!result.data.user) throw new Error('We could not create a user session. Please try again.');
      await continueForUser(result.data.user.id);
    } catch (error) {
      Alert.alert('Could not continue', error instanceof Error ? error.message : 'Please check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };
  return <SafeAreaView style={styles.screen}><KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}><Text style={styles.back} onPress={() => router.back()}>‹ Back</Text><View style={styles.top}><View style={styles.mark}><Text style={styles.markText}>p</Text></View><Text style={styles.brand}>pathway</Text></View><Text style={styles.title}>{mode === 'signUp' ? 'Start your private career path.' : 'Welcome back.'}</Text><Text style={styles.copy}>{mode === 'signUp' ? 'Create an account so your roadmap, work context, and progress remain yours.' : 'Sign in to continue your personalised learning path.'}</Text><View style={styles.form}><Text style={styles.label}>EMAIL</Text><TextInput value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" placeholder="you@example.com" style={styles.input} /><Text style={styles.label}>PASSWORD</Text><TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="At least 8 characters" style={styles.input} /><PrimaryButton label={busy ? 'Please wait…' : mode === 'signUp' ? 'Create my account' : 'Sign in'} onPress={busy ? undefined : submit} style={styles.button} />{message ? <Text style={styles.message}>{message}</Text> : null}</View><Pressable onPress={() => { setMode(mode === 'signUp' ? 'signIn' : 'signUp'); setMessage(''); }}><Text style={styles.switch}>{mode === 'signUp' ? 'Already have an account? ' : 'New to Pathway? '}<Text style={styles.switchStrong}>{mode === 'signUp' ? 'Sign in' : 'Create an account'}</Text></Text></Pressable></KeyboardAvoidingView></SafeAreaView>;
}
const styles = StyleSheet.create({ screen: { flex: 1, backgroundColor: colors.surface, padding: 24 }, flex: { flex: 1 }, back: { color: colors.muted, fontWeight: '700', fontSize: 14 }, top: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 32 }, mark: { width: 30, height: 30, borderRadius: 10, backgroundColor: colors.dark, alignItems: 'center', justifyContent: 'center' }, markText: { color: 'white', fontSize: 20, fontWeight: '800' }, brand: { fontSize: 19, color: colors.ink, fontWeight: '700' }, title: { color: colors.ink, fontSize: 32, lineHeight: 38, fontWeight: '700', letterSpacing: -.7, marginTop: 44 }, copy: { color: colors.muted, fontSize: 16, lineHeight: 23, marginTop: 13 }, form: { marginTop: 37 }, label: { color: colors.muted, fontSize: 11, letterSpacing: .9, fontWeight: '800', marginBottom: 8, marginTop: 17 }, input: { backgroundColor: colors.white, height: 56, borderRadius: 15, paddingHorizontal: 15, borderWidth: 1, borderColor: colors.line, color: colors.ink, fontSize: 16 }, button: { marginTop: 28 }, message: { color: '#4E6B56', backgroundColor: colors.mint, padding: 13, lineHeight: 20, borderRadius: 12, marginTop: 14, fontSize: 13 }, switch: { textAlign: 'center', color: colors.muted, fontSize: 14, marginTop: 22 }, switchStrong: { color: colors.ink, fontWeight: '800' } });
