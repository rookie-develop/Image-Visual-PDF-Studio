import React from 'react';
import {
  AlignCenter,
  AlignEndHorizontal,
  AlignHorizontalDistributeCenter,
  AlignHorizontalJustifyCenter,
  AlignHorizontalJustifyEnd,
  AlignHorizontalJustifyStart,
  AlignHorizontalSpaceAround,
  AlignJustify,
  AlignStartHorizontal,
  AlignVerticalDistributeCenter,
  AlignVerticalJustifyCenter,
  BringToFront,
  SendToBack,
} from 'lucide-react';
import { useEditor } from '../../context/EditorContext';
import { BottomSheetWrapper } from './BottomSheetWrapper';

interface MobileAlignSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileAlignSheet: React.FC<MobileAlignSheetProps> = ({ isOpen, onClose }) => {
  const {
    selectedImage,
    alignImage,
    bringToFront,
    sendToBack,
  } = useEditor();

  if (!selectedImage) return null;

  return (
    <BottomSheetWrapper
      isOpen={isOpen}
      onClose={onClose}
      title="Alignment & Layering"
      subtitle={`Positioning "${selectedImage.name}"`}
    >
      {/* Horizontal Alignment */}
      <div className="space-y-2">
        <label className="text-[10px] font-bold uppercase tracking-wider text-[#86868b] block">
          Horizontal Alignment
        </label>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => alignImage(selectedImage.id, 'left')}
            className="flex flex-col items-center justify-center min-h-[50px] p-2 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-xl font-medium active:scale-95 transition-all text-[#1d1d1f] dark:text-[#f5f5f7]"
          >
            <span className="text-xs font-semibold">Left</span>
            <span className="text-[9px] text-[#86868b]">Snap to margin</span>
          </button>

          <button
            onClick={() => alignImage(selectedImage.id, 'center-h')}
            className="flex flex-col items-center justify-center min-h-[50px] p-2 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-xl font-medium active:scale-95 transition-all text-[#1d1d1f] dark:text-[#f5f5f7]"
          >
            <span className="text-xs font-semibold">Center X</span>
            <span className="text-[9px] text-[#86868b]">Middle axis</span>
          </button>

          <button
            onClick={() => alignImage(selectedImage.id, 'right')}
            className="flex flex-col items-center justify-center min-h-[50px] p-2 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-xl font-medium active:scale-95 transition-all text-[#1d1d1f] dark:text-[#f5f5f7]"
          >
            <span className="text-xs font-semibold">Right</span>
            <span className="text-[9px] text-[#86868b]">Snap to margin</span>
          </button>
        </div>
      </div>

      {/* Vertical Alignment */}
      <div className="space-y-2">
        <label className="text-[10px] font-bold uppercase tracking-wider text-[#86868b] block">
          Vertical Alignment
        </label>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => alignImage(selectedImage.id, 'top')}
            className="flex flex-col items-center justify-center min-h-[50px] p-2 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-xl font-medium active:scale-95 transition-all text-[#1d1d1f] dark:text-[#f5f5f7]"
          >
            <span className="text-xs font-semibold">Top</span>
            <span className="text-[9px] text-[#86868b]">Snap to margin</span>
          </button>

          <button
            onClick={() => alignImage(selectedImage.id, 'middle-v')}
            className="flex flex-col items-center justify-center min-h-[50px] p-2 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-xl font-medium active:scale-95 transition-all text-[#1d1d1f] dark:text-[#f5f5f7]"
          >
            <span className="text-xs font-semibold">Middle Y</span>
            <span className="text-[9px] text-[#86868b]">Center axis</span>
          </button>

          <button
            onClick={() => alignImage(selectedImage.id, 'bottom')}
            className="flex flex-col items-center justify-center min-h-[50px] p-2 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-xl font-medium active:scale-95 transition-all text-[#1d1d1f] dark:text-[#f5f5f7]"
          >
            <span className="text-xs font-semibold">Bottom</span>
            <span className="text-[9px] text-[#86868b]">Snap to margin</span>
          </button>
        </div>
      </div>

      {/* Dead Center Shortcut */}
      <button
        onClick={() => alignImage(selectedImage.id, 'center-page')}
        className="w-full py-3 bg-[#0071e3]/10 dark:bg-[#0071e3]/20 hover:bg-[#0071e3]/20 text-[#0071e3] dark:text-[#2997ff] rounded-xl font-semibold text-center active:scale-98 transition-all flex items-center justify-center gap-2"
      >
        <AlignHorizontalDistributeCenter className="w-4 h-4" />
        Center Both (Dead Center on Page)
      </button>

      {/* Layer Stacking */}
      <div className="space-y-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
        <label className="text-[10px] font-bold uppercase tracking-wider text-[#86868b] block">
          Layer Stacking Order
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => bringToFront(selectedImage.id)}
            className="py-2.5 px-3 bg-neutral-100 dark:bg-neutral-800 rounded-xl font-medium text-center text-[#1d1d1f] dark:text-[#f5f5f7] active:scale-98"
          >
            Bring to Front
          </button>
          <button
            onClick={() => sendToBack(selectedImage.id)}
            className="py-2.5 px-3 bg-neutral-100 dark:bg-neutral-800 rounded-xl font-medium text-center text-[#1d1d1f] dark:text-[#f5f5f7] active:scale-98"
          >
            Send to Back
          </button>
        </div>
      </div>
    </BottomSheetWrapper>
  );
};
