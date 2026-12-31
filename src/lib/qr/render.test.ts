import { describe, expect, it } from 'vitest';
import { ICONS } from './icons';
import { createQr, iconRect, iconSvgAtSize, isInRect, modulesToDraw } from './render';

describe('qr icon pool', () => {
  it('gives every icon a square intrinsic size for canvas rendering', () => {
    for (const icon of ICONS) {
      expect(icon.svg).toMatch(/<svg[^>]*width="24"[^>]*height="24"[^>]*viewBox="0 0 24 24"/);
    }
  });
});

describe('iconSvgAtSize', () => {
  it('rasterizes at the requested square size while preserving the viewBox', () => {
    const svg = ICONS[0]?.svg ?? '';
    const sized = iconSvgAtSize(svg, 128);
    const root = sized.slice(0, sized.indexOf('>'));
    expect(root).toContain('width="128"');
    expect(root).toContain('height="128"');
    expect(root).toContain('viewBox="0 0 24 24"');
    expect(root).toContain('preserveAspectRatio="xMidYMid meet"');
    expect(sized).not.toMatch(/width="24"/);
  });
});

describe('createQr', () => {
  it('creates a QR for a URL', () => {
    expect(createQr('https://example.com').ok).toBe(true);
  });

  it('reports failure when the text exceeds capacity', () => {
    expect(createQr('a'.repeat(2000)).ok).toBe(false);
  });
});

describe('iconRect', () => {
  it('is centered and covers at most 20% of the module count', () => {
    for (const size of [21, 25, 45, 177]) {
      const rect = iconRect(size);
      expect(rect).not.toBeNull();
      if (!rect) continue;
      expect(rect.w).toBeLessThanOrEqual(size * 0.2);
      expect(rect.h).toBeLessThanOrEqual(size * 0.2);
      expect(Math.abs(rect.x + rect.w / 2 - size / 2)).toBeLessThanOrEqual(1);
      expect(Math.abs(rect.y + rect.h / 2 - size / 2)).toBeLessThanOrEqual(1);
    }
  });
});

describe('isInRect', () => {
  const rect = { x: 8, y: 8, w: 4, h: 4 };

  it('detects modules inside and outside the rect', () => {
    expect(isInRect(8, 8, rect)).toBe(true);
    expect(isInRect(11, 11, rect)).toBe(true);
    expect(isInRect(7, 8, rect)).toBe(false);
    expect(isInRect(8, 12, rect)).toBe(false);
    expect(isInRect(12, 12, rect)).toBe(false);
  });
});

describe('modulesToDraw', () => {
  it('skips dark modules under the icon patch and keeps the rest', () => {
    const result = createQr('https://example.com');
    if (!result.ok) throw new Error('expected QR to be created');
    const size = result.qr.modules.size;
    const rect = iconRect(size);
    if (!rect) throw new Error('expected icon rect');

    const all = modulesToDraw(result.qr, null);
    const withIcon = modulesToDraw(result.qr, rect);

    expect(withIcon.length).toBeLessThan(all.length);
    expect(withIcon.some(({ row, col }) => isInRect(row, col, rect))).toBe(false);
    expect(all.some(({ row, col }) => isInRect(row, col, rect) && result.qr.modules.get(row, col))).toBe(true);
  });
});
