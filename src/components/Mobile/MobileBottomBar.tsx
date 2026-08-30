import React, { useRef } from 'react';
import {
  AlignHorizontalDistributeCenter,
  Crop,
  Download,
  FileText,
  ImagePlus,
  Layers,
  Maximize2,
  MoreHorizontal,
  Move,
  RotateCw,
  Sliders,
  Trash2,
  X,
} from 'lucide-react';
import { useEditor } from '../../context/EditorContext';

interface MobileBottomBarProps {
  onOpenPages: () => void;
  onOpenAlign: () => void;
  onOpenSize: () => void;
  onOpenPosition: () => void;
  onOpenPageSetup: () => void;
  onOpenMore: () => void;
}

export const MobileBottomBar: React.FC<MobileBottomBarProps> = ({
  onOpenPages,
  onOpenAlign,
  onOpenSize,
  onOpenPosition,
  onOpenPageSetup,
  onOpenMore,
}) => {
  const {
    pages,
    selectedImage,
    selectImage,
    deleteImage,
    startCropping,
    updateImage,
    setIsExportModalOpen,
    fitToPage,
    addImagesFromFiles,
    units,
  } = useEditor();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files as FileList);
      await addImagesFromFiles(files);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleQuickRotate = () => {
    if (!selectedImage) return;
    const nextRot = (selectedImage.rotation + 90) % 360;
    updateImage(selectedImage.id, { rotation: nextRot }, true);
  };

  return (
    <div
      id="mobile-bottom-bar"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-[#1c1c1e] border-t border-neutral-200/80 dark:border-neutral-800 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] select-none"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 8px)' }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/jpg"
        multiple
        className="hidden"
        onChange={handleFileInputChange}
      />

      {selectedImage ? (
        /* ================= CONTEXTUAL IMAGE SELECTED BAR ================= */
        <div className="flex flex-col">
          {/* Active selection banner with quick info & close button */}
          <div className="flex items-center justify-between px-3 py-1.5 bg-[#0071e3]/10 dark:bg-[#0071e3]/20 border-b border-[#0071e3]/20 text-[#0071e3] dark:text-[#2997ff]">
            <div className="flex items-center gap-1.5 truncate text-xs font-semibold">
              <span className="truncate max-w-[140px]">{selectedImage.name}</span>
              <span className="text-[10px] opacity-75">
                ({selectedImage.width.toFixed(0)} × {selectedImage.height.toFixed(0)} {units})
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => deleteImage(selectedImage.id)}
                title="Delete Image"
                className="p-1.5 text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-950/50 rounded-lg active:scale-95 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => selectImage(null)}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-[#0071e3] text-white rounded-lg active:scale-95 shadow-xs transition-all"
              >
                <X className="w-3.5 h-3.5" />
                Done
              </button>
            </div>
          </div>

          {/* Action buttons with 48px touch targets */}
          <div className="flex items-center justify-around px-1 py-1.5 text-xs text-[#1d1d1f] dark:text-[#f5f5f7]">
            <button
              onClick={onOpenAlign}
              className="flex flex-col items-center justify-center min-w-[54px] min-h-[46px] rounded-xl active:bg-neutral-100 dark:active:bg-neutral-800 transition-colors"
            >
              <AlignHorizontalDistributeCenter className="w-4 h-4 text-[#0071e3]" />
              <span className="text-[10px] font-medium mt-0.5">Align</span>
            </button>

            <button
              onClick={onOpenSize}
              className="flex flex-col items-center justify-center min-w-[54px] min-h-[46px] rounded-xl active:bg-neutral-100 dark:active:bg-neutral-800 transition-colors"
            >
              <Sliders className="w-4 h-4 text-[#0071e3]" />
              <span className="text-[10px] font-medium mt-0.5">Size</span>
            </button>

            <button
              onClick={onOpenPosition}
              className="flex flex-col items-center justify-center min-w-[54px] min-h-[46px] rounded-xl active:bg-neutral-100 dark:active:bg-neutral-800 transition-colors"
            >
              <Move className="w-4 h-4 text-[#0071e3]" />
              <span className="text-[10px] font-medium mt-0.5">Position</span>
            </button>

            <button
              onClick={handleQuickRotate}
              className="flex flex-col items-center justify-center min-w-[54px] min-h-[46px] rounded-xl active:bg-neutral-100 dark:active:bg-neutral-800 transition-colors"
            >
              <RotateCw className="w-4 h-4 text-[#0071e3]" />
              <span className="text-[10px] font-medium mt-0.5">Rotate</span>
            </button>

            <button
              onClick={() => startCropping(selectedImage.id)}
              className="flex flex-col items-center justify-center min-w-[54px] min-h-[46px] rounded-xl active:bg-neutral-100 dark:active:bg-neutral-800 transition-colors"
            >
              <Crop className="w-4 h-4 text-[#0071e3]" />
              <span className="text-[10px] font-medium mt-0.5">Crop</span>
            </button>
          </div>
        </div>
      ) : (
        /* ================= GENERAL WORKSPACE BOTTOM BAR ================= */
        <div className="flex items-center justify-between px-3 py-2 gap-1.5">
          {/* Pages Manager Trigger with count badge */}
          <button
            onClick={onOpenPages}
            className="flex flex-col items-center justify-center min-w-[52px] min-h-[46px] rounded-xl active:bg-neutral-100 dark:active:bg-neutral-800 text-[#1d1d1f] dark:text-[#f5f5f7] transition-colors relative"
          >
            <div className="relative">
              <Layers className="w-4 h-4 text-[#86868b]" />
              <span className="absolute -top-1.5 -right-2.5 bg-[#0071e3] text-white text-[9px] font-bold px-1.5 py-0.2 rounded-full min-w-[14px] text-center">
                {pages.length}
              </span>
            </div>
            <span className="text-[10px] font-medium mt-1">Pages</span>
          </button>

          {/* Add Image Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center justify-center min-w-[54px] min-h-[46px] rounded-xl active:bg-neutral-100 dark:active:bg-neutral-800 text-[#1d1d1f] dark:text-[#f5f5f7] transition-colors"
          >
            <ImagePlus className="w-4 h-4 text-[#0071e3]" />
            <span className="text-[10px] font-medium mt-0.5">+ Image</span>
          </button>

          {/* Page Setup */}
          <button
            onClick={onOpenPageSetup}
            className="flex flex-col items-center justify-center min-w-[54px] min-h-[46px] rounded-xl active:bg-neutral-100 dark:active:bg-neutral-800 text-[#1d1d1f] dark:text-[#f5f5f7] transition-colors"
          >
            <FileText className="w-4 h-4 text-[#86868b]" />
            <span className="text-[10px] font-medium mt-0.5">Page Setup</span>
          </button>

          {/* Fit Page */}
          <button
            onClick={fitToPage}
            className="flex flex-col items-center justify-center min-w-[50px] min-h-[46px] rounded-xl active:bg-neutral-100 dark:active:bg-neutral-800 text-[#1d1d1f] dark:text-[#f5f5f7] transition-colors"
          >
            <Maximize2 className="w-4 h-4 text-[#86868b]" />
            <span className="text-[10px] font-medium mt-0.5">Fit Page</span>
          </button>

          {/* More Settings */}
          <button
            onClick={onOpenMore}
            className="flex flex-col items-center justify-center min-w-[46px] min-h-[46px] rounded-xl active:bg-neutral-100 dark:active:bg-neutral-800 text-[#1d1d1f] dark:text-[#f5f5f7] transition-colors"
          >
            <MoreHorizontal className="w-4 h-4 text-[#86868b]" />
            <span className="text-[10px] font-medium mt-0.5">More</span>
          </button>

          {/* Prominent Export Button */}
          <button
            onClick={() => setIsExportModalOpen(true)}
            disabled={pages.length === 0 || pages.every((p) => p.images.length === 0)}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold rounded-xl shadow-md active:scale-95 transition-all disabled:opacity-40 shrink-0 ml-1"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      )}
    </div>
  );
};
