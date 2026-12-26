import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import type { Lesson as LessonData } from '../../data/curriculum';
import { CoachChat } from '../../components/coach-chat';
import { Icon, IconTile, type AppIcon } from '../../components/icon';
import { ErrorText, Pill, PrimaryButton, colors, shared } from '../../components/ui';
import { useCoach } from '../../context/coach';

// Why, story, how it works, what changes, your turn.
const learnPages = 5;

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

  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [page, setPage] = useState(0);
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
      if (activePart === 'mindset') { setActivePart('tool'); scroll.current?.scrollTo({ y: 0, animated: false }); }
    } catch {
      setMessage('Your progress wasn’t saved. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (locked) return <SafeAreaView style={shared.screen} edges={['top']}><View style={styles.lockScreen}><View style={styles.lockIcon}><IconTile name="lock" size={56} /></View><Text style={shared.heading}>Finish the lesson before this one.</Text><View style={{ height: 24 }} /><PrimaryButton label="Go to my current lesson" onPress={() => router.replace(`/lesson/${lessons[lessonIndex - 1].id}` as never)} /></View></SafeAreaView>;

  if (writing) return <SafeAreaView style={shared.screen} edges={['top']}><View style={styles.lockScreen}><ActivityIndicator color={colors.dark} /><Text style={[shared.body, styles.lockCopy, { textAlign: 'center' }]}>Making your lesson…{'\n'}This can take half a minute.</Text></View></SafeAreaView>;

  const mindset = activePart === 'mindset';
  const partDone = mindset ? humanDone : toolDone;
  const savedAnswer = answers[mindset ? humanId : toolId];
  const last = page === learnPages - 1;
  const turn = (to: number) => { setMessage(''); setPage(to); scroll.current?.scrollTo({ y: 0, animated: false }); };
  const openPart = (part: 'mindset' | 'tool') => { setMessage(''); setActivePart(part); scroll.current?.scrollTo({ y: 0, animated: false }); };
  const yourTurn = <View style={styles.card}>
    <Heading icon={partDone ? 'check' : 'write'} tint={2} label={partDone ? 'Done' : 'Your turn'} />
    <Text style={styles.big}>{mindset ? lesson.learnTask : lesson.doTask}</Text>
    {partDone ? !!savedAnswer && <Text style={styles.savedAnswer}>{savedAnswer}</Text> : <>
      {mindset && <Text style={styles.example}><Text style={styles.strong}>Example: </Text>{lesson.learnExample}</Text>}
      <TextInput accessibilityLabel="Your answer" maxLength={4000} editable={!saving} value={response} onChangeText={setResponse} multiline textAlignVertical="top" placeholder="Write here…" placeholderTextColor="#858585" style={styles.textarea} />
      <ErrorText>{message}</ErrorText>
    </>}
  </View>;

  return <SafeAreaView style={shared.screen} edges={['top']}><ScrollView ref={scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    <View style={styles.top}><Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.back}><Icon name="back" size={20} color={colors.muted} /><Text style={styles.backText}>Back</Text></Pressable><Pill color={colors.sage}>{lesson.module.split(' · ')[0]}</Pill></View>
    <Text style={[shared.heading, styles.title]}>{lesson.title}</Text>
    {writeFailed && <View style={{ marginTop: 16 }}><ErrorText>AI could not make your lesson. This is a ready-made one.</ErrorText><Text accessibilityRole="button" onPress={personalise} style={styles.retry}>Try again</Text></View>}
    <View style={styles.tabs}>
      <Tab icon="idea" label="Learn" active={mindset} done={humanDone} onPress={() => openPart('mindset')} />
      <Tab icon="hand" label="Do" active={!mindset} done={toolDone} locked={!humanDone} onPress={() => openPart('tool')} />
    </View>
    {mindset ? <>
      <View accessibilityLabel={`Card ${page + 1} of ${learnPages}`} style={styles.dots}>{Array.from({ length: learnPages }, (_, index) => <View key={index} style={[styles.dot, index <= page && styles.dotOn]} />)}</View>
      {last ? yourTurn : <LearnCard lesson={lesson} page={page} />}
      <View style={styles.nav}>
        {page > 0 && <Pressable accessibilityRole="button" accessibilityLabel="Previous card" onPress={() => turn(page - 1)} style={styles.previous}><Icon name="back" size={22} /></Pressable>}
        {!last ? <PrimaryButton label="Next" onPress={() => turn(page + 1)} style={styles.navButton} />
          : humanDone ? <PrimaryButton label="Go to Do" onPress={() => openPart('tool')} style={styles.navButton} />
          : <PrimaryButton label={saving ? 'Saving…' : 'Save and go on'} onPress={saving ? undefined : submit} style={styles.navButton} />}
      </View>
    </> : <>
      <DoPart lesson={lesson} />
      {yourTurn}
      {!toolDone && <PrimaryButton label={saving ? 'Saving…' : 'Finish'} onPress={saving ? undefined : submit} style={styles.finish} />}
    </>}
    {lessonDone && !mindset && <View style={styles.success}><IconTile name="win" tint={1} size={52} /><Text style={styles.successText}>{nextLesson ? 'Well done!' : 'You finished all 8 weeks!'}</Text></View>}
    {lessonDone && !mindset && nextLesson && <PrimaryButton label="Next lesson" onPress={() => router.replace(`/lesson/${nextLesson.id}` as never)} />}
  </ScrollView><CoachChat lessonId={lesson.id} /></SafeAreaView>;
}

function Tab({ icon, label, active, done, locked, onPress }: { icon: AppIcon; label: string; active: boolean; done: boolean; locked?: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="tab" accessibilityState={{ selected: active, disabled: locked }} disabled={locked} onPress={onPress} style={[styles.tab, active && styles.activeTab]}><Icon name={done ? 'check' : locked ? 'lock' : icon} size={17} color={active ? colors.ink : colors.muted} /><Text style={[styles.tabText, active && styles.activeTabText]}>{label}</Text></Pressable>;
}

function Heading({ icon, tint, label }: { icon: AppIcon; tint: number; label: string }) {
  return <View style={styles.heading}><IconTile name={icon} tint={tint} size={38} /><Text style={styles.headingText}>{label}</Text></View>;
}

// One sentence on each line is easier to read than a paragraph.
function Sentences({ children }: { children: string }) {
  return <View style={styles.sentences}>{(children.match(/[^.!?]+[.!?]+["'”’)]*|[^.!?]+$/g) ?? [children]).map((sentence, index) => <Text key={index} style={styles.body}>{sentence.trim()}</Text>)}</View>;
}

function Row({ icon, tint, children }: { icon: AppIcon; tint: number; children: ReactNode }) {
  return <View style={styles.row}><IconTile name={icon} tint={tint} size={40} /><Text style={styles.rowText}>{children}</Text></View>;
}

function LearnCard({ lesson, page }: { lesson: LessonData; page: number }) {
  if (page === 0) return <View style={styles.card}><Heading icon="question" tint={1} label="Why learn this?" /><Sentences>{lesson.why}</Sentences></View>;
  if (page === 1) return <View style={styles.card}><Heading icon="book" tint={3} label="A small story" /><View style={styles.rows}>{lesson.story.map((picture, index) => <View key={index}>{index > 0 && <View style={styles.thread} />}<Row icon={picture.icon} tint={index}>{picture.text}</Row></View>)}</View></View>;
  if (page === 2) return <View style={styles.card}><Heading icon="idea" tint={0} label="How it works" /><Sentences>{lesson.idea}</Sentences><View style={styles.remember}><Text style={styles.rememberLabel}>Remember</Text><Text style={styles.rememberText}>{lesson.remember}</Text></View></View>;
  return <View style={styles.card}><Heading icon="growth" tint={2} label="What will change" />
    <View style={styles.before}><Text style={styles.changeLabel}>Before</Text><Text style={styles.changeText}>{lesson.before}</Text></View>
    <View style={styles.changeArrow}><Icon name="down" size={18} color={colors.muted} /></View>
    <View style={styles.after}><Text style={[styles.changeLabel, { color: '#1C7A49' }]}>After</Text><Text style={styles.changeText}>{lesson.after}</Text></View>
    <View style={[styles.rows, { marginTop: 20, gap: 12 }]}>{lesson.gains.map((gain, index) => <Row key={index} icon={gain.icon} tint={index}>{gain.text}</Row>)}</View>
  </View>;
}

function DoPart({ lesson }: { lesson: LessonData }) {
  return <View>
    <View style={styles.make}><Text style={styles.rememberLabel}>You will make</Text><Text style={styles.rememberText}>{lesson.makes}</Text><Text style={styles.tool}>You need: {lesson.tool}</Text></View>
    {lesson.steps.map((step, index) => <View key={index} style={styles.card}>
      <View style={styles.heading}><IconTile name={step.icon} tint={index} size={38} /><Text style={styles.headingText}>{index + 1}. {step.title}</Text></View>
      <Sentences>{step.how}</Sentences>
      {!!step.type && <View style={styles.typeBox}><Text style={styles.typeLabel}>Type this</Text><Text selectable style={styles.typeText}>{step.type}</Text></View>}
    </View>)}
  </View>;
}

const soft = { backgroundColor: colors.white, borderWidth: 1, borderColor: '#ECECEC', boxShadow: '0 1px 2px rgba(17,17,17,0.04), 0 8px 24px rgba(17,17,17,0.05)' };
const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 110 },
  lockScreen: { flex: 1, padding: 28, justifyContent: 'center' }, lockIcon: { marginBottom: 18 }, lockCopy: { marginTop: 14, marginBottom: 28 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, back: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingVertical: 6, paddingRight: 12 }, backText: { color: colors.muted, fontSize: 15, fontWeight: '600' },
  title: { marginTop: 14, fontSize: 27, lineHeight: 33 }, retry: { color: colors.ink, fontSize: 15, fontWeight: '700' },
  tabs: { flexDirection: 'row', marginTop: 18, marginBottom: 16, padding: 4, borderRadius: 14, backgroundColor: '#EFEFEF' }, tab: { flex: 1, minHeight: 42, borderRadius: 11, flexDirection: 'row', gap: 7, justifyContent: 'center', alignItems: 'center' }, activeTab: { backgroundColor: colors.white, boxShadow: '0 1px 4px rgba(17,17,17,0.10)' }, tabText: { color: colors.muted, fontSize: 15, fontWeight: '600' }, activeTabText: { color: colors.ink, fontWeight: '700' },
  dots: { flexDirection: 'row', gap: 5, marginBottom: 14 }, dot: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#E4E4E4' }, dotOn: { backgroundColor: colors.dark },
  card: { ...soft, borderRadius: 20, padding: 18, marginBottom: 14 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 12 }, headingText: { flex: 1, color: colors.ink, fontSize: 18, lineHeight: 24, fontWeight: '700', letterSpacing: -.2 },
  sentences: { gap: 9, marginTop: 14 }, body: { color: '#2B2B2B', fontSize: 16, lineHeight: 24 },
  rows: { marginTop: 18 }, row: { flexDirection: 'row', alignItems: 'center', gap: 14 }, rowText: { flex: 1, color: '#2B2B2B', fontSize: 16, lineHeight: 23 }, thread: { width: 2, height: 14, borderRadius: 1, backgroundColor: '#E8E8E8', marginLeft: 19, marginVertical: 3 },
  remember: { backgroundColor: colors.dark, borderRadius: 16, padding: 16, marginTop: 18 }, rememberLabel: { color: '#B9B9B9', fontSize: 12, fontWeight: '600' }, rememberText: { color: colors.white, fontSize: 17, lineHeight: 24, fontWeight: '700', marginTop: 4 },
  before: { backgroundColor: '#F6F6F6', borderRadius: 14, padding: 14, marginTop: 16 }, after: { backgroundColor: '#E8F6EE', borderRadius: 14, padding: 14 }, changeLabel: { color: colors.muted, fontSize: 12, fontWeight: '700' }, changeText: { color: colors.ink, fontSize: 16, lineHeight: 23, marginTop: 4 }, changeArrow: { alignItems: 'center', paddingVertical: 6 },
  make: { backgroundColor: colors.dark, borderRadius: 20, padding: 18, marginBottom: 14 }, tool: { color: '#D7D7D7', fontSize: 14, marginTop: 8 },
  typeBox: { backgroundColor: '#F5F5FB', borderRadius: 14, padding: 14, marginTop: 14 }, typeLabel: { color: '#4048B8', fontSize: 12, fontWeight: '700' }, typeText: { color: colors.ink, fontSize: 16, lineHeight: 24, marginTop: 4, fontWeight: '600' },
  big: { color: colors.ink, fontSize: 17, lineHeight: 25, fontWeight: '600', marginTop: 14 }, example: { color: colors.muted, fontSize: 15, lineHeight: 22, marginTop: 10 }, strong: { fontWeight: '700' }, savedAnswer: { backgroundColor: '#F6F6F6', borderRadius: 14, overflow: 'hidden', padding: 14, marginTop: 12, color: colors.ink, fontSize: 15, lineHeight: 22 },
  textarea: { height: 110, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 14, marginTop: 14, marginBottom: 4, padding: 14, fontSize: 16, color: colors.ink, lineHeight: 22 },
  nav: { flexDirection: 'row', gap: 10, marginTop: 4 }, navButton: { flex: 1 }, previous: { width: 54, minHeight: 54, borderRadius: 16, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' }, finish: { marginTop: 4 },
  success: { alignItems: 'center', gap: 10, marginTop: 14, marginBottom: 18 }, successText: { color: colors.ink, fontSize: 19, fontWeight: '700' },
});
