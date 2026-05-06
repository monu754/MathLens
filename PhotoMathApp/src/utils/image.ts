import {Platform} from 'react-native';

export function normalizeImageUri(uri: string): string {
  if (!uri) {
    return uri;
  }

  if (uri.startsWith('file://') || uri.startsWith('content://') || uri.startsWith('data:')) {
    return uri;
  }

  return Platform.OS === 'android' ? `file://${uri}` : uri;
}

export async function fileUriToBase64(uri: string): Promise<string> {
  const normalizedUri = normalizeImageUri(uri);

  const response = await fetch(normalizedUri);
  if (!response.ok) {
    throw new Error('Unable to read the selected image.');
  }

  const blob = await response.blob();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(new Error('Unable to convert image into upload data.'));
    reader.onloadend = () => {
      const result = reader.result;

      if (typeof result !== 'string') {
        reject(new Error('Unexpected image conversion result.'));
        return;
      }

      const base64 = result.includes(',') ? result.split(',')[1] : result;
      if (!base64) {
        reject(new Error('Image conversion produced an empty payload.'));
        return;
      }

      resolve(base64);
    };

    reader.readAsDataURL(blob);
  });
}
