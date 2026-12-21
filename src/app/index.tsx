import { Redirect } from 'expo-router';
import { useAuth } from '../context/auth';
import { useCoach } from '../context/coach';

export default function Index() {
  const { user } = useAuth();
  const { assessmentDone } = useCoach();
  return <Redirect href={!user ? '/onboarding' : assessmentDone ? '/(tabs)' : '/assessment'} />;
}
