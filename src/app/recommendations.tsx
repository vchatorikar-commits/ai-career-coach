import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { PrimaryButton, colors, shared } from '../components/ui';
import { useCoach } from '../context/coach';

export default function Recommendations() {
  const { profile, plan } = useCoach();
  const stages = [
    { number: '1', label: 'START HERE', title: 'Find your AI opportunity', copy: plan.weeks.slice(0, 2).map(item => item.title).join(' → ') },
    { number: '2', label: 'BUILD SKILL', title: 'Learn by doing', copy: plan.weeks.slice(2, 4).map(item => item.title).join(' → ') },
    { number: '3', label: 'MAKE PROOF', title: 'Build a real project', copy: plan.weeks.slice(4, 6).map(item => item.title).join(' → ') },
    { number: '4', label: 'SHOW VALUE', title: 'Share your work', copy: plan.weeks.slice(6, 8).map(item => item.title).join(' → ') },
  ];

  return <SafeAreaView style={shared.screen}><ScrollView contentContainerStyle={styles.content}>
    <Text style={styles.eyebrow}>YOUR PERSONAL AI PATH</Text>
    <Text style={styles.lead}>You are working toward</Text>
    <Text style={styles.destination}>{plan.destinationRole}</Text>
    <Text style={[shared.body, styles.intro]}>This is a practical path based on your experience as a {profile.role || 'professional'}{profile.location ? ` in ${profile.location}` : ''}.</Text>
    <View style={styles.outcome}><Text style={styles.outcomeLabel}>WHAT YOU WILL BE ABLE TO SHOW</Text><Text style={styles.outcomeText}>{plan.outcome}</Text></View>
    <Text style={styles.sectionLabel}>YOUR 8-WEEK ROADMAP</Text>
    <View style={styles.path}>{stages.map((stage, index) => <View key={stage.number} style={styles.stage}><View style={styles.stageNumber}><Text style={styles.stageNumberText}>{stage.number}</Text></View>{index < stages.length - 1 && <View style={styles.line} />}<View style={styles.stageContent}><Text style={styles.stageLabel}>{stage.label}</Text><Text style={styles.stageTitle}>{stage.title}</Text><Text style={styles.stageCopy}>{stage.copy}</Text></View></View>)}<View style={styles.goalEnd}><Text style={styles.goalEndLabel}>YOUR DESTINATION</Text><Text style={styles.goalEndTitle}>{plan.destinationRole}</Text></View></View>
    <Text style={styles.sectionLabel}>THE FULL PLAN</Text>
    <View style={styles.weeks}>{plan.weeks.map(item => <View key={item.week} style={styles.week}><View style={styles.weekNumber}><Text style={styles.weekNumberText}>{item.week}</Text></View><View style={styles.weekText}><Text style={styles.weekTitle}>{item.title}</Text><Text style={styles.weekOutcome}>{item.outcome}</Text></View></View>)}</View>
    <View style={styles.edit}><Text style={styles.editTitle}>Want a different destination?</Text><Text style={styles.editText}>You can change your background, direction, or target role before you start.</Text><Text onPress={() => router.replace('/assessment')} style={styles.editAction}>Change my details</Text></View>
    <PrimaryButton label={`Start my ${plan.destinationRole} path`} onPress={() => router.replace('/(tabs)')} style={styles.button} />
  </ScrollView></SafeAreaView>;
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 36 }, eyebrow: { fontSize: 10, color: colors.muted, fontWeight: '800', letterSpacing: 1, marginBottom: 12 }, lead: { color: colors.muted, fontSize: 14, fontWeight: '700' }, destination: { color: colors.ink, fontSize: 31, lineHeight: 36, letterSpacing: -1.1, fontWeight: '800', marginTop: 5 }, intro: { marginTop: 13 }, outcome: { backgroundColor: colors.dark, borderRadius: 20, padding: 18, marginTop: 22 }, outcomeLabel: { color: '#CFCFCF', fontSize: 10, letterSpacing: .8, fontWeight: '800' }, outcomeText: { color: colors.white, fontSize: 16, lineHeight: 23, fontWeight: '700', marginTop: 8 }, sectionLabel: { color: colors.muted, fontSize: 10, letterSpacing: 1, fontWeight: '800', marginTop: 30, marginBottom: 12 }, path: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 20, padding: 17 }, stage: { flexDirection: 'row', minHeight: 77, position: 'relative' }, stageNumber: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.dark, alignItems: 'center', justifyContent: 'center', zIndex: 1 }, stageNumberText: { color: colors.white, fontSize: 12, fontWeight: '800' }, line: { position: 'absolute', top: 27, bottom: 0, left: 13, width: 1, backgroundColor: '#DCDCDC' }, stageContent: { flex: 1, paddingLeft: 12, paddingBottom: 15 }, stageLabel: { color: colors.muted, fontSize: 9, letterSpacing: .8, fontWeight: '800' }, stageTitle: { color: colors.ink, fontSize: 15, fontWeight: '800', marginTop: 3 }, stageCopy: { color: colors.muted, fontSize: 12, lineHeight: 17, marginTop: 3 }, goalEnd: { backgroundColor: '#F0F0F0', borderRadius: 13, padding: 14, marginTop: 1 }, goalEndLabel: { color: colors.muted, fontSize: 9, letterSpacing: .8, fontWeight: '800' }, goalEndTitle: { color: colors.ink, fontSize: 17, fontWeight: '800', marginTop: 5 }, weeks: { borderWidth: 1, borderColor: colors.line, borderRadius: 19, backgroundColor: colors.white, overflow: 'hidden' }, week: { flexDirection: 'row', padding: 15, gap: 12, borderBottomWidth: 1, borderBottomColor: '#EEEEEE' }, weekNumber: { width: 29, height: 29, borderRadius: 15, backgroundColor: '#E9E9E9', alignItems: 'center', justifyContent: 'center' }, weekNumberText: { color: colors.ink, fontWeight: '800', fontSize: 12 }, weekText: { flex: 1 }, weekTitle: { color: colors.ink, fontSize: 15, fontWeight: '800' }, weekOutcome: { color: colors.muted, fontSize: 13, lineHeight: 18, marginTop: 3 }, edit: { backgroundColor: '#F0F0F0', padding: 16, borderRadius: 17, marginTop: 18 }, editTitle: { color: colors.ink, fontSize: 15, fontWeight: '800' }, editText: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 4 }, editAction: { color: colors.ink, fontSize: 13, fontWeight: '800', marginTop: 12 }, button: { marginTop: 18 },
});
