export type CompressionPreset = 'lossless' | 'balanced' | 'smallest';

export interface CompressionPresetConfig {
  label: string;
  flatten: boolean;
  dpi: number | null;
  jpegQuality: number | null;
}

export const COMPRESSION_PRESETS: Readonly<Record<CompressionPreset, CompressionPresetConfig>> = {
  lossless: { label: 'Sem perda', flatten: false, dpi: null, jpegQuality: null },
  balanced: { label: 'Equilibrado', flatten: true, dpi: 150, jpegQuality: 0.65 },
  smallest: { label: 'Menor tamanho', flatten: true, dpi: 110, jpegQuality: 0.55 },
};

export const COMPRESSION_PRESET_ORDER: readonly CompressionPreset[] = [
  'lossless',
  'balanced',
  'smallest',
];

export const DEFAULT_EDITOR_PRESET: CompressionPreset = 'lossless';
export const DEFAULT_COMPRESSOR_PRESET: CompressionPreset = 'balanced';

export interface FlattenRenderOptions {
  dpi: number;
  jpegQuality: number;
}

export function flattenOptions(preset: CompressionPreset): FlattenRenderOptions | null {
  const config = COMPRESSION_PRESETS[preset];
  if (!config.flatten || config.dpi === null || config.jpegQuality === null) return null;
  return { dpi: config.dpi, jpegQuality: config.jpegQuality };
}
