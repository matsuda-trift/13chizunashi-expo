import { ReactNode } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, StyleSheet } from 'react-native';
import { colors } from '@/theme';

interface FooterWrapperProps {
  children: ReactNode;
  footer: ReactNode;
}

export const FooterWrapper = ({ children, footer }: FooterWrapperProps) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.content}>{children}</View>
      <SafeAreaView style={styles.footerContainer} edges={['bottom']}>
        {footer}
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
  },
  footerContainer: {
    backgroundColor: colors.background,
  },
});
