import { StyleSheet, Text, View, Pressable, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PermissionState, StatusCard } from './StatusCard';
import { colors, spacing, typography } from '@/theme';

type Props = {
  locationStatus: PermissionState;
  headingStatus: PermissionState;
  locationChecking?: boolean;
  headingChecking?: boolean;
  onRequestLocation: () => Promise<void>;
  onOpenLocationSettings: () => Promise<void>;
  onRequestHeading: () => Promise<void>;
  onClose?: () => void;
};

export const PermissionGuideContent = ({
  locationStatus,
  headingStatus,
  locationChecking = false,
  headingChecking = false,
  onRequestLocation,
  onOpenLocationSettings,
  onRequestHeading,
  onClose,
}: Props) => {
  const openAppSettings = () => {
    // 両OSともアプリ個別の設定画面を開く（許可直前の画面）
    Linking.openSettings();
  };

  return (
    <View style={styles.container}>
      {onClose && (
        <Pressable
          style={styles.backButton}
          onPress={onClose}
          accessibilityLabel="戻る">
          <Ionicons name="chevron-back" size={20} color={colors.accent} />
          <Text style={styles.backText}>戻る</Text>
        </Pressable>
      )}
      <View style={styles.header}>
        <Text style={styles.title}>権限ガイド</Text>
        <Text style={styles.subtitle}>
          チズナシ! では目的地までの方向と距離を計測するために、位置情報と方位センサーの許可が必要です。
        </Text>
      </View>
      <StatusCard
        locationStatus={locationStatus}
        headingStatus={headingStatus}
        locationChecking={locationChecking}
        headingChecking={headingChecking}
        onRequestLocation={onRequestLocation}
        onRequestHeading={onRequestHeading}
      />
      <View style={styles.instructions}>
        <Text style={styles.instructionTitle}>iOS の場合</Text>
        <Text style={styles.body}>設定 &gt; プライバシーとセキュリティ &gt; 位置情報サービス から チズナシ! を許可</Text>
        <Text style={styles.body}>設定 &gt; プライバシーとセキュリティ &gt; モーションとフィットネス でコンパスを許可</Text>
        <Pressable
          style={styles.settingsButton}
          onPress={openAppSettings}>
          <Ionicons name="open" size={16} color={colors.accent} />
          <Text style={styles.settingsButtonText}>アプリ設定を開く</Text>
        </Pressable>
      </View>
      <View style={styles.instructions}>
        <Text style={styles.instructionTitle}>Android の場合</Text>
        <Text style={styles.body}>設定 &gt; 位置情報 &gt; アプリの権限 で チズナシ! の位置情報を「常に許可」または「アプリの使用中のみ許可」に設定</Text>
        <Text style={styles.body}>設定 &gt; セキュリティ &gt; センサー許可 から方位センサーを有効化</Text>
        <Pressable
          style={styles.settingsButton}
          onPress={openAppSettings}>
          <Ionicons name="open" size={16} color={colors.accent} />
          <Text style={styles.settingsButtonText}>アプリ設定を開く</Text>
        </Pressable>
      </View>
    </View>
  );
};

export type PermissionGuideContentProps = Props;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing(2),
    paddingTop: spacing(4),
    paddingBottom: spacing(2),
    gap: spacing(2),
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(0.5),
  },
  backText: {
    color: colors.accent,
    fontSize: typography.sizes.sm,
  },
  header: {
    gap: spacing(1),
  },
  title: {
    color: colors.textPrimary,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
  },
  instructions: {
    backgroundColor: colors.card,
    borderRadius: spacing(1),
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing(2),
    gap: spacing(0.75),
  },
  instructionTitle: {
    color: colors.textPrimary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
  },
  body: {
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
  },
  settingsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(0.5),
  },
  settingsButtonText: {
    color: colors.accent,
    fontSize: typography.sizes.sm,
  },
});
