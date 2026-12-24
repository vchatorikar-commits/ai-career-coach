import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ErrorText, Pill, PrimaryButton, SectionTitle, colors, shared } from '../../components/ui';
import { useCoach } from '../../context/coach';

const rubric = ['A clear, real problem', 'Specific steps', 'Safe points for human review', 'A result you can measure'];

export default function Practice() {
  const { lessons, completedLessons } = useCoach();
  const current = lessons.findIndex(lesson => !completedLessons.includes(lesson.id));
  const index = current === -1 ? lessons.length - 1 : current;
  return <PracticeWeek key={lessons[index].id} id={lessons[index].id} index={index} />;
}

function PracticeWeek({ id, index }: { id: string; index: number }) {
  const { plan, practice, submitPractice } = useCoach();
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
    <Text style={[shared.heading, styles.title]}>Turn learning{'\n'}into proof.</Text>
    <Text style={[shared.body, styles.copy]}>Your AI coach reviews your work against a clear rubric.</Text>
    {editing || !saved ? <>
      <View style={styles.assignment}>
        <Text style={styles.assignmentLabel}>CURRENT ASSIGNMENT · WEEK {week.week}</Text>
        <Text style={styles.assignmentTitle}>{week.title}</Text>
        <Text style={styles.assignmentCopy}>{week.outcome}</Text>
        <Text style={styles.assignmentCopy}>Describe what you did or plan to do in your own work.</Text>
        <View style={styles.rubric}><Text style={styles.rubricTitle}>WHAT GREAT LOOKS LIKE</Text>{rubric.map(item => <Text key={item} style={styles.rubricItem}>✓  {item}</Text>)}</View>
      </View>
      <Text style={shared.label}>YOUR WORK</Text>
      <TextInput multiline maxLength={4000} editable={!busy} value={response} onChangeText={setResponse} placeholder="Write your work here…" placeholderTextColor="#98A29D" style={styles.textarea} textAlignVertical="top" />
      <Text style={styles.privacy}>OpenAI reviews your answer. Leave out private or client information.</Text>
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

const styles = StyleSheet.create({ privacy: { color: colors.muted, fontSize: 12, lineHeight: 18, marginBottom: 12 }, content: { padding: 20, paddingBottom: 32 }, title: { marginTop: 14 }, copy: { marginTop: 12 }, assignment: { marginTop: 25, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 21, padding: 18 }, assignmentLabel: { fontSize: 10, color: colors.muted, fontWeight: '800', letterSpacing: .8 }, assignmentTitle: { fontSize: 19, color: colors.ink, fontWeight: '700', lineHeight: 25, marginTop: 9 }, assignmentCopy: { color: colors.muted, fontSize: 14, lineHeight: 20, marginTop: 8 }, rubric: { backgroundColor: '#F2F6F1', borderRadius: 13, padding: 13, marginTop: 16 }, rubricTitle: { fontSize: 10, color: colors.muted, fontWeight: '800', letterSpacing: .8, marginBottom: 8 }, rubricItem: { fontSize: 13, color: colors.dark, lineHeight: 22 }, textarea: { height: 170, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 16, marginTop: 9, marginBottom: 15, padding: 15, fontSize: 15, color: colors.ink, lineHeight: 21 }, feedbackHero: { marginTop: 25, backgroundColor: colors.mint, borderRadius: 20, padding: 18, flexDirection: 'row', gap: 16, alignItems: 'center' }, score: { color: colors.dark, fontWeight: '800', fontSize: 38 }, scoreTitle: { color: colors.dark, fontSize: 17, fontWeight: '800' }, scoreCopy: { color: '#4D6B53', fontSize: 13, marginTop: 3 }, feedback: { backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: colors.line, padding: 16, marginBottom: 16 }, feedbackTitle: { fontWeight: '800', color: colors.ink, fontSize: 16, marginBottom: 7 }, feedbackCopy: { color: colors.muted, fontSize: 14, lineHeight: 21 }, next: { borderLeftWidth: 3, borderColor: colors.dark, paddingLeft: 13, marginBottom: 24 }, nextLabel: { fontSize: 10, color: colors.muted, fontWeight: '800', letterSpacing: .8 }, nextText: { color: colors.ink, fontSize: 15, lineHeight: 21, fontWeight: '600', marginTop: 5 } });
