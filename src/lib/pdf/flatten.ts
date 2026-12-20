import 'pdfjs-dist/build/pdf.worker.mjs';
import { getDocument, type PDFDocumentProxy } from 'pdfjs-dist';
import { PDFDocument } from 'pdf-lib';
import { pdfjsAssetUrl } from './assets';
import { applyMetadata } from './export';
import type { PdfMetadata } from './model';
import type { FlattenRenderOptions } from './presets';
import type { ExportPageInput } from './protocol';

class OffscreenCanvasFactory {
  create(width: number, height: number) {
    const canvas = new OffscreenCanvas(width, height);
    return { canvas, context: canvas.getContext('2d', { willReadFrequently: true }) };
  }

  reset(entry: { canvas: OffscreenCanvas | null }, width: number, height: number) {
    if (!entry.canvas) throw new Error('Canvas is not specified');
    entry.canvas.width = width;
    entry.canvas.height = height;
  }

  destroy(entry: {
    canvas: OffscreenCanvas | null;
    context: OffscreenCanvasRenderingContext2D | null;
  }) {
    if (entry.canvas) {
      entry.canvas.width = 0;
      entry.canvas.height = 0;
    }
    entry.canvas = null;
    entry.context = null;
  }

  getNoAlphaContext(canvas: OffscreenCanvas) {
    return canvas.getContext('2d', { alpha: false, willReadFrequently: true });
  }
}

export interface FlattenOptions extends FlattenRenderOptions {
  metadata?: PdfMetadata;
  onProgress?: (current: number, total: number) => void;
}

export async function flattenPdfBytes(
  pages: readonly ExportPageInput[],
  sources: ReadonlyMap<string, Uint8Array>,
  options: FlattenOptions,
): Promise<Uint8Array> {
  const { metadata, onProgress } = options;
  const scale = options.dpi / 72;
  const output = await PDFDocument.create();
  const docs = new Map<string, PDFDocumentProxy>();

  try {
    for (let i = 0; i < pages.length; i++) {
      const item = pages[i];
      if (!item) continue;
      let source = docs.get(item.sourceId);
      if (!source) {
        const bytes = sources.get(item.sourceId);
        if (!bytes) throw new Error(`Missing source ${item.sourceId}`);
        source = await getDocument({
          data: bytes.slice(),
          cMapUrl: pdfjsAssetUrl('cmaps/'),
          cMapPacked: true,
          standardFontDataUrl: pdfjsAssetUrl('standard_fonts/'),
          wasmUrl: pdfjsAssetUrl('wasm/'),
          iccUrl: pdfjsAssetUrl('iccs/'),
          useWorkerFetch: false,
          disableFontFace: true,
          CanvasFactory: OffscreenCanvasFactory,
        }).promise;
        docs.set(item.sourceId, source);
      }

      const page = await source.getPage(item.pageIndex + 1);
      const rotation = (page.rotate + item.rotation) % 360;
      const viewport = page.getViewport({ scale, rotation });
      const canvas = new OffscreenCanvas(
        Math.max(1, Math.ceil(viewport.width)),
        Math.max(1, Math.ceil(viewport.height)),
      );
      const context = canvas.getContext('2d');
      if (!context) throw new Error('OffscreenCanvas 2D context unavailable');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({
        canvas: canvas as unknown as HTMLCanvasElement,
        canvasContext: context as unknown as CanvasRenderingContext2D,
        viewport,
      }).promise;

      const blob = await canvas.convertToBlob({
        type: 'image/jpeg',
        quality: options.jpegQuality,
      });
      const jpeg = new Uint8Array(await blob.arrayBuffer());
      const image = await output.embedJpg(jpeg);
      const baseViewport = page.getViewport({ scale: 1, rotation });
      const pdfPage = output.addPage([baseViewport.width, baseViewport.height]);
      pdfPage.drawImage(image, {
        x: 0,
        y: 0,
        width: baseViewport.width,
        height: baseViewport.height,
      });
      onProgress?.(i + 1, pages.length);
    }

    applyMetadata(output, metadata);
    return await output.save({ useObjectStreams: true });
  } finally {
    await Promise.all(
      [...docs.values()].map((doc) => doc.loadingTask.destroy().catch(() => undefined)),
    );
  }
}
