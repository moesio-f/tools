export const A4_WIDTH = 595.28;
export const A4_HEIGHT = 841.89;
export const A4_MARGIN = 24;
export const MAX_IMAGE_EDGE = 2048;

export type PageOrientation = 'portrait' | 'landscape';

export interface ImageFit {
  orientation: PageOrientation;
  pageWidth: number;
  pageHeight: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

function positive(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 1;
}

export function fitImageOnA4(imageWidth: number, imageHeight: number): ImageFit {
  const width = positive(imageWidth);
  const height = positive(imageHeight);
  const orientation: PageOrientation = width > height ? 'landscape' : 'portrait';
  const pageWidth = orientation === 'landscape' ? A4_HEIGHT : A4_WIDTH;
  const pageHeight = orientation === 'landscape' ? A4_WIDTH : A4_HEIGHT;
  const usableWidth = Math.max(1, pageWidth - A4_MARGIN * 2);
  const usableHeight = Math.max(1, pageHeight - A4_MARGIN * 2);
  const scale = Math.min(usableWidth / width, usableHeight / height);
  const fitWidth = width * scale;
  const fitHeight = height * scale;
  return {
    orientation,
    pageWidth,
    pageHeight,
    x: (pageWidth - fitWidth) / 2,
    y: (pageHeight - fitHeight) / 2,
    width: fitWidth,
    height: fitHeight,
  };
}

export interface ImageSize {
  width: number;
  height: number;
}

export function boundImageSize(
  width: number,
  height: number,
  maxEdge = MAX_IMAGE_EDGE,
): ImageSize {
  const safeWidth = Math.max(1, Math.round(positive(width)));
  const safeHeight = Math.max(1, Math.round(positive(height)));
  const longest = Math.max(safeWidth, safeHeight);
  if (longest <= maxEdge) return { width: safeWidth, height: safeHeight };
  const scale = maxEdge / longest;
  return {
    width: Math.max(1, Math.round(safeWidth * scale)),
    height: Math.max(1, Math.round(safeHeight * scale)),
  };
}
