import type { PdfMetadata, Rotation } from './model';

export type ExportMode = 'lossless' | 'flatten';
export type PdfErrorCode = 'encrypted' | 'invalid' | 'memory' | 'export-failed';

export class PdfError extends Error {
  constructor(
    public code: PdfErrorCode,
    message?: string,
  ) {
    super(message ?? code);
    this.name = 'PdfError';
  }
}

export interface ExportPageInput {
  sourceId: string;
  pageIndex: number;
  rotation: Rotation;
}

export interface LoadSourceResult {
  pageCount: number;
  metadata: PdfMetadata;
}

export interface ExportResult {
  bytes: Uint8Array;
  baselineSize: number;
  finalSize: number;
  usedFallback: boolean;
}

export interface ProgressEvent {
  stage: string;
  current: number;
  total: number;
}

export type WorkerRequestPayload =
  | { type: 'load'; sourceId: string; bytes: Uint8Array }
  | { type: 'export'; pages: ExportPageInput[]; mode: ExportMode; metadata?: PdfMetadata }
  | { type: 'remove'; sourceId: string };

export type WorkerRequest = WorkerRequestPayload & { id: number };

export type WorkerResponse =
  | { id: number; type: 'result'; ok: true; value: unknown }
  | { id: number; type: 'result'; ok: false; error: PdfErrorCode; message?: string }
  | { id: number; type: 'progress'; progress: ProgressEvent };
