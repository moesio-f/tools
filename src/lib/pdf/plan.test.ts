import { describe, expect, it } from 'vitest';
import { chooseMetadata, chooseOutput, hasMetadata, normalizeRotation, rotationCss } from './plan';
import type { PdfMetadata, SourceFile } from './model';

const source = (metadata: PdfMetadata): Pick<SourceFile, 'metadata'> => ({ metadata });

describe('plan helpers', () => {
  it('normalizes rotation mapping', () => {
    expect(normalizeRotation(0)).toBe(0);
    expect(normalizeRotation(90)).toBe(90);
    expect(normalizeRotation(360)).toBe(0);
    expect(normalizeRotation(-90)).toBe(270);
    expect(normalizeRotation(450)).toBe(90);
    expect(rotationCss(180)).toBe('rotate(180deg)');
  });

  it('picks the first source that has metadata', () => {
    const meta = { title: 'Doc', author: 'Ana' };
    expect(hasMetadata({})).toBe(false);
    expect(chooseMetadata([source({}), source(meta), source({ title: 'Other' })])).toEqual(meta);
    expect(chooseMetadata([source({}), source({})])).toBeUndefined();
  });

  it('keeps the smaller result and flags fallback when the compressed output is larger or equal', () => {
    const small = new Uint8Array([1, 2]);
    const large = new Uint8Array([1, 2, 3]);
    const smallerChosen = chooseOutput(small, large);
    expect(smallerChosen.bytes).toBe(small);
    expect(smallerChosen.usedFallback).toBe(false);

    const fallback = chooseOutput(large, small);
    expect(fallback.bytes).toBe(small);
    expect(fallback.usedFallback).toBe(true);

    const equal = chooseOutput(new Uint8Array([1, 2]), new Uint8Array([1, 2]));
    expect(equal.usedFallback).toBe(true);
    expect(equal.bytes.byteLength).toBe(2);
  });
});
