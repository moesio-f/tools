import {
  ImagesPdfError,
  type ImageInput,
  type ImagesProgressEvent,
  type ImagesWorkerRequest,
  type ImagesWorkerResponse,
} from './protocol';

interface Pending {
  resolve: (value: Uint8Array) => void;
  reject: (reason: unknown) => void;
  onProgress?: (progress: ImagesProgressEvent) => void;
}

export class ImagesPdfWorkerClient {
  private worker: Worker | null = null;
  private nextId = 1;
  private pending = new Map<number, Pending>();
  private disposed = false;

  private ensureWorker(): Worker {
    if (this.worker) return this.worker;
    const worker = new Worker(new URL('./images.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (event: MessageEvent<ImagesWorkerResponse>) => {
      const message = event.data;
      const pending = this.pending.get(message.id);
      if (!pending) return;
      if (message.type === 'progress') {
        pending.onProgress?.(message.progress);
        return;
      }
      this.pending.delete(message.id);
      if (message.ok) pending.resolve(message.value);
      else {
        pending.reject(
          new ImagesPdfError(message.error, message.message, message.imageId, message.imageName),
        );
      }
    };
    worker.onerror = (event) => {
      const error = new ImagesPdfError('failed', event.message || 'Worker failed');
      for (const pending of this.pending.values()) pending.reject(error);
      this.pending.clear();
    };
    this.worker = worker;
    return worker;
  }

  generate(
    images: readonly ImageInput[],
    onProgress?: (progress: ImagesProgressEvent) => void,
  ): Promise<Uint8Array> {
    if (this.disposed) return Promise.reject(new ImagesPdfError('failed', 'Worker disposed'));
    const worker = this.ensureWorker();
    const id = this.nextId++;
    const message: ImagesWorkerRequest = {
      id,
      type: 'generate',
      images: images.map(({ id: imageId, name, file, rotation }) => ({
        id: imageId,
        name,
        file,
        rotation,
      })),
    };
    return new Promise<Uint8Array>((resolve, reject) => {
      this.pending.set(id, { resolve, reject, onProgress });
      worker.postMessage(message);
    });
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.worker?.terminate();
    this.worker = null;
    const error = new ImagesPdfError('failed', 'Worker disposed');
    for (const pending of this.pending.values()) pending.reject(error);
    this.pending.clear();
  }
}
