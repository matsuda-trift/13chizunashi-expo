import { Modal, StyleSheet, View } from 'react-native';
import { PermissionGuideContent, PermissionGuideContentProps } from './PermissionGuideContent';
import { FooterNav } from '@/components/FooterNav';
import { ScreenContainer } from '@/components/ScreenContainer';
import { colors, spacing } from '@/theme';

type Props = PermissionGuideContentProps & {
  visible: boolean;
  onClose: () => void;
};

export const PermissionGuideModal = ({ visible, onClose, ...contentProps }: Props) => {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen">
      <View style={styles.container}>
        <ScreenContainer>
          <View style={styles.content}>
            <PermissionGuideContent {...contentProps} onClose={onClose} />
          </View>
          <FooterNav />
        </ScreenContainer>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    marginBottom: spacing(2),
  },
});
