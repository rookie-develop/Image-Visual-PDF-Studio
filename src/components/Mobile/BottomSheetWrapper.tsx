import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface BottomSheetWrapperProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const BottomSheetWrapper: React.FC<BottomSheetWrapperProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
}) => {
  const sheetRef = useRef<HTMLDivElement>(null);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Adjust for mobile software keyboard via visualViewport
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined' || !window.visualViewport) return;

    const viewport = window.visualViewport;
    const handleResize = () => {
      if (sheetRef.current) {
        const offset = window.innerHeight - viewport.height;
        sheetRef.current.style.bottom = `${Math.max(0, offset)}px`;
      }
    };

    viewport.addEventListener('resize', handleResize);
    viewport.addEventListener('scroll', handleResize);

    return () => {
      viewport.removeEventListener('resize', handleResize);
      viewport.removeEventListener('scroll', handleResize);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end bg-black/50 select-none animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        ref={sheetRef}
        className="w-full max-h-[82vh] bg-white dark:bg-[#1c1c1e] rounded-t-3xl shadow-2xl flex flex-col overflow-hidden border-t border-neutral-200/80 dark:border-neutral-800 animate-in slide-in-from-bottom duration-200"
        style={{
          paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Pull Drag Indicator */}
        <div className="w-full flex items-center justify-center pt-2.5 pb-1">
          <div className="w-10 h-1 bg-neutral-300 dark:bg-neutral-700 rounded-full" />
        </div>

        {/* Sheet Header */}
        <div className="px-4 py-2.5 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#1d1d1f] dark:text-[#f5f5f7]">
              {title}
            </h3>
            {subtitle && (
              <p className="text-[11px] text-[#86868b]">{subtitle}</p>
            )}
          </div>

          <button
            onClick={onClose}
            className="px-3 py-1 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-lg text-xs font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] active:scale-95 transition-all"
          >
            Done
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 overflow-y-auto max-h-[70vh] space-y-4 text-xs">
          {children}
        </div>
      </div>
    </div>
  );
};
