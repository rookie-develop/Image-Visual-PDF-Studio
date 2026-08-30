import React from 'react';
import { Command, Keyboard, X } from 'lucide-react';
import { useEditor } from '../context/EditorContext';

interface ShortcutItem {
  keys: string[];
  description: string;
}

const SHORTCUTS: { category: string; items: ShortcutItem[] }[] = [
  {
    category: 'Object Selection & Manipulation',
    items: [
      { keys: ['Click'], description: 'Select image on canvas' },
      { keys: ['Double Click'], description: 'Open interactive Crop Tool' },
      { keys: ['Drag Handles'], description: 'Resize keeping aspect ratio' },
      { keys: ['Top Handle'], description: 'Rotate image (Shift for 15° snap)' },
      { keys: ['↑', '↓', '←', '→'], description: 'Nudge selected image 1 mm' },
      { keys: ['Shift', 'Arrows'], description: 'Nudge selected image 5 mm' },
      { keys: ['Delete', 'Backspace'], description: 'Delete selected image' },
    ],
  },
  {
    category: 'Clipboard & History',
    items: [
      { keys: ['⌘ / Ctrl', 'Z'], description: 'Undo last action' },
      { keys: ['⌘ / Ctrl', 'Shift', 'Z'], description: 'Redo last action' },
      { keys: ['⌘ / Ctrl', 'C'], description: 'Copy selected image' },
      { keys: ['⌘ / Ctrl', 'V'], description: 'Paste copied image or system clipboard' },
      { keys: ['⌘ / Ctrl', 'D'], description: 'Duplicate selected image' },
      { keys: ['Esc'], description: 'Deselect image or cancel crop tool' },
    ],
  },
  {
    category: 'Viewport & Zoom',
    items: [
      { keys: ['⌘ / Ctrl', 'Scroll'], description: 'Zoom canvas in or out' },
      { keys: ['Pinch'], description: 'Trackpad pinch to zoom canvas' },
    ],
  },
];

export const KeyboardShortcutsModal: React.FC = () => {
  const { isShortcutsModalOpen, setIsShortcutsModalOpen } = useEditor();

  if (!isShortcutsModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-in fade-in duration-150 select-none"
      onClick={() => setIsShortcutsModalOpen(false)}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#1c1c1e] rounded-2xl shadow-2xl border border-neutral-200/80 dark:border-neutral-800 overflow-hidden ring-1 ring-black/5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-[#1d1d1f] dark:text-[#f5f5f7] flex items-center justify-center">
              <Keyboard className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-[#1d1d1f] dark:text-[#f5f5f7]">
                Keyboard Shortcuts
              </h3>
              <p className="text-[11px] text-[#86868b]">
                Precision workflow keys for rapid editing
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsShortcutsModalOpen(false)}
            className="p-1 text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-white rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Shortcuts List */}
        <div className="p-5 space-y-4 max-h-[65vh] overflow-y-auto text-xs">
          {SHORTCUTS.map((group) => (
            <div key={group.category} className="space-y-2">
              <h4 className="text-[10px] font-semibold uppercase tracking-wider text-[#86868b]">
                {group.category}
              </h4>
              <div className="divide-y divide-neutral-100 dark:divide-neutral-800 border border-neutral-200/70 dark:border-neutral-800 rounded-xl overflow-hidden bg-neutral-50/50 dark:bg-neutral-900/30">
                {group.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 flex items-center justify-between hover:bg-neutral-50 dark:hover:bg-neutral-800/60 transition-colors"
                  >
                    <span className="text-[#1d1d1f] dark:text-[#f5f5f7] font-medium text-xs">
                      {item.description}
                    </span>
                    <div className="flex items-center gap-1">
                      {item.keys.map((k, kIdx) => (
                        <kbd
                          key={kIdx}
                          className="px-2 py-0.5 bg-white dark:bg-neutral-800 text-[#1d1d1f] dark:text-[#f5f5f7] border border-neutral-200 dark:border-neutral-700 rounded-md font-mono text-[10px] font-semibold shadow-2xs"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3 bg-neutral-50/80 dark:bg-neutral-900/50 border-t border-neutral-100 dark:border-neutral-800 text-center text-[#86868b] text-[11px]">
          Press <kbd className="px-1.5 py-0.5 bg-neutral-200 dark:bg-neutral-800 rounded text-[#1d1d1f] dark:text-[#f5f5f7] font-mono">Esc</kbd> anytime to close
        </div>
      </div>
    </div>
  );
};
