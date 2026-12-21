import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { lessons } from '../../data/curriculum';
import { Pill, PrimaryButton, ProgressBar, colors, shared } from '../../components/ui';
import { useCoach } from '../../context/coach';

function lessonExample(lessonId: string, role: string) {
  const learnerRole = role || 'your role';
  const examples: Record<string, string> = {
    'ai-foundations': `As a ${learnerRole}, look for work you repeat: writing updates, sorting requests, preparing notes, or answering common questions. Choose one real task—not a made-up example.`,
    'workflow-design': `As a ${learnerRole}, picture the task from start to finish. AI can prepare a draft or organise information; you decide what is correct and safe to send.`,
    'prompt-systems': `As a ${learnerRole}, a reusable prompt can save time when the same kind of request appears again. Give AI your audience, your goal, and the format you want.`,
    'measure-impact': `As a ${learnerRole}, keep the measure simple: minutes saved, fewer errors, faster replies, or clearer work. Pick one result you can check each week.`,
  };
  return examples[lessonId] ?? 'Use a real example from your work so the lesson feels useful straight away.';
}

function pathwayGuide(lessonId: string, role: string, task: string) {
  const work = task.trim() || 'the job you do often';
  const learnerRole = role || 'your role';
  if (lessonId === 'ai-foundations') return `You said you want help with “${work}”. As a ${learnerRole}, start small: give Pathway the job, who it is for, and what a good result looks like. Then check the first answer before you use it.`;
  if (lessonId === 'workflow-design') return `Here is a simple plan for “${work}”: 1. You give the starting information. 2. AI makes a first draft or sorts the information. 3. You check it. 4. You share or use the final result.`;
  if (lessonId === 'prompt-systems') return `Try this: “Help me with ${work}. I work as a ${learnerRole}. The answer is for [who it is for]. Keep it clear and short. Ask me questions if you need more information.”`;
  return `For “${work}”, choose one simple check: time saved, fewer mistakes, faster replies, or clearer work. Write down what happens today, then check it again after one week.`;
}

export default function Lesson() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lessonIndex = lessons.findIndex(item => item.id === id);
  const lesson = lessons[lessonIndex >= 0 ? lessonIndex : 0];
  const { profile, plan, completedCheckpoints, completeCheckpoint, isLessonUnlocked } = useCoach();
  const [activePart, setActivePart] = useState<'mindset' | 'tool'>('mindset');
  const [response, setResponse] = useState('');
  const humanId = `${lesson.id}:human`;
  const toolId = `${lesson.id}:tool`;
  const humanDone = completedCheckpoints.includes(humanId);
  const toolDone = completedCheckpoints.includes(toolId);
  const lessonDone = humanDone && toolDone;
  const nextLesson = lessons[lessonIndex + 1];
  const stepCount = useMemo(() => (humanDone ? 1 : 0) + (toolDone ? 1 : 0), [humanDone, toolDone]);
  const locked = !isLessonUnlocked(lesson.id);

  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const submit = async () => {
    if (saving) return;
    if (response.trim().length < 24) return Alert.alert('Add a little more detail', 'Write at least a few sentences so your coach can check your thinking.');
    const checkpoint = activePart === 'mindset' ? humanId : toolId;
    setSaving(true);
    setFailed(false);
    try {
      await completeCheckpoint(checkpoint);
      setResponse('');
      if (activePart === 'mindset') setActivePart('tool');
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };

  if (locked) return <SafeAreaView style={shared.screen} edges={['top']}><View style={styles.lockScreen}><Text style={styles.lockNumber}>LOCKED</Text><Text style={shared.heading}>Finish the lesson before this one.</Text><Text style={[shared.body, styles.lockCopy]}>Complete both short assignments in “{lessons[lessonIndex - 1].title}” to open this lesson.</Text><PrimaryButton label="Go to my current lesson" onPress={() => router.replace(`/lesson/${lessons[lessonIndex - 1].id}` as never)} /></View></SafeAreaView>;

  return <SafeAreaView style={shared.screen} edges={['top']}><ScrollView contentContainerStyle={styles.content}>
    <Text style={styles.close} onPress={() => router.back()}>‹  Back to roadmap</Text>
    <Pill color={colors.sage}>{lesson.module.toUpperCase()}</Pill>
    <Text style={[shared.heading, styles.title]}>{lesson.title}</Text>
    <Text style={[shared.body, styles.intro]}>Made for your work as a {profile.role || 'professional'}. Learn one simple idea, try it, then show what you did.</Text>
    <View style={styles.lessonPlan}><Text style={styles.planLabel}>LESSON PLAN · {lesson.duration}</Text><View style={styles.planRow}><Text style={styles.planNumber}>1</Text><View><Text style={styles.planTitle}>Understand the main idea</Text><Text style={styles.planCopy}>{lesson.humanSkill.title}</Text></View></View><View style={styles.planRow}><Text style={styles.planNumber}>2</Text><View><Text style={styles.planTitle}>Try it in your own work</Text><Text style={styles.planCopy}>{lesson.technicalSkill.title}</Text></View></View><View style={styles.planRow}><Text style={styles.planNumber}>3</Text><View><Text style={styles.planTitle}>Complete both tasks</Text><Text style={styles.planCopy}>Finishing both unlocks the next lesson.</Text></View></View></View>
    <View style={styles.example}><Text style={styles.exampleLabel}>YOUR WEEKLY GOAL</Text><Text style={styles.exampleText}>{plan.weeks[lessonIndex]?.outcome ?? lessonExample(lesson.id, profile.role)}</Text></View>
    <View style={styles.progressCard}><View style={styles.progressTop}><Text style={styles.progressLabel}>THIS LESSON</Text><Text style={styles.progressCount}>{stepCount}/2 evidence checks</Text></View><ProgressBar value={stepCount * 50} /></View>
    <View style={styles.tabs}><Pressable onPress={() => setActivePart('mindset')} style={[styles.tab, activePart === 'mindset' && styles.activeTab]}><Text style={[styles.tabText, activePart === 'mindset' && styles.activeTabText]}>01  Understand</Text><Text style={styles.tick}>{humanDone ? '✓' : ''}</Text></Pressable><Pressable disabled={!humanDone} onPress={() => setActivePart('tool')} style={[styles.tab, activePart === 'tool' && styles.activeTab, !humanDone && styles.tabLocked]}><Text style={[styles.tabText, activePart === 'tool' && styles.activeTabText]}>02  Try it</Text><Text style={styles.tick}>{toolDone ? '✓' : !humanDone ? '🔒' : ''}</Text></Pressable></View>
    {activePart === 'mindset' ? <MindsetPart lesson={lesson} done={humanDone} /> : <ToolPart lesson={lesson} done={toolDone} role={profile.role} />}
    {!lessonDone && <><Text style={[shared.label, styles.answerLabel]}>YOUR ANSWER</Text><TextInput editable={!saving} value={response} onChangeText={setResponse} multiline textAlignVertical="top" placeholder={activePart === 'mindset' ? 'Write what you found in your work…' : 'Paste your answer or explain what you made…'} placeholderTextColor="#858585" style={styles.textarea} />{failed && <Text>Progress wasn’t saved. Please try again.</Text>}<PrimaryButton label={saving ? 'Saving…' : activePart === 'mindset' ? 'Save and continue' : 'Finish this lesson'} onPress={saving ? undefined : submit} /></>}
    {lessonDone && <View style={styles.success}><Text style={styles.successMark}>✓</Text><View style={{ flex: 1 }}><Text style={styles.successTitle}>Both skills demonstrated</Text><Text style={styles.successText}>You have completed the mindset and tool evidence for this lesson.</Text></View></View>}
    {lessonDone && nextLesson && <PrimaryButton label={`Unlock next: ${nextLesson.title}`} onPress={() => router.replace(`/lesson/${nextLesson.id}` as never)} style={styles.nextButton} />}
    {lessonDone && !nextLesson && <Text style={styles.finalText}>You completed the current learning path. Your final project unlocks next.</Text>}
  </ScrollView></SafeAreaView>;
}

function MindsetPart({ lesson, done }: { lesson: typeof lessons[number]; done: boolean }) { return <View><View style={[styles.modeCard, { backgroundColor: colors.purple }]}><Text style={styles.modeEyebrow}>FIRST, UNDERSTAND</Text><Text style={styles.modeTitle}>{lesson.humanSkill.title}</Text><Text style={styles.modeCopy}>{lesson.humanSkill.principle}</Text></View><View style={styles.diagram}><Text style={styles.diagramLabel}>A SIMPLE WAY TO START</Text><View style={styles.flow}><Text style={styles.box}>Your work</Text><Text style={styles.arrow}>→</Text><Text style={[styles.box, styles.highlightBox]}>Find a problem</Text><Text style={styles.arrow}>→</Text><Text style={styles.box}>Use AI</Text></View><Text style={styles.diagramCopy}>Understand the work first. Then choose how AI can help.</Text></View><Assignment title="Your first task" copy={lesson.humanSkill.assignment} done={done} /></View>; }
function ToolPart({ lesson, done, role }: { lesson: typeof lessons[number]; done: boolean; role: string }) {
  const [task, setTask] = useState('');
  const [guide, setGuide] = useState('');
  return <View><View style={[styles.modeCard, { backgroundColor: colors.mint }]}><Text style={styles.modeEyebrow}>NOW, TRY IT HERE</Text><Text style={styles.modeTitle}>{lesson.technicalSkill.title}</Text><Text style={styles.modeCopy}>Stay in Pathway. Tell us about your work and we will give you a simple starting point.</Text></View><View style={styles.steps}><Text style={styles.stepsTitle}>DO THIS</Text>{lesson.technicalSkill.steps.map((step, index) => <View style={styles.step} key={step}><Text style={styles.stepNumber}>{index + 1}</Text><Text style={styles.stepText}>{step}</Text></View>)}</View><View style={guideStyles.guide}><Text style={guideStyles.guideLabel}>PATHWAY COACH</Text><Text style={guideStyles.guideQuestion}>What job do you do by hand?</Text><TextInput value={task} onChangeText={setTask} placeholder="For example: writing a weekly update" placeholderTextColor="#858585" style={guideStyles.guideInput} /><PrimaryButton label="Show me a simple starting point" onPress={() => setGuide(pathwayGuide(lesson.id, role, task))} style={guideStyles.guideButton} />{guide ? <View style={guideStyles.guideReply}><Text style={guideStyles.guideReplyLabel}>A SIMPLE START</Text><Text style={guideStyles.guideReplyText}>{guide}</Text></View> : null}</View><Assignment title="Show your work" copy={lesson.technicalSkill.assignment} done={done} /></View>;
}
function Assignment({ title, copy, done }: { title: string; copy: string; done: boolean }) { return <View style={styles.assignment}><View style={styles.assignmentTop}><Text style={styles.assignmentLabel}>{title.toUpperCase()}</Text>{done && <Text style={styles.complete}>COMPLETED ✓</Text>}</View><Text style={styles.assignmentCopy}>{copy}</Text></View>; }

const styles = StyleSheet.create({ content: { padding: 20, paddingBottom: 35 }, lockScreen: { flex: 1, padding: 28, justifyContent: 'center' }, lockNumber: { color: colors.muted, fontSize: 11, letterSpacing: 1.2, fontWeight: '800', marginBottom: 12 }, lockCopy: { marginTop: 14, marginBottom: 28 }, close: { color: colors.muted, fontSize: 14, fontWeight: '700', marginBottom: 25 }, title: { marginTop: 14 }, intro: { marginTop: 11 }, lessonPlan: { marginTop: 21, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white, borderRadius: 18, padding: 16 }, planLabel: { color: colors.muted, fontSize: 10, letterSpacing: .9, fontWeight: '800', marginBottom: 10 }, planRow: { flexDirection: 'row', gap: 10, borderTopWidth: 1, borderTopColor: '#EEEEEE', paddingVertical: 11 }, planNumber: { backgroundColor: colors.dark, color: colors.white, height: 20, width: 20, borderRadius: 10, textAlign: 'center', paddingTop: 2, fontSize: 11, fontWeight: '800' }, planTitle: { color: colors.ink, fontSize: 14, fontWeight: '800' }, planCopy: { color: colors.muted, fontSize: 13, lineHeight: 18, marginTop: 2, paddingRight: 18 }, example: { backgroundColor: '#F0F0F0', borderRadius: 17, padding: 15, marginTop: 13 }, exampleLabel: { color: colors.muted, fontSize: 10, letterSpacing: .8, fontWeight: '800' }, exampleText: { color: colors.ink, fontSize: 14, lineHeight: 20, marginTop: 7 }, progressCard: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 16, padding: 14, marginTop: 21 }, progressTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 9 }, progressLabel: { color: colors.muted, fontSize: 10, letterSpacing: .8, fontWeight: '800' }, progressCount: { color: colors.dark, fontSize: 12, fontWeight: '700' }, tabs: { flexDirection: 'row', gap: 8, marginTop: 22, marginBottom: 16 }, tab: { flex: 1, minHeight: 47, borderRadius: 13, padding: 11, backgroundColor: '#ECECEC', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, tabLocked: { opacity: .55 }, activeTab: { backgroundColor: colors.dark }, tabText: { color: colors.muted, fontSize: 12, fontWeight: '700' }, activeTabText: { color: colors.white }, tick: { color: colors.white, fontWeight: '800' }, modeCard: { padding: 18, borderRadius: 20 }, modeEyebrow: { color: '#555555', fontSize: 10, letterSpacing: .9, fontWeight: '800' }, modeTitle: { color: colors.ink, fontSize: 21, lineHeight: 26, marginTop: 7, fontWeight: '800' }, modeCopy: { color: '#484848', fontSize: 14, lineHeight: 20, marginTop: 7 }, diagram: { backgroundColor: colors.dark, borderRadius: 20, padding: 17, marginTop: 14 }, diagramLabel: { color: '#CFCFCF', fontSize: 10, fontWeight: '800', letterSpacing: .9 }, flow: { marginTop: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, box: { flex: 1, textAlign: 'center', color: '#F7F7F7', padding: 8, borderRadius: 10, borderWidth: 1, borderColor: '#555555', fontSize: 10, fontWeight: '700' }, highlightBox: { backgroundColor: '#FFFFFF', color: colors.dark, borderColor: '#FFFFFF' }, arrow: { color: '#FFFFFF', marginHorizontal: 3 }, diagramCopy: { color: '#D7D7D7', lineHeight: 18, fontSize: 12, marginTop: 14 }, assignment: { marginTop: 15, padding: 16, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 18 }, assignmentTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 }, assignmentLabel: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: .8 }, complete: { color: colors.dark, fontSize: 10, fontWeight: '800' }, assignmentCopy: { color: colors.ink, fontSize: 15, fontWeight: '600', lineHeight: 22, marginTop: 8 }, answerLabel: { marginTop: 21 }, textarea: { height: 130, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 16, marginTop: 9, marginBottom: 13, padding: 15, fontSize: 15, color: colors.ink, lineHeight: 21 }, steps: { padding: 16, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 18, marginTop: 14 }, stepsTitle: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: .9, marginBottom: 9 }, step: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 8, borderTopWidth: 1, borderTopColor: '#EEEEEE' }, stepNumber: { color: colors.white, fontWeight: '800', backgroundColor: colors.dark, height: 22, width: 22, borderRadius: 11, textAlign: 'center', paddingTop: 2 }, stepText: { color: colors.ink, flex: 1, fontSize: 14, lineHeight: 20 }, success: { marginTop: 22, backgroundColor: colors.mint, padding: 16, borderRadius: 17, flexDirection: 'row', gap: 11 }, successMark: { color: colors.dark, fontWeight: '800', fontSize: 18 }, successTitle: { color: colors.dark, fontWeight: '800', fontSize: 15 }, successText: { color: '#444444', fontSize: 13, lineHeight: 18, marginTop: 3 }, nextButton: { marginTop: 15 }, finalText: { color: colors.dark, fontWeight: '700', textAlign: 'center', marginTop: 18 } });

const guideStyles = StyleSheet.create({ guide: { backgroundColor: '#F1F1F1', borderRadius: 18, padding: 16, marginTop: 14 }, guideLabel: { color: colors.muted, fontSize: 10, letterSpacing: .9, fontWeight: '800' }, guideQuestion: { color: colors.ink, fontSize: 16, fontWeight: '800', marginTop: 6 }, guideInput: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, color: colors.ink, borderRadius: 12, paddingHorizontal: 12, height: 48, marginTop: 12, fontSize: 14 }, guideButton: { minHeight: 46, borderRadius: 12, marginTop: 10 }, guideReply: { backgroundColor: colors.white, borderRadius: 12, padding: 13, marginTop: 12 }, guideReplyLabel: { color: colors.muted, fontSize: 10, letterSpacing: .8, fontWeight: '800' }, guideReplyText: { color: colors.ink, fontSize: 14, lineHeight: 20, marginTop: 5 } });
