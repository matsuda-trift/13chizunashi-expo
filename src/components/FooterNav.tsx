import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '@/theme';

const LINKS = [
  { label: 'Privacy', url: 'https://www.trift3.com/privacy' },
  { label: 'Terms', url: 'https://www.trift3.com/terms' },
  { label: 'Legal', url: 'https://www.trift3.com/legal' },
  { label: 'Contact', url: 'https://www.trift3.com/contact' },
];

export const FooterNav = () => (
  <View style={styles.container}>
    <View style={styles.linksRow}>
      {LINKS.map((item) => (
        <Pressable key={item.label} onPress={() => Linking.openURL(item.url)}>
          <Text style={styles.link}>{item.label}</Text>
        </Pressable>
      ))}
    </View>
    <Text style={styles.copyright}>© 2025 Trift合同会社</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing(2),
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing(1),
  },
  copyright: {
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
    textAlign: 'center',
  },
  linksRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: spacing(1.5),
  },
  link: {
    color: colors.accent,
    fontSize: typography.sizes.sm,
  },
});
