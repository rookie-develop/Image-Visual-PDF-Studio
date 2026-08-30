import React from 'react';
import {
  Check,
  Compass,
  FileText,
  Layout,
  Maximize2,
} from 'lucide-react';
import { useEditor } from '../../context/EditorContext';
import { BottomSheetWrapper } from './BottomSheetWrapper';
import {
  MarginPreset,
  MARGIN_PRESETS,
  PageOrientation,
  PageSizePreset,
  PAGE_SIZES,
} from '../../types';

interface MobilePageSetupSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobilePageSetupSheet: React.FC<MobilePageSetupSheetProps> = ({ isOpen, onClose }) => {
  const {
    activePage,
    activePageIndex,
    updatePageSettings,
  } = useEditor();

  if (!activePage) return null;

  return (
    <BottomSheetWrapper
      isOpen={isOpen}
      onClose={onClose}
      title="Page Setup"
      subtitle="Paper size, margins, and orientation"
    >
      {/* Page Size Selection */}
      <div className="space-y-2">
        <label className="text-[10px] font-bold uppercase tracking-wider text-[#86868b] block">
          Paper Size
        </label>
        <div className="grid grid-cols-3 gap-2">
          {(['A4', 'Letter', 'A5', 'A3', 'Legal'] as PageSizePreset[]).map((size) => {
            const isSelected = activePage.pageSize === size;
            return (
              <button
                key={size}
                onClick={() => updatePageSettings(activePageIndex, { pageSize: size })}
                className={`py-2.5 px-2 rounded-xl border text-center font-medium transition-all ${
                  isSelected
                    ? 'border-[#0071e3] bg-[#0071e3]/10 text-[#0071e3] dark:text-[#2997ff] font-bold shadow-2xs'
                    : 'border-neutral-200/80 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-[#1d1d1f] dark:text-[#f5f5f7]'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* Orientation */}
      <div className="space-y-2">
        <label className="text-[10px] font-bold uppercase tracking-wider text-[#86868b] block">
          Orientation
        </label>
        <div className="grid grid-cols-2 gap-2">
          {(['portrait', 'landscape'] as PageOrientation[]).map((orient) => {
            const isSelected = activePage.orientation === orient;
            return (
              <button
                key={orient}
                onClick={() => updatePageSettings(activePageIndex, { orientation: orient })}
                className={`py-2.5 px-3 rounded-xl border text-center font-medium capitalize transition-all ${
                  isSelected
                    ? 'border-[#0071e3] bg-[#0071e3]/10 text-[#0071e3] dark:text-[#2997ff] font-bold shadow-2xs'
                    : 'border-neutral-200/80 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-[#1d1d1f] dark:text-[#f5f5f7]'
                }`}
              >
                {orient}
              </button>
            );
          })}
        </div>
      </div>

      {/* Margins */}
      <div className="space-y-2">
        <label className="text-[10px] font-bold uppercase tracking-wider text-[#86868b] block">
          Printable Margins
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          {(['none', 'small', 'normal', 'large'] as MarginPreset[]).map((mPreset) => {
            const isSelected = activePage.margins.preset === mPreset;
            return (
              <button
                key={mPreset}
                onClick={() => {
                  const pValues = MARGIN_PRESETS[mPreset as keyof typeof MARGIN_PRESETS];
                  updatePageSettings(activePageIndex, {
                    margins: {
                      ...pValues,
                      preset: mPreset,
                    },
                  });
                }}
                className={`py-2 px-1 rounded-xl border text-center font-medium capitalize text-xs transition-all ${
                  isSelected
                    ? 'border-[#0071e3] bg-[#0071e3]/10 text-[#0071e3] dark:text-[#2997ff] font-bold shadow-2xs'
                    : 'border-neutral-200/80 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-[#1d1d1f] dark:text-[#f5f5f7]'
                }`}
              >
                {mPreset}
              </button>
            );
          })}
        </div>
      </div>

      {/* Margin Guides Toggle */}
      <div className="flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-neutral-800">
        <div>
          <span className="font-semibold text-xs text-[#1d1d1f] dark:text-[#f5f5f7] block">
            Show Margin Guides
          </span>
          <span className="text-[10px] text-[#86868b]">
            Dashed outline for printable boundary
          </span>
        </div>
        <input
          type="checkbox"
          checked={activePage.showMarginGuides}
          onChange={(e) => updatePageSettings(activePageIndex, { showMarginGuides: e.target.checked })}
          className="w-5 h-5 accent-[#0071e3] rounded cursor-pointer"
        />
      </div>
    </BottomSheetWrapper>
  );
};
