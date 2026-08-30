import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  Check,
  FileText,
  Laptop,
  Menu,
  Moon,
  Sparkles,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { useEditor } from '../../context/EditorContext';
import { ThemeMode } from '../../types';

interface LandingNavbarProps {
  onOpenEditor: () => void;
  onOpenSample: () => void;
  onUploadClick: () => void;
}

export const LandingNavbar: React.FC<LandingNavbarProps> = ({
  onOpenEditor,
  onOpenSample,
  onUploadClick,
}) => {
  const { theme, resolvedTheme, setTheme, pages } = useEditor();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const themeMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target as Node)) {
        setIsThemeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const scrollToSection = (id: string) => {
    setIsMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -80;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-200 ${
        isScrolled
          ? 'bg-white/85 dark:bg-[#0e0e11]/85 backdrop-blur-xl border-b border-black/[0.06] dark:border-white/[0.08] shadow-xs py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between">
        {/* Brand Logo */}
        <div
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex items-center gap-2.5 cursor-pointer group select-none"
        >
          <div className="w-8 h-8 rounded-xl bg-[#1d1d1f] dark:bg-white flex items-center justify-center text-white dark:text-[#1d1d1f] shadow-sm transition-transform group-hover:scale-105">
            <FileText className="w-4 h-4" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
              Image to PDF
            </span>
            <span className="hidden sm:inline-block text-[10px] font-semibold text-[#0071e3] dark:text-[#2997ff] bg-[#0071e3]/10 dark:bg-[#0071e3]/20 px-2 py-0.5 rounded-full">
              Visual Editor
            </span>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-8 text-xs font-medium text-[#6e6e73] dark:text-[#a1a1a6]">
          <button
            onClick={() => scrollToSection('features')}
            className="hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7] transition-colors"
          >
            Features
          </button>
          <button
            onClick={() => scrollToSection('how-it-works')}
            className="hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7] transition-colors"
          >
            How it works
          </button>
          <button
            onClick={() => scrollToSection('comparison')}
            className="hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7] transition-colors"
          >
            Why Visual Canvas
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          {/* Theme Dropdown */}
          <div className="relative" ref={themeMenuRef}>
            <button
              onClick={() => setIsThemeMenuOpen(!isThemeMenuOpen)}
              title={`Theme: ${theme}`}
              className="p-2 rounded-xl text-[#6e6e73] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7] hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors flex items-center justify-center"
            >
              {resolvedTheme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {isThemeMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-36 bg-white dark:bg-[#18181b] rounded-xl shadow-xl border border-black/[0.08] dark:border-white/[0.1] py-1 z-50 text-xs animate-in fade-in zoom-in-95 duration-150">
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
                          ? 'text-[#0071e3] dark:text-[#2997ff] font-semibold bg-[#0071e3]/10'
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

          {/* Primary CTA */}
          <button
            onClick={onOpenEditor}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#0071e3] hover:bg-[#0077ed] text-white rounded-xl text-xs font-semibold shadow-xs active:scale-98 transition-all"
          >
            <span>Create PDF</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-[#6e6e73] dark:text-[#a1a1a6] hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white/95 dark:bg-[#121215]/95 backdrop-blur-xl border-b border-black/[0.06] dark:border-white/[0.08] px-5 py-4 space-y-3 animate-in slide-in-from-top-2 duration-150">
          <button
            onClick={() => scrollToSection('features')}
            className="block w-full text-left py-2 text-sm font-medium text-[#1d1d1f] dark:text-[#f5f5f7]"
          >
            Features
          </button>
          <button
            onClick={() => scrollToSection('how-it-works')}
            className="block w-full text-left py-2 text-sm font-medium text-[#1d1d1f] dark:text-[#f5f5f7]"
          >
            How it works
          </button>
          <button
            onClick={() => scrollToSection('comparison')}
            className="block w-full text-left py-2 text-sm font-medium text-[#1d1d1f] dark:text-[#f5f5f7]"
          >
            Why Visual Canvas
          </button>

          <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
            <span className="text-xs text-[#86868b]">Theme</span>
            <div className="flex items-center gap-1 bg-neutral-100 dark:bg-neutral-800 p-1 rounded-xl">
              {[
                { id: 'light', icon: Sun },
                { id: 'dark', icon: Moon },
                { id: 'system', icon: Laptop },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id as ThemeMode)}
                    className={`p-1.5 rounded-lg text-xs ${
                      theme === t.id
                        ? 'bg-white dark:bg-[#1f1f23] text-[#0071e3] dark:text-[#2997ff] shadow-xs font-bold'
                        : 'text-[#86868b]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                onOpenEditor();
              }}
              className="w-full py-2.5 bg-[#0071e3] text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Upload className="w-4 h-4" />
              <span>Open Visual Editor</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};
