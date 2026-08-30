import React, { useRef } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  FilePlus,
  ImagePlus,
  Layers,
  MoreVertical,
  Plus,
  Trash2,
} from 'lucide-react';
import { useEditor } from '../../context/EditorContext';
import { getPageDimensions } from '../../lib/units';
import { PdfPage } from '../../types';

export const PageSidebar: React.FC = () => {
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
    <aside className="w-64 h-full bg-white dark:bg-[#1c1c1e] border-r border-neutral-200/80 dark:border-neutral-800 flex flex-col select-none shrink-0 z-10">
      {/* Sidebar Header */}
      <div className="p-3.5 border-b border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-3.5 h-3.5 text-[#86868b]" />
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#86868b]">
            Pages ({pages.length})
          </h2>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => fileInputRef.current?.click()}
            title="Upload More Images"
            className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-white transition-colors"
          >
            <ImagePlus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => addPage('A4', 'portrait')}
            title="Add Blank Page"
            className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-white transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/jpg"
          multiple
          className="hidden"
          onChange={handleFileInputChange}
        />
      </div>

      {/* Pages Thumbnail List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {pages.map((page, idx) => {
          const isActive = idx === activePageIndex;
          const dims = getPageDimensions(page.pageSize, page.orientation, page.customWidth, page.customHeight);
          const aspectRatio = dims.width / dims.height;

          return (
            <div
              key={page.id}
              onClick={() => setActivePageIndex(idx)}
              className={`group relative rounded-xl p-2.5 transition-all cursor-pointer border ${
                isActive
                  ? 'bg-[#0071e3]/5 dark:bg-[#0071e3]/10 border-[#0071e3] shadow-xs'
                  : 'bg-neutral-50/80 dark:bg-neutral-800/40 border-neutral-200/80 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
              }`}
            >
              {/* Header inside card: Page title & index */}
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] flex items-center gap-1.5">
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      isActive
                        ? 'bg-[#0071e3] text-white'
                        : 'bg-neutral-200 dark:bg-neutral-700 text-[#86868b]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  {page.title || `Page ${idx + 1}`}
                </span>

                <span className="text-[10px] text-[#86868b] font-medium">
                  {page.pageSize}
                </span>
              </div>

              {/* Live Miniature Page Preview Thumbnail */}
              <div
                className="relative w-full overflow-hidden rounded-md border border-neutral-200 dark:border-neutral-700 bg-white shadow-2xs mx-auto flex items-center justify-center"
                style={{
                  aspectRatio: `${aspectRatio}`,
                  maxHeight: '130px',
                  backgroundColor: page.backgroundColor || '#ffffff',
                }}
              >
                {/* Render Miniature Images */}
                {page.images.map((img) => {
                  const leftPct = (img.x / dims.width) * 100;
                  const topPct = (img.y / dims.height) * 100;
                  const widthPct = (img.width / dims.width) * 100;
                  const heightPct = (img.height / dims.height) * 100;

                  return (
                    <div
                      key={img.id}
                      className="absolute overflow-hidden rounded-2xs"
                      style={{
                        left: `${leftPct}%`,
                        top: `${topPct}%`,
                        width: `${widthPct}%`,
                        height: `${heightPct}%`,
                        transform: `rotate(${img.rotation}deg)`,
                        opacity: img.opacity,
                      }}
                    >
                      <img
                        src={img.originalSrc || img.src}
                        alt="thumbnail item"
                        className="w-full h-full object-fill pointer-events-none"
                      />
                    </div>
                  );
                })}

                {page.images.length === 0 && (
                  <span className="text-[10px] text-neutral-300 dark:text-neutral-600">Blank</span>
                )}
              </div>

              {/* Bottom Quick Controls on Page Hover/Active */}
              <div className="mt-2 flex items-center justify-between text-[#86868b]">
                <span className="text-[10px] text-[#86868b] font-medium">
                  {page.images.length} {page.images.length === 1 ? 'image' : 'images'}
                </span>

                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  {idx > 0 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        reorderPages(idx, idx - 1);
                      }}
                      title="Move Up"
                      className="p-1 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded text-[#1d1d1f] dark:text-[#f5f5f7]"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {idx < pages.length - 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        reorderPages(idx, idx + 1);
                      }}
                      title="Move Down"
                      className="p-1 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded text-[#1d1d1f] dark:text-[#f5f5f7]"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      duplicatePage(idx);
                    }}
                    title="Duplicate Page"
                    className="p-1 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded text-[#1d1d1f] dark:text-[#f5f5f7]"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deletePage(idx);
                    }}
                    title="Delete Page"
                    className="p-1 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded text-rose-600 dark:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Add Page Big Button */}
        <button
          onClick={() => addPage('A4', 'portrait')}
          className="w-full py-2.5 px-3 border border-dashed border-neutral-300 dark:border-neutral-700 hover:border-[#0071e3] dark:hover:border-[#0071e3] hover:bg-[#0071e3]/5 dark:hover:bg-[#0071e3]/10 text-[#86868b] hover:text-[#0071e3] dark:hover:text-[#2997ff] rounded-xl flex items-center justify-center gap-1.5 text-xs font-medium transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Page
        </button>
      </div>
    </aside>
  );
};
