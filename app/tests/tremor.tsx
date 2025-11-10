import { useEffect } from 'react';
import { router } from 'expo-router';

// Redirect to the tremor test instructions page
export default function TremorRedirect() {
  useEffect(() => {
    router.replace('/tests/tremor-test');
  }, []);

  return null;
}
