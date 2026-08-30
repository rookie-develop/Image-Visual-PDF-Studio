import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  Maximize2,
  Minus,
  Move,
  Plus,
  RotateCcw,
  Sparkles,
  Columns,
} from 'lucide-react';
import { useEditor } from '../../context/EditorContext';
import { PdfPageCanvas } from './PdfPageCanvas';
import { CropOverlay } from './CropOverlay';
import { UnitType } from '../../types';
import { getPageDimensions } from '../../lib/units';

// Standard 96 DPI screen scale factor: 1 mm ≈ 3.7795275591 px
const BASE_MM_TO_PX = 3.7795275591;

export const CanvasViewport: React.FC = () => {
  const {
    activePage,
    viewport,
    setZoom,
    zoomIn,
    zoomOut,
    fitToPage,
    fitToWidth,
    setZoom100,
    setPan,
    snappingEnabled,
    toggleSnapping,
    units,
    setUnits,
    croppingImageId,
    cancelCropping,
    applyCropping,
  } = useEditor();

  const containerRef = useRef<HTMLDivElement>(null);
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef<{ x: number; y: number; startPanX: number; startPanY: number } | null>(null);

  // Compute effective scale factor for mm to px
  const scaleMmToPx = BASE_MM_TO_PX * viewport.zoom;

  // Auto-fit calculation when viewMode is 'fit-page' or 'fit-width'
  const updateFitZoom = useCallback(() => {
    if (!containerRef.current || !activePage) return;
    if (viewport.viewMode === 'custom') return;

    const containerW = containerRef.current.clientWidth;
    const containerH = containerRef.current.clientHeight;

    if (containerW <= 0 || containerH <= 0) return;

    const pageDims = getPageDimensions(
      activePage.pageSize,
      activePage.orientation,
      activePage.customWidth,
      activePage.customHeight
    );

    const pageBasePxW = pageDims.width * BASE_MM_TO_PX;
    const pageBasePxH = pageDims.height * BASE_MM_TO_PX;

    // Available space accounting for comfortable margins and floating bars
    const isMobile = containerW < 640;
    const paddingX = isMobile ? Math.max(16, Math.min(28, containerW * 0.08)) : 80;
    const paddingY = isMobile ? Math.max(20, Math.min(36, containerH * 0.08)) : 100;
    const availW = Math.max(80, containerW - paddingX);
    const availH = Math.max(80, containerH - paddingY);

    if (viewport.viewMode === 'fit-page') {
      const scaleW = availW / pageBasePxW;
      const scaleH = availH / pageBasePxH;
      const newZoom = Math.min(scaleW, scaleH);
      const clamped = Math.max(0.1, Math.min(3.0, Number(newZoom.toFixed(3))));
      setZoom(clamped);
    } else if (viewport.viewMode === 'fit-width') {
      const scaleW = availW / pageBasePxW;
      const clamped = Math.max(0.1, Math.min(3.0, Number(scaleW.toFixed(3))));
      setZoom(clamped);
    }
  }, [activePage, viewport.viewMode, setZoom]);

  // Resize observer to recompute fit zoom whenever viewport size changes
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const resizeObserver = new ResizeObserver(() => {
      updateFitZoom();
    });

    resizeObserver.observe(el);
    updateFitZoom();

    return () => resizeObserver.disconnect();
  }, [updateFitZoom]);

  // Handle Space key for pan mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger pan if typing in an input or textarea
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.code === 'Space' && !e.repeat) {
        setIsSpacePressed(true);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpacePressed(false);
        setIsPanning(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Trackpad pinch-to-zoom and Ctrl/Cmd+Wheel handler
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.06 : -0.06;
        setZoom(Number((viewport.zoom + delta).toFixed(2)));
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [viewport.zoom, setZoom]);

  // Mouse pan handlers (Space + Left Click or Middle Click)
  const handleMouseDown = (e: React.MouseEvent) => {
    const isMiddleClick = e.button === 1;
    const isSpacePan = isSpacePressed && e.button === 0;

    if (isMiddleClick || isSpacePan) {
      e.preventDefault();
      setIsPanning(true);
      panStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        startPanX: viewport.panX,
        startPanY: viewport.panY,
      };
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isPanning || !panStartRef.current) return;
    e.preventDefault();
    const dx = e.clientX - panStartRef.current.x;
    const dy = e.clientY - panStartRef.current.y;
    setPan(panStartRef.current.startPanX + dx, panStartRef.current.startPanY + dy);
  };

  const handleMouseUp = () => {
    if (isPanning) {
      setIsPanning(false);
      panStartRef.current = null;
    }
  };

  const croppingImage = activePage?.images.find((img) => img.id === croppingImageId);

  return (
    <div
      ref={containerRef}
      id="canvas-viewport-container"
      className={`relative flex-1 h-full w-full overflow-hidden bg-[#f5f5f7] dark:bg-[#000000] flex flex-col items-center justify-between select-none ${
        isSpacePressed || isPanning ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''
      }`}
      style={{
        backgroundImage: `radial-gradient(circle, currentColor 1px, transparent 1px)`,
        backgroundSize: '24px 24px',
        color: 'rgba(0, 0, 0, 0.05)',
      }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      {/* Active Canvas Page Area with Viewport Pan and Zoom Transformation */}
      <div className="flex-1 w-full h-full flex items-center justify-center overflow-auto p-8">
        {activePage ? (
          <div
            id="canvas-pan-wrapper"
            style={{
              transform: `translate(${viewport.panX}px, ${viewport.panY}px)`,
              transition: isPanning ? 'none' : 'transform 120ms ease-out',
            }}
          >
            <PdfPageCanvas page={activePage} scaleMmToPx={scaleMmToPx} />
          </div>
        ) : (
          <div className="my-auto flex flex-col items-center justify-center text-[#86868b] text-xs">
            No page selected
          </div>
        )}
      </div>

      {/* Floating Bottom Bar: Zoom & Precision Controls (Desktop & Tablet) */}
      <div
        id="canvas-bottom-control-bar"
        className="hidden md:flex mb-6 z-30 items-center gap-1.5 px-3.5 py-1.5 bg-white/95 dark:bg-[#1c1c1e]/95 backdrop-blur-2xl rounded-full border border-neutral-200/80 dark:border-neutral-800 shadow-xl shadow-black/5 dark:shadow-black/30 text-xs text-[#1d1d1f] dark:text-[#f5f5f7]"
      >
        {/* Zoom Out */}
        <button
          id="btn-zoom-out"
          onClick={zoomOut}
          title="Zoom Out (Ctrl -)"
          className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-white"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>

        {/* Zoom Level Indicator / Quick Selector */}
        <button
          id="btn-zoom-indicator"
          onClick={setZoom100}
          title="Zoom Level (Click to reset to 100%)"
          className="px-2 py-0.5 font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-md transition-colors min-w-[44px] text-center text-xs font-mono"
        >
          {Math.round(viewport.zoom * 100)}%
        </button>

        {/* Zoom In */}
        <button
          id="btn-zoom-in"
          onClick={zoomIn}
          title="Zoom In (Ctrl +)"
          className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-white"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>

        <div className="w-[1px] h-3.5 bg-neutral-200 dark:bg-neutral-800 mx-0.5" />

        {/* Fit to Page Mode */}
        <button
          id="btn-fit-page"
          onClick={fitToPage}
          title="Fit Entire Page in Viewport"
          className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium transition-all ${
            viewport.viewMode === 'fit-page'
              ? 'bg-[#0071e3] text-white shadow-xs'
              : 'text-[#86868b] hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-[#1d1d1f] dark:hover:text-white'
          }`}
        >
          <Maximize2 className="w-3 h-3" />
          <span>Fit Page</span>
        </button>

        {/* Fit to Width Mode */}
        <button
          id="btn-fit-width"
          onClick={fitToWidth}
          title="Fit Page Width"
          className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium transition-all ${
            viewport.viewMode === 'fit-width'
              ? 'bg-[#0071e3] text-white shadow-xs'
              : 'text-[#86868b] hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-[#1d1d1f] dark:hover:text-white'
          }`}
        >
          <Columns className="w-3 h-3" />
          <span>Fit Width</span>
        </button>

        {/* 100% Actual Size */}
        <button
          id="btn-zoom-100"
          onClick={setZoom100}
          title="Actual Size 100%"
          className={`flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium transition-all ${
            viewport.viewMode === 'custom' && Math.round(viewport.zoom * 100) === 100
              ? 'bg-neutral-200 dark:bg-neutral-700 text-[#1d1d1f] dark:text-white'
              : 'text-[#86868b] hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-[#1d1d1f] dark:hover:text-white'
          }`}
        >
          <RotateCcw className="w-3 h-3" />
          <span>100%</span>
        </button>

        <div className="w-[1px] h-3.5 bg-neutral-200 dark:bg-neutral-800 mx-0.5" />

        {/* Snapping / Smart Guides Toggle */}
        <button
          id="btn-toggle-guides"
          onClick={toggleSnapping}
          title={snappingEnabled ? 'Smart Alignment Guides: Active' : 'Smart Alignment Guides: Off'}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-full transition-all text-[11px] font-medium ${
            snappingEnabled
              ? 'bg-[#0071e3]/10 text-[#0071e3] dark:bg-[#0071e3]/20 dark:text-[#2997ff]'
              : 'text-[#86868b] hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-[#1d1d1f]'
          }`}
        >
          <Sparkles className="w-3 h-3" />
          <span>Guides</span>
        </button>

        <div className="w-[1px] h-3.5 bg-neutral-200 dark:bg-neutral-800 mx-0.5" />

        {/* Unit Selector */}
        <div id="unit-selector-pills" className="flex items-center bg-neutral-100 dark:bg-neutral-800/80 rounded-full p-0.5 text-[11px] font-medium">
          {(['mm', 'in', 'pt'] as UnitType[]).map((u) => (
            <button
              key={u}
              id={`unit-btn-${u}`}
              onClick={() => setUnits(u)}
              className={`px-2 py-0.5 rounded-full uppercase transition-all ${
                units === u
                  ? 'bg-white dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-[#f5f5f7] shadow-2xs font-semibold'
                  : 'text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-white'
              }`}
            >
              {u}
            </button>
          ))}
        </div>

        {/* Pan helper indication */}
        {(viewport.zoom > 1.2 || viewport.panX !== 0 || viewport.panY !== 0) && (
          <>
            <div className="w-[1px] h-3.5 bg-neutral-200 dark:bg-neutral-800 mx-0.5" />
            <button
              id="btn-reset-pan"
              onClick={() => setPan(0, 0)}
              title="Reset Pan Position"
              className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-white"
            >
              <Move className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>

      {/* Interactive Crop Modal / Overlay */}
      {croppingImage && (
        <CropOverlay
          image={croppingImage}
          scaleMmToPx={scaleMmToPx}
          onApply={applyCropping}
          onCancel={cancelCropping}
        />
      )}
    </div>
  );
};
