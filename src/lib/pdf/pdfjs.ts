import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { pdfjsAssetUrl } from './assets';

type PdfJsModule = typeof import('pdfjs-dist');
type PdfDocument = import('pdfjs-dist').PDFDocumentProxy;

let pdfjsPromise: Promise<PdfJsModule> | null = null;

export function loadPdfJs(): Promise<PdfJsModule> {
  if (!pdfjsPromise) {
    pdfjsPromise = import('pdfjs-dist').then((lib) => {
      lib.GlobalWorkerOptions.workerSrc = workerUrl;
      return lib;
    });
  }
  return pdfjsPromise;
}

const docs = new Map<string, Promise<PdfDocument>>();

export function openPdf(sourceId: string, bytes: Uint8Array): Promise<PdfDocument> {
  let existing = docs.get(sourceId);
  if (!existing) {
    existing = loadPdfJs()
      .then((lib) =>
        lib.getDocument({
          data: bytes.slice(),
          cMapUrl: pdfjsAssetUrl('cmaps/'),
          cMapPacked: true,
          standardFontDataUrl: pdfjsAssetUrl('standard_fonts/'),
          wasmUrl: pdfjsAssetUrl('wasm/'),
          iccUrl: pdfjsAssetUrl('iccs/'),
        }).promise,
      )
      .catch((error) => {
        docs.delete(sourceId);
        throw error;
      });
    docs.set(sourceId, existing);
  }
  return existing;
}

export async function closePdf(sourceId: string): Promise<void> {
  const existing = docs.get(sourceId);
  docs.delete(sourceId);
  if (!existing) return;
  try {
    const doc = await existing;
    await doc.loadingTask.destroy();
  } catch {
    // Loading already failed; nothing left to destroy.
  }
}

export async function closeAllPdf(): Promise<void> {
  await Promise.all([...docs.keys()].map((sourceId) => closePdf(sourceId)));
}

let activeRenders = 0;
const renderQueue: Array<() => void> = [];
const MAX_RENDERS = 2;

export function withRenderSlot<T>(task: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const run = async () => {
      activeRenders++;
      try {
        resolve(await task());
      } catch (error) {
        reject(error);
      } finally {
        activeRenders--;
        renderQueue.shift()?.();
      }
    };
    if (activeRenders < MAX_RENDERS) {
      void run();
    } else {
      renderQueue.push(() => void run());
    }
  });
}

export async function renderThumbnail(
  sourceId: string,
  bytes: Uint8Array,
  pageIndex: number,
  rotation: number,
): Promise<string> {
  const doc = await openPdf(sourceId, bytes);
  return withRenderSlot(async () => {
    const page = await doc.getPage(pageIndex + 1);
    const base = page.getViewport({ scale: 1 });
    const scale = 160 / Math.max(1, base.width);
    const viewport = page.getViewport({
      scale,
      rotation: (page.rotate + rotation) % 360,
    });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.ceil(viewport.width));
    canvas.height = Math.max(1, Math.ceil(viewport.height));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D context unavailable');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvas, canvasContext: context, viewport }).promise;
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.85),
    );
    if (!blob) throw new Error('Could not encode thumbnail');
    return URL.createObjectURL(blob);
  });
}
