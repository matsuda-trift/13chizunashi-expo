import { colors, spacing, typography } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { PermissionState } from "./StatusCard";

type Props = {
  visible: boolean;
  locationStatus: PermissionState;
  headingStatus: PermissionState;
  locationChecking?: boolean;
  headingChecking?: boolean;
  onRequestLocation: () => Promise<void>;
  onOpenLocationSettings: () => Promise<void>;
  onRequestHeading: () => Promise<void>;
  onOpenGuide: () => void;
};

const statusLabel: Record<PermissionState, string> = {
  granted: "許可済み",
  prompt: "未取得",
  denied: "拒否",
};

export const PermissionModal = ({
  visible,
  locationStatus,
  headingStatus,
  locationChecking = false,
  headingChecking = false,
  onRequestLocation,
  onOpenLocationSettings,
  onRequestHeading,
  onOpenGuide,
}: Props) => {
  // denied の時は「許可する」ボタンは表示しない（設定ボタンのみ）
  const showLocationRequest = locationStatus === "prompt" && !locationChecking;
  const showHeadingRequest = headingStatus === "prompt" && !headingChecking;
  const canOpenSettings =
    locationStatus === "denied" || headingStatus === "denied";

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>権限が必要です</Text>
          <Text style={styles.description}>
            方向と距離を計測するため、位置情報と方位センサーの許可が必要です。
          </Text>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Ionicons name="location" size={24} color={colors.accent} />
              <View style={styles.sectionTexts}>
                <Text style={styles.sectionTitle}>位置情報</Text>
                <Text style={styles.sectionStatus}>
                  {statusLabel[locationStatus]}
                </Text>
              </View>
            </View>
            {(showLocationRequest || locationStatus === "denied") && (
              <View style={styles.actionsRow}>
                {showLocationRequest && (
                  <Pressable
                    style={styles.primaryButton}
                    onPress={() => {
                      void onRequestLocation();
                    }}
                  >
                    <Text style={styles.primaryButtonText}>許可</Text>
                  </Pressable>
                )}
                {locationStatus === "denied" && (
                  <Pressable
                    style={
                      showLocationRequest
                        ? styles.secondaryButton
                        : styles.primaryButton
                    }
                    onPress={() => {
                      void onOpenLocationSettings();
                    }}
                  >
                    <Text
                      style={
                        showLocationRequest
                          ? styles.secondaryButtonText
                          : styles.primaryButtonText
                      }
                    >
                      設定を開く
                    </Text>
                  </Pressable>
                )}
              </View>
            )}
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Ionicons name="compass" size={24} color={colors.accent} />
              <View style={styles.sectionTexts}>
                <Text style={styles.sectionTitle}>方位センサー</Text>
                <Text style={styles.sectionStatus}>
                  {statusLabel[headingStatus]}
                </Text>
              </View>
            </View>
            {(showHeadingRequest || headingStatus === "denied") && (
              <View style={styles.actionsRow}>
                {showHeadingRequest && (
                  <Pressable
                    style={styles.primaryButton}
                    onPress={() => {
                      void onRequestHeading();
                    }}
                  >
                    <Text style={styles.primaryButtonText}>許可</Text>
                  </Pressable>
                )}
                {headingStatus === "denied" && (
                  <Pressable
                    style={
                      showHeadingRequest
                        ? styles.secondaryButton
                        : styles.primaryButton
                    }
                    onPress={() => {
                      void onOpenLocationSettings();
                    }}
                  >
                    <Text
                      style={
                        showHeadingRequest
                          ? styles.secondaryButtonText
                          : styles.primaryButtonText
                      }
                    >
                      設定を開く
                    </Text>
                  </Pressable>
                )}
              </View>
            )}
          </View>

          <Pressable
            style={styles.link}
            onPress={() => {
              onOpenGuide();
            }}
          >
            <Text style={styles.linkText}>権限ガイドを表示</Text>
          </Pressable>
          <Text style={styles.note}>
            許可が完了すると、このダイアログは自動で閉じます。
          </Text>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing(2),
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: spacing(2),
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing(3),
    width: "100%",
    gap: spacing(2),
  },
  title: {
    color: colors.textPrimary,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    textAlign: "center",
  },
  description: {
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
    textAlign: "center",
  },
  sectionCard: {
    gap: spacing(1.5),
    backgroundColor: colors.background,
    borderRadius: spacing(1.5),
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing(1.5),
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing(1.5),
  },
  sectionTexts: {
    flex: 1,
    gap: spacing(0.25),
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  sectionStatus: {
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
  },
  actionsRow: {
    flexDirection: "row",
    gap: spacing(1),
  },
  primaryButton: {
    flex: 1,
    backgroundColor: colors.accent,
    paddingVertical: spacing(1.25),
    borderRadius: spacing(1),
    alignItems: "center",
  },
  primaryButtonText: {
    color: colors.textPrimary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  secondaryButton: {
    flex: 1,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: spacing(1),
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing(1.25),
  },
  secondaryButtonText: {
    color: colors.textPrimary,
    fontSize: typography.sizes.sm,
  },
  link: {
    alignSelf: "center",
    paddingVertical: spacing(0.5),
  },
  linkText: {
    color: colors.accent,
    fontSize: typography.sizes.sm,
  },
  note: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    textAlign: "center",
  },
});
