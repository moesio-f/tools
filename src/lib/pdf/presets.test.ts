import { describe, expect, it } from 'vitest';
import {
  COMPRESSION_PRESETS,
  COMPRESSION_PRESET_ORDER,
  DEFAULT_COMPRESSOR_PRESET,
  DEFAULT_EDITOR_PRESET,
  flattenOptions,
} from './presets';

describe('compression presets', () => {
  it('defines the three presets in order with pt-BR labels', () => {
    expect(COMPRESSION_PRESET_ORDER).toEqual(['lossless', 'balanced', 'smallest']);
    expect(COMPRESSION_PRESETS.lossless.label).toBe('Sem perda');
    expect(COMPRESSION_PRESETS.balanced.label).toBe('Equilibrado');
    expect(COMPRESSION_PRESETS.smallest.label).toBe('Menor tamanho');
  });

  it('flags flatten presets and keeps lossless non-rasterizing', () => {
    expect(COMPRESSION_PRESETS.lossless.flatten).toBe(false);
    expect(COMPRESSION_PRESETS.balanced.flatten).toBe(true);
    expect(COMPRESSION_PRESETS.smallest.flatten).toBe(true);
    expect(flattenOptions('lossless')).toBeNull();
    expect(flattenOptions('balanced')).toEqual({ dpi: 150, jpegQuality: 0.65 });
    expect(flattenOptions('smallest')).toEqual({ dpi: 110, jpegQuality: 0.55 });
  });

  it('uses lossless as editor default and balanced as compressor default', () => {
    expect(DEFAULT_EDITOR_PRESET).toBe('lossless');
    expect(DEFAULT_COMPRESSOR_PRESET).toBe('balanced');
    expect(COMPRESSION_PRESETS.balanced.dpi!).toBeGreaterThan(COMPRESSION_PRESETS.smallest.dpi!);
    expect(COMPRESSION_PRESETS.balanced.jpegQuality!).toBeGreaterThan(
      COMPRESSION_PRESETS.smallest.jpegQuality!,
    );
  });
});
