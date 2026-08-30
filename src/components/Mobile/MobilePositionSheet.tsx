import React from 'react';
import {
  AlignCenter,
  Minus,
  Move,
  Plus,
} from 'lucide-react';
import { useEditor } from '../../context/EditorContext';
import { BottomSheetWrapper } from './BottomSheetWrapper';
import { convertFromMm, convertToMm } from '../../lib/units';

interface MobilePositionSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobilePositionSheet: React.FC<MobilePositionSheetProps> = ({ isOpen, onClose }) => {
  const {
    selectedImage,
    updateImage,
    alignImage,
    units,
  } = useEditor();

  if (!selectedImage) return null;

  const currentX = convertFromMm(selectedImage.x, units);
  const currentY = convertFromMm(selectedImage.y, units);

  const stepVal = units === 'in' ? 0.25 : units === 'pt' ? 10 : 5;

  const handleStepX = (delta: number) => {
    const nextX = currentX + delta;
    updateImage(selectedImage.id, { x: convertToMm(nextX, units) }, true);
  };

  const handleStepY = (delta: number) => {
    const nextY = currentY + delta;
    updateImage(selectedImage.id, { y: convertToMm(nextY, units) }, true);
  };

  return (
    <BottomSheetWrapper
      isOpen={isOpen}
      onClose={onClose}
      title="Exact Position"
      subtitle={`Coordinates from top-left in ${units.toUpperCase()}`}
    >
      <div className="space-y-3">
        {/* X Position */}
        <div className="flex items-center justify-between bg-neutral-50 dark:bg-neutral-800/60 p-2.5 rounded-xl border border-neutral-200/80 dark:border-neutral-800">
          <div>
            <span className="text-[10px] font-semibold text-[#86868b] uppercase block">X Position (Horizontal)</span>
            <span className="text-sm font-bold text-[#1d1d1f] dark:text-white">
              {currentX.toFixed(1)} {units}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handleStepX(-stepVal)}
              className="w-9 h-9 flex items-center justify-center bg-white dark:bg-neutral-700 rounded-lg shadow-xs active:scale-95 text-[#1d1d1f] dark:text-white"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleStepX(stepVal)}
              className="w-9 h-9 flex items-center justify-center bg-white dark:bg-neutral-700 rounded-lg shadow-xs active:scale-95 text-[#1d1d1f] dark:text-white"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Y Position */}
        <div className="flex items-center justify-between bg-neutral-50 dark:bg-neutral-800/60 p-2.5 rounded-xl border border-neutral-200/80 dark:border-neutral-800">
          <div>
            <span className="text-[10px] font-semibold text-[#86868b] uppercase block">Y Position (Vertical)</span>
            <span className="text-sm font-bold text-[#1d1d1f] dark:text-white">
              {currentY.toFixed(1)} {units}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handleStepY(-stepVal)}
              className="w-9 h-9 flex items-center justify-center bg-white dark:bg-neutral-700 rounded-lg shadow-xs active:scale-95 text-[#1d1d1f] dark:text-white"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleStepY(stepVal)}
              className="w-9 h-9 flex items-center justify-center bg-white dark:bg-neutral-700 rounded-lg shadow-xs active:scale-95 text-[#1d1d1f] dark:text-white"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center on page shortcut */}
        <button
          onClick={() => alignImage(selectedImage.id, 'center-page')}
          className="w-full py-3 bg-[#0071e3]/10 dark:bg-[#0071e3]/20 text-[#0071e3] dark:text-[#2997ff] rounded-xl font-semibold text-center active:scale-98 transition-all flex items-center justify-center gap-2"
        >
          <AlignCenter className="w-4 h-4" />
          Center on Page
        </button>
      </div>
    </BottomSheetWrapper>
  );
};
