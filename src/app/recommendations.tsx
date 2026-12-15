import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { PrimaryButton, colors, shared } from '../components/ui';
import { useCoach } from '../context/coach';

export default function Recommendations() {
  const { profile, plan } = useCoach();
  return <SafeAreaView style={shared.screen}><ScrollView contentContainerStyle={styles.content}>
    <Text style={styles.eyebrow}>YOUR SUGGESTED 8-WEEK PLAN</Text>
    <Text style={shared.heading}>{plan.title}</Text>
    <Text style={[shared.body, styles.intro]}>{plan.rationale}</Text>
    <View style={styles.outcome}><Text style={styles.outcomeLabel}>BY THE END, YOU WILL HAVE</Text><Text style={styles.outcomeText}>{plan.outcome}</Text></View>
    <Text style={styles.sectionTitle}>Your roadmap</Text>
    <View style={styles.weeks}>{plan.weeks.map(item => <View key={item.week} style={styles.week}><View style={styles.weekNumber}><Text style={styles.weekNumberText}>{item.week}</Text></View><View style={styles.weekText}><Text style={styles.weekTitle}>{item.title}</Text><Text style={styles.weekOutcome}>{item.outcome}</Text></View></View>)}</View>
    <View style={styles.edit}><Text style={styles.editTitle}>Want to change the focus?</Text><Text style={styles.editText}>You can update your background, goal, or notes before you begin.</Text><Text onPress={() => router.replace('/assessment')} style={styles.editAction}>Adjust my details</Text></View>
    <PrimaryButton label="This plan works for me" onPress={() => router.replace('/(tabs)')} style={styles.button} />
    <Text style={styles.footer}>Built around your role: {profile.role || 'your work context'} · Pace: {profile.hours}</Text>
  </ScrollView></SafeAreaView>;
}

const styles = StyleSheet.create({ content: { padding: 20, paddingBottom: 36 }, eyebrow: { fontSize: 10, color: colors.muted, fontWeight: '800', letterSpacing: 1, marginBottom: 14 }, intro: { marginTop: 13 }, outcome: { backgroundColor: colors.dark, borderRadius: 20, padding: 18, marginTop: 22 }, outcomeLabel: { color: '#CFCFCF', fontSize: 10, letterSpacing: .8, fontWeight: '800' }, outcomeText: { color: colors.white, fontSize: 16, lineHeight: 23, fontWeight: '700', marginTop: 8 }, sectionTitle: { color: colors.ink, fontSize: 20, fontWeight: '800', marginTop: 30, marginBottom: 13 }, weeks: { borderWidth: 1, borderColor: colors.line, borderRadius: 19, backgroundColor: colors.white, overflow: 'hidden' }, week: { flexDirection: 'row', padding: 15, gap: 12, borderBottomWidth: 1, borderBottomColor: '#EEEEEE' }, weekNumber: { width: 29, height: 29, borderRadius: 15, backgroundColor: '#E9E9E9', alignItems: 'center', justifyContent: 'center' }, weekNumberText: { color: colors.ink, fontWeight: '800', fontSize: 12 }, weekText: { flex: 1 }, weekTitle: { color: colors.ink, fontSize: 15, fontWeight: '800' }, weekOutcome: { color: colors.muted, fontSize: 13, lineHeight: 18, marginTop: 3 }, edit: { backgroundColor: '#F0F0F0', padding: 16, borderRadius: 17, marginTop: 18 }, editTitle: { color: colors.ink, fontSize: 15, fontWeight: '800' }, editText: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 4 }, editAction: { color: colors.ink, fontSize: 13, fontWeight: '800', marginTop: 12 }, button: { marginTop: 18 }, footer: { textAlign: 'center', color: colors.muted, fontSize: 11, lineHeight: 16, marginTop: 15 } });
