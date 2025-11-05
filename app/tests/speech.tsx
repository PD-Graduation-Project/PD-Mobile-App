import { useEffect } from 'react';
import { router } from 'expo-router';

// Redirect to the speech test instructions page
export default function SpeechRedirect() {
  useEffect(() => {
    router.replace('/tests/speech-test');
  }, []);

  return null;
}
