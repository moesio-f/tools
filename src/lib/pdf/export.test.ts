import { describe, expect, it } from 'vitest';
import { PDFDocument, degrees } from 'pdf-lib';
import { buildPdfBytes, classifyPdfError, inspectPdf } from './export';

async function makePdf(
  sizes: Array<[number, number]>,
  metadata?: { title?: string; author?: string },
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (const [width, height] of sizes) doc.addPage([width, height]);
  if (metadata?.title) doc.setTitle(metadata.title);
  if (metadata?.author) doc.setAuthor(metadata.author);
  return doc.save();
}

describe('pdf export', () => {
  it('merges pages in the given order, applies additive rotation and metadata', async () => {
    const a = await makePdf(
      [
        [100, 200],
        [200, 200],
      ],
      { title: 'Source A', author: 'Original' },
    );
    const b = await makePdf([[300, 200]]);

    const result = await buildPdfBytes({
      pages: [
        { sourceId: 'b', pageIndex: 0, rotation: 0 },
        { sourceId: 'a', pageIndex: 1, rotation: 90 },
      ],
      sources: new Map([
        ['a', a],
        ['b', b],
      ]),
      metadata: { title: 'Merged Title', author: 'Ana', keywords: ['one', 'two'] },
    });

    const loaded = await PDFDocument.load(result);
    expect(loaded.getPageCount()).toBe(2);
    expect(loaded.getPage(0).getSize()).toEqual({ width: 300, height: 200 });
    expect(loaded.getPage(1).getSize()).toEqual({ width: 200, height: 200 });
    expect(loaded.getPage(1).getRotation().angle).toBe(90);
    expect(loaded.getTitle()).toBe('Merged Title');
    expect(loaded.getAuthor()).toBe('Ana');
    expect(loaded.getKeywords()).toBe('one two');
  });

  it('adds workspace rotation to an existing source page rotation', async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([100, 100]);
    page.setRotation(degrees(90));
    const bytes = await doc.save();

    const result = await buildPdfBytes({
      pages: [{ sourceId: 'a', pageIndex: 0, rotation: 90 }],
      sources: new Map([['a', bytes]]),
    });
    const loaded = await PDFDocument.load(result);
    expect(loaded.getPage(0).getRotation().angle).toBe(180);
  });

  it('supports lossless object-stream saving', async () => {
    const bytes = await makePdf([[100, 100]]);
    const result = await buildPdfBytes({
      pages: [{ sourceId: 'a', pageIndex: 0, rotation: 0 }],
      sources: new Map([['a', bytes]]),
      useObjectStreams: true,
    });
    const loaded = await PDFDocument.load(result);
    expect(loaded.getPageCount()).toBe(1);
  });

  it('inspects page count and metadata', async () => {
    const bytes = await makePdf(
      [
        [100, 100],
        [100, 100],
      ],
      { title: 'Inspected', author: 'Bia' },
    );
    const info = await inspectPdf(bytes);
    expect(info.pageCount).toBe(2);
    expect(info.metadata.title).toBe('Inspected');
    expect(info.metadata.author).toBe('Bia');
  });

  it('fails on data that is not a valid PDF', async () => {
    await expect(inspectPdf(new Uint8Array([1, 2, 3]))).rejects.toThrow();
  });

  it('classifies encrypted, memory and invalid errors', () => {
    expect(
      classifyPdfError(
        new Error('Input document to `PDFDocument.load` is encrypted. You can use ...'),
      ),
    ).toBe('encrypted');
    expect(classifyPdfError(new RangeError('out of memory'))).toBe('memory');
    expect(classifyPdfError(new Error('Failed to parse PDF document'))).toBe('invalid');
  });
});
