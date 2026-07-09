import { Ionicons } from '@expo/vector-icons';
import {
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';

type PassportPhotoPreviewModalProps = {
  visible: boolean;
  imageUri: string | null;
  sourceLabel?: string;
  onConfirm: () => void;
  onRetake: () => void;
  onCrop?: () => void;
  onClose: () => void;
};

export function PassportPhotoPreviewModal({
  visible,
  imageUri,
  sourceLabel = 'Passport photo',
  onConfirm,
  onRetake,
  onCrop,
  onClose,
}: PassportPhotoPreviewModalProps) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const previewHeight = Math.min(height * 0.42, 360);

  if (!imageUri) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close photo preview"
          style={styles.backdrop}
          onPress={onClose}
        />

        <View
          style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}
        >
          <View style={styles.headerRow}>
            <Text style={styles.title}>Review your passport photo</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={18} color="#5b6bff" />
            </Pressable>
          </View>

          <Text style={styles.subtitle}>
            Make sure the full photo page is visible, in focus, and without
            glare. You can crop the image or confirm it as-is.
          </Text>

          <View
            style={[
              styles.previewFrame,
              { width: width - 40, height: previewHeight },
            ]}
          >
            <Image
              source={{ uri: imageUri }}
              resizeMode="contain"
              style={styles.previewImage}
              accessibilityLabel={sourceLabel}
            />
          </View>

          <View style={styles.actions}>
            <Button
              label="Use this photo"
              variant="primary"
              onPress={onConfirm}
            />
            {onCrop ? (
              <Button label="Crop photo" variant="outline" onPress={onCrop} />
            ) : null}
            <Button
              label="Choose another"
              variant="outline"
              onPress={onRetake}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  backdrop: {
    flex: 1,
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#eef2ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: '#8c95ac',
  },
  previewFrame: {
    alignSelf: 'center',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#f8f9fc',
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  actions: {
    gap: 10,
    paddingTop: 4,
  },
});
