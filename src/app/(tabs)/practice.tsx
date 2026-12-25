import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ErrorText, Pill, PrimaryButton, SectionTitle, colors, shared } from '../../components/ui';
import { useCoach } from '../../context/coach';

const rubric = [['🎯', 'Real problem'], ['👣', 'Clear steps'], ['👀', 'You check it'], ['📏', 'Result you can count']];

export default function Practice() {
  const { lessons, completedLessons } = useCoach();
  const current = lessons.findIndex(lesson => !completedLessons.includes(lesson.id));
  const index = current === -1 ? lessons.length - 1 : current;
  return <PracticeWeek key={lessons[index].id} id={lessons[index].id} index={index} />;
}

function PracticeWeek({ id, index }: { id: string; index: number }) {
  const { lessons, plan, practice, submitPractice } = useCoach();
  const saved = practice[id];
  const week = plan.weeks[index];
  const [response, setResponse] = useState(saved?.answer ?? '');
  const [editing, setEditing] = useState(!saved);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const submit = async () => {
    if (response.trim().length < 30) return setMessage('Write at least a few sentences so your coach can give useful feedback.');
    setBusy(true);
    setMessage('');
    try {
      await submitPractice(id, response.trim());
      setEditing(false);
    } catch {
      setMessage('Your coach could not review this right now. Your answer is still here. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return <SafeAreaView style={shared.screen} edges={['top']}><ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    <Pill color={colors.orange}>PRACTICE LAB</Pill>
    <Text style={[shared.heading, styles.title]}>Show what you did</Text>
    {editing || !saved ? <>
      <View style={styles.assignment}>
        <Text style={styles.assignmentLabel}>CURRENT ASSIGNMENT · WEEK {week.week}</Text>
        <Text style={styles.assignmentTitle}>{lessons[index].title}</Text>
        <View style={styles.rubric}>{rubric.map(([icon, label]) => <View key={label} style={styles.rubricItem}><Text style={styles.rubricIcon}>{icon}</Text><Text style={styles.rubricText}>{label}</Text></View>)}</View>
      </View>
      <Text style={shared.label}>YOUR WORK</Text>
      <TextInput multiline maxLength={4000} editable={!busy} value={response} onChangeText={setResponse} placeholder="What did you do? What happened?" placeholderTextColor="#98A29D" style={styles.textarea} textAlignVertical="top" />
      <Text style={styles.privacy}>🔒 OpenAI reads this. Leave out private information.</Text>
      <ErrorText>{message}</ErrorText>
      <PrimaryButton label={busy ? 'Your coach is reading…' : 'Submit for feedback'} onPress={busy ? undefined : submit} />
    </> : <>
      <View style={styles.feedbackHero}><Text style={styles.score}>{saved.feedback.score}</Text><View style={{ flex: 1 }}><Text style={styles.scoreTitle}>{saved.feedback.headline}</Text><Text style={styles.scoreCopy}>{saved.feedback.strength}</Text></View></View>
      <SectionTitle eyebrow="AI COACH FEEDBACK" title="What to improve" />
      <View style={styles.feedback}><Text style={styles.feedbackCopy}>{saved.feedback.improve}</Text></View>
      <View style={styles.next}><Text style={styles.nextLabel}>RECOMMENDED NEXT STEP</Text><Text style={styles.nextText}>{saved.feedback.nextStep}</Text></View>
      <PrimaryButton label="Improve my submission" onPress={() => setEditing(true)} />
    </>}
  </ScrollView></SafeAreaView>;
}

const styles = StyleSheet.create({ privacy: { color: colors.muted, fontSize: 12, lineHeight: 18, marginBottom: 12 }, content: { padding: 20, paddingBottom: 32 }, title: { marginTop: 14 }, assignment: { marginTop: 25, marginBottom: 20, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 21, padding: 18 }, assignmentLabel: { fontSize: 10, color: colors.muted, fontWeight: '800', letterSpacing: .8 }, assignmentTitle: { fontSize: 19, color: colors.ink, fontWeight: '700', lineHeight: 25, marginTop: 9 }, rubric: { flexDirection: 'row', gap: 8, marginTop: 16 }, rubricItem: { flex: 1, alignItems: 'center', backgroundColor: '#F3F3F3', borderRadius: 13, paddingVertical: 12, paddingHorizontal: 4 }, rubricIcon: { fontSize: 26 }, rubricText: { fontSize: 11, lineHeight: 15, color: colors.dark, fontWeight: '700', textAlign: 'center', marginTop: 6 }, textarea: { height: 170, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 16, marginTop: 9, marginBottom: 15, padding: 15, fontSize: 15, color: colors.ink, lineHeight: 21 }, feedbackHero: { marginTop: 25, backgroundColor: colors.mint, borderRadius: 20, padding: 18, flexDirection: 'row', gap: 16, alignItems: 'center' }, score: { color: colors.dark, fontWeight: '800', fontSize: 38 }, scoreTitle: { color: colors.dark, fontSize: 17, fontWeight: '800' }, scoreCopy: { color: '#4D6B53', fontSize: 13, marginTop: 3 }, feedback: { backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: colors.line, padding: 16, marginBottom: 16 }, feedbackTitle: { fontWeight: '800', color: colors.ink, fontSize: 16, marginBottom: 7 }, feedbackCopy: { color: colors.muted, fontSize: 14, lineHeight: 21 }, next: { borderLeftWidth: 3, borderColor: colors.dark, paddingLeft: 13, marginBottom: 24 }, nextLabel: { fontSize: 10, color: colors.muted, fontWeight: '800', letterSpacing: .8 }, nextText: { color: colors.ink, fontSize: 15, lineHeight: 21, fontWeight: '600', marginTop: 5 } });
