import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { PrimaryButton, colors, shared } from '../components/ui';
import { useCoach } from '../context/coach';
import { suggestRoles, generateAiCareerPlan } from '../lib/ai';
import { buildLearningPlan, type LearningPlan } from '../data/course-planner';
import { roleSuggestions, type RoleSuggestion } from '../data/role-recommendations';

const goals = ['Grow in my current role', 'Move into an AI role', 'Build AI for my business'];
const timeOptions = ['2–3 hours / week', '4–6 hours / week', '7+ hours / week'];

export default function Assessment() {
  const { profile: saved, finishAssessment } = useCoach();
  const [profile, setProfile] = useState(saved);
  const [message, setMessage] = useState('');
  const [backup, setBackup] = useState(false);
  const [suggestions, setSuggestions] = useState<RoleSuggestion[]>([]);
  const updateProfile = (change: Partial<typeof profile>) => {
    setMessage('');
    setProfile(current => ({ ...current, ...change }));
  };
  const go = (page: number) => {
    setMessage('');
    setStep(page);
  };
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const labels = ['Your background', 'Your direction', 'Your target role', 'Your pace'];

  const next = async (basic = false) => {
    if (saving) return;
    if (step === 1) {
      if (!profile.name.trim() || !profile.role.trim()) return setMessage('Add your name and current role first.');
      return go(2);
    }
    if (step === 3) {
      if (!profile.targetRole.trim()) return setMessage('Choose a role or type your own.');
      return go(4);
    }
    setSaving(true);
    setMessage('');
    try {
      if (step === 2) {
        try {
          setSuggestions(await suggestRoles(profile));
          setBackup(false);
        } catch {
          setSuggestions(roleSuggestions(profile));
          setBackup(true);
        }
        go(3);
        return;
      }
      let plan: LearningPlan;
      try {
        plan = basic ? buildLearningPlan(profile) : await generateAiCareerPlan(profile);
      } catch {
        return setMessage('AI could not build your plan. Try again or use the basic plan.');
      }
      await finishAssessment(profile, plan);
      router.replace('/recommendations');
    } catch {
      setMessage('We couldn’t save your plan. Check your connection and try again.');
    } finally {
      setSaving(false);
    }
  };

  return <SafeAreaView style={shared.screen}><ScrollView key={step} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    <View pointerEvents={saving ? "none" : "auto"}><View style={styles.top}>
      <Text style={styles.back} onPress={() => step > 1 ? go(step - 1) : router.back()}>‹</Text>
      <Text style={styles.step}>STEP {step} OF 4 · {labels[step - 1].toUpperCase()}</Text>
      <View />
    </View>
    <View style={styles.progress}><View style={[styles.progressFill, { width: `${step * 25}%` }]} /></View>

    {step === 1 && <View>
      <Text style={shared.heading}>Tell us about{'\n'}your work.</Text>
      <Text style={[shared.body, styles.intro]}>Paste the main parts of your resume. We use this to suggest an AI path that fits your real experience.</Text>
      <Text style={shared.label}>RESUME OR WORK SUMMARY</Text>
      <TextInput value={profile.resumeText} onChangeText={resumeText => updateProfile({ resumeText })} multiline textAlignVertical="top" placeholder="Paste your experience, skills, tools, and achievements…" placeholderTextColor="#858585" style={styles.textarea} />
      <Text style={styles.helper}>Only include work details. Leave out phone numbers, client names and private information.</Text>
      <Text style={[shared.label, styles.fieldLabel]}>YOUR NAME</Text>
      <TextInput value={profile.name} onChangeText={name => updateProfile({ name })} style={styles.input} placeholder="Your name" />
      <Text style={[shared.label, styles.fieldLabel]}>CURRENT ROLE</Text>
      <TextInput value={profile.role} onChangeText={role => updateProfile({ role })} style={styles.input} placeholder="For example: Accountant or Marketing Manager" />
      <Text style={[shared.label, styles.fieldLabel]}>CITY AND COUNTRY</Text>
      <TextInput value={profile.location} onChangeText={location => updateProfile({ location })} style={styles.input} placeholder="For example: Pune, India" />
      <Text style={styles.helper}>We use this later for more relevant job information. You can change it anytime.</Text>
    </View>}

    {step === 2 && <View>
      <Text style={shared.heading}>What do you want{'\n'}AI to help you do?</Text>
      <Text style={[shared.body, styles.intro]}>Choose a direction. When you continue, OpenAI uses your work summary, role, location and choices to suggest roles and build your plan.</Text>
      <OptionList options={goals} selected={profile.goal} onSelect={goal => { updateProfile({ goal, targetRole: '' }); }} />
      <View style={styles.note}><Text style={styles.noteTitle}>You will choose the role</Text><Text style={styles.noteText}>Next, we will show a few roles that fit your background. You can also type your own goal.</Text></View>
    </View>}

    {step === 3 && <View>
      <Text style={shared.heading}>Choose where you{'\n'}want to go.</Text>
      <Text style={[shared.body, styles.intro]}>{backup ? 'AI is unavailable. These are standard suggestions. Go back to try again.' : 'Choose a suggestion based on your experience, or type your own role.'}</Text>
      <View style={styles.suggestions}>{suggestions.map(item => {
        const selected = profile.targetRole === item.title;
        return <Pressable key={item.title} onPress={() => updateProfile({ targetRole: item.title })} style={[styles.roleCard, selected && styles.roleCardSelected]}>
          <View style={styles.roleTop}><View style={[styles.radio, selected && styles.radioSelected]}>{selected && <View style={styles.radioDot} />}</View><Text style={styles.roleTitle}>{item.title}</Text></View>
          <Text style={styles.roleCopy}>{item.whatTheyDo}</Text>
          <Text style={styles.roleWhy}>WHY IT MAY FIT</Text><Text style={styles.roleDetail}>{item.whyItFits}</Text>
          <Text style={styles.roleWhy}>YOU WILL BUILD</Text><Text style={styles.roleDetail}>{item.project}</Text>
        </Pressable>;
      })}</View>
      <Text style={[shared.label, styles.ownLabel]}>OR WRITE YOUR OWN TARGET ROLE</Text>
      <TextInput maxLength={160} value={profile.targetRole} onChangeText={targetRole => updateProfile({ targetRole })} style={styles.input} placeholder="For example: AI finance consultant" />
    </View>}

    {step === 4 && <View>
      <Text style={shared.heading}>Choose a pace that{'\n'}fits your life.</Text>
      <Text style={[shared.body, styles.intro]}>Next, you will see your visual roadmap to {profile.targetRole || 'your chosen role'} before you start.</Text>
      <OptionList options={timeOptions} selected={profile.hours} onSelect={hours => updateProfile({ hours })} />
      <View style={styles.note}><Text style={styles.noteTitle}>Your plan is practical</Text><Text style={styles.noteText}>Each stage gives you one useful skill and one piece of proof you can show.</Text></View>
    </View>}

    </View>
    {!!message && <Text accessibilityRole="alert" style={styles.noteText}>{message}</Text>}
    {step === 4 && message.startsWith('AI ') && <Text style={styles.noteTitle} onPress={() => next(true)}>Use the basic 8-week plan</Text>}
    <PrimaryButton label={saving ? (step === 2 ? 'Finding roles…' : 'Creating your roadmap…') : step === 4 ? 'See my roadmap' : 'Continue'} onPress={saving ? undefined : () => next()} style={styles.button} />
  </ScrollView></SafeAreaView>;
}

function OptionList({ options, selected, onSelect }: { options: string[]; selected: string; onSelect: (item: string) => void }) {
  return <View style={styles.options}>{options.map(option => <Pressable key={option} onPress={() => onSelect(option)} style={[styles.option, selected === option && styles.optionSelected]}><View style={[styles.radio, selected === option && styles.radioSelected]}>{selected === option && <View style={styles.radioDot} />}</View><Text style={styles.optionText}>{option}</Text></Pressable>)}</View>;
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 32, flexGrow: 1 }, top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, back: { fontSize: 34, color: colors.ink, lineHeight: 35 }, step: { fontSize: 10, color: colors.muted, fontWeight: '800', letterSpacing: .8 }, skip: { fontSize: 13, color: colors.muted }, progress: { height: 4, backgroundColor: '#E5E5E5', borderRadius: 8, marginTop: 19, marginBottom: 36 }, progressFill: { height: 4, backgroundColor: colors.dark, borderRadius: 8 }, intro: { marginTop: 14, marginBottom: 25 }, fieldLabel: { marginTop: 20 }, input: { height: 56, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 15, paddingHorizontal: 16, color: colors.ink, marginTop: 9, fontSize: 15 }, textarea: { height: 155, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 16, padding: 15, color: colors.ink, fontSize: 15, lineHeight: 21, marginTop: 9 }, helper: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 8 }, options: { gap: 10, marginTop: 18 }, option: { minHeight: 62, padding: 15, borderWidth: 1, borderColor: colors.line, borderRadius: 16, backgroundColor: colors.white, flexDirection: 'row', alignItems: 'center', gap: 13 }, optionSelected: { borderColor: colors.dark, backgroundColor: '#F5F5F5' }, radio: { width: 20, height: 20, borderWidth: 1.5, borderColor: '#A0A0A0', borderRadius: 10, alignItems: 'center', justifyContent: 'center' }, radioSelected: { borderColor: colors.dark }, radioDot: { width: 10, height: 10, backgroundColor: colors.dark, borderRadius: 6 }, optionText: { color: colors.ink, fontSize: 15, fontWeight: '600', flex: 1 }, note: { backgroundColor: '#EFEFEF', borderRadius: 16, padding: 15, marginTop: 24 }, noteTitle: { color: colors.ink, fontSize: 14, fontWeight: '800' }, noteText: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 4 }, button: { marginTop: 28 }, suggestions: { gap: 12 }, roleCard: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 18, padding: 16 }, roleCardSelected: { borderColor: colors.dark, borderWidth: 2, backgroundColor: '#F7F7F7' }, roleTop: { flexDirection: 'row', gap: 10, alignItems: 'center' }, roleTitle: { color: colors.ink, fontSize: 16, fontWeight: '800', flex: 1 }, roleCopy: { color: colors.ink, fontSize: 13, lineHeight: 19, marginTop: 10 }, roleWhy: { color: colors.muted, fontSize: 9, fontWeight: '800', letterSpacing: .8, marginTop: 13 }, roleDetail: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 3 }, ownLabel: { marginTop: 22 },
});
