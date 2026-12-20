import { describe, expect, it } from 'vitest';
import { parseHash } from './router.svelte';

describe('parseHash', () => {
  it('maps empty and unknown hashes to home', () => {
    expect(parseHash('')).toBe('');
    expect(parseHash('#/')).toBe('');
    expect(parseHash('#/nope')).toBe('');
  });

  it('maps known tool hashes to their route', () => {
    expect(parseHash('#/qr')).toBe('qr');
    expect(parseHash('#/base64')).toBe('base64');
    expect(parseHash('#/pdf')).toBe('pdf');
    expect(parseHash('#/pdf-compress')).toBe('pdf-compress');
    expect(parseHash('#/images-to-pdf')).toBe('images-to-pdf');
    expect(parseHash('#/qr?foo=1')).toBe('qr');
  });
});
