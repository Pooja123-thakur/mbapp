import { toast } from '@/components/ui/toast';
import {
  type PickedImage,
  pickImageFromLibrary,
  requestMediaLibraryPermission,
} from '@/services/imagePicker';

export async function pickDocumentFromGallery(
  documentTitle: string,
): Promise<PickedImage | null> {
  const permission = await requestMediaLibraryPermission();
  if (!permission.granted) {
    toast.info('Photo library permission is required to upload documents.');
    return null;
  }

  const picked = await pickImageFromLibrary({
    allowsEditing: false,
    quality: 0.9,
  });

  if (!picked) {
    return null;
  }

  const fileLabel = picked.fileName ?? 'File';
  toast.success(`"${documentTitle}" selected (${fileLabel}).`);
  return picked;
}
