import { buildPdfBytes, classifyPdfError, inspectPdf } from './export';
import { flattenPdfBytes } from './flatten';
import { recompressPdfImages } from './image-compress';
import { chooseOutput } from './plan';
import { COMPRESSION_PRESETS, flattenOptions } from './presets';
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

function originalSourceBytes(
  pages: Extract<WorkerRequest, { type: 'export' }>['pages'],
): Uint8Array | undefined {
  if (pages.length === 0) return undefined;
  const sourceId = pages[0]?.sourceId;
  if (!sourceId || pages.some((page) => page.sourceId !== sourceId)) return undefined;
  return sources.get(sourceId);
}

async function handleExport(message: Extract<WorkerRequest, { type: 'export' }>): Promise<void> {
  try {
    const pages = message.pages;
    const baseOptions = { pages, sources, metadata: message.metadata };
    const baseline = await buildPdfBytes({ ...baseOptions, useObjectStreams: false });
    const preset = COMPRESSION_PRESETS[message.preset];

    let compressed: Uint8Array;
    if (!preset.flatten) {
      compressed = await buildPdfBytes({ ...baseOptions, useObjectStreams: true });
    } else {
      const options = flattenOptions(message.preset);
      if (!options) throw new Error(`Preset ${message.preset} has no flatten options`);

      const imageResult = await recompressPdfImages(baseline, {
        dpi: options.dpi,
        jpegQuality: options.jpegQuality,
        onProgress: (current, total) => {
          scope.postMessage({
            id: message.id,
            type: 'progress',
            progress: { stage: 'images', current, total },
          });
        },
      });

      scope.postMessage({
        id: message.id,
        type: 'progress',
        progress: { stage: 'export', current: 0, total: pages.length },
      });
      const flattened = await flattenPdfBytes(pages, sources, {
        ...options,
        metadata: message.metadata,
        onProgress: (current, total) => {
          scope.postMessage({
            id: message.id,
            type: 'progress',
            progress: { stage: 'export', current, total },
          });
        },
      });

      compressed =
        imageResult.bytes.byteLength <= flattened.byteLength ? imageResult.bytes : flattened;
    }

    const original = message.baseline === 'original' ? originalSourceBytes(pages) : undefined;
    const decision = chooseOutput(compressed, baseline, original);
    const bytes = decision.usedOriginal ? decision.bytes.slice() : decision.bytes;
    const result: ExportResult = {
      bytes,
      baselineSize: baseline.byteLength,
      finalSize: bytes.byteLength,
      usedFallback: decision.usedFallback,
      usedOriginal: decision.usedOriginal,
    };
    postResult(message.id, result, [bytes.buffer]);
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
