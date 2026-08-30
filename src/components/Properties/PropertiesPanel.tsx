import React, { useState } from 'react';
import {
  AlignCenter,
  AlignHorizontalDistributeCenter,
  AlignVerticalDistributeCenter,
  ChevronDown,
  Copy,
  Crop,
  FileText,
  ImageIcon,
  Layers,
  Maximize,
  Maximize2,
  Minimize2,
  RotateCcw,
  RotateCw,
  Sliders,
  Trash2,
} from 'lucide-react';
import { useEditor } from '../../context/EditorContext';
import {
  MarginPreset,
  MARGIN_PRESETS,
  PageOrientation,
  PageSizePreset,
  PAGE_SIZES,
  UnitType,
} from '../../types';
import { convertFromMm, convertToMm, formatUnitValue, getPageDimensions } from '../../lib/units';

export const PropertiesPanel: React.FC = () => {
  const {
    activePage,
    activePageIndex,
    selectedImage,
    updateImage,
    deleteImage,
    duplicateImage,
    alignImage,
    fitImage,
    startCropping,
    bringToFront,
    bringForward,
    sendBackward,
    sendToBack,
    updatePageSettings,
    units,
    selectImage,
  } = useEditor();

  const [activeTab, setActiveTab] = useState<'object' | 'page'>('object');

  if (!activePage) {
    return (
      <aside className="w-72 h-full bg-white dark:bg-[#1c1c1e] border-l border-neutral-200/80 dark:border-neutral-800 p-4 text-[#86868b] text-xs flex items-center justify-center">
        No active page
      </aside>
    );
  }

  const pageDims = getPageDimensions(activePage.pageSize, activePage.orientation, activePage.customWidth, activePage.customHeight);

  return (
    <aside className="w-80 h-full bg-white dark:bg-[#1c1c1e] border-l border-neutral-200/80 dark:border-neutral-800 flex flex-col select-none shrink-0 z-10">
      {/* Header Tabs */}
      <div className="p-2 border-b border-neutral-200/80 dark:border-neutral-800 flex items-center gap-1 bg-neutral-50/50 dark:bg-neutral-900/50">
        <button
          onClick={() => setActiveTab('object')}
          className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'object'
              ? 'bg-white dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-[#f5f5f7] shadow-2xs'
              : 'text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-white'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          Image {selectedImage ? '' : '(None)'}
        </button>

        <button
          onClick={() => setActiveTab('page')}
          className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'page'
              ? 'bg-white dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-[#f5f5f7] shadow-2xs'
              : 'text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-white'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          Page Setup
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4.5 text-xs text-[#1d1d1f] dark:text-[#f5f5f7]">
        {activeTab === 'object' && selectedImage ? (
          // ==================== IMAGE OBJECT PROPERTIES ====================
          <>
            {/* Header info */}
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100 dark:border-neutral-800">
              <div className="truncate pr-2">
                <span className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] block truncate">
                  {selectedImage.name}
                </span>
                <span className="text-[11px] text-[#86868b]">
                  {selectedImage.naturalWidth} × {selectedImage.naturalHeight} px
                </span>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => duplicateImage(selectedImage.id)}
                  title="Duplicate Image"
                  className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-md text-[#86868b] hover:text-[#1d1d1f]"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteImage(selectedImage.id)}
                  title="Delete Image"
                  className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-md text-rose-600 dark:text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Quick Sizing Actions */}
            <div className="space-y-2">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#86868b] block">
                Sizing Presets
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => fitImage(selectedImage.id, 'fit-page')}
                  className="py-1.5 px-2 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200/80 dark:hover:bg-neutral-700 rounded-lg text-center font-medium transition-colors flex items-center justify-center gap-1.5 text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  <Minimize2 className="w-3.5 h-3.5 text-[#0071e3]" />
                  Fit Margins
                </button>
                <button
                  onClick={() => fitImage(selectedImage.id, 'fill-page')}
                  className="py-1.5 px-2 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200/80 dark:hover:bg-neutral-700 rounded-lg text-center font-medium transition-colors flex items-center justify-center gap-1.5 text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  <Maximize className="w-3.5 h-3.5 text-indigo-500" />
                  Fill Page
                </button>
                <button
                  onClick={() => fitImage(selectedImage.id, 'fit-width')}
                  className="py-1.5 px-2 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200/80 dark:hover:bg-neutral-700 rounded-lg text-center font-medium transition-colors text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  Fit Width
                </button>
                <button
                  onClick={() => fitImage(selectedImage.id, 'original')}
                  className="py-1.5 px-2 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200/80 dark:hover:bg-neutral-700 rounded-lg text-center font-medium transition-colors text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  Original Size
                </button>
              </div>
            </div>

            {/* Alignment Controls */}
            <div className="space-y-2">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#86868b] block">
                Alignment
              </label>

              {/* Center on page button */}
              <button
                onClick={() => alignImage(selectedImage.id, 'center-page')}
                className="w-full py-1.5 px-3 bg-[#0071e3]/10 hover:bg-[#0071e3]/20 text-[#0071e3] dark:text-[#2997ff] font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                <AlignCenter className="w-3.5 h-3.5" />
                Center on Page
              </button>

              {/* Matrix align buttons */}
              <div className="grid grid-cols-3 gap-1 pt-0.5">
                <button
                  onClick={() => alignImage(selectedImage.id, 'left')}
                  className="py-1.5 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200/80 dark:hover:bg-neutral-700 rounded-md font-medium text-center text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  Left
                </button>
                <button
                  onClick={() => alignImage(selectedImage.id, 'center-h')}
                  className="py-1.5 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200/80 dark:hover:bg-neutral-700 rounded-md font-medium text-center text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  Center H
                </button>
                <button
                  onClick={() => alignImage(selectedImage.id, 'right')}
                  className="py-1.5 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200/80 dark:hover:bg-neutral-700 rounded-md font-medium text-center text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  Right
                </button>
                <button
                  onClick={() => alignImage(selectedImage.id, 'top')}
                  className="py-1.5 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200/80 dark:hover:bg-neutral-700 rounded-md font-medium text-center text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  Top
                </button>
                <button
                  onClick={() => alignImage(selectedImage.id, 'middle-v')}
                  className="py-1.5 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200/80 dark:hover:bg-neutral-700 rounded-md font-medium text-center text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  Middle V
                </button>
                <button
                  onClick={() => alignImage(selectedImage.id, 'bottom')}
                  className="py-1.5 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200/80 dark:hover:bg-neutral-700 rounded-md font-medium text-center text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  Bottom
                </button>
              </div>
            </div>

            {/* Exact Position & Dimensions */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-semibold uppercase tracking-wider text-[#86868b]">
                  Transform ({units})
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {/* X Position */}
                <div className="flex items-center bg-neutral-100 dark:bg-neutral-800 rounded-lg px-2.5 py-1.5 border border-neutral-200/60 dark:border-neutral-700/60">
                  <span className="text-[#86868b] font-mono text-[11px] w-4">X</span>
                  <input
                    type="number"
                    step="0.5"
                    value={formatUnitValue(selectedImage.x, units)}
                    onChange={(e) => {
                      const mmVal = convertToMm(parseFloat(e.target.value) || 0, units);
                      updateImage(selectedImage.id, { x: Math.round(mmVal * 10) / 10 });
                    }}
                    className="w-full bg-transparent text-right font-mono outline-none text-[#1d1d1f] dark:text-white text-xs"
                  />
                  <span className="text-[10px] text-[#86868b] ml-1">{units}</span>
                </div>

                {/* Y Position */}
                <div className="flex items-center bg-neutral-100 dark:bg-neutral-800 rounded-lg px-2.5 py-1.5 border border-neutral-200/60 dark:border-neutral-700/60">
                  <span className="text-[#86868b] font-mono text-[11px] w-4">Y</span>
                  <input
                    type="number"
                    step="0.5"
                    value={formatUnitValue(selectedImage.y, units)}
                    onChange={(e) => {
                      const mmVal = convertToMm(parseFloat(e.target.value) || 0, units);
                      updateImage(selectedImage.id, { y: Math.round(mmVal * 10) / 10 });
                    }}
                    className="w-full bg-transparent text-right font-mono outline-none text-[#1d1d1f] dark:text-white text-xs"
                  />
                  <span className="text-[10px] text-[#86868b] ml-1">{units}</span>
                </div>

                {/* Width */}
                <div className="flex items-center bg-neutral-100 dark:bg-neutral-800 rounded-lg px-2.5 py-1.5 border border-neutral-200/60 dark:border-neutral-700/60">
                  <span className="text-[#86868b] font-mono text-[11px] w-4">W</span>
                  <input
                    type="number"
                    step="1"
                    min="5"
                    value={formatUnitValue(selectedImage.width, units)}
                    onChange={(e) => {
                      const mmW = convertToMm(parseFloat(e.target.value) || 10, units);
                      const ratio = selectedImage.aspectRatio || 1;
                      updateImage(selectedImage.id, {
                        width: Math.round(mmW * 10) / 10,
                        height: Math.round((mmW / ratio) * 10) / 10,
                      });
                    }}
                    className="w-full bg-transparent text-right font-mono outline-none text-[#1d1d1f] dark:text-white text-xs"
                  />
                  <span className="text-[10px] text-[#86868b] ml-1">{units}</span>
                </div>

                {/* Height */}
                <div className="flex items-center bg-neutral-100 dark:bg-neutral-800 rounded-lg px-2.5 py-1.5 border border-neutral-200/60 dark:border-neutral-700/60">
                  <span className="text-[#86868b] font-mono text-[11px] w-4">H</span>
                  <input
                    type="number"
                    step="1"
                    min="5"
                    value={formatUnitValue(selectedImage.height, units)}
                    onChange={(e) => {
                      const mmH = convertToMm(parseFloat(e.target.value) || 10, units);
                      const ratio = selectedImage.aspectRatio || 1;
                      updateImage(selectedImage.id, {
                        height: Math.round(mmH * 10) / 10,
                        width: Math.round(mmH * ratio * 10) / 10,
                      });
                    }}
                    className="w-full bg-transparent text-right font-mono outline-none text-[#1d1d1f] dark:text-white text-xs"
                  />
                  <span className="text-[10px] text-[#86868b] ml-1">{units}</span>
                </div>
              </div>
            </div>

            {/* Rotation Control */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-semibold uppercase tracking-wider text-[#86868b]">
                  Rotation ({selectedImage.rotation}°)
                </label>
                <div className="flex items-center gap-1">
                  {[0, 90, 180, 270].map((deg) => (
                    <button
                      key={deg}
                      onClick={() => updateImage(selectedImage.id, { rotation: deg })}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                        selectedImage.rotation === deg
                          ? 'bg-[#0071e3] text-white font-semibold'
                          : 'bg-neutral-100 dark:bg-neutral-800 text-[#86868b]'
                      }`}
                    >
                      {deg}°
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="range"
                min="0"
                max="360"
                step="1"
                value={selectedImage.rotation}
                onChange={(e) => updateImage(selectedImage.id, { rotation: Number(e.target.value) })}
                className="w-full accent-[#0071e3] h-1.5 bg-neutral-200 dark:bg-neutral-700 rounded-lg cursor-pointer"
              />
            </div>

            {/* Opacity Control */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-semibold uppercase tracking-wider text-[#86868b]">
                  Opacity ({Math.round(selectedImage.opacity * 100)}%)
                </label>
              </div>
              <input
                type="range"
                min="0.05"
                max="1"
                step="0.05"
                value={selectedImage.opacity}
                onChange={(e) => updateImage(selectedImage.id, { opacity: parseFloat(e.target.value) })}
                className="w-full accent-[#0071e3] h-1.5 bg-neutral-200 dark:bg-neutral-700 rounded-lg cursor-pointer"
              />
            </div>

            {/* Crop Button */}
            <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 space-y-1.5">
              <button
                onClick={() => startCropping(selectedImage.id)}
                className="w-full py-2 px-3 bg-neutral-100 dark:bg-neutral-800 hover:bg-[#0071e3]/10 hover:text-[#0071e3] dark:hover:text-[#2997ff] rounded-xl font-semibold flex items-center justify-center gap-2 transition-all border border-neutral-200/60 dark:border-neutral-700 text-[#1d1d1f] dark:text-[#f5f5f7]"
              >
                <Crop className="w-4 h-4" />
                {selectedImage.crop ? 'Adjust Crop' : 'Crop Image'}
              </button>

              {selectedImage.crop && (
                <button
                  onClick={() => {
                    const originalRatio = selectedImage.naturalWidth / selectedImage.naturalHeight;
                    const newHeight = selectedImage.width / originalRatio;
                    updateImage(selectedImage.id, {
                      crop: undefined,
                      aspectRatio: originalRatio,
                      height: Math.round(newHeight * 10) / 10,
                    });
                  }}
                  className="w-full py-1.5 px-3 bg-neutral-100 dark:bg-neutral-800/60 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30 dark:hover:text-rose-400 text-neutral-600 dark:text-neutral-400 rounded-xl font-medium flex items-center justify-center gap-1.5 transition-all text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to Full Image</span>
                </button>
              )}
            </div>
          </>
        ) : activeTab === 'object' && !selectedImage ? (
          // Empty Image Selection
          <div className="py-12 flex flex-col items-center justify-center text-center text-[#86868b] space-y-3">
            <ImageIcon className="w-8 h-8 stroke-1 text-neutral-300 dark:text-neutral-600" />
            <div>
              <p className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">No Image Selected</p>
              <p className="text-[11px] mt-1 text-[#86868b]">Click any image on the canvas to adjust position, size, and rotation.</p>
            </div>
            {activePage.images.length > 0 && (
              <div className="w-full space-y-1.5 pt-4 text-left">
                <label className="text-[10px] font-semibold uppercase tracking-wider text-[#86868b]">
                  Images on this page:
                </label>
                {activePage.images.map((img) => (
                  <button
                    key={img.id}
                    onClick={() => selectImage(img.id)}
                    className="w-full p-2 bg-neutral-50 dark:bg-neutral-800/60 hover:bg-[#0071e3]/10 rounded-lg flex items-center justify-between text-[#1d1d1f] dark:text-[#f5f5f7] transition-colors"
                  >
                    <span className="truncate max-w-[180px] font-medium">{img.name}</span>
                    <span className="text-[10px] text-[#86868b] font-mono">
                      {Math.round(img.width)}×{Math.round(img.height)}mm
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          // ==================== PAGE SETUP PROPERTIES ====================
          <>
            {/* Page Title & Number */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#86868b] block">
                Page Title
              </label>
              <input
                type="text"
                value={activePage.title}
                onChange={(e) => updatePageSettings(activePageIndex, { title: e.target.value })}
                className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-lg px-3 py-1.5 border border-neutral-200/60 dark:border-neutral-700 text-[#1d1d1f] dark:text-white font-medium outline-none text-xs"
              />
            </div>

            {/* Page Size Preset */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#86868b] block">
                Page Size
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['A4', 'A3', 'A5', 'Letter', 'Legal', 'Custom'] as PageSizePreset[]).map((preset) => (
                  <button
                    key={preset}
                    onClick={() => updatePageSettings(activePageIndex, { pageSize: preset })}
                    className={`py-1.5 px-2 rounded-lg font-medium text-center transition-all ${
                      activePage.pageSize === preset
                        ? 'bg-[#0071e3] text-white shadow-2xs font-semibold'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-[#1d1d1f] dark:text-[#f5f5f7] hover:bg-neutral-200/80 dark:hover:bg-neutral-700'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom dimensions if preset is Custom */}
            {activePage.pageSize === 'Custom' && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="space-y-1">
                  <label className="text-[10px] text-[#86868b]">Width (mm)</label>
                  <input
                    type="number"
                    min="50"
                    max="1000"
                    value={activePage.customWidth || 210}
                    onChange={(e) =>
                      updatePageSettings(activePageIndex, {
                        customWidth: parseFloat(e.target.value) || 210,
                      })
                    }
                    className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-lg px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-[#86868b]">Height (mm)</label>
                  <input
                    type="number"
                    min="50"
                    max="1000"
                    value={activePage.customHeight || 297}
                    onChange={(e) =>
                      updatePageSettings(activePageIndex, {
                        customHeight: parseFloat(e.target.value) || 297,
                      })
                    }
                    className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-lg px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 text-xs"
                  />
                </div>
              </div>
            )}

            {/* Orientation */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#86868b] block">
                Orientation
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => updatePageSettings(activePageIndex, { orientation: 'portrait' })}
                  className={`py-2 px-3 rounded-lg flex items-center justify-center gap-2 font-medium transition-all ${
                    activePage.orientation === 'portrait'
                      ? 'bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] shadow-2xs'
                      : 'bg-neutral-100 dark:bg-neutral-800 text-[#86868b] hover:bg-neutral-200/80 dark:hover:bg-neutral-700 hover:text-[#1d1d1f]'
                  }`}
                >
                  <div className="w-3 h-4 border-2 border-current rounded-2xs" />
                  Portrait
                </button>

                <button
                  onClick={() => updatePageSettings(activePageIndex, { orientation: 'landscape' })}
                  className={`py-2 px-3 rounded-lg flex items-center justify-center gap-2 font-medium transition-all ${
                    activePage.orientation === 'landscape'
                      ? 'bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] shadow-2xs'
                      : 'bg-neutral-100 dark:bg-neutral-800 text-[#86868b] hover:bg-neutral-200/80 dark:hover:bg-neutral-700 hover:text-[#1d1d1f]'
                  }`}
                >
                  <div className="w-4 h-3 border-2 border-current rounded-2xs" />
                  Landscape
                </button>
              </div>
            </div>

            {/* Margins Settings */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-semibold uppercase tracking-wider text-[#86868b]">
                  Page Margins
                </label>
                <button
                  onClick={() =>
                    updatePageSettings(activePageIndex, {
                      showMarginGuides: !activePage.showMarginGuides,
                    })
                  }
                  className={`text-[10px] font-medium px-2 py-0.5 rounded ${
                    activePage.showMarginGuides
                      ? 'bg-[#0071e3]/10 text-[#0071e3] dark:bg-[#0071e3]/20 dark:text-[#2997ff]'
                      : 'text-[#86868b] hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  }`}
                >
                  {activePage.showMarginGuides ? 'Hide Guides' : 'Show Guides'}
                </button>
              </div>

              <div className="grid grid-cols-4 gap-1">
                {(['none', 'small', 'normal', 'large'] as Exclude<MarginPreset, 'custom'>[]).map((preset) => {
                  const data = MARGIN_PRESETS[preset];
                  const isSelected = activePage.margins.preset === preset;
                  return (
                    <button
                      key={preset}
                      onClick={() =>
                        updatePageSettings(activePageIndex, {
                          margins: { ...data, preset },
                        })
                      }
                      className={`py-1.5 px-1 rounded-lg text-center font-medium capitalize transition-all ${
                        isSelected
                          ? 'bg-[#0071e3] text-white font-semibold shadow-2xs'
                          : 'bg-neutral-100 dark:bg-neutral-800 text-[#1d1d1f] dark:text-[#f5f5f7] hover:bg-neutral-200/80 dark:hover:bg-neutral-700'
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>

              {/* Custom margin input boxes */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="flex items-center bg-neutral-100 dark:bg-neutral-800 rounded-lg px-2.5 py-1">
                  <span className="text-[10px] text-[#86868b] w-12">Top/Bottom</span>
                  <input
                    type="number"
                    min="0"
                    max="80"
                    value={activePage.margins.top}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value) || 0;
                      updatePageSettings(activePageIndex, {
                        margins: {
                          ...activePage.margins,
                          top: val,
                          bottom: val,
                          preset: 'custom',
                        },
                      });
                    }}
                    className="w-full bg-transparent text-right font-mono outline-none text-[#1d1d1f] dark:text-white text-xs"
                  />
                  <span className="text-[10px] text-[#86868b] ml-1">mm</span>
                </div>

                <div className="flex items-center bg-neutral-100 dark:bg-neutral-800 rounded-lg px-2.5 py-1">
                  <span className="text-[10px] text-[#86868b] w-12">Left/Right</span>
                  <input
                    type="number"
                    min="0"
                    max="80"
                    value={activePage.margins.left}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value) || 0;
                      updatePageSettings(activePageIndex, {
                        margins: {
                          ...activePage.margins,
                          left: val,
                          right: val,
                          preset: 'custom',
                        },
                      });
                    }}
                    className="w-full bg-transparent text-right font-mono outline-none text-[#1d1d1f] dark:text-white text-xs"
                  />
                  <span className="text-[10px] text-[#86868b] ml-1">mm</span>
                </div>
              </div>
            </div>

            {/* Background Color */}
            <div className="space-y-2">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#86868b] block">
                Page Background
              </label>
              <div className="flex items-center gap-2">
                {[
                  { label: 'White', color: '#ffffff' },
                  { label: 'Warm', color: '#fafaf9' },
                  { label: 'Cool', color: '#f8fafc' },
                  { label: 'Dark', color: '#18181b' },
                ].map((item) => (
                  <button
                    key={item.color}
                    onClick={() => updatePageSettings(activePageIndex, { backgroundColor: item.color })}
                    className={`flex-1 py-1.5 rounded-lg border text-center font-medium transition-all ${
                      activePage.backgroundColor === item.color
                        ? 'border-[#0071e3] ring-2 ring-[#0071e3]/20'
                        : 'border-neutral-200 dark:border-neutral-700'
                    }`}
                    style={{ backgroundColor: item.color }}
                  >
                    <span
                      className={`text-[10px] font-semibold ${
                        item.color === '#18181b' ? 'text-white' : 'text-[#1d1d1f]'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
};
