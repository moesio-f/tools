import { PDFDocument } from 'pdf-lib';
import { boundImageSize, fitImageOnA4 } from './layout';
import type {
  ImageInput,
  ImagesPdfErrorCode,
  ImagesWorkerRequest,
  ImagesWorkerResponse,
} from './protocol';

interface WorkerScope {
  onmessage: ((event: MessageEvent<ImagesWorkerRequest>) => void) | null;
  postMessage(message: ImagesWorkerResponse, transfer?: Transferable[]): void;
}

const scope = self as unknown as WorkerScope;
const JPEG_QUALITY = 0.85;

class ImageProcessError extends Error {
  constructor(
    public code: ImagesPdfErrorCode,
    message: string,
    public imageId: string,
    public imageName: string,
  ) {
    super(message);
    this.name = 'ImageProcessError';
  }
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function classifyError(error: unknown): ImagesPdfErrorCode {
  const message = errorMessage(error);
  if (error instanceof RangeError || /allocation|out of memory|memory/i.test(message)) {
    return 'memory';
  }
  return 'decode';
}

async function addImagePage(doc: PDFDocument, input: ImageInput): Promise<void> {
  let bitmap: ImageBitmap | null = null;
  try {
    if (typeof createImageBitmap !== 'function') {
      throw new ImageProcessError(
        'unsupported',
        'createImageBitmap unavailable',
        input.id,
        input.name,
      );
    }
    bitmap = await createImageBitmap(input.file, { imageOrientation: 'from-image' });
    const imageWidth = bitmap.width;
    const imageHeight = bitmap.height;
    if (imageWidth <= 0 || imageHeight <= 0) {
      throw new ImageProcessError('decode', 'Empty image', input.id, input.name);
    }
    const bounded = boundImageSize(imageWidth, imageHeight);
    if (typeof OffscreenCanvas === 'undefined') {
      throw new ImageProcessError('unsupported', 'OffscreenCanvas unavailable', input.id, input.name);
    }
    const rotation = input.rotation ?? 0;
    const rotated = rotation === 90 || rotation === 270;
    const outWidth = rotated ? bounded.height : bounded.width;
    const outHeight = rotated ? bounded.width : bounded.height;
    const canvas = new OffscreenCanvas(outWidth, outHeight);
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) {
      throw new ImageProcessError(
        'unsupported',
        'OffscreenCanvas 2D context unavailable',
        input.id,
        input.name,
      );
    }
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, outWidth, outHeight);
    context.save();
    if (rotation === 90) {
      context.translate(outWidth, 0);
      context.rotate(Math.PI / 2);
    } else if (rotation === 180) {
      context.translate(outWidth, outHeight);
      context.rotate(Math.PI);
    } else if (rotation === 270) {
      context.translate(0, outHeight);
      context.rotate(-Math.PI / 2);
    }
    context.drawImage(bitmap, 0, 0, bounded.width, bounded.height);
    context.restore();
    const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: JPEG_QUALITY });
    const jpeg = new Uint8Array(await blob.arrayBuffer());
    const embedded = await doc.embedJpg(jpeg);
    const fit = fitImageOnA4(outWidth, outHeight);
    const page = doc.addPage([fit.pageWidth, fit.pageHeight]);
    page.drawImage(embedded, {
      x: fit.x,
      y: fit.y,
      width: fit.width,
      height: fit.height,
    });
    canvas.width = 0;
    canvas.height = 0;
  } catch (error) {
    if (error instanceof ImageProcessError) throw error;
    throw new ImageProcessError(
      classifyError(error),
      errorMessage(error),
      input.id,
      input.name,
    );
  } finally {
    bitmap?.close();
  }
}

async function handleGenerate(message: ImagesWorkerRequest): Promise<void> {
  try {
    const doc = await PDFDocument.create();
    for (let index = 0; index < message.images.length; index++) {
      const input = message.images[index];
      if (!input) continue;
      scope.postMessage({
        id: message.id,
        type: 'progress',
        progress: { current: index + 1, total: message.images.length, name: input.name },
      });
      await addImagePage(doc, input);
    }
    const bytes = await doc.save({ useObjectStreams: true });
    scope.postMessage({ id: message.id, type: 'result', ok: true, value: bytes }, [bytes.buffer]);
  } catch (error) {
    if (error instanceof ImageProcessError) {
      scope.postMessage({
        id: message.id,
        type: 'result',
        ok: false,
        error: error.code,
        message: error.message,
        imageId: error.imageId,
        imageName: error.imageName,
      });
      return;
    }
    scope.postMessage({
      id: message.id,
      type: 'result',
      ok: false,
      error: classifyError(error),
      message: errorMessage(error),
    });
  }
}

scope.onmessage = (event: MessageEvent<ImagesWorkerRequest>) => {
  void handleGenerate(event.data);
};
