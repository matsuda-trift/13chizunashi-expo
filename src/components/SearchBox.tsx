import { StyleSheet, TextInput, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/theme';

type Props = {
  value: string;
  placeholder?: string;
  onChangeText: (text: string) => void;
  onSubmitEditing?: () => void;
  onClear?: () => void;
};

export const SearchBox = ({ value, placeholder, onChangeText, onSubmitEditing, onClear }: Props) => (
  <View style={styles.container}>
    <Ionicons name="search" size={20} color={colors.accent} style={styles.leadingIcon} />
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      placeholderTextColor={colors.textMuted}
      value={value}
      onChangeText={onChangeText}
      onSubmitEditing={onSubmitEditing}
      autoCapitalize="none"
      autoCorrect={false}
      returnKeyType="search"
      keyboardAppearance="dark"
      selectionColor={colors.accent}
    />
    {value.length > 0 && onClear && (
      <Pressable
        onPress={onClear}
        style={styles.clearButton}
        accessibilityLabel="検索をクリア">
        <Ionicons name="close-circle" size={20} color={colors.textMuted} />
      </Pressable>
    )}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: spacing(3),
    borderWidth: 1.5,
    borderColor: colors.accent,
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(1.25),
    shadowColor: colors.accent,
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 6,
  },
  input: {
    color: colors.textPrimary,
    fontSize: typography.sizes.md,
    flex: 1,
  },
  leadingIcon: {
    marginRight: spacing(1.5),
  },
  clearButton: {
    marginLeft: spacing(1.5),
  },
});
