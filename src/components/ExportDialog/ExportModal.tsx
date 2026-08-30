import React, { useState } from 'react';
import {
  Check,
  Download,
  FileCheck,
  FileText,
  Loader2,
  Sliders,
  Sparkles,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useEditor } from '../../context/EditorContext';
import { ExportSettings } from '../../types';
import { exportPdfDocument, triggerFileDownload } from '../../lib/pdf-export';

export const ExportModal: React.FC = () => {
  const {
    pages,
    activePageIndex,
    isExportModalOpen,
    setIsExportModalOpen,
    addToast,
  } = useEditor();

  const [filename, setFilename] = useState('image-to-pdf');
  const [quality, setQuality] = useState<'standard' | 'high' | 'maximum'>('high');
  const [compress, setCompress] = useState(true);
  const [pageRange, setPageRange] = useState<'all' | 'current'>('all');

  const [isExporting, setIsExporting] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');
  const [progressPct, setProgressPct] = useState(0);

  if (!isExportModalOpen) return null;

  const totalPagesToExport = pageRange === 'all' ? pages.length : 1;
  const totalImages = pages.reduce((acc, p) => acc + p.images.length, 0);

  const handleExport = async () => {
    if (pages.length === 0 || totalImages === 0) {
      addToast({
        title: 'Empty Document',
        description: 'Add at least one image before exporting.',
        type: 'warning',
      });
      return;
    }

    setIsExporting(true);
    setProgressMsg('Preparing high-resolution assets…');
    setProgressPct(10);

    try {
      const sanitizedName = (filename.trim() || 'image-to-pdf').replace(/[\\/:*?"<>|]/g, '-');
      const settings: ExportSettings = {
        filename: sanitizedName,
        quality,
        compress,
        pageRange,
      };

      const pagesToProcess =
        pageRange === 'all' ? pages : [pages[activePageIndex]];

      const pdfBlob = await exportPdfDocument(pagesToProcess, settings, (current, total, msg) => {
        setProgressMsg(`Generating PDF… Page ${current} of ${total}`);
        setProgressPct(Math.round((current / total) * 80) + 10);
      });

      setProgressMsg('Finalizing download…');
      setProgressPct(95);

      await new Promise((r) => setTimeout(r, 150));

      const cleanName = settings.filename.replace(/\.pdf$/i, '');
      const downloadSuccess = triggerFileDownload(pdfBlob, cleanName);

      if (downloadSuccess) {
        setProgressPct(100);
        setIsExportModalOpen(false);

        // Subtle celebration
        confetti({
          particleCount: 40,
          spread: 50,
          origin: { y: 0.8 },
        });

        addToast({
          title: 'PDF Downloaded',
          description: `Downloaded "${cleanName}.pdf" (${(pdfBlob.size / (1024 * 1024)).toFixed(2)} MB).`,
          type: 'success',
        });
      } else {
        throw new Error("Couldn't generate the PDF. Please try again.");
      }
    } catch (err: any) {
      console.error('PDF export failed:', err);
      addToast({
        title: 'Export Failed',
        description: "Couldn't generate the PDF. Please try again.",
        type: 'error',
      });
    } finally {
      setIsExporting(false);
      setProgressPct(0);
      setProgressMsg('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-in fade-in duration-150 select-none"
      onClick={() => !isExporting && setIsExportModalOpen(false)}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#1c1c1e] rounded-2xl shadow-2xl border border-neutral-200/80 dark:border-neutral-800 overflow-hidden ring-1 ring-black/5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#0071e3]/10 dark:bg-[#0071e3]/20 text-[#0071e3] dark:text-[#2997ff] flex items-center justify-center">
              <Download className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-[#1d1d1f] dark:text-[#f5f5f7]">
                Export to PDF
              </h3>
              <p className="text-[11px] text-[#86868b]">
                {totalPagesToExport} {totalPagesToExport === 1 ? 'page' : 'pages'} ready to export
              </p>
            </div>
          </div>

          {!isExporting && (
            <button
              onClick={() => setIsExportModalOpen(false)}
              className="p-1 text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-white rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Modal Body Form */}
        <div className="p-5 space-y-4 text-xs text-[#1d1d1f] dark:text-[#f5f5f7]">
          {totalImages === 0 && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-300 text-xs">
              <p className="font-semibold">Add at least one image before exporting</p>
              <p className="text-[11px] opacity-80 mt-0.5">Your document currently does not contain any images.</p>
            </div>
          )}

          {/* File Name input */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-[#86868b] block">
              File Name
            </label>
            <div className="flex items-center bg-neutral-100 dark:bg-neutral-800 rounded-xl px-3 py-2 border border-neutral-200/60 dark:border-neutral-700">
              <input
                type="text"
                disabled={isExporting}
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                placeholder="my-document"
                className="w-full bg-transparent font-medium text-[#1d1d1f] dark:text-white outline-none text-xs"
              />
              <span className="text-[#86868b] font-mono text-[11px]">.pdf</span>
            </div>
          </div>

          {/* Page Range */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-[#86868b] block">
              Pages to Include
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isExporting}
                onClick={() => setPageRange('all')}
                className={`py-2 px-3 rounded-xl border text-center font-medium transition-all ${
                  pageRange === 'all'
                    ? 'border-[#0071e3] bg-[#0071e3]/10 text-[#0071e3] dark:text-[#2997ff] font-semibold shadow-2xs'
                    : 'border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800 text-[#86868b] hover:text-[#1d1d1f]'
                }`}
              >
                All Pages ({pages.length})
              </button>

              <button
                type="button"
                disabled={isExporting}
                onClick={() => setPageRange('current')}
                className={`py-2 px-3 rounded-xl border text-center font-medium transition-all ${
                  pageRange === 'current'
                    ? 'border-[#0071e3] bg-[#0071e3]/10 text-[#0071e3] dark:text-[#2997ff] font-semibold shadow-2xs'
                    : 'border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800 text-[#86868b] hover:text-[#1d1d1f]'
                }`}
              >
                Current Page ({activePageIndex + 1})
              </button>
            </div>
          </div>

          {/* Quality Options */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-[#86868b] block">
              Image Fidelity Quality
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'standard', label: 'Standard', desc: 'Web Ready' },
                { id: 'high', label: 'High', desc: 'Recommended' },
                { id: 'maximum', label: 'Maximum', desc: 'Lossless Source' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isExporting}
                  onClick={() => setQuality(opt.id as any)}
                  className={`p-2 rounded-xl border text-center transition-all ${
                    quality === opt.id
                      ? 'border-[#0071e3] bg-[#0071e3]/10 text-[#0071e3] dark:text-[#2997ff] ring-1 ring-[#0071e3]/20 shadow-2xs'
                      : 'border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800 text-[#86868b] hover:text-[#1d1d1f]'
                  }`}
                >
                  <span className="font-semibold block text-xs">{opt.label}</span>
                  <span className="text-[9px] text-[#86868b]">{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Compress toggle */}
          <div className="flex items-center justify-between pt-1">
            <div>
              <span className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] block text-xs">
                PDF Stream Compression
              </span>
              <span className="text-[11px] text-[#86868b]">
                Optimizes overall output PDF file size
              </span>
            </div>
            <input
              type="checkbox"
              disabled={isExporting}
              checked={compress}
              onChange={(e) => setCompress(e.target.checked)}
              className="w-4 h-4 accent-[#0071e3] rounded cursor-pointer"
            />
          </div>

          {/* Export Progress Bar */}
          {isExporting && (
            <div className="space-y-2 pt-2 animate-in fade-in">
              <div className="flex items-center justify-between text-xs font-medium text-[#86868b]">
                <span className="flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0071e3]" />
                  {progressMsg}
                </span>
                <span>{progressPct}%</span>
              </div>
              <div className="w-full h-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0071e3] transition-all duration-200 rounded-full"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer CTA */}
        <div className="p-4 bg-neutral-50/80 dark:bg-neutral-900/50 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={isExporting}
            onClick={() => setIsExportModalOpen(false)}
            className="px-3.5 py-1.5 text-xs font-medium text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-white rounded-lg transition-colors"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isExporting || totalImages === 0}
            onClick={handleExport}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold rounded-lg shadow-xs active:scale-98 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Generating…
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                Generate & Download PDF
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
