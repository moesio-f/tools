export type Result = { ok: true; value: string } | { ok: false; error: string };

export interface HeaderRow {
  key: string;
  value: string;
}

export function normalizeUrl(raw: string): Result {
  const trimmed = raw.trim();
  if (trimmed === '') return { ok: false, error: 'Informe uma URL.' };
  const candidate = trimmed.includes('://') ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(candidate);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return { ok: false, error: 'URL inválida: use http:// ou https://.' };
    }
    return { ok: true, value: url.href };
  } catch {
    return { ok: false, error: 'URL inválida.' };
  }
}

export const DEFAULT_PROXY_TEMPLATE = 'http://127.0.0.1:8787/?url={url}';

export function applyProxyTemplate(template: string, targetUrl: string): Result {
  const trimmed = template.trim();
  if (!trimmed.includes('{url}')) {
    return { ok: false, error: 'Template do endpoint inválido: falta o marcador {url}.' };
  }
  return { ok: true, value: trimmed.replaceAll('{url}', encodeURIComponent(targetUrl)) };
}

export function headerRowsToPairs(rows: readonly HeaderRow[]): [string, string][] {
  const pairs: [string, string][] = [];
  for (const row of rows) {
    const key = row.key.trim();
    if (key === '') continue;
    pairs.push([key, row.value.trim()]);
  }
  return pairs;
}
