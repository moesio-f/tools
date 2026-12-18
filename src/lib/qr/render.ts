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

export interface RenderOptions {
  icon: QrIcon | null;
  scale: number;
}

const QUIET_ZONE = 4;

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

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function loadIcon(svg: string): Promise<HTMLImageElement | null> {
  if (typeof Image === 'undefined') return Promise.resolve(null);
  const data = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replaceAll('currentColor', '#000000'))}`;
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
  { icon, scale }: RenderOptions,
): Promise<void> {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const size = qr.modules.size;
  const total = size + QUIET_ZONE * 2;
  const pixels = Math.round(total * scale);
  canvas.width = pixels;
  canvas.height = pixels;
  const unit = pixels / total;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, pixels, pixels);

  const rect = icon ? iconRect(size) : null;
  ctx.fillStyle = '#000000';
  for (const { row, col } of modulesToDraw(qr, rect)) {
    const x0 = Math.round((col + QUIET_ZONE) * unit);
    const y0 = Math.round((row + QUIET_ZONE) * unit);
    const x1 = Math.round((col + QUIET_ZONE + 1) * unit);
    const y1 = Math.round((row + QUIET_ZONE + 1) * unit);
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  }

  if (!icon || !rect) return;

  const px = (rect.x + QUIET_ZONE) * unit;
  const py = (rect.y + QUIET_ZONE) * unit;
  const pw = rect.w * unit;
  const ph = rect.h * unit;
  ctx.fillStyle = '#ffffff';
  roundedRect(ctx, px, py, pw, ph, pw * 0.18);
  ctx.fill();

  const img = await loadIcon(icon.svg);
  if (!img) return;
  const pad = pw * 0.14;
  ctx.drawImage(img, px + pad, py + pad, pw - pad * 2, ph - pad * 2);
}
