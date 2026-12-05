/**
 * Client-side image compression utility so large smartphone camera photos
 * fit cleanly within Firestore document limits and sync quickly across devices.
 */

export interface ImageCompressionOptions {
  maxWidth: number;
  maxHeight: number;
  maxDataUrlLength: number;
  initialQuality?: number;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.length > 0) {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read image file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image'));
    img.src = src;
  });
}

export async function compressImageFileToDataUrl(
  file: File,
  options: ImageCompressionOptions
): Promise<string> {
  const { maxWidth, maxHeight, maxDataUrlLength, initialQuality = 0.84 } = options;

  let objectUrl: string | null = null;
  try {
    objectUrl = URL.createObjectURL(file);
    let img: HTMLImageElement;
    try {
      img = await loadImage(objectUrl);
    } catch {
      const rawDataUrl = await readFileAsDataUrl(file);
      img = await loadImage(rawDataUrl);
    }

    let targetWidth = img.naturalWidth || img.width || maxWidth;
    let targetHeight = img.naturalHeight || img.height || maxHeight;

    const widthRatio = maxWidth / targetWidth;
    const heightRatio = maxHeight / targetHeight;
    const scale = Math.min(1, widthRatio, heightRatio);
    targetWidth = Math.max(1, Math.round(targetWidth * scale));
    targetHeight = Math.max(1, Math.round(targetHeight * scale));

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      const fallback = await readFileAsDataUrl(file);
      return fallback.length <= maxDataUrlLength ? fallback : fallback.slice(0, maxDataUrlLength);
    }

    const qualitySteps = [initialQuality, 0.72, 0.6, 0.48, 0.36];
    let currentWidth = targetWidth;
    let currentHeight = targetHeight;

    for (let resizeAttempt = 0; resizeAttempt < 3; resizeAttempt++) {
      canvas.width = currentWidth;
      canvas.height = currentHeight;
      ctx.clearRect(0, 0, currentWidth, currentHeight);
      ctx.drawImage(img, 0, 0, currentWidth, currentHeight);

      for (const quality of qualitySteps) {
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length <= maxDataUrlLength) {
          return dataUrl;
        }
      }

      currentWidth = Math.max(120, Math.round(currentWidth * 0.72));
      currentHeight = Math.max(120, Math.round(currentHeight * 0.72));
    }

    return canvas.toDataURL('image/jpeg', 0.35);
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
}
