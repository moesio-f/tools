import { normalizeRotation } from './plan';

export type Rotation = 0 | 90 | 180 | 270;

export interface PdfMetadata {
  title?: string;
  author?: string;
  subject?: string;
  keywords?: string[];
  creator?: string;
  producer?: string;
}

export interface SourceFile {
  id: string;
  name: string;
  size: number;
  pageCount: number;
  metadata: PdfMetadata;
}

export interface PageRef {
  id: string;
  sourceId: string;
  pageIndex: number;
  rotation: Rotation;
}

export function createPagesForSource(
  sourceId: string,
  pageCount: number,
  makeId: () => string = () => crypto.randomUUID(),
): PageRef[] {
  const count = Math.max(0, Math.floor(pageCount));
  return Array.from({ length: count }, (_, pageIndex) => ({
    id: makeId(),
    sourceId,
    pageIndex,
    rotation: 0 as const,
  }));
}

export function movePage(pages: readonly PageRef[], from: number, to: number): PageRef[] {
  if (from < 0 || from >= pages.length || to < 0 || to >= pages.length || from === to) return [...pages];
  const next = [...pages];
  const [item] = next.splice(from, 1);
  if (!item) return next;
  next.splice(to, 0, item);
  return next;
}

export function rotatePage(pages: readonly PageRef[], id: string, delta = 90): PageRef[] {
  return pages.map((page) =>
    page.id === id ? { ...page, rotation: normalizeRotation(page.rotation + delta) } : page,
  );
}

export function duplicatePage(
  pages: readonly PageRef[],
  id: string,
  makeId: () => string = () => crypto.randomUUID(),
): PageRef[] {
  const index = pages.findIndex((page) => page.id === id);
  if (index === -1) return [...pages];
  const original = pages[index];
  if (!original) return [...pages];
  const next = [...pages];
  next.splice(index + 1, 0, { ...original, id: makeId() });
  return next;
}

export function removePage(pages: readonly PageRef[], id: string): PageRef[] {
  return pages.filter((page) => page.id !== id);
}

export function toggleSelection(selected: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(selected);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

export function selectAll(pages: readonly PageRef[]): Set<string> {
  return new Set(pages.map((page) => page.id));
}

export function parseRange(input: string, max: number): number[] {
  const result = new Set<number>();
  for (const raw of input.split(',')) {
    const part = raw.trim();
    if (!part) continue;
    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part);
    if (!match) continue;
    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : start;
    if (start < 1 || end < 1 || start > max || end > max) continue;
    const low = Math.min(start, end);
    const high = Math.max(start, end);
    for (let page = low; page <= high; page++) result.add(page - 1);
  }
  return [...result].sort((a, b) => a - b);
}

export function applyRangeSelection(pages: readonly PageRef[], input: string): Set<string> {
  const indices = parseRange(input, pages.length);
  const selected = new Set<string>();
  for (const index of indices) {
    const page = pages[index];
    if (page) selected.add(page.id);
  }
  return selected;
}

export function exportPages(pages: readonly PageRef[], selected: ReadonlySet<string>): PageRef[] {
  return pages.filter((page) => selected.has(page.id));
}

export function canExport(pages: readonly PageRef[], selected: ReadonlySet<string>): boolean {
  return pages.some((page) => selected.has(page.id));
}

export function referencedSourceIds(pages: readonly PageRef[]): Set<string> {
  return new Set(pages.map((page) => page.sourceId));
}
