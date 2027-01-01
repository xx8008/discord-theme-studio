export interface ConvertedImageResult {
  dataUri: string;
  mimeType: string;
  byteSize: number;
  width: number;
  height: number;
  originalBytes: number;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function estimateDataUriBytes(dataUri: string): number {
  const comma = dataUri.indexOf(',');
  if (comma === -1) return dataUri.length;
  const b64 = dataUri.slice(comma + 1);
  return Math.floor((b64.length * 3) / 4);
}

/**
 * Converts a local File (image) into a Data URI using OffscreenCanvas / Canvas,
 * optionally compressing to WebP to bypass Discord's `file://` CSP restrictions
 * while keeping `.theme.css` size manageable.
 */
export async function convertImageFileToDataUri(
  file: File,
  options?: { compressToWebP?: boolean; quality?: number; maxDimension?: number }
): Promise<ConvertedImageResult> {
  const compressToWebP = options?.compressToWebP ?? true;
  const quality = options?.quality ?? 0.78;
  const maxDimension = options?.maxDimension ?? 1920;

  if (!compressToWebP) {
    const dataUri = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.readAsDataURL(file);
    });
    return {
      dataUri,
      mimeType: file.type || 'image/png',
      byteSize: estimateDataUriBytes(dataUri),
      width: 0,
      height: 0,
      originalBytes: file.size,
    };
  }

  // Decode via createImageBitmap when available (fast, works in WebView2/Chromium)
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode image file.'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth, img.naturalHeight, 1));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');
    ctx.drawImage(img, 0, 0, width, height);

    const dataUri = canvas.toDataURL('image/webp', quality);
    return {
      dataUri,
      mimeType: 'image/webp',
      byteSize: estimateDataUriBytes(dataUri),
      width,
      height,
      originalBytes: file.size,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
