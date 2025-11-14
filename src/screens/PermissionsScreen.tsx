import { FooterNav } from "@/components/FooterNav";
import { FooterWrapper } from "@/components/FooterWrapper";
import { PermissionGuideContent } from "@/components/PermissionGuideContent";
import { ScreenContainer } from "@/components/ScreenContainer";
import { useCurrentPosition } from "@/hooks/useCurrentPosition";
import { useHeadingSensor } from "@/hooks/useHeadingSensor";
import { spacing } from "@/theme";
import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

export const PermissionsScreen = () => {
  const position = useCurrentPosition();
  const heading = useHeadingSensor({ locationStatus: position.status });
  const router = useRouter();

  return (
    <FooterWrapper footer={<FooterNav />}>
      <ScreenContainer>
        <View style={styles.content}>
          <PermissionGuideContent
            locationStatus={position.status}
            headingStatus={heading.status}
            locationChecking={position.isChecking}
            headingChecking={heading.isChecking}
            onRequestLocation={position.requestPermission}
            onOpenLocationSettings={position.openSettings}
            onRequestHeading={heading.requestPermission}
            onClose={() => router.back()}
          />
        </View>
      </ScreenContainer>
    </FooterWrapper>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
    marginBottom: spacing(2),
  },
});
