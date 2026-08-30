import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  FileCheck2,
  FileText,
  Image as ImageIcon,
  Lock,
  Plus,
  ShieldCheck,
  Sparkles,
  Upload,
  Zap,
} from 'lucide-react';
import { useEditor } from '../../context/EditorContext';
import { HeroProductMockup } from './HeroProductMockup';

interface LandingHeroProps {
  onOpenEditor: () => void;
  onOpenSample: () => void;
  onFilesSelected: (files: File[]) => void;
}

export const LandingHero: React.FC<LandingHeroProps> = ({
  onOpenEditor,
  onOpenSample,
  onFilesSelected,
}) => {
  const { addToast } = useEditor();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isLoadingSample, setIsLoadingSample] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files as FileList).filter((f) =>
        f.type.startsWith('image/')
      );
      if (files.length > 0) {
        onFilesSelected(files);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files as FileList);
      onFilesSelected(files);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSampleClick = async () => {
    setIsLoadingSample(true);
    try {
      await onOpenSample();
    } finally {
      setIsLoadingSample(false);
    }
  };

  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    if (el) {
      const yOffset = -80;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <section
      className="relative pt-28 pb-20 px-4 sm:px-6 overflow-hidden"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Hidden File Input for Direct Upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/jpg"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="max-w-5xl mx-auto flex flex-col items-center text-center space-y-8">
        {/* Apple-style Top Pill Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#1c1c20] border border-black/[0.08] dark:border-white/[0.1] shadow-xs text-xs font-medium text-[#1d1d1f] dark:text-[#f5f5f7] animate-in fade-in slide-in-from-bottom-2 duration-300">
          <span className="flex h-2 w-2 rounded-full bg-[#0071e3] dark:bg-[#2997ff]" />
          <span>True Millimeter Canvas • Zero Server Uploads</span>
        </div>

        {/* Hero Main Headline */}
        <div className="space-y-4 max-w-3xl">
          <h1 className="text-4xl sm:text-6xl md:text-[64px] font-extrabold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7] leading-[1.08]">
            Turn Images Into <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0071e3] to-indigo-600 dark:from-[#2997ff] dark:to-indigo-400">
              Perfect PDFs.
            </span>
          </h1>
          <p className="text-base sm:text-lg text-[#6e6e73] dark:text-[#a1a1a6] max-w-2xl mx-auto font-normal leading-relaxed">
            Arrange, resize, crop, and align your images on a real PDF page — then export in one click.
          </p>
        </div>

        {/* Action Buttons & Drop Zone */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          {/* Primary CTA: Create / Choose Images */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full sm:w-auto px-7 py-3.5 bg-[#0071e3] hover:bg-[#0077ed] text-white rounded-2xl font-semibold text-sm shadow-md hover:shadow-lg active:scale-98 transition-all flex items-center justify-center gap-2 group"
          >
            <Upload className="w-4 h-4 transition-transform group-hover:-translate-y-0.5" />
            <span>Choose Images to Start</span>
            <ArrowRight className="w-4 h-4 opacity-80 group-hover:translate-x-0.5 transition-transform" />
          </button>

          {/* Secondary CTA: Blank Canvas Editor */}
          <button
            onClick={onOpenEditor}
            className="w-full sm:w-auto px-5 py-3.5 bg-white dark:bg-[#1c1c20] hover:bg-neutral-100 dark:hover:bg-[#25252b] text-[#1d1d1f] dark:text-[#f5f5f7] border border-black/[0.08] dark:border-white/[0.1] rounded-2xl font-semibold text-sm shadow-2xs active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4 text-[#0071e3] dark:text-[#2997ff]" />
            <span>Open Blank Canvas</span>
          </button>

          {/* Try with Sample */}
          <button
            onClick={handleSampleClick}
            disabled={isLoadingSample}
            className="w-full sm:w-auto px-5 py-3.5 bg-neutral-100 dark:bg-neutral-800/80 hover:bg-neutral-200/80 dark:hover:bg-neutral-800 text-[#1d1d1f] dark:text-[#f5f5f7] rounded-2xl font-medium text-sm active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>{isLoadingSample ? 'Loading…' : 'Try Sample'}</span>
          </button>
        </div>

        {/* Drag & Drop Visual Area Bar */}
        <div
          onClick={() => fileInputRef.current?.click()}
          className={`w-full max-w-xl p-4 rounded-2xl border-2 border-dashed transition-all cursor-pointer flex items-center justify-center gap-3 text-xs ${
            isDragOver
              ? 'border-[#0071e3] bg-[#0071e3]/10 scale-[1.02]'
              : 'border-neutral-300 dark:border-neutral-700/80 bg-white/60 dark:bg-[#18181b]/60 hover:border-[#0071e3]/60'
          }`}
        >
          <ImageIcon className="w-4 h-4 text-[#0071e3] dark:text-[#2997ff]" />
          <span className="font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
            Or drag & drop JPG, PNG, WEBP files anywhere
          </span>
          <span className="text-[#86868b] hidden sm:inline">• Paste with ⌘V</span>
        </div>

        {/* Trust Microcopy (#18) */}
        <div className="flex flex-wrap items-center justify-center gap-y-2 gap-x-6 text-xs text-[#86868b] pt-1">
          <div className="flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-emerald-500" />
            <span>No sign-up required</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-emerald-500" />
            <span>Your files stay on your device</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>100% Client-Side & Private</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-emerald-500" />
            <span>Free to use</span>
          </div>
        </div>

        {/* Interactive Product Preview (#15, #16) */}
        <div className="w-full pt-6 sm:pt-10">
          <HeroProductMockup />
        </div>
      </div>
    </section>
  );
};
