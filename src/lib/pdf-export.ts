import { jsPDF } from 'jspdf';
import { ExportSettings, PdfPage } from '../types';
import { applyCropToImage } from './image-utils';
import { getPageDimensions } from './units';

export interface ExportProgressCallback {
  (current: number, total: number, message: string): void;
}

/**
 * Generates and downloads the PDF from project pages with exact physical math
 */
export async function exportPdfDocument(
  pages: PdfPage[],
  settings: ExportSettings,
  onProgress?: ExportProgressCallback
): Promise<Blob> {
  const activePages = Array.isArray(pages) && pages.length > 0 ? pages : [];

  if (activePages.length === 0) {
    throw new Error('No pages to export.');
  }

  // Initialize jsPDF with the first page dimensions
  const firstPage = activePages[0];
  const firstDims = getPageDimensions(
    firstPage.pageSize,
    firstPage.orientation,
    firstPage.customWidth,
    firstPage.customHeight
  );

  const doc = new jsPDF({
    orientation: firstPage.orientation,
    unit: 'mm',
    format: [firstDims.width, firstDims.height],
    compress: settings.compress,
    putOnlyUsedFonts: true,
  });

  const totalPages = activePages.length;

  for (let pIndex = 0; pIndex < totalPages; pIndex++) {
    const page = activePages[pIndex];
    const pageDims = getPageDimensions(
      page.pageSize,
      page.orientation,
      page.customWidth,
      page.customHeight
    );

    if (onProgress) {
      onProgress(pIndex + 1, totalPages, `Rendering page ${pIndex + 1} of ${totalPages}…`);
    }

    if (pIndex > 0) {
      doc.addPage([pageDims.width, pageDims.height], page.orientation);
    }

    // Set page background color if custom
    if (page.backgroundColor && page.backgroundColor.toLowerCase() !== '#ffffff' && page.backgroundColor !== 'transparent') {
      doc.setFillColor(page.backgroundColor);
      doc.rect(0, 0, pageDims.width, pageDims.height, 'F');
    }

    // Sort images by z-index
    const sortedImages = [...page.images].sort((a, b) => a.zIndex - b.zIndex);

    for (const imageItem of sortedImages) {
      if (imageItem.opacity <= 0) continue;

      let imageSrcToUse = imageItem.originalSrc || imageItem.src;

      // Apply crop if exists
      if (imageItem.crop) {
        const cropped = await applyCropToImage(imageSrcToUse, imageItem.crop);
        imageSrcToUse = cropped.dataUrl;
      }

      // If rotation or opacity is applied, we can composite onto an exact high-res canvas
      // to ensure pixel-perfect rendering across all PDF readers
      if (imageItem.rotation !== 0 || imageItem.opacity < 1) {
        const processed = await renderTransformedImageHighRes(
          imageSrcToUse,
          imageItem.rotation,
          imageItem.opacity,
          settings.quality
        );
        
        // Calculate the expanded bounding box in mm so the rotated image fits without clipping
        const rad = (imageItem.rotation * Math.PI) / 180;
        const cos = Math.abs(Math.cos(rad));
        const sin = Math.abs(Math.sin(rad));
        const bboxW = imageItem.width * cos + imageItem.height * sin;
        const bboxH = imageItem.width * sin + imageItem.height * cos;
        
        const centerX = imageItem.x + imageItem.width / 2;
        const centerY = imageItem.y + imageItem.height / 2;
        
        const renderX = centerX - bboxW / 2;
        const renderY = centerY - bboxH / 2;

        const imgFormat = processed.dataUrl.startsWith('data:image/png') ? 'PNG' : 'JPEG';
        doc.addImage(
          processed.dataUrl,
          imgFormat,
          renderX,
          renderY,
          bboxW,
          bboxH,
          undefined,
          settings.compress ? 'FAST' : 'NONE'
        );
      } else {
        // Direct unrotated high-fidelity placement
        const imgFormat = imageSrcToUse.startsWith('data:image/png') ? 'PNG' : 'JPEG';
        doc.addImage(
          imageSrcToUse,
          imgFormat,
          imageItem.x,
          imageItem.y,
          imageItem.width,
          imageItem.height,
          undefined,
          settings.compress ? 'FAST' : 'NONE'
        );
      }
    }
  }

  const pdfBlob = doc.output('blob');
  return pdfBlob;
}

/**
 * Renders a rotated / opacity-adjusted image onto a high-resolution offscreen canvas
 */
async function renderTransformedImageHighRes(
  src: string,
  rotationDegrees: number,
  opacity: number,
  quality: 'standard' | 'high' | 'maximum'
): Promise<{ dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const nw = img.naturalWidth || img.width;
      const nh = img.naturalHeight || img.height;

      // Calculate rotated bounding box in pixels
      const rad = (rotationDegrees * Math.PI) / 180;
      const cos = Math.abs(Math.cos(rad));
      const sin = Math.abs(Math.sin(rad));
      const bboxW = Math.ceil(nw * cos + nh * sin);
      const bboxH = Math.ceil(nw * sin + nh * cos);

      const canvas = document.createElement('canvas');
      canvas.width = bboxW;
      canvas.height = bboxH;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('Canvas context error'));
        return;
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.globalAlpha = Math.max(0, Math.min(1, opacity));

      ctx.translate(bboxW / 2, bboxH / 2);
      ctx.rotate(rad);
      ctx.drawImage(img, -nw / 2, -nh / 2, nw, nh);

      const qualityVal = quality === 'maximum' ? 1.0 : quality === 'high' ? 0.95 : 0.85;
      const dataUrl = canvas.toDataURL('image/png', qualityVal);
      resolve({ dataUrl });
    };
    img.onerror = () => reject(new Error('Failed to load image for transformation'));
    img.src = src;
  });
}

/**
 * Triggers standard browser local file download without external APIs or share sheets.
 * Works seamlessly across desktop, Android, and iOS Safari.
 */
export function triggerFileDownload(blob: Blob, filename: string): boolean {
  const sanitizedName = (filename.trim() || 'image-to-pdf').replace(/[\\/:*?"<>|]/g, '-');
  const fullFilename = sanitizedName.toLowerCase().endsWith('.pdf') ? sanitizedName : `${sanitizedName}.pdf`;

  const blobUrl = URL.createObjectURL(blob);

  try {
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = fullFilename;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    // Clean up temporary object URL safely after download starts
    setTimeout(() => {
      try {
        URL.revokeObjectURL(blobUrl);
      } catch {
        // ignore
      }
    }, 45000);
    return true;
  } catch (downloadErr) {
    console.warn('Standard anchor download fallback triggered:', downloadErr);
    try {
      window.open(blobUrl, '_blank');
      setTimeout(() => {
        try {
          URL.revokeObjectURL(blobUrl);
        } catch {
          // ignore
        }
      }, 60000);
      return true;
    } catch (openErr) {
      console.error('Failed to trigger file download:', openErr);
      return false;
    }
  }
}
