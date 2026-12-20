import { PDFDocument, degrees, type PDFPage } from 'pdf-lib';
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
  const grouped = new Map<string, Array<{ outputIndex: number; page: ExportPageInput }>>();

  pages.forEach((page, outputIndex) => {
    const group = grouped.get(page.sourceId);
    if (group) group.push({ outputIndex, page });
    else grouped.set(page.sourceId, [{ outputIndex, page }]);
  });

  const ordered: Array<PDFPage | undefined> = new Array(pages.length);

  for (const [sourceId, items] of grouped) {
    const bytes = sources.get(sourceId);
    if (!bytes) throw new Error(`Missing source ${sourceId}`);
    const source = await PDFDocument.load(bytes);
    const copiedPages = await output.copyPages(
      source,
      items.map((item) => item.page.pageIndex),
    );
    items.forEach((item, index) => {
      const copied = copiedPages[index];
      if (!copied) throw new Error(`Missing page ${sourceId}:${item.page.pageIndex}`);
      const currentRotation = copied.getRotation().angle;
      copied.setRotation(degrees((currentRotation + item.page.rotation) % 360));
      ordered[item.outputIndex] = copied;
    });
  }

  for (const [index, page] of ordered.entries()) {
    if (!page) throw new Error(`Missing exported page ${index}`);
    output.addPage(page);
  }

  applyMetadata(output, metadata);
  return output.save({ useObjectStreams });
}
