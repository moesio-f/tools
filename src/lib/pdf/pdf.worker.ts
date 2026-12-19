import { buildPdfBytes, classifyPdfError, inspectPdf } from './export';
import { flattenPdfBytes } from './flatten';
import { chooseOutput } from './plan';
import type {
  ExportResult,
  PdfErrorCode,
  WorkerRequest,
  WorkerResponse,
} from './protocol';

interface WorkerScope {
  onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null;
  postMessage(message: WorkerResponse, transfer?: Transferable[]): void;
}

const scope = self as unknown as WorkerScope;
const sources = new Map<string, Uint8Array>();

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function postResult(id: number, value: unknown, transfer?: Transferable[]): void {
  scope.postMessage({ id, type: 'result', ok: true, value }, transfer);
}

function postError(id: number, error: PdfErrorCode, message?: string): void {
  scope.postMessage({ id, type: 'result', ok: false, error, message });
}

async function handleLoad(message: Extract<WorkerRequest, { type: 'load' }>): Promise<void> {
  try {
    const inspection = await inspectPdf(message.bytes);
    sources.set(message.sourceId, message.bytes);
    postResult(message.id, inspection);
  } catch (error) {
    postError(message.id, classifyPdfError(error), errorMessage(error));
  }
}

async function handleExport(message: Extract<WorkerRequest, { type: 'export' }>): Promise<void> {
  try {
    const pages = message.pages;
    const baseOptions = { pages, sources, metadata: message.metadata };
    const baseline = await buildPdfBytes({ ...baseOptions, useObjectStreams: false });

    let compressed: Uint8Array;
    if (message.mode === 'lossless') {
      compressed = await buildPdfBytes({ ...baseOptions, useObjectStreams: true });
    } else {
      scope.postMessage({
        id: message.id,
        type: 'progress',
        progress: { stage: 'export', current: 0, total: pages.length },
      });
      compressed = await flattenPdfBytes(
        pages,
        sources,
        message.metadata,
        (current, total) => {
          scope.postMessage({
            id: message.id,
            type: 'progress',
            progress: { stage: 'export', current, total },
          });
        },
      );
    }

    const decision = chooseOutput(compressed, baseline);
    const result: ExportResult = {
      bytes: decision.bytes,
      baselineSize: baseline.byteLength,
      finalSize: decision.bytes.byteLength,
      usedFallback: decision.usedFallback,
    };
    postResult(message.id, result, [result.bytes.buffer]);
  } catch (error) {
    const code: PdfErrorCode = error instanceof RangeError ? 'memory' : 'export-failed';
    postError(message.id, code, errorMessage(error));
  }
}

scope.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const message = event.data;
  if (message.type === 'remove') {
    sources.delete(message.sourceId);
    return;
  }
  if (message.type === 'load') {
    void handleLoad(message);
    return;
  }
  void handleExport(message);
};
