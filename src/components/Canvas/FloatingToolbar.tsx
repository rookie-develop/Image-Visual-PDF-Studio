import React, { useState } from 'react';
import {
  AlignCenter,
  AlignHorizontalDistributeCenter,
  AlignVerticalDistributeCenter,
  Copy,
  Crop,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  RotateCcw,
  RotateCw,
  Trash2,
} from 'lucide-react';
import { PageImage, PdfPage } from '../../types';
import { useEditor } from '../../context/EditorContext';
import { getPageDimensions } from '../../lib/units';

interface FloatingToolbarProps {
  image: PageImage;
  page: PdfPage;
  scaleMmToPx: number;
}

export const FloatingToolbar: React.FC<FloatingToolbarProps> = ({ image, page, scaleMmToPx }) => {
  const {
    alignImage,
    fitImage,
    updateImage,
    startCropping,
    duplicateImage,
    deleteImage,
    bringToFront,
    sendToBack,
    bringForward,
    sendBackward,
  } = useEditor();

  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const pageDims = getPageDimensions(page.pageSize, page.orientation, page.customWidth, page.customHeight);
  const pageWidthPx = pageDims.width * scaleMmToPx;

  // Position calculations
  const imgLeftPx = image.x * scaleMmToPx;
  const imgTopPx = image.y * scaleMmToPx;
  const imgWidthPx = image.width * scaleMmToPx;
  const imgHeightPx = image.height * scaleMmToPx;

  // If image is near the top edge (< 52px), flip toolbar below image
  const isNearTop = imgTopPx < 52;
  const topPx = isNearTop ? imgTopPx + imgHeightPx + 14 : imgTopPx - 46;

  // Clamp horizontal position so toolbar (width approx 340px) stays within page
  const centerXPx = imgLeftPx + imgWidthPx / 2;
  const clampedLeftPx = pageWidthPx > 360 ? Math.max(170, Math.min(pageWidthPx - 170, centerXPx)) : pageWidthPx / 2;

  const handleRotate90 = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextRot = (image.rotation + 90) % 360;
    updateImage(image.id, { rotation: nextRot });
  };

  return (
    <div
      className="absolute z-40 flex flex-col items-center pointer-events-auto select-none"
      style={{
        left: `${clampedLeftPx}px`,
        top: `${topPx}px`,
        transform: 'translateX(-50%)',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center gap-0.5 p-1 bg-white/95 dark:bg-[#1c1c1e]/95 backdrop-blur-xl rounded-xl border border-neutral-200/80 dark:border-neutral-800 shadow-xl text-[#1d1d1f] dark:text-[#f5f5f7] ring-1 ring-black/5 animate-in fade-in zoom-in-95 duration-150">
        {/* Center on Page */}
        <button
          onClick={() => alignImage(image.id, 'center-page')}
          title="Center on Page"
          className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-[#1d1d1f] dark:text-[#f5f5f7] transition-colors"
        >
          <AlignCenter className="w-3.5 h-3.5" />
        </button>

        {/* Center Horizontally */}
        <button
          onClick={() => alignImage(image.id, 'center-h')}
          title="Center Horizontally"
          className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-[#1d1d1f] dark:text-[#f5f5f7] transition-colors"
        >
          <AlignHorizontalDistributeCenter className="w-3.5 h-3.5" />
        </button>

        {/* Center Vertically */}
        <button
          onClick={() => alignImage(image.id, 'middle-v')}
          title="Center Vertically"
          className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-[#1d1d1f] dark:text-[#f5f5f7] transition-colors"
        >
          <AlignVerticalDistributeCenter className="w-3.5 h-3.5" />
        </button>

        <div className="w-[1px] h-3.5 bg-neutral-200 dark:bg-neutral-800 mx-0.5" />

        {/* Fit to Margins */}
        <button
          onClick={() => fitImage(image.id, 'fit-page')}
          title="Fit inside Page Margins"
          className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-[#1d1d1f] dark:text-[#f5f5f7] transition-colors"
        >
          <Minimize2 className="w-3.5 h-3.5" />
        </button>

        {/* Fill Page */}
        <button
          onClick={() => fitImage(image.id, 'fill-page')}
          title="Fill Entire Page"
          className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-[#1d1d1f] dark:text-[#f5f5f7] transition-colors"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>

        <div className="w-[1px] h-3.5 bg-neutral-200 dark:bg-neutral-800 mx-0.5" />

        {/* Rotate 90 CW */}
        <button
          onClick={handleRotate90}
          title="Rotate 90° Clockwise"
          className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-[#1d1d1f] dark:text-[#f5f5f7] transition-colors"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>

        {/* Crop */}
        <button
          onClick={() => startCropping(image.id)}
          title="Crop Image (Double click image)"
          className="p-1.5 hover:bg-[#0071e3]/10 text-[#0071e3] dark:text-[#2997ff] rounded-lg transition-colors"
        >
          <Crop className="w-3.5 h-3.5" />
        </button>

        <div className="w-[1px] h-3.5 bg-neutral-200 dark:bg-neutral-800 mx-0.5" />

        {/* Duplicate */}
        <button
          onClick={() => duplicateImage(image.id)}
          title="Duplicate (⌘D)"
          className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-[#1d1d1f] dark:text-[#f5f5f7] transition-colors"
        >
          <Copy className="w-3.5 h-3.5" />
        </button>

        {/* Delete */}
        <button
          onClick={() => deleteImage(image.id)}
          title="Delete (Backspace / Del)"
          className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-lg transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>

        {/* More Actions Menu */}
        <div className="relative">
          <button
            onClick={() => setShowMoreMenu((prev) => !prev)}
            title="Layer & Alignment Options"
            className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-white transition-colors"
          >
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>

          {showMoreMenu && (
            <div
              className="absolute right-0 top-full mt-1.5 w-44 bg-white dark:bg-[#1c1c1e] border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-xl py-1 text-xs z-50 animate-in fade-in slide-in-from-top-1 duration-100"
              onMouseLeave={() => setShowMoreMenu(false)}
            >
              <div className="px-2.5 py-1 font-semibold text-[10px] uppercase tracking-wider text-[#86868b]">
                Layer Ordering
              </div>
              <button
                onClick={() => {
                  bringToFront(image.id);
                  setShowMoreMenu(false);
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-[#1d1d1f] dark:text-[#f5f5f7]"
              >
                Bring to Front
              </button>
              <button
                onClick={() => {
                  bringForward(image.id);
                  setShowMoreMenu(false);
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-[#1d1d1f] dark:text-[#f5f5f7]"
              >
                Bring Forward
              </button>
              <button
                onClick={() => {
                  sendBackward(image.id);
                  setShowMoreMenu(false);
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-[#1d1d1f] dark:text-[#f5f5f7]"
              >
                Send Backward
              </button>
              <button
                onClick={() => {
                  sendToBack(image.id);
                  setShowMoreMenu(false);
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-[#1d1d1f] dark:text-[#f5f5f7]"
              >
                Send to Back
              </button>

              {image.crop && (
                <>
                  <div className="my-1 border-t border-neutral-100 dark:border-neutral-800" />
                  <button
                    onClick={() => {
                      const originalRatio = image.naturalWidth / image.naturalHeight;
                      const newHeight = image.width / originalRatio;
                      updateImage(image.id, {
                        crop: undefined,
                        aspectRatio: originalRatio,
                        height: Math.round(newHeight * 10) / 10,
                      });
                      setShowMoreMenu(false);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 dark:text-rose-400 flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Image Crop
                  </button>
                </>
              )}

              <div className="my-1 border-t border-neutral-100 dark:border-neutral-800" />

              <div className="px-2.5 py-1 font-semibold text-[10px] uppercase tracking-wider text-[#86868b]">
                Quick Align
              </div>
              <div className="grid grid-cols-3 gap-1 px-2 py-1">
                <button
                  onClick={() => {
                    alignImage(image.id, 'left');
                    setShowMoreMenu(false);
                  }}
                  className="py-1 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded text-center text-[11px] text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  Left
                </button>
                <button
                  onClick={() => {
                    alignImage(image.id, 'center-h');
                    setShowMoreMenu(false);
                  }}
                  className="py-1 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded text-center text-[11px] text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  Center
                </button>
                <button
                  onClick={() => {
                    alignImage(image.id, 'right');
                    setShowMoreMenu(false);
                  }}
                  className="py-1 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded text-center text-[11px] text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  Right
                </button>
                <button
                  onClick={() => {
                    alignImage(image.id, 'top');
                    setShowMoreMenu(false);
                  }}
                  className="py-1 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded text-center text-[11px] text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  Top
                </button>
                <button
                  onClick={() => {
                    alignImage(image.id, 'middle-v');
                    setShowMoreMenu(false);
                  }}
                  className="py-1 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded text-center text-[11px] text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  Middle
                </button>
                <button
                  onClick={() => {
                    alignImage(image.id, 'bottom');
                    setShowMoreMenu(false);
                  }}
                  className="py-1 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded text-center text-[11px] text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  Bottom
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
