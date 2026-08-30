import React from 'react';
import {
  AlignCenter,
  Crop,
  FileSpreadsheet,
  FileText,
  Layers,
  Lock,
  Maximize2,
  Move,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';

export const LandingFeatures: React.FC = () => {
  const features = [
    {
      icon: Move,
      title: 'Arrange Freely',
      description:
        'Place images anywhere on the canvas with exact coordinates. Scale with locked aspect ratio or fit to printable margins in a single click.',
      badge: 'Exact Millimeters',
    },
    {
      icon: AlignCenter,
      title: 'Smart Magnetic Alignment',
      description:
        'Dynamic crosshair snap lines guide you to dead center (X & Y), sheet edges, and inner printable boundaries for pixel-perfect composition.',
      badge: 'Magnetic Snap',
    },
    {
      icon: Crop,
      title: 'Non-Destructive Crop & Rotate',
      description:
        'Crop with rule-of-thirds visual guides, switch between 1:1, 4:3, and 16:9 aspect ratios, and rotate images by 90° increments instantly.',
      badge: 'Instant Cropping',
    },
    {
      icon: Layers,
      title: 'Multi-Page Sequencing',
      description:
        'Compose multi-page documents effortlessly. Reorder pages via drag-and-drop, duplicate templates, and set custom page orientations.',
      badge: 'Multi-Page Engine',
    },
    {
      icon: FileSpreadsheet,
      title: 'True Paper Standards',
      description:
        'Supports standard global paper sizes: A4, A3, A5, US Letter, and US Legal. Customize margins (None, Normal, Wide) for printing safety.',
      badge: 'A4 • Letter • Legal',
    },
    {
      icon: ShieldCheck,
      title: '100% Private by Design',
      description:
        'Your photos never leave your device. All rendering, transforms, and PDF generation happen directly inside your browser memory.',
      badge: 'Client-Side Only',
    },
  ];

  return (
    <section id="features" className="py-20 px-4 sm:px-6 bg-neutral-50/50 dark:bg-[#121215]/50 border-t border-black/[0.06] dark:border-white/[0.08]">
      <div className="max-w-5xl mx-auto space-y-12">
        {/* Heading */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0071e3] dark:text-[#2997ff]">
            Powerful Capabilities
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
            Crafted for speed, clarity, and precision.
          </h2>
          <p className="text-sm sm:text-base text-[#6e6e73] dark:text-[#a1a1a6]">
            Every tool is engineered to feel intuitive on phones, tablets, and desktop workstations alike.
          </p>
        </div>

        {/* Feature Cards Grid (Anti-slop: clean, rhythmic, distinct badges) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white dark:bg-[#18181b] rounded-2xl p-6 border border-black/[0.06] dark:border-white/[0.08] shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#0071e3]/10 dark:bg-[#0071e3]/20 flex items-center justify-center text-[#0071e3] dark:text-[#2997ff] transition-transform group-hover:scale-105">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-semibold text-[#86868b] bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#1d1d1f] dark:text-[#f5f5f7]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#6e6e73] dark:text-[#a1a1a6] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
