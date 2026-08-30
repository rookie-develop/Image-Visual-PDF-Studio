import React from 'react';
import {
  Columns,
  Maximize,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useEditor } from '../../context/EditorContext';
import { BottomSheetWrapper } from './BottomSheetWrapper';
import { convertFromMm, convertToMm, formatUnitValue } from '../../lib/units';

interface MobileSizeSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileSizeSheet: React.FC<MobileSizeSheetProps> = ({ isOpen, onClose }) => {
  const {
    selectedImage,
    fitImage,
    updateImage,
    units,
  } = useEditor();

  if (!selectedImage) return null;

  const currentW = convertFromMm(selectedImage.width, units);
  const currentH = convertFromMm(selectedImage.height, units);
  const ratio = selectedImage.aspectRatio || selectedImage.width / selectedImage.height;

  const handleStepWidth = (delta: number) => {
    const newW = Math.max(5, currentW + delta);
    const newH = newW / ratio;
    updateImage(selectedImage.id, {
      width: convertToMm(newW, units),
      height: convertToMm(newH, units),
    }, true);
  };

  const handleStepHeight = (delta: number) => {
    const newH = Math.max(5, currentH + delta);
    const newW = newH * ratio;
    updateImage(selectedImage.id, {
      width: convertToMm(newW, units),
      height: convertToMm(newH, units),
    }, true);
  };

  const stepVal = units === 'in' ? 0.25 : units === 'pt' ? 10 : 5;

  return (
    <BottomSheetWrapper
      isOpen={isOpen}
      onClose={onClose}
      title="Image Size & Presets"
      subtitle={`Dimensions in ${units.toUpperCase()}`}
    >
      {/* Sizing Presets */}
      <div className="space-y-2">
        <label className="text-[10px] font-bold uppercase tracking-wider text-[#86868b] block">
          Quick Sizing Presets
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => fitImage(selectedImage.id, 'fit-page')}
            className="flex items-center justify-center gap-2 p-3 bg-neutral-100 dark:bg-neutral-800 rounded-xl font-medium text-[#1d1d1f] dark:text-[#f5f5f7] active:scale-98 transition-all"
          >
            <Minimize2 className="w-4 h-4 text-[#0071e3]" />
            <span>Fit Margins</span>
          </button>

          <button
            onClick={() => fitImage(selectedImage.id, 'fill-page')}
            className="flex items-center justify-center gap-2 p-3 bg-neutral-100 dark:bg-neutral-800 rounded-xl font-medium text-[#1d1d1f] dark:text-[#f5f5f7] active:scale-98 transition-all"
          >
            <Maximize2 className="w-4 h-4 text-[#0071e3]" />
            <span>Fill Page</span>
          </button>

          <button
            onClick={() => fitImage(selectedImage.id, 'fit-width')}
            className="flex items-center justify-center gap-2 p-3 bg-neutral-100 dark:bg-neutral-800 rounded-xl font-medium text-[#1d1d1f] dark:text-[#f5f5f7] active:scale-98 transition-all"
          >
            <Columns className="w-4 h-4 text-[#0071e3]" />
            <span>Fit Width</span>
          </button>

          <button
            onClick={() => fitImage(selectedImage.id, 'original')}
            className="flex items-center justify-center gap-2 p-3 bg-neutral-100 dark:bg-neutral-800 rounded-xl font-medium text-[#1d1d1f] dark:text-[#f5f5f7] active:scale-98 transition-all"
          >
            <RotateCcw className="w-4 h-4 text-[#0071e3]" />
            <span>Original Size</span>
          </button>
        </div>
      </div>

      {/* Manual Dimensions with Steppers */}
      <div className="space-y-3 pt-2 border-t border-neutral-100 dark:border-neutral-800">
        <label className="text-[10px] font-bold uppercase tracking-wider text-[#86868b] block">
          Manual Fine-Tuning ({units})
        </label>

        {/* Width Control */}
        <div className="flex items-center justify-between bg-neutral-50 dark:bg-neutral-800/60 p-2.5 rounded-xl border border-neutral-200/80 dark:border-neutral-800">
          <div>
            <span className="text-[10px] font-semibold text-[#86868b] uppercase block">Width</span>
            <span className="text-sm font-bold text-[#1d1d1f] dark:text-white">
              {currentW.toFixed(1)} {units}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handleStepWidth(-stepVal)}
              className="w-9 h-9 flex items-center justify-center bg-white dark:bg-neutral-700 rounded-lg shadow-xs active:scale-95 text-[#1d1d1f] dark:text-white"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleStepWidth(stepVal)}
              className="w-9 h-9 flex items-center justify-center bg-white dark:bg-neutral-700 rounded-lg shadow-xs active:scale-95 text-[#1d1d1f] dark:text-white"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Height Control */}
        <div className="flex items-center justify-between bg-neutral-50 dark:bg-neutral-800/60 p-2.5 rounded-xl border border-neutral-200/80 dark:border-neutral-800">
          <div>
            <span className="text-[10px] font-semibold text-[#86868b] uppercase block">Height</span>
            <span className="text-sm font-bold text-[#1d1d1f] dark:text-white">
              {currentH.toFixed(1)} {units}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handleStepHeight(-stepVal)}
              className="w-9 h-9 flex items-center justify-center bg-white dark:bg-neutral-700 rounded-lg shadow-xs active:scale-95 text-[#1d1d1f] dark:text-white"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleStepHeight(stepVal)}
              className="w-9 h-9 flex items-center justify-center bg-white dark:bg-neutral-700 rounded-lg shadow-xs active:scale-95 text-[#1d1d1f] dark:text-white"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </BottomSheetWrapper>
  );
};
