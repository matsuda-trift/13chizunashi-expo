import { StyleSheet, Text, View, Pressable } from 'react-native';
import { colors, spacing, typography } from '@/theme';

export type PermissionState = 'granted' | 'prompt' | 'denied';

type Props = {
  locationStatus: PermissionState;
  headingStatus: PermissionState;
  locationChecking?: boolean;
  headingChecking?: boolean;
  onRequestLocation: () => void;
  onRequestHeading: () => void;
};

const statusLabel: Record<PermissionState, string> = {
  granted: '許可済み',
  prompt: '未取得',
  denied: '拒否',
};

const statusColor: Record<PermissionState, string> = {
  granted: colors.success,
  prompt: colors.warning,
  denied: colors.error,
};

export const StatusCard = ({
  locationStatus,
  headingStatus,
  locationChecking = false,
  headingChecking = false,
  onRequestLocation,
  onRequestHeading,
}: Props) => (
  <View style={styles.card}>
    <View style={styles.row}>
      <Text style={styles.label}>位置情報</Text>
      <View style={[styles.badge, { backgroundColor: statusColor[locationStatus] }]}
>
        <Text style={styles.badgeText}>{statusLabel[locationStatus]}</Text>
      </View>
      {locationStatus === 'prompt' && !locationChecking && (
        <Pressable style={styles.button} onPress={onRequestLocation}>
          <Text style={styles.buttonText}>許可する</Text>
        </Pressable>
      )}
    </View>
    <View style={styles.row}>
      <Text style={styles.label}>方位センサー</Text>
      <View style={[styles.badge, { backgroundColor: statusColor[headingStatus] }]}
>
        <Text style={styles.badgeText}>{statusLabel[headingStatus]}</Text>
      </View>
      {headingStatus === 'prompt' && !headingChecking && (
        <Pressable style={styles.button} onPress={onRequestHeading}>
          <Text style={styles.buttonText}>許可する</Text>
        </Pressable>
      )}
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: spacing(1.5),
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing(2),
    gap: spacing(1.5),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1),
  },
  label: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: typography.sizes.md,
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: spacing(1.5),
    paddingVertical: spacing(0.5),
  },
  badgeText: {
    color: colors.background,
    fontSize: typography.sizes.sm,
  },
  button: {
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(0.75),
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  buttonText: {
    color: colors.accent,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
});
