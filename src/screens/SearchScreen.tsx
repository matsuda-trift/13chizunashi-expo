import { CandidateList } from "@/components/CandidateList";
import { CompassArrow } from "@/components/CompassArrow";
import { FooterNav } from "@/components/FooterNav";
import { FooterWrapper } from "@/components/FooterWrapper";
import { PermissionGuideModal } from "@/components/PermissionGuideModal";
import { PermissionModal } from "@/components/PermissionModal";
import { ScreenContainer } from "@/components/ScreenContainer";
import { SearchBox } from "@/components/SearchBox";
import { StatusCard } from "@/components/StatusCard";
import { useCompassController } from "@/hooks/useCompassController";
import { useCurrentPosition } from "@/hooks/useCurrentPosition";
import { useHeadingSensor } from "@/hooks/useHeadingSensor";
import { usePlacesSearch } from "@/hooks/usePlacesSearch";
import { colors, spacing, typography } from "@/theme";
import { useRouter } from "expo-router";
import { useEffect, useState, useCallback } from "react";
import { Keyboard, StyleSheet, Text, View } from "react-native";

export const SearchScreen = () => {
  const router = useRouter();
  const position = useCurrentPosition();
  const heading = useHeadingSensor({ locationStatus: position.status });
  const places = usePlacesSearch({ origin: position.coords });
  const { clearCache } = places;
  const [guideVisible, setGuideVisible] = useState(false);
  const compass = useCompassController({
    heading: heading.heading,
    origin: position.coords,
    target: places.selectedTarget ?? undefined,
    accuracy: position.accuracy ?? undefined,
  });

  // 両方許可済みならモーダルを表示しない
  // 位置 or 方位のいずれかが未取得・拒否の間は常にモーダルを表示し続ける
  const bothGranted =
    position.status === "granted" && heading.status === "granted";
  const showPermissionModal = !bothGranted;

  const handleSelect = useCallback(async (candidate: (typeof places.results)[number]) => {
    await places.selectCandidate(candidate);
    places.setQuery("");
    Keyboard.dismiss();
  }, [places]);

  const handleSubmit = useCallback(() => {
    if (places.isLoading) return;
    if (places.results.length !== 1) return;
    const soleCandidate = places.results[0];
    if (!soleCandidate) return;
    void handleSelect(soleCandidate);
  }, [handleSelect, places.isLoading, places.results]);

  const hasTarget = Boolean(places.selectedTarget);
  const showResults = places.query.trim().length > 0;

  useEffect(() => {
    if (position.status !== "granted" || heading.status !== "granted") {
      clearCache();
    }
  }, [clearCache, heading.status, position.status]);

  useEffect(() => {
    return () => {
      clearCache();
    };
  }, [clearCache]);

  // 両方許可されたらガイドを閉じる
  useEffect(() => {
    if (
      guideVisible &&
      position.status === "granted" &&
      heading.status === "granted"
    ) {
      setGuideVisible(false);
    }
  }, [guideVisible, position.status, heading.status]);

  return (
    <FooterWrapper footer={<FooterNav />}>
      <ScreenContainer>
        <PermissionModal
          visible={showPermissionModal && !guideVisible}
          locationStatus={position.status}
          headingStatus={heading.status}
          locationChecking={position.isChecking}
          headingChecking={heading.isChecking}
          onRequestLocation={position.requestPermission}
          onOpenLocationSettings={position.openSettings}
          onRequestHeading={heading.requestPermission}
          onOpenHeadingSettings={heading.openSettings}
          onOpenGuide={() => setGuideVisible(true)}
        />
        <PermissionGuideModal
          visible={guideVisible}
          onClose={() => setGuideVisible(false)}
          locationStatus={position.status}
          headingStatus={heading.status}
          locationChecking={position.isChecking}
          headingChecking={heading.isChecking}
          onRequestLocation={position.requestPermission}
          onOpenLocationSettings={position.openSettings}
          onRequestHeading={heading.requestPermission}
        />
        <View style={styles.header}>
          <Text style={styles.title}>Nomap</Text>
          <Text style={styles.subtitle}>
            目的地までの方向と距離のみを提示します。
          </Text>
        </View>
        <SearchBox
          value={places.query}
          placeholder="（例）富士山"
          onChangeText={places.setQuery}
          onSubmitEditing={handleSubmit}
          onClear={() => places.setQuery("")}
        />
        {showResults && (
          <>
            <View style={styles.sectionLabelRow}>
              <Text style={styles.sectionLabel}>候補</Text>
              {places.isLoading && (
                <Text style={styles.loading}>検索中...</Text>
              )}
            </View>
            <View style={styles.resultsContainer}>
              <CandidateList
                items={places.results}
                isLoading={places.isLoading}
                error={places.error}
                onSelect={handleSelect}
              />
            </View>
          </>
        )}
        <View style={styles.compassCard}>
          {hasTarget ? (
            <>
              <Text style={styles.targetName}>
                {places.selectedTarget?.name}
              </Text>
              <Text style={styles.targetAddress}>
                {places.selectedTarget?.address}
              </Text>
              <CompassArrow
                pointerAngle={compass.rotation}
                deviceHeading={compass.deviceHeading ?? 0}
                distanceLabel={compass.distanceLabel}
                bearingLabel={compass.bearingLabel}
                arrival={compass.arrived}
                accuracyWarning={compass.accuracyWarning}
              />
            </>
          ) : (
            <View style={styles.compassEmpty}>
              <Text style={styles.emptyText}>
                目的地を選択するとコンパスが表示されます。
              </Text>
            </View>
          )}
        </View>
        <StatusCard
          locationStatus={position.status}
          headingStatus={heading.status}
          locationChecking={position.isChecking}
          headingChecking={heading.isChecking}
          onRequestLocation={position.requestPermission}
          onRequestHeading={heading.requestPermission}
        />
        <Text
          style={styles.permissionLink}
          onPress={() => router.push("/permissions")}
        >
          権限ガイドを確認する
        </Text>
      </ScreenContainer>
    </FooterWrapper>
  );
};

const styles = StyleSheet.create({
  header: {
    gap: spacing(1),
  },
  title: {
    color: colors.textPrimary,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
  },
  compassCard: {
    backgroundColor: colors.card,
    borderRadius: spacing(1.5),
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing(2),
    alignItems: "center",
    gap: spacing(1.5),
  },
  targetName: {
    color: colors.textPrimary,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    textAlign: "center",
  },
  targetAddress: {
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
    textAlign: "center",
  },
  compassEmpty: {
    paddingVertical: spacing(4),
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
    textAlign: "center",
  },
  sectionLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionLabel: {
    color: colors.textPrimary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
  },
  loading: {
    color: colors.accent,
    fontSize: typography.sizes.sm,
  },
  resultsContainer: {
    borderRadius: spacing(1.5),
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    overflow: "hidden",
    maxHeight: 320,
  },
  permissionLink: {
    color: colors.accent,
    textAlign: "center",
    textDecorationLine: "underline",
  },
});
