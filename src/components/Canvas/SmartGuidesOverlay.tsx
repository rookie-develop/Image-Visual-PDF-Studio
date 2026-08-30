import React from 'react';
import { SmartGuide } from '../../types';

interface SmartGuidesOverlayProps {
  guides: SmartGuide[];
  pageWidthPx: number;
  pageHeightPx: number;
  scaleMmToPx: number;
}

export const SmartGuidesOverlay: React.FC<SmartGuidesOverlayProps> = ({
  guides,
  pageWidthPx,
  pageHeightPx,
  scaleMmToPx,
}) => {
  if (!guides || guides.length === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
      {guides.map((guide, idx) => {
        const posPx = guide.position * scaleMmToPx;
        if (guide.type === 'vertical') {
          return (
            <div
              key={`v-${idx}-${posPx}`}
              className="absolute top-0 bottom-0 flex flex-col items-center"
              style={{ left: `${posPx}px`, transform: 'translateX(-50%)' }}
            >
              <div className="w-[1.5px] h-full bg-rose-500 shadow-[0_0_4px_rgba(244,63,94,0.5)]" />
              {guide.label && (
                <span className="absolute top-2 px-1.5 py-0.5 text-[10px] font-medium tracking-wide bg-rose-500 text-white rounded-full shadow-sm whitespace-nowrap">
                  {guide.label}
                </span>
              )}
            </div>
          );
        } else {
          return (
            <div
              key={`h-${idx}-${posPx}`}
              className="absolute left-0 right-0 flex items-center justify-center"
              style={{ top: `${posPx}px`, transform: 'translateY(-50%)' }}
            >
              <div className="h-[1.5px] w-full bg-rose-500 shadow-[0_0_4px_rgba(244,63,94,0.5)]" />
              {guide.label && (
                <span className="absolute left-2 px-1.5 py-0.5 text-[10px] font-medium tracking-wide bg-rose-500 text-white rounded-full shadow-sm whitespace-nowrap">
                  {guide.label}
                </span>
              )}
            </div>
          );
        }
      })}
    </div>
  );
};
