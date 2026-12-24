import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { Platform } from 'react-native';
import { MAX_FILE_BYTES } from '../config';
import type { UploadFile } from '../types';

export class FileTooLargeError extends Error {}

async function readBase64(asset: DocumentPicker.DocumentPickerAsset): Promise<string> {
  if (Platform.OS === 'web') {
    const raw = asset.base64 ?? '';
    return raw.includes(',') ? raw.split(',')[1] : raw;
  }
  return new File(asset.uri).base64();
}

/** Opens the system picker. Resolves to null if the user cancels. */
export async function pickDocument(): Promise<UploadFile | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/pdf', 'image/*'],
    copyToCacheDirectory: true,
    base64: Platform.OS === 'web',
  });
  if (result.canceled) return null;

  const asset = result.assets[0];
  const tooLarge = () => new FileTooLargeError(`${asset.name} is larger than 10 MB.`);
  if ((asset.size ?? 0) > MAX_FILE_BYTES) throw tooLarge();

  const base64 = await readBase64(asset);
  const size = asset.size ?? Math.floor((base64.length * 3) / 4);
  if (size > MAX_FILE_BYTES) throw tooLarge();

  const mime = asset.mimeType ?? 'application/octet-stream';
  return {
    file_name: asset.name,
    file_url: `data:${mime};base64,${base64}`,
    file_size_bytes: size,
    mime_type: mime,
  };
}
