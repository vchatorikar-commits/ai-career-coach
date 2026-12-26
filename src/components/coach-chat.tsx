import { useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconTile } from './icon';
import { ErrorText, colors } from './ui';
import { useCoach, type ChatMessage } from '../context/coach';

const starters = ['Make it easier', 'Give me an example', 'Help me start'];

export function CoachChat({ lessonId }: { lessonId: string }) {
  const { askCoach } = useCoach();
  const insets = useSafeAreaInsets();
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  const [open, setOpen] = useState(false);
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState('');

  const send = async (question: string) => {
    const message = question.trim();
    if (!message || asking) return;
    const earlier = chat;
    setChat([...earlier, { from: 'me', text: message }]);
    setText('');
    setError('');
    setAsking(true);
    try {
      const reply = await askCoach(lessonId, message, earlier);
      setChat([...earlier, { from: 'me', text: message }, { from: 'coach', text: reply }]);
    } catch {
      // Put the question back so it can be sent again.
      setChat(earlier);
      setText(message);
      setError('No answer right now. Please try again.');
    } finally {
      setAsking(false);
    }
  };

  return <>
    <Pressable accessibilityRole="button" accessibilityLabel="Ask your coach" onPress={() => { setError(''); setOpen(true); }} style={[styles.bubble, { bottom: 20 + insets.bottom }]}><Icon name="chat" size={24} color="#FFFFFF" /></Pressable>
    <Modal visible={open} transparent animationType="none" onRequestClose={() => setOpen(false)}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
        <Pressable accessibilityLabel="Close chat" style={styles.backdrop} onPress={() => setOpen(false)} />
        <View style={[styles.sheet, { paddingBottom: 14 + insets.bottom }]}>
          <View style={styles.header}><View style={styles.headerName}><IconTile name="ai" size={34} /><Text style={styles.title}>Your coach</Text></View><Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={12} onPress={() => setOpen(false)}><Icon name="close" size={22} /></Pressable></View>
          <ScrollView ref={list} style={styles.list} contentContainerStyle={styles.messages} keyboardShouldPersistTaps="handled" onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}>
            {!chat.length && <><View style={styles.coach}><Text style={styles.coachText}>Hi! What can I help you with?</Text></View><View style={styles.starters}>{starters.map(item => <Pressable key={item} accessibilityRole="button" onPress={() => send(item)} style={styles.starter}><Text style={styles.starterText}>{item}</Text></Pressable>)}</View></>}
            {chat.map((item, index) => <View key={index} style={item.from === 'me' ? styles.me : styles.coach}><Text style={item.from === 'me' ? styles.meText : styles.coachText}>{item.text}</Text></View>)}
            {asking && <View style={styles.coach}><Text style={styles.coachText}>Thinking…</Text></View>}
          </ScrollView>
          <ErrorText>{error}</ErrorText>
          <View style={styles.row}>
            <TextInput accessibilityLabel="Your question" value={text} onChangeText={setText} onSubmitEditing={() => send(text)} maxLength={1000} placeholder="Ask anything…" placeholderTextColor="#858585" style={styles.input} />
            <Pressable accessibilityRole="button" accessibilityLabel="Send" onPress={() => send(text)} style={[styles.send, (asking || !text.trim()) && styles.sendOff]}><Icon name="up" size={22} color="#FFFFFF" /></Pressable>
          </View>
          <Text style={styles.note}>AI can be wrong. Check it first.</Text>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  </>;
}

const styles = StyleSheet.create({
  bubble: { position: 'absolute', right: 18, width: 54, height: 54, borderRadius: 27, backgroundColor: colors.dark, alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(0,0,0,0.25)' },
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(0,0,0,0.35)' },
  sheet: { height: '72%', width: '100%', maxWidth: 560, alignSelf: 'center', backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16 },
  headerName: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { color: colors.ink, fontSize: 17, fontWeight: '700' },
  list: { flex: 1 }, messages: { gap: 10, paddingBottom: 12 },
  coach: { alignSelf: 'flex-start', maxWidth: '86%', backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 18, borderBottomLeftRadius: 5, padding: 13 },
  coachText: { color: colors.ink, fontSize: 16, lineHeight: 23 },
  me: { alignSelf: 'flex-end', maxWidth: '86%', backgroundColor: colors.dark, borderRadius: 18, borderBottomRightRadius: 5, padding: 13 },
  meText: { color: colors.white, fontSize: 16, lineHeight: 23 },
  starters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  starter: { borderWidth: 1, borderColor: colors.dark, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10 },
  starterText: { color: colors.ink, fontSize: 14, fontWeight: '700' },
  row: { flexDirection: 'row', gap: 9, alignItems: 'center' },
  // 16px stops iPhones zooming the page when the box is tapped.
  input: { flex: 1, minWidth: 0, height: 50, borderRadius: 25, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white, paddingHorizontal: 18, fontSize: 16, color: colors.ink },
  send: { width: 50, height: 50, borderRadius: 25, backgroundColor: colors.dark, alignItems: 'center', justifyContent: 'center' },
  sendOff: { backgroundColor: '#B5B5B5' },
  note: { color: colors.muted, fontSize: 11, textAlign: 'center', marginTop: 9 },
});
