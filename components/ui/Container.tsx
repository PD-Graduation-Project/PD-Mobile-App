import { StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

function SafeContainer({ children, style }: { children: React.ReactNode; style?: object }) {
  const insets = useSafeAreaInsets();
  return (
    <SafeAreaView style={[styles.container, { paddingBottom: insets.bottom }, style]}>
      {children}
    </SafeAreaView>
  );
}

export const Container = SafeContainer;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
