import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import type { Lesson as LessonData } from '../../data/curriculum';
import { CoachChat } from '../../components/coach-chat';
import { ErrorText, Pill, PrimaryButton, colors, shared } from '../../components/ui';
import { useCoach } from '../../context/coach';

export default function Lesson() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // A new key gives each lesson its own answer box and starting tab.
  return <LessonScreen key={id} id={id} />;
}

function LessonScreen({ id }: { id: string }) {
  const { lessons, answers, completedCheckpoints, completeCheckpoint, isLessonUnlocked, isPersonalised, personaliseLesson } = useCoach();
  const lessonIndex = lessons.findIndex(item => item.id === id);
  const lesson = lessons[lessonIndex >= 0 ? lessonIndex : 0];
  const [response, setResponse] = useState('');
  const humanId = `${lesson.id}:human`;
  const toolId = `${lesson.id}:tool`;
  const humanDone = completedCheckpoints.includes(humanId);
  const toolDone = completedCheckpoints.includes(toolId);
  const [activePart, setActivePart] = useState<'mindset' | 'tool'>(humanDone && !toolDone ? 'tool' : 'mindset');
  const lessonDone = humanDone && toolDone;
  const nextLesson = lessons[lessonIndex + 1];
  const locked = !isLessonUnlocked(lesson.id);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const needsPersonalising = !locked && !isPersonalised(lesson.id);
  const [writing, setWriting] = useState(needsPersonalising);
  const [writeFailed, setWriteFailed] = useState(false);
  const personalise = async () => {
    setWriting(true);
    setWriteFailed(false);
    try { await personaliseLesson(lesson.id); } catch { setWriteFailed(true); } finally { setWriting(false); }
  };
  useEffect(() => {
    if (needsPersonalising) personalise();
    // Only when the lesson opens. After a failure the learner chooses when to retry.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const submit = async () => {
    if (saving) return;
    if (response.trim().length < 10) return setMessage('Write one full sentence.');
    const checkpoint = activePart === 'mindset' ? humanId : toolId;
    setSaving(true);
    setMessage('');
    try {
      await completeCheckpoint(checkpoint, response.trim());
      setResponse('');
      if (activePart === 'mindset') setActivePart('tool');
    } catch {
      setMessage('Your progress wasn’t saved. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (locked) return <SafeAreaView style={shared.screen} edges={['top']}><View style={styles.lockScreen}><Text style={styles.lockIcon}>🔒</Text><Text style={shared.heading}>Finish the lesson before this one.</Text><View style={{ height: 24 }} /><PrimaryButton label="Go to my current lesson" onPress={() => router.replace(`/lesson/${lessons[lessonIndex - 1].id}` as never)} /></View></SafeAreaView>;

  if (writing) return <SafeAreaView style={shared.screen} edges={['top']}><View style={styles.lockScreen}><ActivityIndicator color={colors.dark} /><Text style={[shared.body, styles.lockCopy, { textAlign: 'center' }]}>Making your lesson…</Text></View></SafeAreaView>;

  const mindset = activePart === 'mindset';
  const partDone = mindset ? humanDone : toolDone;
  const savedAnswer = answers[mindset ? humanId : toolId];
  return <SafeAreaView style={shared.screen} edges={['top']}><ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    <Text style={styles.close} onPress={() => router.back()}>‹  Back</Text>
    <Pill color={colors.sage}>{lesson.module.split(' · ')[0]}</Pill>
    <Text style={[shared.heading, styles.title]}>{lesson.title}</Text>
    {writeFailed && <View style={{ marginTop: 16 }}><ErrorText>AI could not make your lesson. This is a ready-made one.</ErrorText><Text accessibilityRole="button" onPress={personalise} style={styles.retry}>Try again</Text></View>}
    <View style={styles.tabs}>
      <Tab icon="💡" label="Learn" active={mindset} done={humanDone} onPress={() => setActivePart('mindset')} />
      <Tab icon="✋" label="Do" active={!mindset} done={toolDone} locked={!humanDone} onPress={() => setActivePart('tool')} />
    </View>
    {mindset ? <LearnPart lesson={lesson} /> : <DoPart lesson={lesson} />}
    <View style={styles.assignment}><Text style={styles.assignmentLabel}>{partDone ? '✅  DONE' : '✏️  YOUR TURN'}</Text><Text style={styles.assignmentCopy}>{mindset ? lesson.humanSkill.assignment : lesson.technicalSkill.assignment}</Text>{partDone && !!savedAnswer && <Text style={styles.savedAnswer}>{savedAnswer}</Text>}</View>
    {!partDone && <><TextInput accessibilityLabel="Your answer" maxLength={4000} editable={!saving} value={response} onChangeText={setResponse} multiline textAlignVertical="top" placeholder={mindset && lesson.story ? `Like this: ${lesson.example}` : 'Write here…'} placeholderTextColor="#858585" style={styles.textarea} /><ErrorText>{message}</ErrorText><PrimaryButton label={saving ? 'Saving…' : mindset ? 'Next' : 'Finish'} onPress={saving ? undefined : submit} /></>}
    {lessonDone && <Text style={styles.success}>{nextLesson ? '🎉  Lesson done!' : '🏆  You finished all 8 weeks!'}</Text>}
    {lessonDone && nextLesson && <PrimaryButton label="Next lesson  →" onPress={() => router.replace(`/lesson/${nextLesson.id}` as never)} style={styles.nextButton} />}
  </ScrollView><CoachChat lessonId={lesson.id} /></SafeAreaView>;
}

function Tab({ icon, label, active, done, locked, onPress }: { icon: string; label: string; active: boolean; done: boolean; locked?: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="tab" accessibilityState={{ selected: active, disabled: locked }} disabled={locked} onPress={onPress} style={[styles.tab, active && styles.activeTab, locked && styles.tabLocked]}><Text style={styles.tabIcon}>{done ? '✅' : locked ? '🔒' : icon}</Text><Text style={[styles.tabText, active && styles.activeTabText]}>{label}</Text></Pressable>;
}

function LearnPart({ lesson }: { lesson: LessonData }) {
  return <View>
    {lesson.story?.map((picture, index) => <View key={index}>
      {index > 0 && <Text style={styles.down}>↓</Text>}
      <View style={[styles.picture, index % 2 === 1 && styles.pictureFlip]}><View style={styles.scene}><Text style={styles.sceneIcon}>{picture.emoji}</Text></View><Text style={styles.pictureText}>{picture.text}</Text></View>
    </View>)}
    <View style={styles.remember}><Text style={styles.rememberIcon}>⭐</Text><Text style={styles.rememberText}>{lesson.humanSkill.principle}</Text></View>
  </View>;
}

function DoPart({ lesson }: { lesson: LessonData }) {
  const { tool, title, steps, icons } = lesson.technicalSkill;
  return <View>
    <Text style={styles.makeTitle}>{title}</Text>
    <View style={styles.tool}><Text style={styles.toolText}>🧰  {tool}</Text></View>
    {steps.map((step, index) => <View key={index} style={styles.step}>
      <View style={styles.stepScene}><Text style={styles.stepIcon}>{icons?.[index] ?? '👉'}</Text><View style={styles.stepNumber}><Text style={styles.stepNumberText}>{index + 1}</Text></View></View>
      <Text style={styles.stepText}>{step}</Text>
    </View>)}
  </View>;
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 110 },
  lockScreen: { flex: 1, padding: 28, justifyContent: 'center' }, lockIcon: { fontSize: 44, marginBottom: 12 }, lockCopy: { marginTop: 14, marginBottom: 28 },
  close: { color: colors.muted, fontSize: 15, fontWeight: '700', marginBottom: 20 }, title: { marginTop: 12 }, retry: { color: colors.ink, fontSize: 15, fontWeight: '800' },
  tabs: { flexDirection: 'row', gap: 8, marginTop: 20, marginBottom: 18 }, tab: { flex: 1, minHeight: 52, borderRadius: 15, backgroundColor: '#ECECEC', flexDirection: 'row', gap: 8, justifyContent: 'center', alignItems: 'center' }, tabLocked: { opacity: .55 }, activeTab: { backgroundColor: colors.dark }, tabIcon: { fontSize: 18 }, tabText: { color: colors.muted, fontSize: 16, fontWeight: '800' }, activeTabText: { color: colors.white },
  picture: { flexDirection: 'row', alignItems: 'center', gap: 15, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 22, padding: 13 }, pictureFlip: { flexDirection: 'row-reverse' }, scene: { width: 96, height: 96, borderRadius: 18, backgroundColor: colors.sage, alignItems: 'center', justifyContent: 'center' }, sceneIcon: { fontSize: 54, lineHeight: 66 }, pictureText: { flex: 1, color: colors.ink, fontSize: 17, lineHeight: 24, fontWeight: '700' }, down: { textAlign: 'center', color: '#A5A5A5', fontSize: 18, lineHeight: 26 },
  remember: { flexDirection: 'row', alignItems: 'center', gap: 13, backgroundColor: colors.dark, borderRadius: 22, padding: 18, marginTop: 18 }, rememberIcon: { fontSize: 28 }, rememberText: { flex: 1, color: colors.white, fontSize: 18, lineHeight: 25, fontWeight: '800' },
  makeTitle: { color: colors.ink, fontSize: 21, lineHeight: 27, fontWeight: '800' }, tool: { alignSelf: 'flex-start', backgroundColor: colors.mint, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 7, marginTop: 9, marginBottom: 5 }, toolText: { color: colors.ink, fontSize: 14, fontWeight: '700' },
  step: { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 22, padding: 13, marginTop: 10 }, stepScene: { width: 74, height: 74, borderRadius: 18, backgroundColor: colors.sage, alignItems: 'center', justifyContent: 'center' }, stepIcon: { fontSize: 38, lineHeight: 48 }, stepNumber: { position: 'absolute', top: -5, left: -5, width: 24, height: 24, borderRadius: 12, backgroundColor: colors.dark, alignItems: 'center', justifyContent: 'center' }, stepNumberText: { color: colors.white, fontSize: 13, fontWeight: '800' }, stepText: { flex: 1, color: colors.ink, fontSize: 16, lineHeight: 23, fontWeight: '600' },
  assignment: { marginTop: 22 }, assignmentLabel: { color: colors.muted, fontSize: 12, fontWeight: '800', letterSpacing: .8 }, assignmentCopy: { color: colors.ink, fontSize: 18, fontWeight: '800', lineHeight: 25, marginTop: 7 }, savedAnswer: { backgroundColor: '#F0F0F0', borderRadius: 16, overflow: 'hidden', padding: 14, marginTop: 11, color: colors.ink, fontSize: 15, lineHeight: 22 },
  textarea: { height: 110, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 16, marginTop: 12, marginBottom: 13, padding: 15, fontSize: 16, color: colors.ink, lineHeight: 22 },
  success: { marginTop: 24, color: colors.ink, fontSize: 20, fontWeight: '800', textAlign: 'center' }, nextButton: { marginTop: 15 },
});
