import { PageOrientation, PageSizePreset, PAGE_SIZES, UnitType } from '../types';

export const MM_PER_INCH = 25.4;
export const POINTS_PER_INCH = 72;
export const MM_PER_POINT = MM_PER_INCH / POINTS_PER_INCH; // ~0.352778 mm

export function mmToInches(mm: number): number {
  return mm / MM_PER_INCH;
}

export function inchesToMm(inches: number): number {
  return inches * MM_PER_INCH;
}

export function mmToPoints(mm: number): number {
  return mm / MM_PER_POINT;
}

export function pointsToMm(points: number): number {
  return points * MM_PER_POINT;
}

export function convertFromMm(valInMm: number, targetUnit: UnitType): number {
  if (targetUnit === 'in') return mmToInches(valInMm);
  if (targetUnit === 'pt') return mmToPoints(valInMm);
  return valInMm;
}

export function convertToMm(val: number, sourceUnit: UnitType): number {
  if (sourceUnit === 'in') return inchesToMm(val);
  if (sourceUnit === 'pt') return pointsToMm(val);
  return val;
}

export function formatUnitValue(valInMm: number, unit: UnitType, decimals = 1): string {
  const converted = convertFromMm(valInMm, unit);
  return Number(converted.toFixed(decimals)).toString();
}

/**
 * Returns physical dimensions in mm given preset or custom dimensions and orientation
 */
export function getPageDimensions(
  pageSize: PageSizePreset,
  orientation: PageOrientation,
  customWidth = 210,
  customHeight = 297
): { width: number; height: number } {
  let baseW: number;
  let baseH: number;

  if (pageSize === 'Custom') {
    baseW = customWidth > 0 ? customWidth : 210;
    baseH = customHeight > 0 ? customHeight : 297;
  } else {
    const preset = PAGE_SIZES[pageSize];
    baseW = preset.width;
    baseH = preset.height;
  }

  if (orientation === 'landscape') {
    const w = Math.max(baseW, baseH);
    const h = Math.min(baseW, baseH);
    return { width: w, height: h };
  } else {
    const w = Math.min(baseW, baseH);
    const h = Math.max(baseW, baseH);
    return { width: w, height: h };
  }
}
