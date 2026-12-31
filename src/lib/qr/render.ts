import * as QRCode from 'qrcode';
import type { QrIcon } from './icons';

export type CreateQrResult = { ok: true; qr: QRCode.QRCode } | { ok: false };

export interface IconRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ModulePosition {
  row: number;
  col: number;
}

export type ModuleShape = 'square' | 'rounded';
export type CornerStyle = 'square' | 'rounded';

export interface RenderOptions {
  icon: QrIcon | null;
  size: number;
  margin?: number;
  shape?: ModuleShape;
  corners?: CornerStyle;
}

export const DEFAULT_MARGIN = 4;

export function createQr(text: string): CreateQrResult {
  try {
    return { ok: true, qr: QRCode.create(text, { errorCorrectionLevel: 'H' }) };
  } catch {
    return { ok: false };
  }
}

export function iconRect(moduleCount: number): IconRect | null {
  const w = Math.floor(moduleCount * 0.2);
  if (w < 1) return null;
  const x = Math.floor((moduleCount - w) / 2);
  return { x, y: x, w, h: w };
}

export function isInRect(row: number, col: number, rect: IconRect): boolean {
  return col >= rect.x && col < rect.x + rect.w && row >= rect.y && row < rect.y + rect.h;
}

export function modulesToDraw(qr: QRCode.QRCode, rect: IconRect | null): ModulePosition[] {
  const size = qr.modules.size;
  const positions: ModulePosition[] = [];
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (!qr.modules.get(row, col)) continue;
      if (rect && isInRect(row, col, rect)) continue;
      positions.push({ row, col });
    }
  }
  return positions;
}

export function iconSvgAtSize(svg: string, size: number): string {
  const px = Math.max(1, Math.round(size));
  return svg.replace(/<svg\b([^>]*)>/, (_match, attrs: string) => {
    const cleaned = attrs
      .replace(/\swidth="[^"]*"/, '')
      .replace(/\sheight="[^"]*"/, '')
      .replace(/\spreserveAspectRatio="[^"]*"/, '');
    return `<svg${cleaned} width="${px}" height="${px}" preserveAspectRatio="xMidYMid meet">`;
  });
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function loadIcon(svg: string, size: number): Promise<HTMLImageElement | null> {
  if (typeof Image === 'undefined') return Promise.resolve(null);
  const sized = iconSvgAtSize(svg.replaceAll('currentColor', '#000000'), size);
  const data = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sized)}`;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = data;
  });
}

export async function renderQR(
  canvas: HTMLCanvasElement,
  qr: QRCode.QRCode,
  { icon, size, margin = DEFAULT_MARGIN, shape = 'square', corners = 'square' }: RenderOptions,
): Promise<void> {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const pixels = Math.max(1, Math.round(size));
  const modules = qr.modules.size;
  const quiet = Math.max(0, Math.round(margin));
  const total = modules + quiet * 2;
  const unit = pixels / total;

  canvas.width = pixels;
  canvas.height = pixels;
  ctx.clearRect(0, 0, pixels, pixels);

  const roundedCorners = corners === 'rounded';
  if (roundedCorners) {
    roundedRect(ctx, 0, 0, pixels, pixels, pixels * 0.08);
    ctx.save();
    ctx.clip();
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, pixels, pixels);

  const rect = icon ? iconRect(modules) : null;
  const positions = modulesToDraw(qr, rect);
  ctx.fillStyle = '#000000';

  if (shape === 'rounded') {
    const radius = unit * 0.32;
    for (const { row, col } of positions) {
      const x = (col + quiet) * unit;
      const y = (row + quiet) * unit;
      roundedRect(ctx, x, y, unit, unit, radius);
      ctx.fill();
    }
  } else {
    for (const { row, col } of positions) {
      const x0 = Math.round((col + quiet) * unit);
      const y0 = Math.round((row + quiet) * unit);
      const x1 = Math.round((col + quiet + 1) * unit);
      const y1 = Math.round((row + quiet + 1) * unit);
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    }
  }
  if (roundedCorners) ctx.restore();

  if (!icon || !rect) return;

  const px = (rect.x + quiet) * unit;
  const py = (rect.y + quiet) * unit;
  const pw = rect.w * unit;
  const ph = rect.h * unit;
  ctx.fillStyle = '#ffffff';
  roundedRect(ctx, px, py, pw, ph, pw * 0.2);
  ctx.fill();

  const pad = pw * 0.11;
  const iconSize = Math.max(1, Math.round(pw - pad * 2));
  const img = await loadIcon(icon.svg, iconSize);
  if (!img) return;
  ctx.drawImage(img, px + pad, py + pad, iconSize, iconSize);
}
