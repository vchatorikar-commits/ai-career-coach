import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Pill, PrimaryButton, ProgressBar, SectionTitle, colors, shared } from '../../components/ui';
import { useAuth } from '../../context/auth';
import { useCoach } from '../../context/coach';

export default function Progress() {
  const { signOut } = useAuth();
  const { lessons, completedLessons, practice } = useCoach();
  const [leaving, setLeaving] = useState(false);
  const reviewed = lessons.filter(lesson => practice[lesson.id]);
  const newest = reviewed.map(lesson => practice[lesson.id]).sort((a, b) => b.at.localeCompare(a.at))[0];
  const done = lessons.filter(lesson => completedLessons.includes(lesson.id));
  const leave = async () => {
    setLeaving(true);
    try { await signOut(); } finally { setLeaving(false); }
  };

  return <SafeAreaView style={shared.screen} edges={['top']}><ScrollView contentContainerStyle={styles.content}>
    <Pill>YOUR DEVELOPMENT</Pill>
    <Text style={[shared.heading, styles.title]}>Progress with{'\n'}real evidence.</Text>
    <View style={styles.stats}>
      <View style={styles.stat}><Text style={styles.statValue}>{done.length}</Text><Text style={styles.statLabel}>LESSONS{'\n'}COMPLETED</Text></View>
      <View style={styles.divider} />
      <View style={styles.stat}><Text style={styles.statValue}>{newest ? newest.feedback.score : '–'}</Text><Text style={styles.statLabel}>LATEST{'\n'}EVALUATION</Text></View>
      <View style={styles.divider} />
      <View style={styles.stat}><Text style={styles.statValue}>{reviewed.length}</Text><Text style={styles.statLabel}>PROJECTS{'\n'}REVIEWED</Text></View>
    </View>
    <SectionTitle eyebrow="PRACTICE SCORES" title="What you’re building" />
    <View style={styles.skills}>{reviewed.length ? reviewed.map(lesson => <View key={lesson.id} style={styles.skill}>
      <View style={styles.skillTop}><Text style={[styles.skillName, { flex: 1 }]}>{lesson.title}</Text><Text style={styles.skillScore}>{practice[lesson.id].feedback.score}/100</Text></View>
      <ProgressBar value={practice[lesson.id].feedback.score} />
    </View>) : <Text style={shared.body}>Submit your first assignment in Practice to see your score here.</Text>}</View>
    <SectionTitle eyebrow="MILESTONES" title="Your wins" />
    {done.length ? done.map(lesson => <View key={lesson.id} style={styles.win}><Text style={styles.winIcon}>✦</Text><View style={{ flex: 1 }}><Text style={styles.winTitle}>{lesson.title}</Text><Text style={styles.winText}>{lesson.summary}</Text></View></View>)
      : <Text style={shared.body}>Finish your first lesson to earn a win.</Text>}
    <PrimaryButton label={leaving ? 'Signing out…' : 'Sign out'} onPress={leaving ? undefined : leave} style={{ marginTop: 28 }} />
  </ScrollView></SafeAreaView>;
}

const styles = StyleSheet.create({ content: { padding: 20, paddingBottom: 32 }, title: { marginTop: 14 }, stats: { backgroundColor: colors.dark, padding: 18, borderRadius: 21, marginTop: 25, marginBottom: 28, flexDirection: 'row', justifyContent: 'space-between' }, stat: { flex: 1 }, statValue: { color: '#FFF', fontSize: 25, fontWeight: '800' }, statLabel: { color: '#CFCFCF', fontSize: 9, letterSpacing: .5, fontWeight: '800', marginTop: 5, lineHeight: 13 }, divider: { width: 1, backgroundColor: '#555555', marginHorizontal: 7 }, skills: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 20, padding: 17, gap: 19, marginBottom: 30 }, skill: {}, skillTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }, skillName: { color: colors.ink, fontWeight: '700', fontSize: 15 }, skillScore: { color: colors.muted, fontWeight: '700', fontSize: 13 }, win: { flexDirection: 'row', gap: 13, padding: 16, backgroundColor: colors.white, borderColor: colors.line, borderWidth: 1, borderRadius: 18, marginBottom: 11 }, winIcon: { fontSize: 20, color: colors.dark }, winTitle: { color: colors.ink, fontSize: 15, fontWeight: '800' }, winText: { color: colors.muted, fontSize: 13, marginTop: 4, lineHeight: 18, maxWidth: 270 } });
