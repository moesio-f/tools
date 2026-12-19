import { PDFDocument, degrees } from 'pdf-lib';
import type { PdfMetadata } from './model';
import type { ExportPageInput, LoadSourceResult, PdfErrorCode } from './protocol';

export function classifyPdfError(error: unknown): PdfErrorCode {
  const message = error instanceof Error ? error.message : String(error);
  if (/encrypted/i.test(message)) return 'encrypted';
  if (error instanceof RangeError || /allocation|out of memory|memory/i.test(message)) return 'memory';
  return 'invalid';
}

export function readMetadata(doc: PDFDocument): PdfMetadata {
  const keywords = doc.getKeywords();
  return {
    title: doc.getTitle(),
    author: doc.getAuthor(),
    subject: doc.getSubject(),
    keywords: keywords
      ? keywords
          .split(/[\s,]+/)
          .map((word) => word.trim())
          .filter(Boolean)
      : undefined,
    creator: doc.getCreator(),
    producer: doc.getProducer(),
  };
}

export function applyMetadata(doc: PDFDocument, metadata?: PdfMetadata): void {
  if (!metadata) return;
  if (metadata.title) doc.setTitle(metadata.title);
  if (metadata.author) doc.setAuthor(metadata.author);
  if (metadata.subject) doc.setSubject(metadata.subject);
  if (metadata.keywords && metadata.keywords.length > 0) doc.setKeywords(metadata.keywords);
  if (metadata.creator) doc.setCreator(metadata.creator);
  if (metadata.producer) doc.setProducer(metadata.producer);
}

export async function inspectPdf(bytes: Uint8Array): Promise<LoadSourceResult> {
  const doc = await PDFDocument.load(bytes);
  return { pageCount: doc.getPageCount(), metadata: readMetadata(doc) };
}

export interface BuildPdfOptions {
  pages: readonly ExportPageInput[];
  sources: ReadonlyMap<string, Uint8Array>;
  metadata?: PdfMetadata;
  useObjectStreams?: boolean;
}

export async function buildPdfBytes({
  pages,
  sources,
  metadata,
  useObjectStreams = false,
}: BuildPdfOptions): Promise<Uint8Array> {
  const output = await PDFDocument.create();
  const loaded = new Map<string, PDFDocument>();

  for (const page of pages) {
    let source = loaded.get(page.sourceId);
    if (!source) {
      const bytes = sources.get(page.sourceId);
      if (!bytes) throw new Error(`Missing source ${page.sourceId}`);
      source = await PDFDocument.load(bytes);
      loaded.set(page.sourceId, source);
    }
    const [copied] = await output.copyPages(source, [page.pageIndex]);
    if (!copied) throw new Error(`Missing page ${page.sourceId}:${page.pageIndex}`);
    const currentRotation = copied.getRotation().angle;
    copied.setRotation(degrees((currentRotation + page.rotation) % 360));
    output.addPage(copied);
  }

  applyMetadata(output, metadata);
  return output.save({ useObjectStreams });
}
