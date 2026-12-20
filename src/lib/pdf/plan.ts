import type { PdfMetadata, Rotation, SourceFile } from './model';

export function normalizeRotation(degrees: number): Rotation {
  const snapped = Math.round(degrees / 90) * 90;
  return (((snapped % 360) + 360) % 360) as Rotation;
}

export function rotationCss(rotation: Rotation): string {
  return `rotate(${rotation}deg)`;
}

export function hasMetadata(metadata: PdfMetadata | undefined): boolean {
  if (!metadata) return false;
  return Boolean(
    metadata.title ||
      metadata.author ||
      metadata.subject ||
      (metadata.keywords && metadata.keywords.length > 0) ||
      metadata.creator ||
      metadata.producer,
  );
}

export function chooseMetadata(
  sources: readonly Pick<SourceFile, 'metadata'>[],
): PdfMetadata | undefined {
  const first = sources.find((source) => hasMetadata(source.metadata));
  return first ? { ...first.metadata } : undefined;
}

export interface SizeDecision {
  bytes: Uint8Array;
  usedFallback: boolean;
  usedOriginal: boolean;
}

export function chooseOutput(
  compressed: Uint8Array,
  baseline: Uint8Array,
  original?: Uint8Array,
): SizeDecision {
  let bytes = compressed;
  let usedFallback = false;
  if (compressed.byteLength >= baseline.byteLength) {
    bytes = baseline;
    usedFallback = true;
  }
  let usedOriginal = false;
  if (original && bytes.byteLength >= original.byteLength) {
    bytes = original;
    usedFallback = true;
    usedOriginal = true;
  }
  return { bytes, usedFallback, usedOriginal };
}
