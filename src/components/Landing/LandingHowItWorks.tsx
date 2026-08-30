import React from 'react';
import {
  ArrowRight,
  Download,
  FileCheck,
  Image as ImageIcon,
  Move,
  Sparkles,
  Upload,
} from 'lucide-react';

interface LandingHowItWorksProps {
  onOpenEditor: () => void;
}

export const LandingHowItWorks: React.FC<LandingHowItWorksProps> = ({ onOpenEditor }) => {
  const steps = [
    {
      step: '01',
      icon: Upload,
      title: 'Add your images',
      description: 'Upload files from your device, drag and drop into the browser, or paste directly with ⌘V.',
      detail: 'Supports JPG, PNG, WEBP up to 50MB per file.',
    },
    {
      step: '02',
      icon: Move,
      title: 'Arrange & fine-tune',
      description: 'Drag images on the real A4 sheet. Resize, rotate, crop, and snap to center or page margins.',
      detail: 'Millimeter precision with magnetic smart alignment.',
    },
    {
      step: '03',
      icon: Download,
      title: 'Export clean PDF',
      description: 'Click Export PDF to compile all pages into a crystal-clear, high-resolution document ready to download or print.',
      detail: 'Vector-sharp text, lossless images, instant download.',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 px-4 sm:px-6 border-t border-black/[0.06] dark:border-white/[0.08]">
      <div className="max-w-5xl mx-auto space-y-14">
        {/* Section Heading */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0071e3] dark:text-[#2997ff]">
            Simple Workflow
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
            From raw images to finished PDF in seconds.
          </h2>
          <p className="text-sm sm:text-base text-[#6e6e73] dark:text-[#a1a1a6]">
            No complex desktop software or steep learning curves required.
          </p>
        </div>

        {/* 3 Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div
                key={idx}
                className="bg-white dark:bg-[#18181b] rounded-3xl p-7 border border-black/[0.06] dark:border-white/[0.08] shadow-xs flex flex-col justify-between space-y-6 relative overflow-hidden"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-black text-[#0071e3] dark:text-[#2997ff] font-mono">
                      {s.step}
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-[#1d1d1f] dark:text-[#f5f5f7]">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-[#1d1d1f] dark:text-[#f5f5f7]">
                    {s.title}
                  </h3>
                  <p className="text-xs text-[#6e6e73] dark:text-[#a1a1a6] leading-relaxed">
                    {s.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800/80">
                  <p className="text-[11px] font-medium text-[#86868b]">
                    {s.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Ready to create CTA Banner */}
        <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-br from-[#1d1d1f] to-[#121215] text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center sm:text-left">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to compose your PDF?
            </h3>
            <p className="text-xs sm:text-sm text-neutral-400 max-w-md">
              Start now for free. No account, no uploads, no watermark.
            </p>
          </div>
          <button
            onClick={onOpenEditor}
            className="px-6 py-3.5 bg-[#0071e3] hover:bg-[#0077ed] text-white rounded-2xl font-semibold text-sm shadow-md active:scale-98 transition-all flex items-center gap-2 shrink-0"
          >
            <span>Launch Visual Editor</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
