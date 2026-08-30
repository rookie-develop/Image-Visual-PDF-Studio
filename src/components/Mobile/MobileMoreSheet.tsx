import React from 'react';
import {
  FileCode,
  Info,
  Laptop,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react';
import { useEditor } from '../../context/EditorContext';
import { BottomSheetWrapper } from './BottomSheetWrapper';
import { ThemeMode, UnitType } from '../../types';

interface MobileMoreSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileMoreSheet: React.FC<MobileMoreSheetProps> = ({ isOpen, onClose }) => {
  const {
    units,
    setUnits,
    snappingEnabled,
    toggleSnapping,
    theme,
    setTheme,
    requestClearDocument,
    addToast,
  } = useEditor();

  return (
    <BottomSheetWrapper
      isOpen={isOpen}
      onClose={onClose}
      title="Editor Settings & Tools"
      subtitle="Theme, units, and canvas preferences"
    >
      {/* Theme Selection */}
      <div className="space-y-2">
        <label className="text-[10px] font-bold uppercase tracking-wider text-[#86868b] block">
          Appearance Theme
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'light', label: 'Light', icon: Sun },
            { id: 'dark', label: 'Dark', icon: Moon },
            { id: 'system', label: 'System', icon: Laptop },
          ].map((t) => {
            const isSelected = theme === t.id;
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => {
                  setTheme(t.id as ThemeMode);
                  addToast({
                    title: `Theme: ${t.label}`,
                    description: `Applied ${t.label} appearance.`,
                    type: 'info',
                    duration: 1800,
                  });
                }}
                className={`py-2.5 px-2 rounded-xl border flex flex-col items-center justify-center gap-1.5 font-medium transition-all ${
                  isSelected
                    ? 'border-[#0071e3] bg-[#0071e3]/10 text-[#0071e3] dark:text-[#2997ff] font-bold shadow-2xs'
                    : 'border-neutral-200/80 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-[#1d1d1f] dark:text-[#f5f5f7]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-xs">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Measurement Units */}
      <div className="space-y-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
        <label className="text-[10px] font-bold uppercase tracking-wider text-[#86868b] block">
          Measurement Units
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'mm', label: 'Millimeters (mm)' },
            { id: 'in', label: 'Inches (in)' },
            { id: 'pt', label: 'Points (pt)' },
          ].map((u) => {
            const isSelected = units === u.id;
            return (
              <button
                key={u.id}
                onClick={() => setUnits(u.id as UnitType)}
                className={`py-2.5 px-2 rounded-xl border text-center font-medium transition-all ${
                  isSelected
                    ? 'border-[#0071e3] bg-[#0071e3]/10 text-[#0071e3] dark:text-[#2997ff] font-bold shadow-2xs'
                    : 'border-neutral-200/80 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-[#1d1d1f] dark:text-[#f5f5f7]'
                }`}
              >
                {u.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Smart Alignment Guides */}
      <div className="flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-neutral-800">
        <div>
          <span className="font-semibold text-xs text-[#1d1d1f] dark:text-[#f5f5f7] block">
            Smart Alignment Guides
          </span>
          <span className="text-[10px] text-[#86868b]">
            Magnetic snapping to edges and centers
          </span>
        </div>
        <input
          type="checkbox"
          checked={snappingEnabled}
          onChange={toggleSnapping}
          className="w-5 h-5 accent-[#0071e3] rounded cursor-pointer"
        />
      </div>

      {/* Clear Document Action */}
      <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800">
        <button
          onClick={() => {
            onClose();
            requestClearDocument();
          }}
          className="w-full py-2.5 px-3 rounded-xl border border-rose-200 dark:border-rose-900/40 bg-rose-50/50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 font-semibold text-xs flex items-center justify-center gap-2 hover:bg-rose-100 dark:hover:bg-rose-900/30 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          Clear All Images & Pages
        </button>
      </div>

      {/* App Info summary */}
      <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800">
        <div className="p-3 bg-neutral-50 dark:bg-neutral-800/60 rounded-xl border border-neutral-200/60 dark:border-neutral-700/60 text-[11px] text-[#86868b] space-y-1">
          <p className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
            Image to PDF Visual Editor
          </p>
          <p>
            Professional high-fidelity PDF composer with physical millimeter coordinate precision and lossless output.
          </p>
        </div>
      </div>
    </BottomSheetWrapper>
  );
};
