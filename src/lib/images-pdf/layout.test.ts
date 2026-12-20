import { describe, expect, it } from 'vitest';
import { formatBytes } from '../format';
import {
  A4_HEIGHT,
  A4_MARGIN,
  A4_WIDTH,
  MAX_IMAGE_EDGE,
  boundImageSize,
  fitImageOnA4,
} from './layout';

describe('A4 image layout', () => {
  it('uses portrait pages for portrait images with preserved aspect ratio and white margins', () => {
    const fit = fitImageOnA4(1000, 2000);
    expect(fit.orientation).toBe('portrait');
    expect(fit.pageWidth).toBe(A4_WIDTH);
    expect(fit.pageHeight).toBe(A4_HEIGHT);
    expect(fit.width / fit.height).toBeCloseTo(0.5);
    expect(fit.height).toBeCloseTo(A4_HEIGHT - A4_MARGIN * 2);
    expect(fit.y).toBeCloseTo(A4_MARGIN);
    expect(fit.x).toBeCloseTo((A4_WIDTH - fit.width) / 2);
    expect(fit.x).toBeGreaterThanOrEqual(A4_MARGIN);
  });

  it('uses landscape pages for landscape images', () => {
    const fit = fitImageOnA4(3000, 2000);
    expect(fit.orientation).toBe('landscape');
    expect(fit.pageWidth).toBe(A4_HEIGHT);
    expect(fit.pageHeight).toBe(A4_WIDTH);
    expect(fit.width / fit.height).toBeCloseTo(1.5);
    expect(fit.width).toBeCloseTo(A4_HEIGHT - A4_MARGIN * 2);
    expect(fit.x).toBeCloseTo(A4_MARGIN);
    expect(fit.y).toBeCloseTo((A4_WIDTH - fit.height) / 2);
    expect(fit.y).toBeGreaterThanOrEqual(A4_MARGIN);
  });

  it('defaults square images to portrait pages', () => {
    const fit = fitImageOnA4(500, 500);
    expect(fit.orientation).toBe('portrait');
    expect(fit.pageWidth).toBe(A4_WIDTH);
    expect(fit.width).toBeCloseTo(fit.height);
    expect(fit.x).toBeCloseTo((fit.pageWidth - fit.width) / 2);
    expect(fit.y).toBeCloseTo((fit.pageHeight - fit.height) / 2);
  });

  it('fits extreme aspect ratios inside the margins without cropping', () => {
    const wide = fitImageOnA4(10000, 100);
    expect(wide.orientation).toBe('landscape');
    expect(wide.width).toBeLessThanOrEqual(wide.pageWidth - A4_MARGIN * 2 + 0.001);
    expect(wide.height).toBeLessThanOrEqual(wide.pageHeight - A4_MARGIN * 2 + 0.001);
    expect(wide.width / wide.height).toBeCloseTo(100);
    expect(wide.x).toBeGreaterThanOrEqual(A4_MARGIN - 0.001);
    expect(wide.y).toBeGreaterThanOrEqual(A4_MARGIN - 0.001);

    const tall = fitImageOnA4(100, 10000);
    expect(tall.orientation).toBe('portrait');
    expect(tall.height).toBeCloseTo(A4_HEIGHT - A4_MARGIN * 2);
    expect(tall.width / tall.height).toBeCloseTo(0.01);
  });

  it('bounds oversized images to the max long edge preserving aspect ratio', () => {
    const large = boundImageSize(4000, 3000);
    expect(Math.max(large.width, large.height)).toBe(MAX_IMAGE_EDGE);
    expect(large.width / large.height).toBeCloseTo(4 / 3, 2);

    const tall = boundImageSize(1000, 4096);
    expect(tall.height).toBe(MAX_IMAGE_EDGE);
    expect(tall.width).toBeCloseTo(500, 0);

    expect(boundImageSize(800, 600)).toEqual({ width: 800, height: 600 });
  });
});

describe('formatBytes', () => {
  it('formats byte counts in pt-BR units', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2 KB');
    expect(formatBytes(1024 * 1024 * 1.5)).toBe('1,5 MB');
  });
});
