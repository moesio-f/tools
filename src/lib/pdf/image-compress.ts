import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFRef,
} from 'pdf-lib';

const A4_LONG_EDGE_PT = 841.89;

export type ImageFilter = 'DCTDecode' | 'FlateDecode';

export interface ImageCandidate {
  ref: PDFRef;
  stream: PDFRawStream;
  filter: ImageFilter;
  width: number;
  height: number;
  colorSpace: 'DeviceGray' | 'DeviceRGB';
}

export interface RecompressOptions {
  dpi: number;
  jpegQuality: number;
  onProgress?: (current: number, total: number) => void;
}

export interface RecompressResult {
  bytes: Uint8Array;
  changed: boolean;
  images: number;
}

export function maxImageEdgeForDpi(dpi: number): number {
  return Math.max(1, Math.round((A4_LONG_EDGE_PT / 72) * dpi));
}

export function boundImageDimensions(
  width: number,
  height: number,
  maxEdge: number,
): { width: number; height: number } {
  const safeWidth = Math.max(1, Math.round(width));
  const safeHeight = Math.max(1, Math.round(height));
  const longest = Math.max(safeWidth, safeHeight);
  if (longest <= maxEdge) return { width: safeWidth, height: safeHeight };
  const scale = maxEdge / longest;
  return {
    width: Math.max(1, Math.round(safeWidth * scale)),
    height: Math.max(1, Math.round(safeHeight * scale)),
  };
}

function nameValue(name: PDFName): string {
  const text = name.toString();
  return text.startsWith('/') ? text.slice(1) : text;
}

function numberEntry(dict: PDFDict, key: string): number | undefined {
  const value = dict.lookup(PDFName.of(key));
  return value instanceof PDFNumber ? value.asNumber() : undefined;
}

function filterNames(dict: PDFDict): string[] | null {
  const filter = dict.lookup(PDFName.of('Filter'));
  if (filter instanceof PDFName) return [nameValue(filter)];
  if (filter instanceof PDFArray) {
    const names: string[] = [];
    for (let index = 0; index < filter.size(); index++) {
      const entry = filter.lookup(index);
      if (!(entry instanceof PDFName)) return null;
      names.push(nameValue(entry));
    }
    return names;
  }
  return null;
}

function hasEntry(dict: PDFDict, key: string): boolean {
  const value = dict.get(PDFName.of(key));
  return value !== undefined && value.toString() !== 'null';
}

export function collectImageCandidates(doc: PDFDocument): ImageCandidate[] {
  const candidates: ImageCandidate[] = [];
  for (const [ref, object] of doc.context.enumerateIndirectObjects()) {
    if (!(object instanceof PDFRawStream) || !(ref instanceof PDFRef)) continue;
    const dict = object.dict;
    if (dict.get(PDFName.of('Subtype'))?.toString() !== '/Image') continue;
    if (
      hasEntry(dict, 'SMask') ||
      hasEntry(dict, 'Mask') ||
      hasEntry(dict, 'Decode') ||
      hasEntry(dict, 'ImageMask')
    ) {
      continue;
    }
    if (numberEntry(dict, 'BitsPerComponent') !== 8) continue;
    const colorSpaceValue = dict.lookup(PDFName.of('ColorSpace'));
    if (!(colorSpaceValue instanceof PDFName)) continue;
    const colorSpace = nameValue(colorSpaceValue);
    if (colorSpace !== 'DeviceGray' && colorSpace !== 'DeviceRGB') continue;
    const filters = filterNames(dict);
    if (!filters || filters.length !== 1) continue;
    const filter = filters[0];
    if (filter !== 'DCTDecode' && filter !== 'FlateDecode') continue;
    const width = numberEntry(dict, 'Width');
    const height = numberEntry(dict, 'Height');
    if (!width || !height) continue;
    candidates.push({
      ref,
      stream: object,
      filter,
      width,
      height,
      colorSpace,
    });
  }
  return candidates;
}

export function unfilterPngPredictor(
  data: Uint8Array,
  width: number,
  height: number,
  colors: number,
  bitsPerComponent = 8,
): Uint8Array {
  const bytesPerPixel = Math.max(1, Math.ceil((colors * bitsPerComponent) / 8));
  const rowBytes = Math.ceil((width * colors * bitsPerComponent) / 8);
  if (data.length === height * rowBytes) return data.slice();
  if (data.length !== height * (rowBytes + 1)) {
    throw new Error(`Unexpected Flate image size ${data.length}`);
  }
  const output = new Uint8Array(height * rowBytes);
  let source = 0;
  let target = 0;
  for (let row = 0; row < height; row++) {
    const filter = data[source++] ?? 0;
    for (let column = 0; column < rowBytes; column++) {
      const raw = data[source++] ?? 0;
      const left = column >= bytesPerPixel ? (output[target + column - bytesPerPixel] ?? 0) : 0;
      const up = row > 0 ? (output[target + column - rowBytes] ?? 0) : 0;
      const upLeft =
        row > 0 && column >= bytesPerPixel
          ? (output[target + column - rowBytes - bytesPerPixel] ?? 0)
          : 0;
      let predictor = 0;
      switch (filter) {
        case 0:
          predictor = 0;
          break;
        case 1:
          predictor = left;
          break;
        case 2:
          predictor = up;
          break;
        case 3:
          predictor = Math.floor((left + up) / 2);
          break;
        case 4: {
          const p = left + up - upLeft;
          const pa = Math.abs(p - left);
          const pb = Math.abs(p - up);
          const pc = Math.abs(p - upLeft);
          predictor = pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft;
          break;
        }
        default:
          throw new Error(`Unsupported PNG filter ${filter}`);
      }
      output[target + column] = (raw + predictor) & 0xff;
    }
    target += rowBytes;
  }
  return output;
}

interface FlateParams {
  predictor: number;
  colors: number;
  columns: number;
  bits: number;
}

function flateParams(dict: PDFDict, candidate: ImageCandidate): FlateParams {
  let params: unknown = dict.lookup(PDFName.of('DecodeParms'));
  if (params instanceof PDFArray) params = params.lookup(0);
  const read = (key: string, fallback: number): number => {
    if (!(params instanceof PDFDict)) return fallback;
    return numberEntry(params, key) ?? fallback;
  };
  return {
    predictor: read('Predictor', 1),
    colors: read('Colors', candidate.colorSpace === 'DeviceRGB' ? 3 : 1),
    columns: read('Columns', candidate.width),
    bits: read('BitsPerComponent', 8),
  };
}

async function inflate(bytes: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('DecompressionStream unavailable');
  }
  const stream = new Blob([bytes.slice().buffer])
    .stream()
    .pipeThrough(new DecompressionStream('deflate'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function requireCanvasApis(): void {
  if (typeof createImageBitmap !== 'function' || typeof OffscreenCanvas === 'undefined') {
    throw new Error('Canvas image APIs unavailable');
  }
}

async function encodedImage(
  candidate: ImageCandidate,
  maxEdge: number,
  jpegQuality: number,
): Promise<{ bytes: Uint8Array; width: number; height: number } | null> {
  requireCanvasApis();
  let bitmap: ImageBitmap | null = null;
  let sourceCanvas: OffscreenCanvas | null = null;
  try {
    let drawable: CanvasImageSource;
    let sourceWidth: number;
    let sourceHeight: number;

    if (candidate.filter === 'DCTDecode') {
      const blob = new Blob([candidate.stream.contents.slice().buffer], { type: 'image/jpeg' });
      bitmap = await createImageBitmap(blob, { imageOrientation: 'none' });
      sourceWidth = bitmap.width;
      sourceHeight = bitmap.height;
      drawable = bitmap as unknown as CanvasImageSource;
    } else {
      const inflated = await inflate(candidate.stream.contents);
      const params = flateParams(candidate.stream.dict, candidate);
      if (
        params.bits !== 8 ||
        params.colors < 1 ||
        params.colors > 3 ||
        !(params.predictor === 1 || (params.predictor >= 10 && params.predictor <= 15))
      ) {
        return null;
      }
      const pixels =
        params.predictor >= 10
          ? unfilterPngPredictor(inflated, candidate.width, candidate.height, params.colors, params.bits)
          : inflated;
      const expected = candidate.width * candidate.height * params.colors;
      if (pixels.length < expected) return null;
      sourceWidth = candidate.width;
      sourceHeight = candidate.height;
      sourceCanvas = new OffscreenCanvas(sourceWidth, sourceHeight);
      const sourceContext = sourceCanvas.getContext('2d', { alpha: false });
      if (!sourceContext) return null;
      const imageData = sourceContext.createImageData(sourceWidth, sourceHeight);
      const rgba = imageData.data;
      if (params.colors === 1) {
        for (let index = 0; index < sourceWidth * sourceHeight; index++) {
          const value = pixels[index] ?? 0;
          const offset = index * 4;
          rgba[offset] = value;
          rgba[offset + 1] = value;
          rgba[offset + 2] = value;
          rgba[offset + 3] = 255;
        }
      } else {
        for (let index = 0; index < sourceWidth * sourceHeight; index++) {
          const source = index * params.colors;
          const offset = index * 4;
          rgba[offset] = pixels[source] ?? 0;
          rgba[offset + 1] = pixels[source + 1] ?? 0;
          rgba[offset + 2] = pixels[source + 2] ?? 0;
          rgba[offset + 3] = 255;
        }
      }
      sourceContext.putImageData(imageData, 0, 0);
      drawable = sourceCanvas as unknown as CanvasImageSource;
    }

    const target = boundImageDimensions(sourceWidth, sourceHeight, maxEdge);
    const canvas = new OffscreenCanvas(target.width, target.height);
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) return null;
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, target.width, target.height);
    context.drawImage(drawable, 0, 0, target.width, target.height);
    const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: jpegQuality });
    const bytes = new Uint8Array(await blob.arrayBuffer());
    canvas.width = 0;
    canvas.height = 0;
    if (sourceCanvas) {
      sourceCanvas.width = 0;
      sourceCanvas.height = 0;
    }
    return { bytes, width: target.width, height: target.height };
  } finally {
    bitmap?.close();
  }
}

export async function recompressPdfImages(
  bytes: Uint8Array,
  options: RecompressOptions,
): Promise<RecompressResult> {
  const doc = await PDFDocument.load(bytes);
  const candidates = collectImageCandidates(doc);
  if (candidates.length === 0) return { bytes, changed: false, images: 0 };
  const maxEdge = maxImageEdgeForDpi(options.dpi);
  let changed = false;
  let processed = 0;
  options.onProgress?.(0, candidates.length);
  for (const candidate of candidates) {
    try {
      const encoded = await encodedImage(candidate, maxEdge, options.jpegQuality);
      if (encoded && encoded.bytes.byteLength < candidate.stream.contents.byteLength) {
        const dict = doc.context.obj({
          Type: 'XObject',
          Subtype: 'Image',
          Width: encoded.width,
          Height: encoded.height,
          ColorSpace: 'DeviceRGB',
          BitsPerComponent: 8,
          Filter: 'DCTDecode',
          Length: encoded.bytes.byteLength,
        });
        doc.context.assign(candidate.ref, PDFRawStream.of(dict, encoded.bytes));
        changed = true;
      }
    } catch {
    }
    processed++;
    options.onProgress?.(processed, candidates.length);
  }
  if (!changed) return { bytes, changed: false, images: candidates.length };
  return {
    bytes: await doc.save({ useObjectStreams: true }),
    changed: true,
    images: candidates.length,
  };
}
