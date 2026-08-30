import React, { useRef } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  FilePlus,
  ImagePlus,
  Plus,
  Trash2,
} from 'lucide-react';
import { useEditor } from '../../context/EditorContext';
import { BottomSheetWrapper } from './BottomSheetWrapper';
import { getPageDimensions } from '../../lib/units';

interface MobilePagesSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobilePagesSheet: React.FC<MobilePagesSheetProps> = ({ isOpen, onClose }) => {
  const {
    pages,
    activePageIndex,
    setActivePageIndex,
    addPage,
    duplicatePage,
    deletePage,
    reorderPages,
    addImagesFromFiles,
  } = useEditor();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files as FileList);
      await addImagesFromFiles(files);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <BottomSheetWrapper
      isOpen={isOpen}
      onClose={onClose}
      title="Pages Manager"
      subtitle={`${pages.length} total pages in document`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/jpg"
        multiple
        className="hidden"
        onChange={handleFileInputChange}
      />

      {/* Quick Add Actions */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center justify-center gap-2 py-3 px-4 bg-[#0071e3]/10 dark:bg-[#0071e3]/20 text-[#0071e3] dark:text-[#2997ff] rounded-xl font-semibold active:scale-98 transition-all"
        >
          <ImagePlus className="w-4 h-4" />
          <span>Upload Image</span>
        </button>

        <button
          onClick={() => addPage('A4', 'portrait')}
          className="flex items-center justify-center gap-2 py-3 px-4 bg-neutral-100 dark:bg-neutral-800 text-[#1d1d1f] dark:text-[#f5f5f7] rounded-xl font-semibold active:scale-98 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Blank Page</span>
        </button>
      </div>

      {/* Page Thumbnails List */}
      <div className="space-y-2.5">
        {pages.map((page, idx) => {
          const isActive = idx === activePageIndex;
          const dims = getPageDimensions(page.pageSize, page.orientation, page.customWidth, page.customHeight);
          const aspectRatio = dims.width / dims.height;

          return (
            <div
              key={page.id}
              onClick={() => {
                setActivePageIndex(idx);
              }}
              className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                isActive
                  ? 'bg-[#0071e3]/5 dark:bg-[#0071e3]/10 border-[#0071e3] shadow-xs'
                  : 'bg-neutral-50 dark:bg-neutral-800/40 border-neutral-200/80 dark:border-neutral-800'
              }`}
            >
              {/* Left: Thumbnail & Info */}
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-16 bg-white border border-neutral-200 dark:border-neutral-700 rounded-lg overflow-hidden flex items-center justify-center relative shadow-xs shrink-0"
                  style={{ backgroundColor: page.backgroundColor || '#ffffff' }}
                >
                  <span className="text-[10px] font-bold text-neutral-400">
                    {idx + 1}
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-[#1d1d1f] dark:text-[#f5f5f7] text-xs">
                    Page {idx + 1}
                  </h4>
                  <p className="text-[11px] text-[#86868b]">
                    {page.pageSize} • {page.orientation} • {page.images.length} {page.images.length === 1 ? 'img' : 'imgs'}
                  </p>
                </div>
              </div>

              {/* Right: Controls */}
              <div className="flex items-center gap-1">
                {/* Reorder Up */}
                <button
                  disabled={idx === 0}
                  onClick={(e) => {
                    e.stopPropagation();
                    reorderPages(idx, idx - 1);
                  }}
                  className="p-2 text-[#86868b] hover:text-[#1d1d1f] disabled:opacity-30 rounded-lg active:bg-neutral-200 dark:active:bg-neutral-700"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>

                {/* Reorder Down */}
                <button
                  disabled={idx === pages.length - 1}
                  onClick={(e) => {
                    e.stopPropagation();
                    reorderPages(idx, idx + 1);
                  }}
                  className="p-2 text-[#86868b] hover:text-[#1d1d1f] disabled:opacity-30 rounded-lg active:bg-neutral-200 dark:active:bg-neutral-700"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>

                {/* Duplicate */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    duplicatePage(idx);
                  }}
                  className="p-2 text-[#86868b] hover:text-[#1d1d1f] rounded-lg active:bg-neutral-200 dark:active:bg-neutral-700"
                >
                  <Copy className="w-4 h-4" />
                </button>

                {/* Delete */}
                {pages.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deletePage(idx);
                    }}
                    className="p-2 text-rose-600 rounded-lg active:bg-rose-100 dark:active:bg-rose-950/50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </BottomSheetWrapper>
  );
};
