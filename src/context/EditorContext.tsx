import React, { createContext, useContext, useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
  CropData,
  HistoryState,
  Margins,
  MARGIN_PRESETS,
  PageImage,
  PageOrientation,
  PageSizePreset,
  PdfPage,
  PAGE_SIZES,
  SmartGuide,
  ThemeMode,
  ToastMessage,
  UnitType,
  ViewMode,
  ViewportState,
} from '../types';
import { calculateInitialImagePlacement, loadImageFromFile, loadImageFromUrl } from '../lib/image-utils';
import { getPageDimensions } from '../lib/units';
import {
  clearProjectStorage,
  clonePagesClean,
  loadProjectFromStorage,
  saveProjectToStorage,
  sanitizePageImage,
  sanitizePageMargins,
  sanitizePdfPage,
} from '../lib/storage';

interface EditorContextType {
  pages: PdfPage[];
  activePageIndex: number;
  activePage: PdfPage | null;
  selectedImage: PageImage | null;
  units: UnitType;
  setUnits: (units: UnitType) => void;
  
  // Viewport & Zoom
  viewport: ViewportState;
  zoom: number;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  panX: number;
  setPanX: React.Dispatch<React.SetStateAction<number>>;
  panY: number;
  setPanY: React.Dispatch<React.SetStateAction<number>>;
  setPan: (x: number, y: number) => void;
  fitToPage: () => void;
  fitToWidth: () => void;
  setZoom100: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  fitToScreen: () => void;
  
  snappingEnabled: boolean;
  toggleSnapping: () => void;
  activeGuides: SmartGuide[];
  setActiveGuides: React.Dispatch<React.SetStateAction<SmartGuide[]>>;
  
  // Theme System
  theme: ThemeMode;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  darkMode: boolean;
  toggleDarkMode: () => void;

  // Modals & Tools
  croppingImageId: string | null;
  startCropping: (imageId: string) => void;
  cancelCropping: () => void;
  applyCropping: (cropData: CropData) => void;
  isExportModalOpen: boolean;
  setIsExportModalOpen: (open: boolean) => void;
  isClearConfirmModalOpen: boolean;
  setIsClearConfirmModalOpen: (open: boolean) => void;
  requestClearDocument: () => void;
  clearDocument: () => void;
  isShortcutsModalOpen: boolean;
  setIsShortcutsModalOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;

  // Pages actions
  setActivePageIndex: (index: number) => void;
  addPage: (pageSize?: PageSizePreset, orientation?: PageOrientation) => void;
  duplicatePage: (index: number) => void;
  deletePage: (index: number) => void;
  reorderPages: (sourceIndex: number, destIndex: number) => void;
  updatePageSettings: (index: number, settings: Partial<PdfPage>) => void;
  clearAllPages: () => void;

  // Image actions
  addImagesFromFiles: (files: File[]) => Promise<void>;
  addSampleProject: () => Promise<void>;
  selectImage: (imageId: string | null) => void;
  updateImage: (imageId: string, updates: Partial<PageImage>, recordHistory?: boolean) => void;
  deleteImage: (imageId?: string) => void;
  duplicateImage: (imageId?: string) => void;
  bringForward: (imageId?: string) => void;
  bringToFront: (imageId?: string) => void;
  sendBackward: (imageId?: string) => void;
  sendToBack: (imageId?: string) => void;
  alignImage: (
    imageId: string,
    alignment: 'left' | 'center-h' | 'right' | 'top' | 'middle-v' | 'bottom' | 'center-page'
  ) => void;
  fitImage: (
    imageId: string,
    fitType: 'original' | 'fit-page' | 'fill-page' | 'fit-width' | 'fit-height'
  ) => void;

  // Snapping math
  calculateSnapping: (
    x: number,
    y: number,
    width: number,
    height: number,
    pageWidth: number,
    pageHeight: number,
    margins: Margins
  ) => { snappedX: number; snappedY: number; guides: SmartGuide[] };

  // History
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;

  // Clipboard
  copySelectedImage: () => void;
  pasteImage: () => void;
}

const EditorContext = createContext<EditorContextType | null>(null);

export function useEditor(): EditorContextType {
  const ctx = useContext(EditorContext);
  if (!ctx) {
    throw new Error('useEditor must be used within an EditorProvider');
  }
  return ctx;
}

function createDefaultPage(idSuffix = '1', pageSize: PageSizePreset = 'A4', orientation: PageOrientation = 'portrait'): PdfPage {
  const validSizes: PageSizePreset[] = ['A4', 'A5', 'A3', 'Letter', 'Legal', 'Custom'];
  const safePageSize: PageSizePreset = typeof pageSize === 'string' && validSizes.includes(pageSize) ? pageSize : 'A4';
  const safeOrientation: PageOrientation = orientation === 'landscape' ? 'landscape' : 'portrait';

  return {
    id: `page-${Date.now()}-${idSuffix}`,
    title: `Page ${idSuffix}`,
    pageSize: safePageSize,
    customWidth: 210,
    customHeight: 297,
    orientation: safeOrientation,
    backgroundColor: '#ffffff',
    margins: { ...MARGIN_PRESETS.small, preset: 'small' },
    showMarginGuides: true,
    images: [],
    selectedImageId: null,
  };
}

export const EditorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [pages, setPages] = useState<PdfPage[]>([]);
  const [activePageIndex, setActivePageIndex] = useState<number>(0);
  const [units, setUnits] = useState<UnitType>('mm');
  
  // Viewport State (Decoupled from Document State)
  const [zoom, setZoom] = useState<number>(0.65);
  const [viewMode, setViewMode] = useState<ViewMode>('fit-page');
  const [panX, setPanX] = useState<number>(0);
  const [panY, setPanY] = useState<number>(0);

  const [snappingEnabled, setSnappingEnabled] = useState<boolean>(true);
  const [activeGuides, setActiveGuides] = useState<SmartGuide[]>([]);
  
  // Theme System: 'light' | 'dark' | 'system'
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('imageToPdfTheme') as ThemeMode;
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        return saved;
      }
    }
    return 'system';
  });

  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Real-time system theme change listener
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      setSystemPrefersDark(e.matches);
    };
    if (mql.addEventListener) {
      mql.addEventListener('change', handler);
      return () => mql.removeEventListener('change', handler);
    } else if (mql.addListener) {
      mql.addListener(handler);
      return () => mql.removeListener(handler);
    }
  }, []);

  const resolvedTheme: 'light' | 'dark' = useMemo(() => {
    if (theme === 'system') {
      return systemPrefersDark ? 'dark' : 'light';
    }
    return theme;
  }, [theme, systemPrefersDark]);

  const darkMode = resolvedTheme === 'dark';

  const setTheme = useCallback((newTheme: ThemeMode) => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.add('theme-transitioning');
    }
    setThemeState(newTheme);
    try {
      localStorage.setItem('imageToPdfTheme', newTheme);
    } catch (e) {}

    setTimeout(() => {
      if (typeof document !== 'undefined') {
        document.documentElement.classList.remove('theme-transitioning');
      }
    }, 220);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, setTheme]);

  const toggleDarkMode = toggleTheme;

  // Synchronize <html> root class & data-theme
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const isDark = resolvedTheme === 'dark';
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }, [resolvedTheme]);

  // Modals & States
  const [croppingImageId, setCroppingImageId] = useState<string | null>(null);
  const [isExportModalOpen, setIsExportModalOpenRaw] = useState<boolean>(false);
  const [isClearConfirmModalOpen, setIsClearConfirmModalOpen] = useState<boolean>(false);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [copiedImage, setCopiedImage] = useState<PageImage | null>(null);

  const setIsExportModalOpen = useCallback((open: boolean) => {
    if (open) {
      // Clear selection when opening export modal to avoid visual conflict
      setPages((prev) =>
        prev.map((p) => ({
          ...p,
          selectedImageId: null,
        }))
      );
    }
    setIsExportModalOpenRaw(open);
  }, []);

  // Toast helper
  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newToast: ToastMessage = { ...toast, id, duration: toast.duration || 3000 };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, newToast.duration);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // History stacks
  const [history, setHistory] = useState<HistoryState[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const isHistoryActionRef = useRef<boolean>(false);

  // Save history snapshot helper
  const recordHistory = useCallback(
    (newPages: PdfPage[], newActiveIndex: number) => {
      if (isHistoryActionRef.current) return;

      const cleanPages = clonePagesClean(newPages);

      setHistory((prev) => {
        const sliced = prev.slice(0, historyIndex + 1);
        const newState: HistoryState = {
          pages: cleanPages,
          activePageIndex: Number.isFinite(newActiveIndex) ? newActiveIndex : 0,
        };
        const updated = [...sliced, newState];
        if (updated.length > 40) {
          updated.shift();
        }
        return updated;
      });

      setHistoryIndex((prev) => {
        const nextIdx = Math.min(prev + 1, 39);
        return nextIdx;
      });
    },
    [historyIndex]
  );

  // Initial load check from storage or default
  useEffect(() => {
    const saved = loadProjectFromStorage();
    if (saved && saved.pages.length > 0) {
      setPages(saved.pages);
      setActivePageIndex(Math.min(saved.activePageIndex, saved.pages.length - 1));
      // Initial history point
      setHistory([{ pages: saved.pages, activePageIndex: saved.activePageIndex }]);
      setHistoryIndex(0);
    }
  }, []);

  // Auto-persist pages on update
  useEffect(() => {
    if (pages.length > 0) {
      saveProjectToStorage(pages, activePageIndex);
    }
  }, [pages, activePageIndex]);

  // Derived current active page & selected image
  const activePage = useMemo(() => {
    if (pages.length === 0) return null;
    const clampedIndex = Math.max(0, Math.min(pages.length - 1, activePageIndex));
    return pages[clampedIndex] || null;
  }, [pages, activePageIndex]);

  const selectedImage = useMemo(() => {
    if (!activePage || !activePage.selectedImageId) return null;
    return activePage.images.find((img) => img.id === activePage.selectedImageId) || null;
  }, [activePage]);

  // Viewport / Zoom helpers
  const viewport: ViewportState = useMemo(() => ({
    zoom,
    viewMode,
    panX,
    panY,
  }), [zoom, viewMode, panX, panY]);

  const setPan = useCallback((x: number, y: number) => {
    setPanX(x);
    setPanY(y);
  }, []);

  const fitToPage = useCallback(() => {
    setViewMode('fit-page');
    setPanX(0);
    setPanY(0);
  }, []);

  const fitToWidth = useCallback(() => {
    setViewMode('fit-width');
    setPanX(0);
    setPanY(0);
  }, []);

  const setZoom100 = useCallback(() => {
    setViewMode('custom');
    setZoom(1);
    setPanX(0);
    setPanY(0);
  }, []);

  const zoomIn = useCallback(() => {
    setViewMode('custom');
    setZoom((z) => Math.min(3.0, Number((z + 0.1).toFixed(2))));
  }, []);

  const zoomOut = useCallback(() => {
    setViewMode('custom');
    setZoom((z) => Math.max(0.15, Number((z - 0.1).toFixed(2))));
  }, []);

  const resetZoom = useCallback(() => {
    fitToPage();
  }, [fitToPage]);

  const fitToScreen = useCallback(() => {
    fitToPage();
  }, [fitToPage]);

  const toggleSnapping = useCallback(() => {
    setSnappingEnabled((s) => {
      const next = !s;
      addToast({
        title: next ? 'Smart Guides Enabled' : 'Smart Guides Disabled',
        type: 'info',
        duration: 1500,
      });
      return next;
    });
  }, [addToast]);

  // Page management
  const addPage = useCallback(
    (pageSize?: PageSizePreset, orientation?: PageOrientation) => {
      const validSizes: PageSizePreset[] = ['A4', 'A5', 'A3', 'Letter', 'Legal', 'Custom'];
      const safePageSize: PageSizePreset = typeof pageSize === 'string' && validSizes.includes(pageSize) ? pageSize : 'A4';
      const safeOrientation: PageOrientation = orientation === 'landscape' ? 'landscape' : 'portrait';

      const newPage = createDefaultPage(String(pages.length + 1), safePageSize, safeOrientation);
      const nextPages = [...pages, newPage];
      const nextIndex = nextPages.length - 1;
      setPages(nextPages);
      setActivePageIndex(nextIndex);
      recordHistory(nextPages, nextIndex);
      addToast({ title: 'New Page Added', type: 'success', duration: 1500 });
    },
    [pages, recordHistory, addToast]
  );

  const duplicatePage = useCallback(
    (index: number) => {
      if (index < 0 || index >= pages.length) return;
      const target = pages[index];
      const duplicated: PdfPage = {
        ...sanitizePdfPage(target, index + 2),
        id: `page-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        title: `${target.title} (Copy)`,
      };
      const nextPages = [...pages.slice(0, index + 1), duplicated, ...pages.slice(index + 1)];
      setPages(nextPages);
      setActivePageIndex(index + 1);
      recordHistory(nextPages, index + 1);
      addToast({ title: 'Page Duplicated', type: 'success', duration: 1500 });
    },
    [pages, recordHistory, addToast]
  );

  const deletePage = useCallback(
    (index: number) => {
      if (pages.length <= 1) {
        setPages([]);
        setActivePageIndex(0);
        clearProjectStorage();
        addToast({ title: 'Project Cleared', type: 'info', duration: 1500 });
        return;
      }
      const nextPages = pages.filter((_, i) => i !== index);
      const nextIndex = Math.max(0, Math.min(nextPages.length - 1, activePageIndex > index ? activePageIndex - 1 : activePageIndex));
      setPages(nextPages);
      setActivePageIndex(nextIndex);
      recordHistory(nextPages, nextIndex);
      addToast({ title: 'Page Deleted', type: 'info', duration: 1500 });
    },
    [pages, activePageIndex, recordHistory, addToast]
  );

  const reorderPages = useCallback(
    (sourceIndex: number, destIndex: number) => {
      if (sourceIndex === destIndex) return;
      const updated = [...pages];
      const [moved] = updated.splice(sourceIndex, 1);
      updated.splice(destIndex, 0, moved);
      setPages(updated);
      setActivePageIndex(destIndex);
      recordHistory(updated, destIndex);
    },
    [pages, recordHistory]
  );

  const updatePageSettings = useCallback(
    (index: number, settings: Partial<PdfPage>) => {
      setPages((prev) => {
        const next = prev.map((p, i) => {
          if (i !== index) return p;
          return { ...p, ...settings };
        });
        recordHistory(next, activePageIndex);
        return next;
      });
    },
    [activePageIndex, recordHistory]
  );

  const clearDocument = useCallback(() => {
    // 1. Revoke any blob: object URLs to prevent memory leaks
    pages.forEach((p) => {
      p.images.forEach((img) => {
        if (img.src && typeof img.src === 'string' && img.src.startsWith('blob:')) {
          try {
            URL.revokeObjectURL(img.src);
          } catch (e) {}
        }
        if (img.originalSrc && typeof img.originalSrc === 'string' && img.originalSrc.startsWith('blob:')) {
          try {
            URL.revokeObjectURL(img.originalSrc);
          } catch (e) {}
        }
      });
    });

    // 2. Create clean single blank Page 1
    const cleanPage = createDefaultPage('1');
    const resetPages = [cleanPage];

    // 3. Reset document state
    setPages(resetPages);
    setActivePageIndex(0);
    setCroppingImageId(null);
    setActiveGuides([]);
    setCopiedImage(null);

    // 4. Record single history entry for full Undo capability
    recordHistory(resetPages, 0);

    // 5. Update local storage persistence immediately
    saveProjectToStorage(resetPages, 0);

    // 6. Close confirm modal if open
    setIsClearConfirmModalOpen(false);

    // 7. Clear export state
    setIsExportModalOpenRaw(false);

    // 8. User feedback toast
    addToast({
      title: 'Canvas Cleared',
      description: 'All images and pages have been reset.',
      type: 'info',
      duration: 2000,
    });
  }, [pages, recordHistory, addToast]);

  const clearAllPages = clearDocument;

  const requestClearDocument = useCallback(() => {
    const totalImages = pages.reduce((acc, p) => acc + p.images.length, 0);
    if (totalImages > 0 || pages.length > 1) {
      setIsClearConfirmModalOpen(true);
    } else {
      clearDocument();
    }
  }, [pages, clearDocument]);

  // Image Uploading & Adding
  const addImagesFromFiles = useCallback(
    async (files: File[]) => {
      if (!files || files.length === 0) return;

      const loadedImages = [];
      for (const file of files) {
        try {
          const info = await loadImageFromFile(file);
          loadedImages.push({
            name: file.name,
            ...info,
          });
        } catch (err) {
          addToast({
            title: 'Unsupported File',
            description: `Could not load "${file.name}". Please upload PNG, JPG, or WebP.`,
            type: 'error',
          });
        }
      }

      if (loadedImages.length === 0) return;

      let currentPages = [...pages];
      let targetIndex = activePageIndex;

      // If project has no pages yet, create Page 1 and place all images on Page 1
      if (currentPages.length === 0) {
        const p = createDefaultPage('1');
        const dims = getPageDimensions(p.pageSize, p.orientation, p.customWidth, p.customHeight);
        const availW = Math.max(20, dims.width - p.margins.left - p.margins.right);
        const availH = Math.max(20, dims.height - p.margins.top - p.margins.bottom);

        const pageImages: PageImage[] = [];

        if (loadedImages.length === 1) {
          const imgInfo = loadedImages[0];
          const placement = calculateInitialImagePlacement(imgInfo.aspectRatio, dims.width, dims.height, p.margins);
          pageImages.push({
            id: `img-${Date.now()}-0`,
            name: imgInfo.name,
            src: imgInfo.dataUrl,
            originalSrc: imgInfo.dataUrl,
            naturalWidth: imgInfo.naturalWidth,
            naturalHeight: imgInfo.naturalHeight,
            x: placement.x,
            y: placement.y,
            width: placement.width,
            height: placement.height,
            rotation: 0,
            opacity: 1,
            zIndex: 1,
            aspectRatio: imgInfo.aspectRatio,
          });
        } else if (loadedImages.length === 2) {
          // Layout top and bottom halves neatly on Page 1
          const halfH = (availH - 12) / 2;
          loadedImages.forEach((imgInfo, idx) => {
            let targetW = availW;
            let targetH = targetW / imgInfo.aspectRatio;
            if (targetH > halfH) {
              targetH = halfH;
              targetW = targetH * imgInfo.aspectRatio;
            }
            const x = p.margins.left + (availW - targetW) / 2;
            const y = idx === 0 ? p.margins.top : p.margins.top + halfH + 12;

            pageImages.push({
              id: `img-${Date.now()}-${idx}`,
              name: imgInfo.name,
              src: imgInfo.dataUrl,
              originalSrc: imgInfo.dataUrl,
              naturalWidth: imgInfo.naturalWidth,
              naturalHeight: imgInfo.naturalHeight,
              x: Math.round(x * 10) / 10,
              y: Math.round(y * 10) / 10,
              width: Math.round(targetW * 10) / 10,
              height: Math.round(targetH * 10) / 10,
              rotation: 0,
              opacity: 1,
              zIndex: idx + 1,
              aspectRatio: imgInfo.aspectRatio,
            });
          });
        } else {
          // 3 or more images: distribute neatly staggered on Page 1
          const targetW = Math.min(availW * 0.7, 120);
          loadedImages.forEach((imgInfo, idx) => {
            const targetH = targetW / imgInfo.aspectRatio;
            const offset = (idx % 5) * 12;
            const x = Math.min(dims.width - p.margins.right - targetW, p.margins.left + offset);
            const y = Math.min(dims.height - p.margins.bottom - targetH, p.margins.top + offset);

            pageImages.push({
              id: `img-${Date.now()}-${idx}`,
              name: imgInfo.name,
              src: imgInfo.dataUrl,
              originalSrc: imgInfo.dataUrl,
              naturalWidth: imgInfo.naturalWidth,
              naturalHeight: imgInfo.naturalHeight,
              x: Math.round(x * 10) / 10,
              y: Math.round(y * 10) / 10,
              width: Math.round(targetW * 10) / 10,
              height: Math.round(targetH * 10) / 10,
              rotation: 0,
              opacity: 1,
              zIndex: idx + 1,
              aspectRatio: imgInfo.aspectRatio,
            });
          });
        }

        currentPages = [
          {
            ...p,
            images: pageImages,
            selectedImageId: pageImages[0]?.id || null,
          },
        ];
        targetIndex = 0;
      } else {
        // Add images to the active page
        const p = currentPages[targetIndex];
        const dims = getPageDimensions(p.pageSize, p.orientation, p.customWidth, p.customHeight);
        let startZ = p.images.length > 0 ? Math.max(...p.images.map((i) => i.zIndex)) : 0;
        const newImages: PageImage[] = [];

        loadedImages.forEach((imgInfo, idx) => {
          const placement = calculateInitialImagePlacement(imgInfo.aspectRatio, dims.width, dims.height, p.margins);
          const offset = idx * 10;
          const x = Math.min(dims.width - p.margins.right - placement.width, placement.x + offset);
          const y = Math.min(dims.height - p.margins.bottom - placement.height, placement.y + offset);

          newImages.push({
            id: `img-${Date.now()}-${idx}`,
            name: imgInfo.name,
            src: imgInfo.dataUrl,
            originalSrc: imgInfo.dataUrl,
            naturalWidth: imgInfo.naturalWidth,
            naturalHeight: imgInfo.naturalHeight,
            x: Math.round(x * 10) / 10,
            y: Math.round(y * 10) / 10,
            width: placement.width,
            height: placement.height,
            rotation: 0,
            opacity: 1,
            zIndex: startZ + idx + 1,
            aspectRatio: imgInfo.aspectRatio,
          });
        });

        currentPages[targetIndex] = {
          ...p,
          images: [...p.images, ...newImages],
          selectedImageId: newImages[0]?.id || null,
        };
      }

      setPages(currentPages);
      setActivePageIndex(targetIndex);
      recordHistory(currentPages, targetIndex);
      addToast({
        title: loadedImages.length === 1 ? 'Image Added' : `${loadedImages.length} Images Added`,
        description: 'Placed on the PDF page canvas.',
        type: 'success',
      });
    },
    [pages, activePageIndex, recordHistory, addToast]
  );

  // Load clean high-res demo samples
  const addSampleProject = useCallback(async () => {
    const createSampleDataUrl = (title: string, color1: string, color2: string, width = 1600, height = 1200) => {
      const c = document.createElement('canvas');
      c.width = width;
      c.height = height;
      const ctx = c.getContext('2d')!;
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, color1);
      grad.addColorStop(1, color2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.beginPath();
      ctx.arc(width * 0.75, height * 0.35, width * 0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.arc(width * 0.2, height * 0.8, width * 0.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 72px -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif';
      ctx.fillText(title, 120, height / 2 - 20);

      ctx.font = '500 36px -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillText('High-Fidelity Visual Asset • Sample Image', 120, height / 2 + 50);

      return c.toDataURL('image/png', 0.95);
    };

    const sample1 = createSampleDataUrl('Project Cover Asset', '#0071e3', '#0f172a', 1600, 1200);
    const sample2 = createSampleDataUrl('System Architecture', '#059669', '#1e293b', 1600, 1200);

    const info1 = await loadImageFromUrl(sample1);
    const info2 = await loadImageFromUrl(sample2);

    const p1 = createDefaultPage('1');
    const dims1 = getPageDimensions(p1.pageSize, p1.orientation, p1.customWidth, p1.customHeight);
    const availW = dims1.width - p1.margins.left - p1.margins.right;
    const availH = dims1.height - p1.margins.top - p1.margins.bottom;
    const halfH = (availH - 10) / 2;

    let w1 = availW;
    let h1 = w1 / info1.aspectRatio;
    if (h1 > halfH) {
      h1 = halfH;
      w1 = h1 * info1.aspectRatio;
    }
    const x1 = p1.margins.left + (availW - w1) / 2;
    const y1 = p1.margins.top;

    let w2 = availW;
    let h2 = w2 / info2.aspectRatio;
    if (h2 > halfH) {
      h2 = halfH;
      w2 = h2 * info2.aspectRatio;
    }
    const x2 = p1.margins.left + (availW - w2) / 2;
    const y2 = p1.margins.top + halfH + 10;

    const img1: PageImage = {
      id: `img-sample-1`,
      name: 'cover-asset.png',
      src: sample1,
      originalSrc: sample1,
      naturalWidth: info1.naturalWidth,
      naturalHeight: info1.naturalHeight,
      x: Math.round(x1 * 10) / 10,
      y: Math.round(y1 * 10) / 10,
      width: Math.round(w1 * 10) / 10,
      height: Math.round(h1 * 10) / 10,
      rotation: 0,
      opacity: 1,
      zIndex: 1,
      aspectRatio: info1.aspectRatio,
    };

    const img2: PageImage = {
      id: `img-sample-2`,
      name: 'architecture.png',
      src: sample2,
      originalSrc: sample2,
      naturalWidth: info2.naturalWidth,
      naturalHeight: info2.naturalHeight,
      x: Math.round(x2 * 10) / 10,
      y: Math.round(y2 * 10) / 10,
      width: Math.round(w2 * 10) / 10,
      height: Math.round(h2 * 10) / 10,
      rotation: 0,
      opacity: 1,
      zIndex: 2,
      aspectRatio: info2.aspectRatio,
    };

    p1.images = [img1, img2];
    p1.selectedImageId = img1.id;

    setPages([p1]);
    setActivePageIndex(0);
    recordHistory([p1], 0);
    fitToPage();
    addToast({ title: 'Sample Project Loaded', type: 'success', duration: 2000 });
  }, [recordHistory, fitToPage, addToast]);

  // Image manipulation
  const selectImage = useCallback(
    (imageId: string | null) => {
      setPages((prev) =>
        prev.map((p, i) => {
          if (i !== activePageIndex) return p;
          return { ...p, selectedImageId: imageId };
        })
      );
    },
    [activePageIndex]
  );

  const updateImage = useCallback(
    (imageId: string, updates: Partial<PageImage>, shouldRecord = true) => {
      setPages((prev) => {
        const next = prev.map((p, i) => {
          if (i !== activePageIndex) return p;
          const updatedImages = p.images.map((img) => {
            if (img.id !== imageId) return img;
            return { ...img, ...updates };
          });
          return { ...p, images: updatedImages };
        });
        if (shouldRecord) {
          recordHistory(next, activePageIndex);
        }
        return next;
      });
    },
    [activePageIndex, recordHistory]
  );

  const deleteImage = useCallback(
    (imageId?: string) => {
      const targetId = imageId || selectedImage?.id;
      if (!targetId || !activePage) return;

      const nextImages = activePage.images.filter((img) => img.id !== targetId);
      const nextSelected = nextImages.length > 0 ? nextImages[nextImages.length - 1].id : null;

      const nextPages = pages.map((p, i) => {
        if (i !== activePageIndex) return p;
        return { ...p, images: nextImages, selectedImageId: nextSelected };
      });

      setPages(nextPages);
      recordHistory(nextPages, activePageIndex);
      addToast({ title: 'Image Deleted', type: 'info', duration: 1500 });
    },
    [selectedImage, activePage, pages, activePageIndex, recordHistory, addToast]
  );

  const duplicateImage = useCallback(
    (imageId?: string) => {
      const targetId = imageId || selectedImage?.id;
      if (!targetId || !activePage) return;
      const targetImg = activePage.images.find((i) => i.id === targetId);
      if (!targetImg) return;

      const maxZ = Math.max(...activePage.images.map((i) => i.zIndex), 0);
      const duplicated: PageImage = {
        ...sanitizePageImage(targetImg),
        id: `img-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        x: targetImg.x + 8,
        y: targetImg.y + 8,
        zIndex: maxZ + 1,
      };

      const nextPages = pages.map((p, i) => {
        if (i !== activePageIndex) return p;
        return {
          ...p,
          images: [...p.images, duplicated],
          selectedImageId: duplicated.id,
        };
      });

      setPages(nextPages);
      recordHistory(nextPages, activePageIndex);
      addToast({ title: 'Image Duplicated', type: 'success', duration: 1500 });
    },
    [selectedImage, activePage, pages, activePageIndex, recordHistory, addToast]
  );

  // Layer ordering
  const bringForward = useCallback(
    (imageId?: string) => {
      const targetId = imageId || selectedImage?.id;
      if (!targetId || !activePage) return;
      const current = activePage.images.find((i) => i.id === targetId);
      if (!current) return;

      const higherImages = activePage.images.filter((i) => i.zIndex > current.zIndex).sort((a, b) => a.zIndex - b.zIndex);
      if (higherImages.length === 0) return;

      const nextHigher = higherImages[0];
      const tempZ = current.zIndex;
      updateImage(current.id, { zIndex: nextHigher.zIndex }, false);
      updateImage(nextHigher.id, { zIndex: tempZ }, true);
      addToast({ title: 'Brought Forward', type: 'info', duration: 1000 });
    },
    [selectedImage, activePage, updateImage, addToast]
  );

  const sendBackward = useCallback(
    (imageId?: string) => {
      const targetId = imageId || selectedImage?.id;
      if (!targetId || !activePage) return;
      const current = activePage.images.find((i) => i.id === targetId);
      if (!current) return;

      const lowerImages = activePage.images.filter((i) => i.zIndex < current.zIndex).sort((a, b) => b.zIndex - a.zIndex);
      if (lowerImages.length === 0) return;

      const nextLower = lowerImages[0];
      const tempZ = current.zIndex;
      updateImage(current.id, { zIndex: nextLower.zIndex }, false);
      updateImage(nextLower.id, { zIndex: tempZ }, true);
      addToast({ title: 'Sent Backward', type: 'info', duration: 1000 });
    },
    [selectedImage, activePage, updateImage, addToast]
  );

  const bringToFront = useCallback(
    (imageId?: string) => {
      const targetId = imageId || selectedImage?.id;
      if (!targetId || !activePage) return;
      const maxZ = Math.max(...activePage.images.map((i) => i.zIndex), 0);
      updateImage(targetId, { zIndex: maxZ + 1 });
      addToast({ title: 'Brought to Front', type: 'info', duration: 1000 });
    },
    [selectedImage, activePage, updateImage, addToast]
  );

  const sendToBack = useCallback(
    (imageId?: string) => {
      const targetId = imageId || selectedImage?.id;
      if (!targetId || !activePage) return;
      const minZ = Math.min(...activePage.images.map((i) => i.zIndex), 1);
      updateImage(targetId, { zIndex: Math.max(0, minZ - 1) });
      addToast({ title: 'Sent to Back', type: 'info', duration: 1000 });
    },
    [selectedImage, activePage, updateImage, addToast]
  );

  // Alignment mathematical calculations
  const alignImage = useCallback(
    (imageId: string, alignment: 'left' | 'center-h' | 'right' | 'top' | 'middle-v' | 'bottom' | 'center-page') => {
      if (!activePage) return;
      const img = activePage.images.find((i) => i.id === imageId);
      if (!img) return;

      const dims = getPageDimensions(activePage.pageSize, activePage.orientation, activePage.customWidth, activePage.customHeight);
      const margins = activePage.margins;

      const printableW = dims.width - margins.left - margins.right;
      const printableH = dims.height - margins.top - margins.bottom;

      let newX = img.x;
      let newY = img.y;

      switch (alignment) {
        case 'left':
          newX = margins.left;
          break;
        case 'center-h':
          newX = margins.left + (printableW - img.width) / 2;
          break;
        case 'right':
          newX = dims.width - margins.right - img.width;
          break;
        case 'top':
          newY = margins.top;
          break;
        case 'middle-v':
          newY = margins.top + (printableH - img.height) / 2;
          break;
        case 'bottom':
          newY = dims.height - margins.bottom - img.height;
          break;
        case 'center-page':
          newX = (dims.width - img.width) / 2;
          newY = (dims.height - img.height) / 2;
          break;
      }

      newX = Math.round(newX * 10) / 10;
      newY = Math.round(newY * 10) / 10;

      updateImage(imageId, { x: newX, y: newY });
      addToast({
        title: alignment === 'center-page' ? 'Centered on Page' : `Aligned ${alignment}`,
        type: 'info',
        duration: 1000,
      });
    },
    [activePage, updateImage, addToast]
  );

  // Image Fit actions
  const fitImage = useCallback(
    (imageId: string, fitType: 'original' | 'fit-page' | 'fill-page' | 'fit-width' | 'fit-height') => {
      if (!activePage) return;
      const img = activePage.images.find((i) => i.id === imageId);
      if (!img) return;

      const dims = getPageDimensions(activePage.pageSize, activePage.orientation, activePage.customWidth, activePage.customHeight);
      const margins = activePage.margins;
      const printableW = Math.max(10, dims.width - margins.left - margins.right);
      const printableH = Math.max(10, dims.height - margins.top - margins.bottom);
      const ratio = img.aspectRatio || img.naturalWidth / img.naturalHeight || 1;

      let newW = img.width;
      let newH = img.height;
      let newX = img.x;
      let newY = img.y;

      switch (fitType) {
        case 'original': {
          const mmPerPx = 25.4 / 150;
          newW = Math.min(dims.width, img.naturalWidth * mmPerPx);
          newH = newW / ratio;
          newX = (dims.width - newW) / 2;
          newY = (dims.height - newH) / 2;
          break;
        }
        case 'fit-page': {
          newW = printableW;
          newH = newW / ratio;
          if (newH > printableH) {
            newH = printableH;
            newW = newH * ratio;
          }
          newX = margins.left + (printableW - newW) / 2;
          newY = margins.top + (printableH - newH) / 2;
          break;
        }
        case 'fill-page': {
          newW = dims.width;
          newH = newW / ratio;
          if (newH < dims.height) {
            newH = dims.height;
            newW = newH * ratio;
          }
          newX = (dims.width - newW) / 2;
          newY = (dims.height - newH) / 2;
          break;
        }
        case 'fit-width': {
          newW = printableW;
          newH = newW / ratio;
          newX = margins.left;
          break;
        }
        case 'fit-height': {
          newH = printableH;
          newW = newH * ratio;
          newY = margins.top;
          break;
        }
      }

      newW = Math.round(newW * 10) / 10;
      newH = Math.round(newH * 10) / 10;
      newX = Math.round(newX * 10) / 10;
      newY = Math.round(newY * 10) / 10;

      updateImage(imageId, { width: newW, height: newH, x: newX, y: newY });
      addToast({
        title: fitType === 'fit-page' ? 'Fit to Margins' : fitType === 'fill-page' ? 'Filled Page' : `Applied ${fitType}`,
        type: 'info',
        duration: 1000,
      });
    },
    [activePage, updateImage, addToast]
  );

  // Snapping calculations with Smart Guides
  const calculateSnapping = useCallback(
    (
      x: number,
      y: number,
      width: number,
      height: number,
      pageWidth: number,
      pageHeight: number,
      margins: Margins
    ): { snappedX: number; snappedY: number; guides: SmartGuide[] } => {
      if (!snappingEnabled) {
        return { snappedX: x, snappedY: y, guides: [] };
      }

      const threshold = 2.5; // mm snapping distance
      const guides: SmartGuide[] = [];
      let snappedX = x;
      let snappedY = y;

      const imgCenterX = x + width / 2;
      const imgRight = x + width;

      const imgCenterY = y + height / 2;
      const imgBottom = y + height;

      // Vertical targets (X axis)
      const vTargets = [
        { pos: pageWidth / 2, label: 'Page Center' },
        { pos: margins.left, label: 'Left Margin' },
        { pos: pageWidth - margins.right, label: 'Right Margin' },
        { pos: 0, label: 'Page Edge' },
        { pos: pageWidth, label: 'Page Edge' },
      ];

      // Horizontal targets (Y axis)
      const hTargets = [
        { pos: pageHeight / 2, label: 'Page Center' },
        { pos: margins.top, label: 'Top Margin' },
        { pos: pageHeight - margins.bottom, label: 'Bottom Margin' },
        { pos: 0, label: 'Page Edge' },
        { pos: pageHeight, label: 'Page Edge' },
      ];

      // Check vertical snapping (center, left, right)
      for (const target of vTargets) {
        if (Math.abs(imgCenterX - target.pos) <= threshold) {
          snappedX = target.pos - width / 2;
          guides.push({ type: 'vertical', position: target.pos, label: target.label });
          break;
        } else if (Math.abs(x - target.pos) <= threshold) {
          snappedX = target.pos;
          guides.push({ type: 'vertical', position: target.pos, label: target.label });
          break;
        } else if (Math.abs(imgRight - target.pos) <= threshold) {
          snappedX = target.pos - width;
          guides.push({ type: 'vertical', position: target.pos, label: target.label });
          break;
        }
      }

      // Check horizontal snapping (center, top, bottom)
      for (const target of hTargets) {
        if (Math.abs(imgCenterY - target.pos) <= threshold) {
          snappedY = target.pos - height / 2;
          guides.push({ type: 'horizontal', position: target.pos, label: target.label });
          break;
        } else if (Math.abs(y - target.pos) <= threshold) {
          snappedY = target.pos;
          guides.push({ type: 'horizontal', position: target.pos, label: target.label });
          break;
        } else if (Math.abs(imgBottom - target.pos) <= threshold) {
          snappedY = target.pos - height;
          guides.push({ type: 'horizontal', position: target.pos, label: target.label });
          break;
        }
      }

      return {
        snappedX: Math.round(snappedX * 10) / 10,
        snappedY: Math.round(snappedY * 10) / 10,
        guides,
      };
    },
    [snappingEnabled]
  );

  // Cropping actions
  const startCropping = useCallback((imageId: string) => {
    setCroppingImageId(imageId);
  }, []);

  const cancelCropping = useCallback(() => {
    setCroppingImageId(null);
  }, []);

  const applyCropping = useCallback(
    (cropData: CropData) => {
      if (!croppingImageId || !activePage) return;
      const img = activePage.images.find((i) => i.id === croppingImageId);
      if (!img) return;

      const newRatio = (cropData.width * img.naturalWidth) / (cropData.height * img.naturalHeight);
      const newHeight = img.width / newRatio;

      updateImage(croppingImageId, {
        crop: cropData,
        aspectRatio: newRatio,
        height: Math.round(newHeight * 10) / 10,
      });

      setCroppingImageId(null);
      addToast({ title: 'Crop Applied', type: 'success', duration: 1500 });
    },
    [croppingImageId, activePage, updateImage, addToast]
  );

  // Undo / Redo
  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const undo = useCallback(() => {
    if (!canUndo) return;
    isHistoryActionRef.current = true;
    const prevIdx = historyIndex - 1;
    const target = history[prevIdx];
    setPages(clonePagesClean(target.pages));
    setActivePageIndex(target.activePageIndex);
    setHistoryIndex(prevIdx);
    setTimeout(() => {
      isHistoryActionRef.current = false;
    }, 50);
    addToast({ title: 'Undo', type: 'info', duration: 1000 });
  }, [canUndo, historyIndex, history, addToast]);

  const redo = useCallback(() => {
    if (!canRedo) return;
    isHistoryActionRef.current = true;
    const nextIdx = historyIndex + 1;
    const target = history[nextIdx];
    setPages(clonePagesClean(target.pages));
    setActivePageIndex(target.activePageIndex);
    setHistoryIndex(nextIdx);
    setTimeout(() => {
      isHistoryActionRef.current = false;
    }, 50);
    addToast({ title: 'Redo', type: 'info', duration: 1000 });
  }, [canRedo, historyIndex, history, addToast]);

  // Clipboard
  const copySelectedImage = useCallback(() => {
    if (!selectedImage) return;
    setCopiedImage(sanitizePageImage(selectedImage));
    addToast({ title: 'Image Copied', type: 'info', duration: 1200 });
  }, [selectedImage, addToast]);

  const pasteImage = useCallback(() => {
    if (!copiedImage || !activePage) return;
    const maxZ = Math.max(...activePage.images.map((i) => i.zIndex), 0);
    const pasted: PageImage = {
      ...sanitizePageImage(copiedImage),
      id: `img-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      x: copiedImage.x + 10,
      y: copiedImage.y + 10,
      zIndex: maxZ + 1,
    };

    const nextPages = pages.map((p, i) => {
      if (i !== activePageIndex) return p;
      return {
        ...p,
        images: [...p.images, pasted],
        selectedImageId: pasted.id,
      };
    });

    setPages(nextPages);
    recordHistory(nextPages, activePageIndex);
    addToast({ title: 'Image Pasted', type: 'success', duration: 1200 });
  }, [copiedImage, activePage, pages, activePageIndex, recordHistory, addToast]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const isInput = activeEl instanceof HTMLInputElement || activeEl instanceof HTMLTextAreaElement || activeEl instanceof HTMLSelectElement;
      if (isInput) return;

      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const modKey = isMac ? e.metaKey : e.ctrlKey;

      // Undo / Redo
      if (modKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
        return;
      }
      if (modKey && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        return;
      }

      // Copy / Paste / Duplicate
      if (modKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        copySelectedImage();
        return;
      }
      if (modKey && e.key.toLowerCase() === 'v') {
        e.preventDefault();
        pasteImage();
        return;
      }
      if (modKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        duplicateImage();
        return;
      }

      // Delete
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedImage && !croppingImageId) {
          e.preventDefault();
          deleteImage();
        }
        return;
      }

      // Escape
      if (e.key === 'Escape') {
        if (croppingImageId) {
          cancelCropping();
        } else if (selectedImage) {
          selectImage(null);
        }
        return;
      }

      // Arrow keys to nudge image
      if (selectedImage && !croppingImageId && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        const step = e.shiftKey ? 5 : 1; // 1mm or 5mm
        let dx = 0;
        let dy = 0;
        if (e.key === 'ArrowLeft') dx = -step;
        if (e.key === 'ArrowRight') dx = step;
        if (e.key === 'ArrowUp') dy = -step;
        if (e.key === 'ArrowDown') dy = step;

        updateImage(selectedImage.id, {
          x: Math.round((selectedImage.x + dx) * 10) / 10,
          y: Math.round((selectedImage.y + dy) * 10) / 10,
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    undo,
    redo,
    copySelectedImage,
    pasteImage,
    duplicateImage,
    deleteImage,
    selectedImage,
    croppingImageId,
    cancelCropping,
    selectImage,
    updateImage,
  ]);

  const value = {
    pages,
    activePageIndex,
    activePage,
    selectedImage,
    units,
    setUnits,
    viewport,
    zoom,
    setZoom,
    viewMode,
    setViewMode,
    panX,
    setPanX,
    panY,
    setPanY,
    setPan,
    fitToPage,
    fitToWidth,
    setZoom100,
    zoomIn,
    zoomOut,
    resetZoom,
    fitToScreen,
    snappingEnabled,
    toggleSnapping,
    activeGuides,
    setActiveGuides,
    
    // Theme System
    theme,
    resolvedTheme,
    setTheme,
    toggleTheme,
    darkMode,
    toggleDarkMode,

    croppingImageId,
    startCropping,
    cancelCropping,
    applyCropping,
    isExportModalOpen,
    setIsExportModalOpen,
    isClearConfirmModalOpen,
    setIsClearConfirmModalOpen,
    requestClearDocument,
    clearDocument,
    isShortcutsModalOpen,
    setIsShortcutsModalOpen,
    toasts,
    addToast,
    removeToast,

    setActivePageIndex,
    addPage,
    duplicatePage,
    deletePage,
    reorderPages,
    updatePageSettings,
    clearAllPages,

    addImagesFromFiles,
    addSampleProject,
    selectImage,
    updateImage,
    deleteImage,
    duplicateImage,
    bringForward,
    bringToFront,
    sendBackward,
    sendToBack,
    alignImage,
    fitImage,

    calculateSnapping,

    canUndo,
    canRedo,
    undo,
    redo,

    copySelectedImage,
    pasteImage,
  };

  return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>;
};
