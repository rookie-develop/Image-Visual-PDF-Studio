import { PdfPage, PageImage, Margins } from '../types';

const STORAGE_KEY = 'image_to_pdf_project_state_v1';

export interface SavedProject {
  pages: PdfPage[];
  activePageIndex: number;
  timestamp: number;
}

export function sanitizePageImage(img: Partial<PageImage>): PageImage {
  return {
    id: typeof img.id === 'string' ? img.id : `img-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    name: typeof img.name === 'string' ? img.name : 'image.png',
    src: typeof img.src === 'string' ? img.src : '',
    originalSrc: typeof img.originalSrc === 'string' ? img.originalSrc : (typeof img.src === 'string' ? img.src : ''),
    naturalWidth: Number.isFinite(img.naturalWidth) ? Number(img.naturalWidth) : 100,
    naturalHeight: Number.isFinite(img.naturalHeight) ? Number(img.naturalHeight) : 100,
    x: Number.isFinite(img.x) ? Number(img.x) : 0,
    y: Number.isFinite(img.y) ? Number(img.y) : 0,
    width: Number.isFinite(img.width) ? Number(img.width) : 100,
    height: Number.isFinite(img.height) ? Number(img.height) : 100,
    rotation: Number.isFinite(img.rotation) ? Number(img.rotation) : 0,
    opacity: Number.isFinite(img.opacity) ? Number(img.opacity) : 1,
    zIndex: Number.isFinite(img.zIndex) ? Number(img.zIndex) : 1,
    aspectRatio: Number.isFinite(img.aspectRatio) ? Number(img.aspectRatio) : 1,
    locked: Boolean(img.locked),
    crop: img.crop
      ? {
          x: Number(img.crop.x) || 0,
          y: Number(img.crop.y) || 0,
          width: Number(img.crop.width) || 1,
          height: Number(img.crop.height) || 1,
          aspectPreset: typeof img.crop.aspectPreset === 'string' ? img.crop.aspectPreset : undefined,
        }
      : undefined,
  };
}

export function sanitizePageMargins(margins?: Partial<Margins>): Margins {
  return {
    top: Number.isFinite(margins?.top) ? Number(margins?.top) : 10,
    right: Number.isFinite(margins?.right) ? Number(margins?.right) : 10,
    bottom: Number.isFinite(margins?.bottom) ? Number(margins?.bottom) : 10,
    left: Number.isFinite(margins?.left) ? Number(margins?.left) : 10,
    preset: typeof margins?.preset === 'string' ? margins.preset : 'small',
  };
}

export function sanitizePdfPage(page: Partial<PdfPage>, index = 1): PdfPage {
  const validSizes = ['A4', 'A5', 'A3', 'Letter', 'Legal', 'Custom'];
  const pageSize = typeof page.pageSize === 'string' && validSizes.includes(page.pageSize) ? page.pageSize : 'A4';
  const orientation = page.orientation === 'landscape' ? 'landscape' : 'portrait';

  return {
    id: typeof page.id === 'string' ? page.id : `page-${Date.now()}-${index}`,
    title: typeof page.title === 'string' ? page.title : `Page ${index}`,
    pageSize,
    customWidth: Number.isFinite(page.customWidth) ? Number(page.customWidth) : 210,
    customHeight: Number.isFinite(page.customHeight) ? Number(page.customHeight) : 297,
    orientation,
    backgroundColor: typeof page.backgroundColor === 'string' ? page.backgroundColor : '#ffffff',
    margins: sanitizePageMargins(page.margins),
    showMarginGuides: typeof page.showMarginGuides === 'boolean' ? page.showMarginGuides : true,
    images: Array.isArray(page.images) ? page.images.map(sanitizePageImage) : [],
    selectedImageId: typeof page.selectedImageId === 'string' ? page.selectedImageId : null,
  };
}

export function clonePagesClean(pages: PdfPage[]): PdfPage[] {
  if (!Array.isArray(pages)) return [];
  return pages.map((p, idx) => sanitizePdfPage(p, idx + 1));
}

export function saveProjectToStorage(pages: PdfPage[], activePageIndex: number): void {
  try {
    const cleanPages = clonePagesClean(pages);
    const data: SavedProject = {
      pages: cleanPages,
      activePageIndex: Number.isFinite(activePageIndex) ? activePageIndex : 0,
      timestamp: Date.now(),
    };
    const serialized = JSON.stringify(data);
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch (err) {
    console.warn('Could not persist project state to localStorage:', err);
  }
}

export function loadProjectFromStorage(): SavedProject | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedProject;
    if (parsed && Array.isArray(parsed.pages) && parsed.pages.length > 0) {
      return {
        pages: clonePagesClean(parsed.pages),
        activePageIndex: Math.max(0, Math.min(parsed.pages.length - 1, Number(parsed.activePageIndex) || 0)),
        timestamp: Number(parsed.timestamp) || Date.now(),
      };
    }
    return null;
  } catch (err) {
    console.warn('Error reading from localStorage:', err);
    return null;
  }
}

export function clearProjectStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.warn(e);
  }
}

