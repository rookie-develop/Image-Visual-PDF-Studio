export type ThemeMode = 'light' | 'dark' | 'system';

export type UnitType = 'mm' | 'in' | 'pt';

export type ViewMode = 'fit-page' | 'fit-width' | 'custom';

export interface ViewportState {
  zoom: number;
  viewMode: ViewMode;
  panX: number;
  panY: number;
}

export type PageSizePreset = 'A4' | 'A5' | 'A3' | 'Letter' | 'Legal' | 'Custom';

export type PageOrientation = 'portrait' | 'landscape';

export type MarginPreset = 'none' | 'small' | 'normal' | 'large' | 'custom';

export interface Margins {
  top: number;
  right: number;
  bottom: number;
  left: number;
  preset: MarginPreset;
}

export interface CropData {
  x: number; // 0 to 1 normalized relative to image natural width
  y: number; // 0 to 1 normalized relative to image natural height
  width: number; // 0 to 1
  height: number; // 0 to 1
  aspectPreset?: string;
}

export interface PageImage {
  id: string;
  name: string;
  src: string; // Base64 or object URL for display
  originalSrc: string; // High-res data URL for export
  naturalWidth: number;
  naturalHeight: number;
  x: number; // mm from page top-left
  y: number; // mm from page top-left
  width: number; // mm on page
  height: number; // mm on page
  rotation: number; // 0 - 360 degrees
  opacity: number; // 0 - 1
  zIndex: number;
  aspectRatio: number; // naturalWidth / naturalHeight
  crop?: CropData;
  locked?: boolean;
}

export interface PdfPage {
  id: string;
  title: string;
  pageSize: PageSizePreset;
  customWidth: number; // in mm
  customHeight: number; // in mm
  orientation: PageOrientation;
  backgroundColor: string;
  margins: Margins;
  showMarginGuides: boolean;
  images: PageImage[];
  selectedImageId: string | null;
}

export interface SmartGuide {
  type: 'horizontal' | 'vertical';
  position: number; // mm
  label?: string;
}

export interface HistoryState {
  pages: PdfPage[];
  activePageIndex: number;
}

export interface ExportSettings {
  filename: string;
  quality: 'standard' | 'high' | 'maximum';
  compress: boolean;
  pageRange: 'all' | 'current';
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type?: 'info' | 'success' | 'warning' | 'error';
  duration?: number;
}

export const PAGE_SIZES: Record<Exclude<PageSizePreset, 'Custom'>, { width: number; height: number; name: string }> = {
  A4: { width: 210, height: 297, name: 'A4 (210 × 297 mm)' },
  A3: { width: 297, height: 420, name: 'A3 (297 × 420 mm)' },
  A5: { width: 148, height: 210, name: 'A5 (148 × 210 mm)' },
  Letter: { width: 215.9, height: 279.4, name: 'Letter (8.5 × 11 in)' },
  Legal: { width: 215.9, height: 355.6, name: 'Legal (8.5 × 14 in)' },
};

export const MARGIN_PRESETS: Record<Exclude<MarginPreset, 'custom'>, { top: number; right: number; bottom: number; left: number; name: string }> = {
  none: { top: 0, right: 0, bottom: 0, left: 0, name: 'None (0 mm)' },
  small: { top: 10, right: 10, bottom: 10, left: 10, name: 'Small (10 mm)' },
  normal: { top: 20, right: 20, bottom: 20, left: 20, name: 'Normal (20 mm)' },
  large: { top: 30, right: 30, bottom: 30, left: 30, name: 'Large (30 mm)' },
};
