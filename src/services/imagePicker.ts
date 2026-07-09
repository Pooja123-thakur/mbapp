import * as ImagePicker from 'expo-image-picker';

export type PickedImage = {
  uri: string;
  mimeType?: string;
  fileName?: string;
};

export async function requestMediaLibraryPermission() {
  return ImagePicker.requestMediaLibraryPermissionsAsync();
}

export async function requestCameraPermission() {
  return ImagePicker.requestCameraPermissionsAsync();
}

export async function pickImageFromLibrary(options?: {
  allowsEditing?: boolean;
  quality?: number;
}): Promise<PickedImage | null> {
  const permission = await requestMediaLibraryPermission();
  if (!permission.granted) {
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: options?.allowsEditing ?? false,
    quality: options?.quality ?? 0.9,
  });

  if (result.canceled || !result.assets[0]) {
    return null;
  }

  const asset = result.assets[0];
  return {
    uri: asset.uri,
    mimeType: asset.mimeType ?? undefined,
    fileName: asset.fileName ?? undefined,
  };
}

export async function pickImageFromCamera(options?: {
  allowsEditing?: boolean;
  quality?: number;
}): Promise<PickedImage | null> {
  const permission = await requestCameraPermission();
  if (!permission.granted) {
    return null;
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: options?.allowsEditing ?? false,
    quality: options?.quality ?? 0.9,
  });

  if (result.canceled || !result.assets[0]) {
    return null;
  }

  const asset = result.assets[0];
  return {
    uri: asset.uri,
    mimeType: asset.mimeType ?? undefined,
    fileName: asset.fileName ?? undefined,
  };
}
