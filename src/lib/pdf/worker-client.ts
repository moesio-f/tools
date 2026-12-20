import type { PdfMetadata, PageRef } from './model';
import type { CompressionPreset } from './presets';
import {
  PdfError,
  type BaselineMode,
  type ExportResult,
  type LoadSourceResult,
  type ProgressEvent,
  type WorkerRequest,
  type WorkerRequestPayload,
  type WorkerResponse,
} from './protocol';

export interface ExportOptions {
  preset: CompressionPreset;
  baseline?: BaselineMode;
  metadata?: PdfMetadata;
}

interface Pending {
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
  onProgress?: (progress: ProgressEvent) => void;
}

export class PdfWorkerClient {
  private worker: Worker | null = null;
  private nextId = 1;
  private pending = new Map<number, Pending>();
  private disposed = false;

  private ensureWorker(): Worker {
    if (this.worker) return this.worker;
    const worker = new Worker(new URL('./pdf.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const message = event.data;
      const pending = this.pending.get(message.id);
      if (!pending) return;
      if (message.type === 'progress') {
        pending.onProgress?.(message.progress);
        return;
      }
      this.pending.delete(message.id);
      if (message.ok) pending.resolve(message.value);
      else pending.reject(new PdfError(message.error, message.message));
    };
    worker.onerror = (event) => {
      const error = new PdfError('export-failed', event.message || 'Worker failed');
      for (const pending of this.pending.values()) pending.reject(error);
      this.pending.clear();
    };
    this.worker = worker;
    return worker;
  }

  private request<T>(
    payload: WorkerRequestPayload,
    transfer: Transferable[] = [],
    onProgress?: (progress: ProgressEvent) => void,
  ): Promise<T> {
    if (this.disposed) return Promise.reject(new PdfError('export-failed', 'Worker disposed'));
    const worker = this.ensureWorker();
    const id = this.nextId++;
    const message: WorkerRequest = { ...payload, id };
    return new Promise<T>((resolve, reject) => {
      this.pending.set(id, { resolve: resolve as (value: unknown) => void, reject, onProgress });
      worker.postMessage(message, transfer);
    });
  }

  async loadSource(sourceId: string, bytes: Uint8Array): Promise<LoadSourceResult> {
    const copy = bytes.slice();
    return this.request<LoadSourceResult>(
      { type: 'load', sourceId, bytes: copy },
      [copy.buffer],
    );
  }

  async exportPages(
    pages: readonly PageRef[],
    options: ExportOptions,
    onProgress?: (progress: ProgressEvent) => void,
  ): Promise<ExportResult> {
    return this.request<ExportResult>(
      {
        type: 'export',
        preset: options.preset,
        baseline: options.baseline,
        metadata: options.metadata,
        pages: pages.map(({ sourceId, pageIndex, rotation }) => ({
          sourceId,
          pageIndex,
          rotation,
        })),
      },
      [],
      onProgress,
    );
  }

  removeSource(sourceId: string): void {
    if (!this.worker || this.disposed) return;
    const message: WorkerRequest = { type: 'remove', sourceId, id: this.nextId++ };
    this.worker.postMessage(message);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.worker?.terminate();
    this.worker = null;
    const error = new PdfError('export-failed', 'Worker disposed');
    for (const pending of this.pending.values()) pending.reject(error);
    this.pending.clear();
  }
}
