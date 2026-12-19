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
}

export function chooseOutput(compressed: Uint8Array, baseline: Uint8Array): SizeDecision {
  if (compressed.byteLength >= baseline.byteLength) {
    return { bytes: baseline, usedFallback: true };
  }
  return { bytes: compressed, usedFallback: false };
}
