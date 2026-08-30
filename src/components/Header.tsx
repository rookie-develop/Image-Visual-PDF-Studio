import React, { useState, useRef, useEffect } from 'react';
import {
  Check,
  ChevronDown,
  Download,
  FileCode2,
  FileText,
  HelpCircle,
  Laptop,
  Moon,
  Redo2,
  RotateCcw,
  ShieldCheck,
  Sun,
  Trash2,
  Undo2,
} from 'lucide-react';
import { useEditor } from '../context/EditorContext';
import { ThemeMode } from '../types';

export const Header: React.FC = () => {
  const {
    pages,
    canUndo,
    canRedo,
    undo,
    redo,
    theme,
    resolvedTheme,
    setTheme,
    toggleTheme,
    setIsExportModalOpen,
    setIsShortcutsModalOpen,
    requestClearDocument,
  } = useEditor();

  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const themeMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target as Node)) {
        setIsThemeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalImages = pages.reduce((acc, p) => acc + p.images.length, 0);

  return (
    <header className="h-13 border-b border-black/[0.06] dark:border-white/[0.08] bg-white/90 dark:bg-[#18181b]/90 backdrop-blur-xl px-4 flex items-center justify-between z-20 shrink-0 select-none">
      {/* Left: Brand / Title */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#1d1d1f] dark:bg-white flex items-center justify-center text-white dark:text-[#1d1d1f] shadow-xs">
            <FileText className="w-3.5 h-3.5" />
          </div>
          <div>
            <h1 className="text-xs font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7] flex items-center gap-1.5">
              Image to PDF
              <span className="text-[10px] font-medium text-[#0071e3] dark:text-[#2997ff] bg-[#0071e3]/10 dark:bg-[#0071e3]/20 px-1.5 py-0.5 rounded-full">
                Visual Editor
              </span>
            </h1>
            <p className="text-[10px] text-[#86868b] flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              100% Client-Side • Private
            </p>
          </div>
        </div>

        <div className="h-3.5 w-[1px] bg-neutral-200 dark:bg-neutral-800 mx-1 hidden sm:block" />

        {/* Undo / Redo controls */}
        <div className="flex items-center gap-0.5">
          <button
            onClick={undo}
            disabled={!canUndo}
            title="Undo (⌘Z)"
            className={`p-1.5 rounded-lg transition-all ${
              canUndo
                ? 'text-[#1d1d1f] dark:text-[#f5f5f7] hover:bg-neutral-100 dark:hover:bg-neutral-800 active:scale-95'
                : 'text-neutral-300 dark:text-neutral-700 cursor-not-allowed'
            }`}
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={redo}
            disabled={!canRedo}
            title="Redo (⌘⇧Z)"
            className={`p-1.5 rounded-lg transition-all ${
              canRedo
                ? 'text-[#1d1d1f] dark:text-[#f5f5f7] hover:bg-neutral-100 dark:hover:bg-neutral-800 active:scale-95'
                : 'text-neutral-300 dark:text-neutral-700 cursor-not-allowed'
            }`}
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Middle: Document Info / Quick Status */}
      <div className="hidden md:flex items-center gap-2 text-xs text-[#86868b]">
        <span className="font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
          {pages.length} {pages.length === 1 ? 'Page' : 'Pages'}
        </span>
        <span>•</span>
        <span>
          {totalImages} {totalImages === 1 ? 'Image' : 'Images'}
        </span>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1.5">
        {/* Clear Project */}
        {pages.length > 0 && (
          <button
            onClick={requestClearDocument}
            title="Clear all images & pages"
            className="flex items-center gap-1 px-2 py-1.5 text-[#86868b] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors text-xs font-medium"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear All</span>
          </button>
        )}

        {/* Shortcuts modal toggle */}
        <button
          onClick={() => setIsShortcutsModalOpen(true)}
          title="Keyboard Shortcuts"
          className="p-1.5 text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        {/* Theme Selector Popover */}
        <div className="relative" ref={themeMenuRef}>
          <button
            onClick={() => setIsThemeMenuOpen(!isThemeMenuOpen)}
            title={`Current Theme: ${theme.charAt(0).toUpperCase() + theme.slice(1)} (Click to change)`}
            className="p-1.5 text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors flex items-center gap-1"
          >
            {resolvedTheme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          {isThemeMenuOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-36 bg-white dark:bg-[#202024] rounded-xl shadow-xl border border-black/[0.08] dark:border-white/[0.1] py-1 z-50 text-xs animate-in fade-in zoom-in-95 duration-100">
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
                      setIsThemeMenuOpen(false);
                    }}
                    className={`w-full px-3 py-2 flex items-center justify-between text-left transition-colors ${
                      isSelected
                        ? 'text-[#0071e3] dark:text-[#2997ff] font-semibold bg-[#0071e3]/5 dark:bg-[#0071e3]/15'
                        : 'text-[#1d1d1f] dark:text-[#f5f5f7] hover:bg-neutral-100 dark:hover:bg-neutral-800'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="w-3.5 h-3.5" />
                      {t.label}
                    </span>
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Download PDF Primary CTA */}
        <button
          onClick={() => setIsExportModalOpen(true)}
          disabled={pages.length === 0 || totalImages === 0}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-medium text-xs transition-all ${
            pages.length === 0 || totalImages === 0
              ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-600 cursor-not-allowed'
              : 'bg-[#0071e3] hover:bg-[#0077ed] text-white active:scale-98 shadow-xs'
          }`}
        >
          <Download className="w-3.5 h-3.5" />
          Export PDF
        </button>
      </div>
    </header>
  );
};
