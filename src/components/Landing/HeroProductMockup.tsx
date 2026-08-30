import React, { useState, useEffect } from 'react';
import {
  AlignCenter,
  Check,
  Crop,
  Download,
  Eye,
  Layers,
  Maximize2,
  Move,
  RotateCw,
  Sparkles,
} from 'lucide-react';

export const HeroProductMockup: React.FC = () => {
  const [activeDemoTab, setActiveDemoTab] = useState<'align' | 'fit' | 'crop' | 'pages'>('align');
  const [isHovered, setIsHovered] = useState(false);

  // Auto-cycle demo tabs every 4.5 seconds if user is not hovering
  useEffect(() => {
    if (isHovered) return;
    const tabs: ('align' | 'fit' | 'crop' | 'pages')[] = ['align', 'fit', 'crop', 'pages'];
    const timer = setInterval(() => {
      setActiveDemoTab((curr) => {
        const nextIdx = (tabs.indexOf(curr) + 1) % tabs.length;
        return tabs[nextIdx];
      });
    }, 4500);
    return () => clearInterval(timer);
  }, [isHovered]);

  return (
    <div
      className="relative w-full max-w-4xl mx-auto select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Outer Editor Window Frame */}
      <div className="relative rounded-2xl bg-[#f0f0f4] dark:bg-[#18181b] border border-black/[0.08] dark:border-white/[0.1] shadow-2xl overflow-hidden">
        {/* Fake Window Titlebar */}
        <div className="h-10 bg-white/80 dark:bg-[#202024]/80 backdrop-blur-md border-b border-black/[0.06] dark:border-white/[0.08] px-4 flex items-center justify-between">
          {/* Window dots */}
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
            <div className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
            <div className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
            <span className="ml-2 text-[11px] font-medium text-[#6e6e73] dark:text-[#a1a1a6] hidden sm:inline">
              Document 1 — A4 (210 × 297 mm)
            </span>
          </div>

          {/* Interactive Feature Demo Pills */}
          <div className="flex items-center gap-1 bg-neutral-200/60 dark:bg-neutral-800/80 p-0.5 rounded-lg text-[10px] font-semibold">
            {[
              { id: 'align', label: 'Magnetic Snap' },
              { id: 'fit', label: 'Margin Fit' },
              { id: 'crop', label: 'Crop Grid' },
              { id: 'pages', label: 'Multi-Page' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveDemoTab(tab.id as any)}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  activeDemoTab === tab.id
                    ? 'bg-white dark:bg-[#2c2c32] text-[#0071e3] dark:text-[#2997ff] shadow-xs font-bold'
                    : 'text-[#6e6e73] dark:text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Mini Action */}
          <div className="flex items-center gap-1.5 text-[10px] text-[#0071e3] dark:text-[#2997ff] font-semibold">
            <span className="hidden sm:inline">Ready to Export</span>
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
        </div>

        {/* Editor Main Canvas Area */}
        <div className="relative bg-[#e8e8ed] dark:bg-[#0e0e11] p-6 sm:p-10 flex items-center justify-center min-h-[380px] sm:min-h-[460px] overflow-hidden">
          {/* Subtle Canvas Dot Grid Pattern */}
          <div
            className="absolute inset-0 opacity-40 dark:opacity-20 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)',
              backgroundSize: '16px 16px',
            }}
          />

          {/* Mini Left Thumbnail Strip (Visible if 'pages' is active) */}
          <div
            className={`absolute left-3 top-6 bottom-6 w-14 bg-white/70 dark:bg-[#18181b]/70 backdrop-blur-md rounded-xl border border-black/[0.06] dark:border-white/[0.08] p-1.5 flex flex-col gap-2 transition-all duration-300 hidden sm:flex ${
              activeDemoTab === 'pages' ? 'opacity-100 translate-x-0' : 'opacity-30 -translate-x-4 pointer-events-none'
            }`}
          >
            <div className="w-full aspect-[210/297] bg-white rounded border-2 border-[#0071e3] p-1 flex items-center justify-center shadow-xs">
              <span className="text-[9px] font-bold text-[#0071e3]">01</span>
            </div>
            <div className="w-full aspect-[210/297] bg-white/60 dark:bg-neutral-800 rounded border border-neutral-300 dark:border-neutral-700 p-1 flex items-center justify-center">
              <span className="text-[9px] text-[#86868b]">02</span>
            </div>
            <div className="w-full aspect-[210/297] bg-white/40 dark:bg-neutral-800/60 rounded border border-dashed border-neutral-300 dark:border-neutral-700 p-1 flex items-center justify-center">
              <span className="text-[9px] text-[#86868b]">+</span>
            </div>
          </div>

          {/* Physical A4 Canvas Sheet Representation */}
          <div className="relative w-[240px] sm:w-[320px] aspect-[210/297] bg-white rounded-lg shadow-xl border border-black/[0.08] overflow-hidden transition-all duration-500">
            {/* Printable Margin Boundary Guides */}
            <div className="absolute inset-3.5 sm:inset-5 border border-dashed border-[#0071e3]/30 pointer-events-none rounded-xs" />

            {/* Smart Snapping Magnetic Axis Lines (when 'align' is active) */}
            {activeDemoTab === 'align' && (
              <>
                {/* Horizontal Center Guide */}
                <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[1px] bg-[#ff3b30] shadow-[0_0_6px_rgba(255,59,48,0.6)] z-20 transition-all" />
                {/* Vertical Center Guide */}
                <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] bg-[#ff3b30] shadow-[0_0_6px_rgba(255,59,48,0.6)] z-20 transition-all" />
                {/* Snapped Coordinate Badge */}
                <div className="absolute top-2 right-2 z-30 bg-[#1d1d1f] text-white text-[9px] font-mono px-2 py-0.5 rounded shadow-md flex items-center gap-1 animate-in fade-in zoom-in-95">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  X: 105mm • Y: 148.5mm (Dead Center)
                </div>
              </>
            )}

            {/* Image Container on Sheet */}
            <div
              className={`absolute transition-all duration-500 ease-out z-10 ${
                activeDemoTab === 'align'
                  ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[68%] aspect-[4/3]'
                  : activeDemoTab === 'fit'
                  ? 'top-3.5 sm:top-5 left-3.5 sm:left-5 right-3.5 sm:right-5 bottom-3.5 sm:bottom-5 w-[calc(100%-28px)] sm:w-[calc(100%-40px)] h-[calc(100%-28px)] sm:h-[calc(100%-40px)]'
                  : activeDemoTab === 'crop'
                  ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[72%] aspect-[1/1]'
                  : 'top-6 left-1/2 -translate-x-1/2 w-[75%] aspect-[16/10]'
              }`}
            >
              {/* Image Graphic with Elegant Architectural / Landscape Illustration */}
              <div className="relative w-full h-full rounded-md overflow-hidden bg-gradient-to-tr from-slate-900 via-indigo-950 to-sky-900 shadow-md">
                <img
                  src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80"
                  alt="Sample Document"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />

                {/* Crop Grid Overlay (Rule of Thirds) */}
                {activeDemoTab === 'crop' && (
                  <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 border-2 border-[#0071e3] z-20 pointer-events-none bg-black/20">
                    <div className="border-r border-b border-white/60" />
                    <div className="border-r border-b border-white/60" />
                    <div className="border-b border-white/60" />
                    <div className="border-r border-b border-white/60" />
                    <div className="border-r border-b border-white/60" />
                    <div className="border-b border-white/60" />
                    <div className="border-r border-white/60" />
                    <div className="border-r border-white/60" />
                    <div />
                  </div>
                )}
              </div>

              {/* Active Selection Bounding Box & 8 Transformation Anchors */}
              <div className="absolute -inset-[2px] border-2 border-[#0071e3] pointer-events-none rounded-md">
                {/* 8 Anchor Dots */}
                <div className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-[#0071e3] rounded-full shadow-xs" />
                <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-white border-2 border-[#0071e3] rounded-xs shadow-xs" />
                <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-[#0071e3] rounded-full shadow-xs" />
                <div className="absolute top-1/2 -translate-y-1/2 -left-1.5 w-2.5 h-2.5 bg-white border-2 border-[#0071e3] rounded-xs shadow-xs" />
                <div className="absolute top-1/2 -translate-y-1/2 -right-1.5 w-2.5 h-2.5 bg-white border-2 border-[#0071e3] rounded-xs shadow-xs" />
                <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-[#0071e3] rounded-full shadow-xs" />
                <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-white border-2 border-[#0071e3] rounded-xs shadow-xs" />
                <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-[#0071e3] rounded-full shadow-xs" />

                {/* Top Rotation Stem */}
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 flex flex-col items-center">
                  <div className="w-3.5 h-3.5 rounded-full bg-white border-2 border-[#0071e3] shadow-xs flex items-center justify-center">
                    <RotateCw className="w-2 h-2 text-[#0071e3]" />
                  </div>
                  <div className="w-0.5 h-2 bg-[#0071e3]" />
                </div>
              </div>
            </div>

            {/* Second Image (if multi-page / multiple image mode) */}
            {activeDemoTab === 'pages' && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[75%] aspect-[16/8] bg-slate-800 rounded-md overflow-hidden shadow-md border border-neutral-200">
                <img
                  src="https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=600&q=80"
                  alt="Secondary Document Element"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          {/* Floating Contextual Quick Action Toolbar */}
          <div className="absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 bg-white/95 dark:bg-[#1f1f24]/95 backdrop-blur-xl border border-black/[0.08] dark:border-white/[0.1] rounded-2xl shadow-xl px-3 py-1.5 flex items-center gap-1 sm:gap-2 z-30">
            <button
              onClick={() => setActiveDemoTab('align')}
              className={`p-1.5 rounded-xl text-xs flex items-center gap-1 font-medium transition-colors ${
                activeDemoTab === 'align'
                  ? 'bg-[#0071e3] text-white shadow-xs'
                  : 'text-[#1d1d1f] dark:text-[#f5f5f7] hover:bg-neutral-100 dark:hover:bg-neutral-800'
              }`}
            >
              <AlignCenter className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Center Page</span>
            </button>

            <button
              onClick={() => setActiveDemoTab('fit')}
              className={`p-1.5 rounded-xl text-xs flex items-center gap-1 font-medium transition-colors ${
                activeDemoTab === 'fit'
                  ? 'bg-[#0071e3] text-white shadow-xs'
                  : 'text-[#1d1d1f] dark:text-[#f5f5f7] hover:bg-neutral-100 dark:hover:bg-neutral-800'
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Fit Margins</span>
            </button>

            <button
              onClick={() => setActiveDemoTab('crop')}
              className={`p-1.5 rounded-xl text-xs flex items-center gap-1 font-medium transition-colors ${
                activeDemoTab === 'crop'
                  ? 'bg-[#0071e3] text-white shadow-xs'
                  : 'text-[#1d1d1f] dark:text-[#f5f5f7] hover:bg-neutral-100 dark:hover:bg-neutral-800'
              }`}
            >
              <Crop className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Crop 1:1</span>
            </button>

            <div className="w-[1px] h-4 bg-neutral-200 dark:bg-neutral-700 mx-1" />

            <div className="flex items-center gap-1 text-[11px] font-semibold text-[#0071e3] dark:text-[#2997ff] px-2 py-1 bg-[#0071e3]/10 dark:bg-[#0071e3]/20 rounded-xl">
              <Download className="w-3 h-3" />
              <span>300 DPI Export</span>
            </div>
          </div>
        </div>
      </div>

      {/* Decorative Outer Glow */}
      <div className="absolute -inset-1 bg-gradient-to-r from-[#0071e3]/20 to-indigo-500/20 rounded-3xl blur-2xl -z-10 opacity-70 pointer-events-none" />
    </div>
  );
};
