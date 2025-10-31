import { ReactNode } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/theme';

export const ScreenContainer = ({ children }: { children: ReactNode }) => (
  <SafeAreaView style={styles.safe} edges={['top', 'right', 'left']}>
    <View style={styles.container}>{children}</View>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing(2),
    paddingTop: spacing(2),
    paddingBottom: spacing(2),
    gap: spacing(2),
  },
});
