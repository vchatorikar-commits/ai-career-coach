import { Tabs } from 'expo-router';
import { Icon, type AppIcon } from '../../components/icon';
import { colors } from '../../components/ui';
const tab = (title: string, name: AppIcon) => ({ title, tabBarIcon: ({ focused }: { focused: boolean }) => <Icon name={name} size={21} color={focused ? colors.dark : '#96A09A'} /> });
export default function TabLayout() { return <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.dark, tabBarInactiveTintColor: '#96A09A', tabBarStyle: { height: 68, paddingTop: 7, borderTopColor: colors.line, backgroundColor: '#FFF' }, tabBarLabelStyle: { fontSize: 10, fontWeight: '700' } }}><Tabs.Screen name="index" options={tab('Home', 'home')} /><Tabs.Screen name="roadmap" options={tab('Roadmap', 'path')} /><Tabs.Screen name="practice" options={tab('Practice', 'practice')} /><Tabs.Screen name="progress" options={tab('Progress', 'chart')} /></Tabs>; }
