import React from 'react';
import {
  FileText,
  Heart,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useEditor } from '../../context/EditorContext';

export const LandingFooter: React.FC = () => {
  const { theme, resolvedTheme } = useEditor();

  return (
    <footer className="py-12 px-4 sm:px-6 border-t border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#0e0e11] text-xs text-[#86868b]">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Brand & Privacy */}
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded-lg bg-[#1d1d1f] dark:bg-white flex items-center justify-center text-white dark:text-[#1d1d1f]">
            <FileText className="w-3.5 h-3.5" />
          </div>
          <div>
            <p className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
              Image to PDF Visual Editor
            </p>
            <p className="text-[11px] text-[#86868b] flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-500" />
              100% Client-side Processing • Zero Data Telemetry
            </p>
          </div>
        </div>

        {/* Links & Info */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-[11px]">
          <span>A4, A3, A5, Letter & Legal</span>
          <span>•</span>
          <span>Lossless 300 DPI Export</span>
          <span>•</span>
          <span>Privacy Guaranteed</span>
        </div>

        {/* Copyright */}
        <div className="text-[11px] text-[#86868b]">
          © {new Date().getFullYear()} Image to PDF. All rights reserved.
        </div>
      </div>
    </footer>
  );
};
