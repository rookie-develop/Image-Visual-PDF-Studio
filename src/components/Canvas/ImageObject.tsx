import React, { useState, useRef, useEffect, useCallback } from 'react';
import { PageImage, PdfPage } from '../../types';
import { useEditor } from '../../context/EditorContext';
import { getPageDimensions } from '../../lib/units';

interface ImageObjectProps {
  image: PageImage;
  page: PdfPage;
  isSelected: boolean;
  scaleMmToPx: number;
  onSelect: () => void;
}

type InteractionMode = 'idle' | 'dragging' | 'resizing' | 'rotating';

export const ImageObject: React.FC<ImageObjectProps> = ({
  image,
  page,
  isSelected,
  scaleMmToPx,
  onSelect,
}) => {
  const {
    updateImage,
    calculateSnapping,
    setActiveGuides,
    startCropping,
    units,
  } = useEditor();

  const [interactionMode, setInteractionMode] = useState<InteractionMode>('idle');
  const [activeHandle, setActiveHandle] = useState<string>('');
  const [liveInfo, setLiveInfo] = useState<string>('');

  const interactionStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    imgX: number;
    imgY: number;
    imgW: number;
    imgH: number;
    rotation: number;
    aspectRatio: number;
    centerScreenX: number;
    centerScreenY: number;
  }>({
    pointerX: 0,
    pointerY: 0,
    imgX: 0,
    imgY: 0,
    imgW: 0,
    imgH: 0,
    rotation: 0,
    aspectRatio: 1,
    centerScreenX: 0,
    centerScreenY: 0,
  });

  const pageDims = getPageDimensions(page.pageSize, page.orientation, page.customWidth, page.customHeight);

  // Position and dimensions in px
  const leftPx = image.x * scaleMmToPx;
  const topPx = image.y * scaleMmToPx;
  const widthPx = image.width * scaleMmToPx;
  const heightPx = image.height * scaleMmToPx;

  // 1. Drag / Move Pointer Down
  const handlePointerDownMove = (e: React.PointerEvent) => {
    if (e.button !== 0) return; // Only primary button
    e.stopPropagation();
    onSelect();

    interactionStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      imgX: image.x,
      imgY: image.y,
      imgW: image.width,
      imgH: image.height,
      rotation: image.rotation,
      aspectRatio: image.aspectRatio || image.width / image.height,
      centerScreenX: 0,
      centerScreenY: 0,
    };

    setInteractionMode('dragging');
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  // 2. Resize Handle Pointer Down
  const handlePointerDownResize = (e: React.PointerEvent, handle: string) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();

    interactionStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      imgX: image.x,
      imgY: image.y,
      imgW: image.width,
      imgH: image.height,
      rotation: image.rotation,
      aspectRatio: image.aspectRatio || image.width / image.height,
      centerScreenX: 0,
      centerScreenY: 0,
    };

    setActiveHandle(handle);
    setInteractionMode('resizing');
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  // 3. Rotation Knob Pointer Down
  const handlePointerDownRotate = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();

    const target = e.currentTarget as HTMLElement;
    const parentBox = target.parentElement?.getBoundingClientRect();
    const centerX = parentBox ? parentBox.left + parentBox.width / 2 : e.clientX;
    const centerY = parentBox ? parentBox.top + parentBox.height / 2 : e.clientY;

    interactionStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      imgX: image.x,
      imgY: image.y,
      imgW: image.width,
      imgH: image.height,
      rotation: image.rotation,
      aspectRatio: image.aspectRatio || image.width / image.height,
      centerScreenX: centerX,
      centerScreenY: centerY,
    };

    setInteractionMode('rotating');
    target.setPointerCapture(e.pointerId);
  };

  // Pointer Move Handler
  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (interactionMode === 'idle') return;

      const start = interactionStartRef.current;
      const deltaScreenX = e.clientX - start.pointerX;
      const deltaScreenY = e.clientY - start.pointerY;
      const deltaMmX = deltaScreenX / scaleMmToPx;
      const deltaMmY = deltaScreenY / scaleMmToPx;

      if (interactionMode === 'dragging') {
        const rawX = start.imgX + deltaMmX;
        const rawY = start.imgY + deltaMmY;

        // Snapping calculations
        const { snappedX, snappedY, guides } = calculateSnapping(
          rawX,
          rawY,
          image.width,
          image.height,
          pageDims.width,
          pageDims.height,
          page.margins
        );

        setActiveGuides(guides);
        updateImage(image.id, { x: snappedX, y: snappedY }, false);
        setLiveInfo(`X: ${snappedX.toFixed(1)} ${units} • Y: ${snappedY.toFixed(1)} ${units}`);
      } else if (interactionMode === 'resizing') {
        let newW = start.imgW;
        let newH = start.imgH;
        let newX = start.imgX;
        let newY = start.imgY;
        const ratio = start.aspectRatio || 1;

        if (activeHandle === 'se') {
          newW = Math.max(10, start.imgW + deltaMmX);
          newH = newW / ratio;
        } else if (activeHandle === 'sw') {
          newW = Math.max(10, start.imgW - deltaMmX);
          newH = newW / ratio;
          newX = start.imgX + (start.imgW - newW);
        } else if (activeHandle === 'ne') {
          newW = Math.max(10, start.imgW + deltaMmX);
          newH = newW / ratio;
          newY = start.imgY + (start.imgH - newH);
        } else if (activeHandle === 'nw') {
          newW = Math.max(10, start.imgW - deltaMmX);
          newH = newW / ratio;
          newX = start.imgX + (start.imgW - newW);
          newY = start.imgY + (start.imgH - newH);
        } else if (activeHandle === 'e') {
          newW = Math.max(10, start.imgW + deltaMmX);
          newH = newW / ratio;
        } else if (activeHandle === 'w') {
          newW = Math.max(10, start.imgW - deltaMmX);
          newH = newW / ratio;
          newX = start.imgX + (start.imgW - newW);
        } else if (activeHandle === 's') {
          newH = Math.max(10, start.imgH + deltaMmY);
          newW = newH * ratio;
        } else if (activeHandle === 'n') {
          newH = Math.max(10, start.imgH - deltaMmY);
          newW = newH * ratio;
          newY = start.imgY + (start.imgH - newH);
        }

        newW = Math.round(newW * 10) / 10;
        newH = Math.round(newH * 10) / 10;
        newX = Math.round(newX * 10) / 10;
        newY = Math.round(newY * 10) / 10;

        updateImage(image.id, { width: newW, height: newH, x: newX, y: newY }, false);
        setLiveInfo(`${newW.toFixed(1)} × ${newH.toFixed(1)} ${units}`);
      } else if (interactionMode === 'rotating') {
        const radians = Math.atan2(e.clientY - start.centerScreenY, e.clientX - start.centerScreenX);
        let degrees = (radians * 180) / Math.PI + 90; // +90 because handle is at top
        if (degrees < 0) degrees += 360;
        if (degrees >= 360) degrees -= 360;

        // Angle snapping near 0, 90, 180, 270 or shift key 15 deg
        if (Math.abs(degrees - 0) < 3 || Math.abs(degrees - 360) < 3) degrees = 0;
        else if (Math.abs(degrees - 90) < 3) degrees = 90;
        else if (Math.abs(degrees - 180) < 3) degrees = 180;
        else if (Math.abs(degrees - 270) < 3) degrees = 270;
        else if (e.shiftKey) {
          degrees = Math.round(degrees / 15) * 15;
        }

        degrees = Math.round(degrees * 10) / 10;
        updateImage(image.id, { rotation: degrees }, false);
        setLiveInfo(`${degrees.toFixed(1)}°`);
      }
    },
    [
      interactionMode,
      activeHandle,
      scaleMmToPx,
      calculateSnapping,
      image.width,
      image.height,
      image.id,
      pageDims.width,
      pageDims.height,
      page.margins,
      setActiveGuides,
      updateImage,
      units,
    ]
  );

  // Pointer Up Handler
  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (interactionMode !== 'idle') {
        try {
          (e.target as HTMLElement).releasePointerCapture(e.pointerId);
        } catch (err) {
          console.warn(err);
        }
        // Save history snapshot on end of interaction
        updateImage(image.id, {}, true);
        setActiveGuides([]);
        setInteractionMode('idle');
        setLiveInfo('');
      }
    },
    [interactionMode, image.id, updateImage, setActiveGuides]
  );

  // Double click on image to trigger crop
  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    startCropping(image.id);
  };

  return (
    <div
      className={`absolute group select-none ${
        isSelected ? 'z-20' : 'hover:ring-1 hover:ring-[#0071e3]/40'
      }`}
      style={{
        left: `${leftPx}px`,
        top: `${topPx}px`,
        width: `${widthPx}px`,
        height: `${heightPx}px`,
        transform: `rotate(${image.rotation}deg)`,
        transformOrigin: 'center center',
        zIndex: image.zIndex + (isSelected ? 100 : 0),
        cursor: interactionMode === 'dragging' ? 'grabbing' : 'grab',
      }}
      onPointerDown={handlePointerDownMove}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onDoubleClick={handleDoubleClick}
    >
      {/* Visual Image Render (With Crop container if cropped) */}
      <div
        className="w-full h-full relative overflow-hidden rounded-xs"
        style={{
          opacity: image.opacity,
        }}
      >
        {image.crop ? (
          <div className="w-full h-full relative overflow-hidden pointer-events-none">
            <img
              src={image.originalSrc || image.src}
              alt={image.name}
              className="absolute max-w-none pointer-events-none filter drop-shadow-xs"
              style={{
                width: `${(1 / image.crop.width) * 100}%`,
                height: `${(1 / image.crop.height) * 100}%`,
                left: `-${(image.crop.x / image.crop.width) * 100}%`,
                top: `-${(image.crop.y / image.crop.height) * 100}%`,
              }}
              draggable={false}
            />
          </div>
        ) : (
          <img
            src={image.originalSrc || image.src}
            alt={image.name}
            className="w-full h-full object-fill pointer-events-none filter drop-shadow-xs"
            draggable={false}
          />
        )}
      </div>

      {/* Selected Bounding Box & Controls */}
      {isSelected && (
        <>
          {/* Active selection outline */}
          <div className="absolute -inset-[1.5px] border-[1.5px] border-[#0071e3] pointer-events-none rounded-xs shadow-2xs" />

          {/* Live Dimension / Rotation / Coordinate Pill Badge */}
          {liveInfo && (
            <div className="absolute -bottom-7 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-[#1d1d1f] text-white text-[10px] font-medium tracking-tight rounded-full shadow-md whitespace-nowrap pointer-events-none z-40">
              {liveInfo}
            </div>
          )}

          {/* Rotation Stem & Knob with large touch hit area */}
          <div
            className="absolute -top-10 left-1/2 -translate-x-1/2 w-9 h-10 flex flex-col items-center justify-end cursor-grab active:cursor-grabbing z-30 touch-none"
            onPointerDown={handlePointerDownRotate}
            title="Rotate Image"
          >
            <div className="w-4 h-4 rounded-full bg-white border-2 border-[#0071e3] shadow-md hover:scale-110 active:scale-125 transition-transform flex items-center justify-center" />
            <div className="w-[1.5px] h-3.5 bg-[#0071e3]" />
          </div>

          {/* 4 Corner Resize Handles with generous 32px touch target */}
          {/* North-West */}
          <div
            className="absolute -top-4 -left-4 w-8 h-8 flex items-center justify-center cursor-nwse-resize z-30 touch-none"
            onPointerDown={(e) => handlePointerDownResize(e, 'nw')}
          >
            <div className="w-3 h-3 bg-white border-2 border-[#0071e3] rounded-xs shadow-2xs hover:scale-125 transition-transform" />
          </div>

          {/* North-East */}
          <div
            className="absolute -top-4 -right-4 w-8 h-8 flex items-center justify-center cursor-nesw-resize z-30 touch-none"
            onPointerDown={(e) => handlePointerDownResize(e, 'ne')}
          >
            <div className="w-3 h-3 bg-white border-2 border-[#0071e3] rounded-xs shadow-2xs hover:scale-125 transition-transform" />
          </div>

          {/* South-West */}
          <div
            className="absolute -bottom-4 -left-4 w-8 h-8 flex items-center justify-center cursor-nesw-resize z-30 touch-none"
            onPointerDown={(e) => handlePointerDownResize(e, 'sw')}
          >
            <div className="w-3 h-3 bg-white border-2 border-[#0071e3] rounded-xs shadow-2xs hover:scale-125 transition-transform" />
          </div>

          {/* South-East */}
          <div
            className="absolute -bottom-4 -right-4 w-8 h-8 flex items-center justify-center cursor-nwse-resize z-30 touch-none"
            onPointerDown={(e) => handlePointerDownResize(e, 'se')}
          >
            <div className="w-3 h-3 bg-white border-2 border-[#0071e3] rounded-xs shadow-2xs hover:scale-125 transition-transform" />
          </div>

          {/* 4 Edge Midpoint Handles with generous touch target */}
          {/* North */}
          <div
            className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-8 h-7 flex items-center justify-center cursor-ns-resize z-30 touch-none"
            onPointerDown={(e) => handlePointerDownResize(e, 'n')}
          >
            <div className="w-4 h-1.5 bg-white border border-[#0071e3] rounded-full shadow-2xs" />
          </div>

          {/* South */}
          <div
            className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 w-8 h-7 flex items-center justify-center cursor-ns-resize z-30 touch-none"
            onPointerDown={(e) => handlePointerDownResize(e, 's')}
          >
            <div className="w-4 h-1.5 bg-white border border-[#0071e3] rounded-full shadow-2xs" />
          </div>

          {/* West */}
          <div
            className="absolute -left-3.5 top-1/2 -translate-y-1/2 w-7 h-8 flex items-center justify-center cursor-ew-resize z-30 touch-none"
            onPointerDown={(e) => handlePointerDownResize(e, 'w')}
          >
            <div className="w-1.5 h-4 bg-white border border-[#0071e3] rounded-full shadow-2xs" />
          </div>

          {/* East */}
          <div
            className="absolute -right-3.5 top-1/2 -translate-y-1/2 w-7 h-8 flex items-center justify-center cursor-ew-resize z-30 touch-none"
            onPointerDown={(e) => handlePointerDownResize(e, 'e')}
          >
            <div className="w-1.5 h-4 bg-white border border-[#0071e3] rounded-full shadow-2xs" />
          </div>
        </>
      )}
    </div>
  );
};
