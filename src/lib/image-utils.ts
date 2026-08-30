import { CropData } from '../types';

export interface LoadedImageInfo {
  dataUrl: string; // Lightweight display preview
  originalSrc: string; // High-resolution export source
  naturalWidth: number;
  naturalHeight: number;
  aspectRatio: number;
  fileSize: number;
  mimeType: string;
}

/**
 * Detects low-memory devices to set conservative preview resolutions
 */
export function isLowMemoryDevice(): boolean {
  if (typeof navigator !== 'undefined') {
    const memory = (navigator as unknown as { deviceMemory?: number }).deviceMemory;
    const cores = navigator.hardwareConcurrency;
    if (memory && memory <= 4) return true;
    if (cores && cores <= 4) return true;
  }
  return false;
}

/**
 * Creates an optimized scaled preview for UI rendering to prevent memory bloat on mobile
 */
function createScaledPreview(img: HTMLImageElement, maxDim = 1600): string {
  const nw = img.naturalWidth || img.width;
  const nh = img.naturalHeight || img.height;

  if (nw <= maxDim && nh <= maxDim) {
    return img.src;
  }

  let targetW = nw;
  let targetH = nh;

  if (nw > nh) {
    targetW = maxDim;
    targetH = Math.round((nh / nw) * maxDim);
  } else {
    targetH = maxDim;
    targetW = Math.round((nw / nh) * maxDim);
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d', { alpha: true });

  if (!ctx) return img.src;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'medium';
  ctx.drawImage(img, 0, 0, targetW, targetH);

  return canvas.toDataURL('image/jpeg', 0.88);
}

/**
 * Loads a File into a Data URL and extracts natural dimensions with adaptive preview
 */
export async function loadImageFromFile(file: File): Promise<LoadedImageInfo> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error(`File "${file.name}" is not an image.`));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const originalDataUrl = reader.result as string;
      const img = new Image();
      img.onload = () => {
        const nw = img.naturalWidth || img.width;
        const nh = img.naturalHeight || img.height;
        const maxPreviewDim = isLowMemoryDevice() ? 1200 : 1600;
        const previewDataUrl = (nw > maxPreviewDim || nh > maxPreviewDim)
          ? createScaledPreview(img, maxPreviewDim)
          : originalDataUrl;

        resolve({
          dataUrl: previewDataUrl,
          originalSrc: originalDataUrl,
          naturalWidth: nw,
          naturalHeight: nh,
          aspectRatio: nw / nh,
          fileSize: file.size,
          mimeType: file.type || 'image/jpeg',
        });
      };
      img.onerror = () => reject(new Error(`Could not decode image "${file.name}". Please try another image.`));
      img.src = originalDataUrl;
    };
    reader.onerror = () => reject(new Error(`Failed to read file "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

/**
 * Loads image from URL and gets dimensions
 */
export async function loadImageFromUrl(url: string): Promise<LoadedImageInfo> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const naturalWidth = img.naturalWidth || img.width;
      const naturalHeight = img.naturalHeight || img.height;
      const maxPreviewDim = isLowMemoryDevice() ? 1200 : 1600;
      const previewDataUrl = (naturalWidth > maxPreviewDim || naturalHeight > maxPreviewDim)
        ? createScaledPreview(img, maxPreviewDim)
        : url;

      resolve({
        dataUrl: previewDataUrl,
        originalSrc: url,
        naturalWidth,
        naturalHeight,
        aspectRatio: naturalWidth / naturalHeight,
        fileSize: 0,
        mimeType: 'image/png',
      });
    };
    img.onerror = () => reject(new Error('Failed to load image from the provided link.'));
    img.src = url;
  });
}

/**
 * Applies a normalized crop (0..1) to an image and returns high-resolution cropped data URL
 */
export async function applyCropToImage(
  imageSrc: string,
  crop: CropData
): Promise<{ dataUrl: string; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const nw = img.naturalWidth || img.width;
      const nh = img.naturalHeight || img.height;

      const sx = Math.max(0, Math.min(nw, crop.x * nw));
      const sy = Math.max(0, Math.min(nh, crop.y * nh));
      const sWidth = Math.max(1, Math.min(nw - sx, crop.width * nw));
      const sHeight = Math.max(1, Math.min(nh - sy, crop.height * nh));

      const canvas = document.createElement('canvas');
      canvas.width = Math.round(sWidth);
      canvas.height = Math.round(sHeight);
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('Could not create crop canvas context'));
        return;
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, canvas.width, canvas.height);

      const croppedDataUrl = canvas.toDataURL('image/png', 0.95);
      resolve({
        dataUrl: croppedDataUrl,
        width: canvas.width,
        height: canvas.height,
      });
    };
    img.onerror = () => reject(new Error('Failed to crop image.'));
    img.src = imageSrc;
  });
}

/**
 * Calculates default initial placement for an image on a page (fitted within margins and centered)
 */
export function calculateInitialImagePlacement(
  imageRatio: number,
  pageWidthMm: number,
  pageHeightMm: number,
  margins: { top: number; right: number; bottom: number; left: number }
): { x: number; y: number; width: number; height: number } {
  const availW = Math.max(20, pageWidthMm - margins.left - margins.right);
  const availH = Math.max(20, pageHeightMm - margins.top - margins.bottom);

  let targetW = availW;
  let targetH = targetW / imageRatio;

  if (targetH > availH) {
    targetH = availH;
    targetW = targetH * imageRatio;
  }

  // Center mathematically within available printable area
  const x = margins.left + (availW - targetW) / 2;
  const y = margins.top + (availH - targetH) / 2;

  return {
    x: Math.round(x * 10) / 10,
    y: Math.round(y * 10) / 10,
    width: Math.round(targetW * 10) / 10,
    height: Math.round(targetH * 10) / 10,
  };
}
