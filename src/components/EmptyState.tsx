import React, { useRef, useState, useEffect } from 'react';
import {
  FileText,
  Image as ImageIcon,
  Lock,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useEditor } from '../context/EditorContext';

export const EmptyState: React.FC = () => {
  const { addImagesFromFiles, addSampleProject, addToast } = useEditor();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isLoadingSample, setIsLoadingSample] = useState(false);

  // Global clipboard paste listener for images
  useEffect(() => {
    const handlePaste = async (e: ClipboardEvent) => {
      if (e.clipboardData && e.clipboardData.items) {
        const files: File[] = [];
        for (let i = 0; i < e.clipboardData.items.length; i++) {
          const item = e.clipboardData.items[i];
          if (item.type.indexOf('image') !== -1) {
            const file = item.getAsFile();
            if (file) files.push(file);
          }
        }
        if (files.length > 0) {
          await addImagesFromFiles(files);
          addToast({
            title: 'Image Pasted',
            description: 'Loaded directly from your clipboard.',
            type: 'success',
          });
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [addImagesFromFiles, addToast]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files as FileList).filter((f) => f.type.startsWith('image/'));
      if (files.length > 0) {
        await addImagesFromFiles(files);
      }
    }
  };

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files as FileList);
      await addImagesFromFiles(files);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleLoadSample = async () => {
    setIsLoadingSample(true);
    try {
      await addSampleProject();
    } finally {
      setIsLoadingSample(false);
    }
  };

  return (
    <div
      className="flex-1 h-full flex flex-col items-center justify-center p-6 bg-[#f5f5f7] dark:bg-[#000000] select-none overflow-y-auto"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="max-w-xl w-full flex flex-col items-center text-center space-y-6">
        {/* Apple-styled clean icon badge */}
        <div className="w-14 h-14 rounded-2xl bg-white dark:bg-[#1c1c1e] shadow-lg shadow-black/5 dark:shadow-black/30 border border-neutral-200/80 dark:border-neutral-800 flex items-center justify-center text-[#0071e3] dark:text-[#2997ff]">
          <FileText className="w-7 h-7 stroke-[1.5]" />
        </div>

        {/* Title and tagline */}
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
            Turn Images into Precision PDF Pages
          </h2>
          <p className="text-xs text-[#86868b] max-w-md mx-auto leading-relaxed">
            Position, scale, rotate, and align your images on true-to-scale PDF documents with real-time visual canvas editing.
          </p>
        </div>

        {/* Interactive Drop Zone Card */}
        <div
          onClick={() => fileInputRef.current?.click()}
          className={`w-full p-8 rounded-2xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center space-y-3.5 ${
            isDragOver
              ? 'border-[#0071e3] bg-[#0071e3]/5 dark:bg-[#0071e3]/10 scale-[1.01]'
              : 'border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1c1c1e] hover:border-neutral-400 dark:hover:border-neutral-600 shadow-xs'
          }`}
        >
          <div className="w-11 h-11 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-[#1d1d1f] dark:text-[#f5f5f7]">
            <Upload className="w-5 h-5 stroke-[1.5]" />
          </div>

          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
              Click to browse or drag & drop images
            </p>
            <p className="text-[11px] text-[#86868b]">
              Supports PNG, JPG, JPEG, and WebP. You can also press <kbd className="px-1.5 py-0.5 bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded font-mono text-[10px]">⌘V</kbd> to paste.
            </p>
          </div>

          {/* Format pills */}
          <div className="flex items-center gap-1.5 pt-1">
            {['PNG', 'JPG', 'WEBP', 'High Res'].map((fmt) => (
              <span
                key={fmt}
                className="px-2 py-0.5 bg-neutral-100 dark:bg-neutral-800 text-[#86868b] text-[10px] font-medium rounded-full"
              >
                {fmt}
              </span>
            ))}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/jpg"
            multiple
            className="hidden"
            onChange={handleFileInputChange}
          />
        </div>

        {/* Try Sample or Secondary Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleLoadSample}
            disabled={isLoadingSample}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-[#1c1c1e] hover:bg-neutral-100 dark:hover:bg-neutral-800 text-[#1d1d1f] dark:text-[#f5f5f7] border border-neutral-200/80 dark:border-neutral-800 rounded-xl text-xs font-medium transition-colors shadow-2xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            {isLoadingSample ? 'Loading Sample…' : 'Try with Sample Images'}
          </button>
        </div>

        {/* Privacy Note */}
        <div className="flex items-center justify-center gap-1.5 text-xs text-[#86868b] pt-1">
          <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Your images never leave your browser. 100% private & client-side.</span>
        </div>
      </div>
    </div>
  );
};
