import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Crop,
  Layers,
  Move,
  Sparkles,
  XCircle,
} from 'lucide-react';

interface LandingComparisonProps {
  onOpenEditor: () => void;
}

export const LandingComparison: React.FC<LandingComparisonProps> = ({ onOpenEditor }) => {
  return (
    <section id="comparison" className="py-20 px-4 sm:px-6 border-t border-black/[0.06] dark:border-white/[0.08]">
      <div className="max-w-5xl mx-auto space-y-12">
        {/* Section Heading */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0071e3] dark:text-[#2997ff]">
            Why Visual Canvas
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
            A PDF editor that doesn’t feel complicated.
          </h2>
          <p className="text-sm sm:text-base text-[#6e6e73] dark:text-[#a1a1a6]">
            Traditional online converters force images into rigid full-bleed dumps. We give you complete millimeter visual control over every pixel.
          </p>
        </div>

        {/* Side-by-Side Comparison Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Traditional Converter Flaws */}
          <div className="rounded-3xl p-7 sm:p-8 bg-white/50 dark:bg-[#151518]/50 border border-neutral-200 dark:border-neutral-800/80 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold">
                <XCircle className="w-3.5 h-3.5" />
                <span>Traditional Image-to-PDF Converters</span>
              </div>
              <h3 className="text-lg font-bold text-[#1d1d1f] dark:text-[#f5f5f7]">
                Blind Conversion & Rigid Stretches
              </h3>
              <p className="text-xs text-[#6e6e73] dark:text-[#a1a1a6] leading-relaxed">
                Upload your files into a black box, hope the automated placement doesn't cut off your image margins, and pray it looks readable when printed.
              </p>

              <ul className="space-y-2.5 pt-2 text-xs text-[#6e6e73] dark:text-[#86868b]">
                <li className="flex items-start gap-2">
                  <span className="text-rose-500 font-bold">✕</span>
                  <span>Forces 1 image per page with awkward white letterboxing</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-500 font-bold">✕</span>
                  <span>No way to position photos side-by-side or collage</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-500 font-bold">✕</span>
                  <span>Cannot crop, rotate, or fine-tune before exporting</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-500 font-bold">✕</span>
                  <span>Uploads your sensitive documents to remote third-party servers</span>
                </li>
              </ul>
            </div>

            {/* Visual Representation of Traditional Blind Conversion */}
            <div className="p-4 bg-neutral-100 dark:bg-neutral-900 rounded-2xl border border-neutral-200/60 dark:border-neutral-800 flex items-center justify-center gap-3 text-xs text-[#86868b]">
              <div className="px-3 py-1.5 bg-white dark:bg-neutral-800 rounded-lg shadow-2xs">Image</div>
              <span>→</span>
              <div className="px-3 py-1.5 bg-white dark:bg-neutral-800 rounded-lg shadow-2xs font-mono text-[10px]">? Black Box ?</div>
              <span>→</span>
              <div className="px-3 py-1.5 bg-white dark:bg-neutral-800 rounded-lg shadow-2xs">Blind PDF</div>
            </div>
          </div>

          {/* This Editor: Visual Precision Canvas */}
          <div className="rounded-3xl p-7 sm:p-8 bg-white dark:bg-[#1a1a1f] border-2 border-[#0071e3]/40 dark:border-[#2997ff]/40 shadow-xl flex flex-col justify-between space-y-6 relative overflow-hidden">
            {/* Subtle glow badge */}
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#0071e3]/10 text-[#0071e3] dark:text-[#2997ff] text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Image to PDF Visual Editor</span>
              </div>
              <h3 className="text-lg font-bold text-[#1d1d1f] dark:text-[#f5f5f7]">
                True Millimeter Canvas Freedom
              </h3>
              <p className="text-xs text-[#6e6e73] dark:text-[#a1a1a6] leading-relaxed">
                See the physical sheet of paper right on your screen. Place, resize, align, crop, and stack multiple images exactly where you want them.
              </p>

              <ul className="space-y-2.5 pt-2 text-xs text-[#1d1d1f] dark:text-[#f5f5f7]">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span><strong>Full Layout Control:</strong> Place 1, 2, 4, or more images anywhere on an A4 page.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span><strong>Smart Magnetic Guides:</strong> Automatic snap to dead center and page margins.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span><strong>Interactive Crop & Rotate:</strong> Edit aspect ratios non-destructively in seconds.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span><strong>100% Client-Side Privacy:</strong> All PDF synthesis runs locally in your browser memory.</span>
                </li>
              </ul>
            </div>

            {/* Visual Representation of Visual Canvas Workflow */}
            <div className="p-4 bg-[#0071e3]/5 dark:bg-[#0071e3]/10 rounded-2xl border border-[#0071e3]/20 flex items-center justify-between gap-1 text-[11px] font-semibold text-[#0071e3] dark:text-[#2997ff]">
              <span className="bg-white dark:bg-[#18181b] px-2 py-1 rounded shadow-xs">Image</span>
              <span>→</span>
              <span className="bg-white dark:bg-[#18181b] px-2 py-1 rounded shadow-xs">Visual Canvas</span>
              <span>→</span>
              <span className="bg-white dark:bg-[#18181b] px-2 py-1 rounded shadow-xs">Position</span>
              <span>→</span>
              <span className="bg-white dark:bg-[#18181b] px-2 py-1 rounded shadow-xs">Export PDF</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
