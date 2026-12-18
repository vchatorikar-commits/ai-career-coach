import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { lessons } from '../../data/curriculum';
import { ProgressBar, colors, shared } from '../../components/ui';
import { useCoach } from '../../context/coach';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function Home() {
  const { profile, plan, completedLessons, isLessonUnlocked } = useCoach();
  const currentIndex = lessons.findIndex(lesson => !completedLessons.includes(lesson.id));
  const activeIndex = currentIndex === -1 ? lessons.length - 1 : currentIndex;
  const currentLesson = lessons[activeIndex];
  const completePercent = Math.round((completedLessons.length / lessons.length) * 100);

  return <SafeAreaView style={shared.screen} edges={['top']}><ScrollView contentContainerStyle={styles.content}>
    <Text style={styles.greeting}>{greeting()}{profile.name ? `, ${profile.name}` : ''}</Text>
    <Text style={styles.destinationLabel}>YOU ARE WORKING TOWARD</Text>
    <Text style={styles.title}>{plan.destinationRole}</Text>
    <Text style={styles.intro}>One small lesson at a time. Finish the current step to move closer to your goal.</Text>
    <View style={styles.progress}><View style={styles.progressTop}><Text style={styles.progressLabel}>YOUR PROGRESS</Text><Text style={styles.progressValue}>{completedLessons.length} of {lessons.length} lessons</Text></View><ProgressBar value={completePercent} color={colors.dark} /></View>
    <Text style={styles.sectionLabel}>YOU ARE HERE</Text>
    <Pressable onPress={() => router.push(`/lesson/${currentLesson.id}` as never)} style={styles.currentCard}>
      <Text style={styles.currentOverline}>STEP {activeIndex + 1} · {currentLesson.duration}</Text>
      <Text style={styles.currentTitle}>{currentLesson.title}</Text>
      <Text style={styles.currentCopy}>{currentLesson.summary}</Text>
      <View style={styles.currentAction}><Text style={styles.currentActionText}>{completedLessons.includes(currentLesson.id) ? 'Review this lesson' : 'Start current lesson'}  →</Text></View>
    </Pressable>
    <Text style={[styles.sectionLabel, styles.pathLabel]}>YOUR ROADMAP</Text>
    <View style={styles.path}>{lessons.map((lesson, index) => {
      const done = completedLessons.includes(lesson.id);
      const current = index === activeIndex;
      const unlocked = isLessonUnlocked(lesson.id);
      return <View key={lesson.id} style={styles.pathRow}>
        <View style={[styles.pathDot, done && styles.pathDone, current && styles.pathCurrent]}><Text style={styles.pathDotText}>{done ? '✓' : index + 1}</Text></View>
        {index < lessons.length - 1 && <View style={[styles.pathLine, done && styles.pathLineDone]} />}
        <View style={styles.pathText}><Text style={[styles.pathMeta, !unlocked && styles.lockedText]}>{done ? 'COMPLETED' : current ? 'CURRENT LESSON' : unlocked ? 'UP NEXT' : 'LOCKED'}</Text><Text style={[styles.pathTitle, !unlocked && styles.lockedText]}>{lesson.title}</Text></View>
      </View>;
    })}</View>
  </ScrollView></SafeAreaView>;
}

const styles = StyleSheet.create({
  content: { padding: 22, paddingBottom: 40 }, greeting: { color: colors.muted, fontSize: 13, fontWeight: '700', marginTop: 6 }, destinationLabel: { color: colors.muted, fontSize: 10, letterSpacing: 1, fontWeight: '800', marginTop: 17 }, title: { color: colors.ink, fontSize: 30, letterSpacing: -1, lineHeight: 36, fontWeight: '800', marginTop: 7 }, intro: { color: colors.muted, fontSize: 15, lineHeight: 22, marginTop: 9, maxWidth: 340 }, progress: { borderWidth: 1, borderColor: colors.line, borderRadius: 18, backgroundColor: colors.white, padding: 15, marginTop: 25 }, progressTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }, progressLabel: { color: colors.muted, fontSize: 10, letterSpacing: 1, fontWeight: '800' }, progressValue: { color: colors.ink, fontSize: 12, fontWeight: '700' }, sectionLabel: { color: colors.muted, fontSize: 10, letterSpacing: 1.1, fontWeight: '800', marginTop: 30, marginBottom: 10 }, currentCard: { backgroundColor: colors.dark, borderRadius: 24, padding: 21 }, currentOverline: { color: '#CFCFCF', fontSize: 10, letterSpacing: 1, fontWeight: '800' }, currentTitle: { color: colors.white, fontSize: 24, lineHeight: 29, letterSpacing: -.6, fontWeight: '800', marginTop: 13 }, currentCopy: { color: '#D7D7D7', fontSize: 14, lineHeight: 20, marginTop: 9 }, currentAction: { borderTopWidth: 1, borderTopColor: '#444444', marginTop: 20, paddingTop: 15 }, currentActionText: { color: colors.white, fontSize: 14, fontWeight: '800' }, pathLabel: { marginTop: 30 }, path: { paddingTop: 2 }, pathRow: { flexDirection: 'row', position: 'relative', minHeight: 60 }, pathDot: { width: 27, height: 27, borderRadius: 14, backgroundColor: '#E3E3E3', alignItems: 'center', justifyContent: 'center', zIndex: 1 }, pathDone: { backgroundColor: colors.dark }, pathCurrent: { backgroundColor: colors.dark }, pathDotText: { color: colors.white, fontSize: 11, fontWeight: '800' }, pathLine: { position: 'absolute', width: 1, backgroundColor: '#E0E0E0', left: 13, top: 27, bottom: 0 }, pathLineDone: { backgroundColor: colors.dark }, pathText: { marginLeft: 13, paddingTop: 1, flex: 1 }, pathMeta: { color: colors.muted, fontSize: 9, letterSpacing: .8, fontWeight: '800' }, pathTitle: { color: colors.ink, fontSize: 15, fontWeight: '700', marginTop: 3, lineHeight: 19 }, lockedText: { color: '#A5A5A5' },
});
