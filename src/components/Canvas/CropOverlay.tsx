import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Check, RotateCcw, X, Crop as CropIcon } from 'lucide-react';
import { CropData, PageImage } from '../../types';

interface CropOverlayProps {
  image: PageImage;
  scaleMmToPx: number;
  onApply: (cropData: CropData) => void;
  onCancel: () => void;
}

interface AspectPreset {
  id: string;
  label: string;
  ratio: number | null; // visual width / visual height, null for free
}

const ASPECT_PRESETS: AspectPreset[] = [
  { id: 'free', label: 'Free', ratio: null },
  { id: '1:1', label: '1:1 Square', ratio: 1 },
  { id: '4:3', label: '4:3 Standard', ratio: 4 / 3 },
  { id: '16:9', label: '16:9 Wide', ratio: 16 / 9 },
  { id: 'a4-p', label: 'A4 Portrait', ratio: 210 / 297 },
  { id: 'a4-l', label: 'A4 Landscape', ratio: 297 / 210 },
  { id: '3:2', label: '3:2 Photo', ratio: 3 / 2 },
];

export const CropOverlay: React.FC<CropOverlayProps> = ({
  image,
  onApply,
  onCancel,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedPreset, setSelectedPreset] = useState<string>(
    image.crop?.aspectPreset || 'free'
  );

  // Normalized crop rectangle: 0 to 1
  const [crop, setCrop] = useState<CropData>(() => {
    return (
      image.crop || {
        x: 0,
        y: 0,
        width: 1,
        height: 1,
        aspectPreset: 'free',
      }
    );
  });

  const [activeHandle, setActiveHandle] = useState<string | null>(null);
  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    cropX: number;
    cropY: number;
    cropW: number;
    cropH: number;
    rectW: number;
    rectH: number;
  } | null>(null);

  const imgNaturalRatio = image.naturalWidth / image.naturalHeight;

  // Helper to calculate locked aspect ratio crop dimensions
  const calculatePresetCrop = useCallback(
    (presetId: string, ratio: number | null) => {
      setSelectedPreset(presetId);
      if (!ratio) {
        setCrop((prev) => ({ ...prev, aspectPreset: 'free' }));
        return;
      }

      // Visual ratio = (normW * imgWidth) / (normH * imgHeight) = (normW / normH) * imgNaturalRatio
      // normRatio (normW / normH) = ratio / imgNaturalRatio
      const normRatio = ratio / imgNaturalRatio;

      let newNormW = 0.9;
      let newNormH = newNormW / normRatio;

      if (newNormH > 0.9) {
        newNormH = 0.9;
        newNormW = newNormH * normRatio;
      }

      // Center crop box
      const newX = (1 - newNormW) / 2;
      const newY = (1 - newNormH) / 2;

      setCrop({
        x: Math.max(0, Math.min(1 - newNormW, newX)),
        y: Math.max(0, Math.min(1 - newNormH, newY)),
        width: Math.min(1, newNormW),
        height: Math.min(1, newNormH),
        aspectPreset: presetId,
      });
    },
    [imgNaturalRatio]
  );

  // Handle Preset selection
  const handleSelectPreset = (preset: AspectPreset) => {
    calculatePresetCrop(preset.id, preset.ratio);
  };

  // Reset to full image
  const handleReset = () => {
    setSelectedPreset('free');
    setCrop({
      x: 0,
      y: 0,
      width: 1,
      height: 1,
      aspectPreset: 'free',
    });
  };

  // Pointer Down for Handles and Box Move
  const onPointerDownHandle = (e: React.PointerEvent, handle: string) => {
    e.stopPropagation();
    e.preventDefault();
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      cropX: crop.x,
      cropY: crop.y,
      cropW: crop.width,
      cropH: crop.height,
      rectW: rect.width,
      rectH: rect.height,
    };
    setActiveHandle(handle);
    try {
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture fails
    }
  };

  // Pointer Move with precise clamping and touch safety
  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!activeHandle || !dragStartRef.current) return;
      const { pointerX, pointerY, cropX, cropY, cropW, cropH, rectW, rectH } =
        dragStartRef.current;

      const deltaX = (e.clientX - pointerX) / rectW;
      const deltaY = (e.clientY - pointerY) / rectH;

      const MIN_SIZE = 0.04; // minimum crop size (4% of image)

      let nx = cropX;
      let ny = cropY;
      let nw = cropW;
      let nh = cropH;

      if (activeHandle === 'move') {
        nx = Math.max(0, Math.min(1 - cropW, cropX + deltaX));
        ny = Math.max(0, Math.min(1 - cropH, cropY + deltaY));
      } else {
        const currentPresetObj = ASPECT_PRESETS.find((p) => p.id === selectedPreset);
        const hasFixedRatio = currentPresetObj && currentPresetObj.ratio !== null;
        const normRatio = hasFixedRatio ? (currentPresetObj.ratio! / imgNaturalRatio) : null;

        // East / West changes
        if (activeHandle.includes('e')) {
          nw = Math.max(MIN_SIZE, Math.min(1 - cropX, cropW + deltaX));
        } else if (activeHandle.includes('w')) {
          const potentialW = cropW - deltaX;
          if (potentialW >= MIN_SIZE && cropX + deltaX >= 0) {
            nx = cropX + deltaX;
            nw = potentialW;
          } else if (cropX + deltaX < 0) {
            nx = 0;
            nw = cropX + cropW;
          }
        }

        // South / North changes
        if (activeHandle.includes('s')) {
          nh = Math.max(MIN_SIZE, Math.min(1 - cropY, cropH + deltaY));
        } else if (activeHandle.includes('n')) {
          const potentialH = cropH - deltaY;
          if (potentialH >= MIN_SIZE && cropY + deltaY >= 0) {
            ny = cropY + deltaY;
            nh = potentialH;
          } else if (cropY + deltaY < 0) {
            ny = 0;
            nh = cropY + cropH;
          }
        }

        // If aspect ratio is locked and user is dragging a corner handle
        if (normRatio && ['nw', 'ne', 'se', 'sw'].includes(activeHandle)) {
          // Adjust height according to width and aspect ratio
          let lockedH = nw / normRatio;
          if (ny + lockedH > 1) {
            lockedH = 1 - ny;
            nw = lockedH * normRatio;
          }
          nh = lockedH;

          if (activeHandle.includes('n')) {
            ny = cropY + cropH - nh;
            if (ny < 0) {
              ny = 0;
              nh = cropY + cropH;
              nw = nh * normRatio;
            }
          }
          if (activeHandle.includes('w')) {
            nx = cropX + cropW - nw;
            if (nx < 0) {
              nx = 0;
              nw = cropX + cropW;
              nh = nw / normRatio;
            }
          }
        }
      }

      // Final bounding safety clamps
      nx = Math.max(0, Math.min(1 - MIN_SIZE, nx));
      ny = Math.max(0, Math.min(1 - MIN_SIZE, ny));
      nw = Math.max(MIN_SIZE, Math.min(1 - nx, nw));
      nh = Math.max(MIN_SIZE, Math.min(1 - ny, nh));

      setCrop((prev) => ({
        ...prev,
        x: nx,
        y: ny,
        width: nw,
        height: nh,
      }));
    },
    [activeHandle, selectedPreset, imgNaturalRatio]
  );

  const onPointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (activeHandle) {
        try {
          (e.target as HTMLElement).releasePointerCapture(e.pointerId);
        } catch {
          // Ignore
        }
        setActiveHandle(null);
        dragStartRef.current = null;
      }
    },
    [activeHandle]
  );

  // Keyboard shortcut listener (Esc to cancel, Enter to apply)
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      } else if (e.key === 'Enter') {
        onApply(crop);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [crop, onApply, onCancel]);

  // Prevent background touch scrolling while crop overlay is open
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  // Computed pixel dimensions for live crop feedback
  const cropPixelWidth = Math.round(crop.width * image.naturalWidth);
  const cropPixelHeight = Math.round(crop.height * image.naturalHeight);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-black/85 backdrop-blur-md p-3 sm:p-5 select-none animate-in fade-in duration-150 touch-none"
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {/* Top Header Bar */}
      <div className="w-full max-w-4xl flex items-center justify-between gap-3 text-white">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#0071e3]/30 border border-[#0071e3]/40 flex items-center justify-center text-[#2997ff]">
            <CropIcon className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold tracking-tight text-white">
                Precise Image Crop
              </h3>
              <span className="text-[10px] font-mono text-white/70 bg-white/10 px-2 py-0.5 rounded-md">
                {cropPixelWidth} × {cropPixelHeight} px
              </span>
            </div>
            <p className="text-[11px] text-white/60 hidden sm:block">
              Drag inside to move. Drag any of the 8 handles to resize.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white/90 bg-white/10 hover:bg-white/20 active:bg-white/30 rounded-xl transition-all"
          >
            <X className="w-4 h-4" />
            <span>Cancel</span>
          </button>
          <button
            type="button"
            onClick={() => onApply(crop)}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0071e3] hover:bg-[#0077ed] active:scale-98 rounded-xl shadow-lg shadow-[#0071e3]/25 transition-all"
          >
            <Check className="w-4 h-4" />
            <span>Apply Crop</span>
          </button>
        </div>
      </div>

      {/* Main Image Cropping Canvas Area */}
      <div className="relative flex-1 flex items-center justify-center w-full max-w-4xl my-2 sm:my-4 overflow-hidden">
        <div
          ref={containerRef}
          className="relative max-w-full max-h-[60vh] sm:max-h-[68vh] shadow-2xl rounded-sm ring-1 ring-white/20"
          style={{
            aspectRatio: `${image.naturalWidth} / ${image.naturalHeight}`,
            height: 'auto',
          }}
        >
          {/* Base Dimmed Image */}
          <img
            src={image.originalSrc || image.src}
            alt={image.name}
            className="w-full h-full object-contain pointer-events-none filter brightness-40"
            draggable={false}
          />

          {/* Active Highlighted Crop Window */}
          <div
            className="absolute border-2 border-white cursor-move shadow-[0_0_0_9999px_rgba(0,0,0,0.65)] touch-none"
            style={{
              left: `${crop.x * 100}%`,
              top: `${crop.y * 100}%`,
              width: `${crop.width * 100}%`,
              height: `${crop.height * 100}%`,
            }}
            onPointerDown={(e) => onPointerDownHandle(e, 'move')}
          >
            {/* Clear Image Preview inside Crop Window */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <img
                src={image.originalSrc || image.src}
                alt="Cropped Preview"
                className="absolute max-w-none filter brightness-100"
                style={{
                  width: `${(1 / crop.width) * 100}%`,
                  height: `${(1 / crop.height) * 100}%`,
                  left: `-${(crop.x / crop.width) * 100}%`,
                  top: `-${(crop.y / crop.height) * 100}%`,
                }}
                draggable={false}
              />
            </div>

            {/* Rule-of-Thirds Grid */}
            <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none border border-white/40">
              <div className="border-r border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div className="border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div className="border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div />
            </div>

            {/* ================= 8 TOUCH-SAFE HANDLES ================= */}

            {/* TOP-LEFT (NW) */}
            <div
              className="absolute -top-5 -left-5 w-10 h-10 flex items-center justify-center cursor-nwse-resize z-30 touch-none"
              onPointerDown={(e) => onPointerDownHandle(e, 'nw')}
              title="Resize Top-Left"
            >
              <div className="w-3.5 h-3.5 bg-white border-2 border-[#0071e3] rounded-xs shadow-md" />
            </div>

            {/* TOP-CENTER (N) */}
            <div
              className="absolute -top-5 left-1/2 -translate-x-1/2 w-12 h-10 flex items-center justify-center cursor-ns-resize z-30 touch-none"
              onPointerDown={(e) => onPointerDownHandle(e, 'n')}
              title="Resize Top"
            >
              <div className="w-6 h-2 bg-white border border-[#0071e3] rounded-full shadow-md" />
            </div>

            {/* TOP-RIGHT (NE) */}
            <div
              className="absolute -top-5 -right-5 w-10 h-10 flex items-center justify-center cursor-nesw-resize z-30 touch-none"
              onPointerDown={(e) => onPointerDownHandle(e, 'ne')}
              title="Resize Top-Right"
            >
              <div className="w-3.5 h-3.5 bg-white border-2 border-[#0071e3] rounded-xs shadow-md" />
            </div>

            {/* MIDDLE-LEFT (W) */}
            <div
              className="absolute top-1/2 -translate-y-1/2 -left-5 w-10 h-12 flex items-center justify-center cursor-ew-resize z-30 touch-none"
              onPointerDown={(e) => onPointerDownHandle(e, 'w')}
              title="Resize Left"
            >
              <div className="w-2 h-6 bg-white border border-[#0071e3] rounded-full shadow-md" />
            </div>

            {/* MIDDLE-RIGHT (E) */}
            <div
              className="absolute top-1/2 -translate-y-1/2 -right-5 w-10 h-12 flex items-center justify-center cursor-ew-resize z-30 touch-none"
              onPointerDown={(e) => onPointerDownHandle(e, 'e')}
              title="Resize Right"
            >
              <div className="w-2 h-6 bg-white border border-[#0071e3] rounded-full shadow-md" />
            </div>

            {/* BOTTOM-LEFT (SW) */}
            <div
              className="absolute -bottom-5 -left-5 w-10 h-10 flex items-center justify-center cursor-nesw-resize z-30 touch-none"
              onPointerDown={(e) => onPointerDownHandle(e, 'sw')}
              title="Resize Bottom-Left"
            >
              <div className="w-3.5 h-3.5 bg-white border-2 border-[#0071e3] rounded-xs shadow-md" />
            </div>

            {/* BOTTOM-CENTER (S) */}
            <div
              className="absolute -bottom-5 left-1/2 -translate-x-1/2 w-12 h-10 flex items-center justify-center cursor-ns-resize z-30 touch-none"
              onPointerDown={(e) => onPointerDownHandle(e, 's')}
              title="Resize Bottom"
            >
              <div className="w-6 h-2 bg-white border border-[#0071e3] rounded-full shadow-md" />
            </div>

            {/* BOTTOM-RIGHT (SE) */}
            <div
              className="absolute -bottom-5 -right-5 w-10 h-10 flex items-center justify-center cursor-nwse-resize z-30 touch-none"
              onPointerDown={(e) => onPointerDownHandle(e, 'se')}
              title="Resize Bottom-Right"
            >
              <div className="w-3.5 h-3.5 bg-white border-2 border-[#0071e3] rounded-xs shadow-md" />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Aspect Ratio & Reset Toolbar */}
      <div className="w-full max-w-2xl flex flex-wrap items-center justify-between gap-2 p-2 bg-[#1c1c1e]/90 border border-white/10 rounded-2xl backdrop-blur-md shadow-xl text-white">
        <div className="flex flex-wrap items-center gap-1">
          <span className="text-[10px] font-semibold text-white/50 px-2 uppercase tracking-wider hidden xs:inline">
            Ratio:
          </span>
          {ASPECT_PRESETS.map((preset) => {
            const isSelected = selectedPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-xl transition-all ${
                  isSelected
                    ? 'bg-[#0071e3] text-white shadow-xs font-semibold'
                    : 'text-neutral-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white/70 hover:text-white hover:bg-white/10 active:bg-white/20 rounded-xl transition-colors ml-auto"
          title="Reset to full uncropped image"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
};
