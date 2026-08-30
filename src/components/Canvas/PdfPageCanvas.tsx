import React, { useState } from 'react';
import { PdfPage } from '../../types';
import { useEditor } from '../../context/EditorContext';
import { getPageDimensions } from '../../lib/units';
import { ImageObject } from './ImageObject';
import { FloatingToolbar } from './FloatingToolbar';
import { SmartGuidesOverlay } from './SmartGuidesOverlay';

interface PdfPageCanvasProps {
  page: PdfPage;
  scaleMmToPx: number;
}

export const PdfPageCanvas: React.FC<PdfPageCanvasProps> = ({ page, scaleMmToPx }) => {
  const {
    selectImage,
    activeGuides,
    addImagesFromFiles,
  } = useEditor();

  const [isDragOver, setIsDragOver] = useState(false);

  const dims = getPageDimensions(page.pageSize, page.orientation, page.customWidth, page.customHeight);
  const pageWidthPx = dims.width * scaleMmToPx;
  const pageHeightPx = dims.height * scaleMmToPx;

  // Margin positions in pixels
  const marginTopPx = page.margins.top * scaleMmToPx;
  const marginRightPx = page.margins.right * scaleMmToPx;
  const marginBottomPx = page.margins.bottom * scaleMmToPx;
  const marginLeftPx = page.margins.left * scaleMmToPx;

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      selectImage(null);
    }
  };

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

  const selectedImage = page.images.find((img) => img.id === page.selectedImageId);

  return (
    <div className="relative flex items-center justify-center p-8 transition-transform duration-75">
      {/* Physical PDF Paper Sheet */}
      <div
        id="pdf-active-page-canvas"
        className={`relative transition-shadow duration-200 select-none ${
          isDragOver ? 'ring-2 ring-[#0071e3] ring-offset-4' : ''
        }`}
        style={{
          width: `${pageWidthPx}px`,
          height: `${pageHeightPx}px`,
          backgroundColor: page.backgroundColor || '#ffffff',
          boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(0, 0, 0, 0.04)',
        }}
        onClick={handleCanvasClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Printable Area / Margin Guides */}
        {page.showMarginGuides && (page.margins.top > 0 || page.margins.left > 0 || page.margins.right > 0 || page.margins.bottom > 0) && (
          <div
            className="absolute pointer-events-none border border-dashed border-neutral-300/80 dark:border-neutral-500/40 z-10"
            style={{
              top: `${marginTopPx}px`,
              left: `${marginLeftPx}px`,
              right: `${marginRightPx}px`,
              bottom: `${marginBottomPx}px`,
            }}
          >
            <div className="absolute top-1 left-1.5 text-[9px] font-medium tracking-tight text-[#86868b] select-none uppercase">
              Printable Margin ({page.margins.top}mm)
            </div>
          </div>
        )}

        {/* Render Page Images */}
        {page.images.map((img) => (
          <ImageObject
            key={img.id}
            image={img}
            page={page}
            isSelected={img.id === page.selectedImageId}
            scaleMmToPx={scaleMmToPx}
            onSelect={() => selectImage(img.id)}
          />
        ))}

        {/* Smart Alignment Guides Overlay */}
        <SmartGuidesOverlay
          guides={activeGuides}
          pageWidthPx={pageWidthPx}
          pageHeightPx={pageHeightPx}
          scaleMmToPx={scaleMmToPx}
        />

        {/* Contextual Floating Toolbar (Desktop/Tablet) */}
        {selectedImage && (
          <div className="hidden md:block">
            <FloatingToolbar
              image={selectedImage}
              page={page}
              scaleMmToPx={scaleMmToPx}
            />
          </div>
        )}

        {/* Empty Canvas Overlay Call to action */}
        {page.images.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none p-6 text-center text-[#86868b]">
            <p className="text-xs font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">Empty Page</p>
            <p className="text-[11px] text-[#86868b] mt-0.5">Drag an image here or use the sidebar</p>
          </div>
        )}
      </div>
    </div>
  );
};
