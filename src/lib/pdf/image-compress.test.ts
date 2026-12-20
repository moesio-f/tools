import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import {
  boundImageDimensions,
  collectImageCandidates,
  maxImageEdgeForDpi,
  unfilterPngPredictor,
} from './image-compress';

const PNG_1X1 = Uint8Array.from(
  atob(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M/wHwAF/gL+X8Z7WQAAAABJRU5ErkJggg==',
  ),
  (char) => char.charCodeAt(0),
);

describe('pdf image compression helpers', () => {
  it('derives the image pixel cap from the target DPI and bounds dimensions', () => {
    expect(maxImageEdgeForDpi(150)).toBe(1754);
    expect(maxImageEdgeForDpi(110)).toBe(1286);
    expect(boundImageDimensions(4000, 3000, 1754)).toEqual({ width: 1754, height: 1316 });
    expect(boundImageDimensions(800, 600, 1754)).toEqual({ width: 800, height: 600 });
  });

  it('unfilters PNG predictor rows', () => {
    const rowBytes = 3;
    const raw = new Uint8Array([
      0, 10, 20, 30,
      1, 5, 5, 5,
      2, 2, 2, 2,
    ]);
    const result = unfilterPngPredictor(raw, rowBytes, 3, 1, 8);
    expect([...result]).toEqual([
      10, 20, 30,
      5, 10, 15,
      7, 12, 17,
    ]);
  });

  it('collects supported image streams and ignores unsupported or masked images', async () => {
    const doc = await PDFDocument.create();
    const png = await doc.embedPng(PNG_1X1);
    const page = doc.addPage([100, 100]);
    page.drawImage(png, { x: 0, y: 0, width: 50, height: 50 });
    const loaded = await PDFDocument.load(await doc.save());
    const candidates = collectImageCandidates(loaded);
    expect(candidates).toHaveLength(1);
    expect(candidates[0]?.filter).toBe('FlateDecode');
    expect(candidates[0]?.width).toBe(1);
    expect(candidates[0]?.height).toBe(1);
  });
});
