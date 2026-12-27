export type ResponseKind = 'json' | 'html' | 'image' | 'text' | 'binary';

function contentTypeBase(contentType: string): string {
  return contentType.split(';')[0]?.trim().toLowerCase() ?? '';
}

function parsesAsJson(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) return false;
  try {
    JSON.parse(trimmed);
    return true;
  } catch {
    return false;
  }
}

export function classifyResponse(contentType: string, text: string | null): ResponseKind {
  const base = contentTypeBase(contentType);
  if (base === 'application/json' || base.endsWith('+json')) return 'json';
  if (base === 'text/html') return 'html';
  if (base.startsWith('image/')) return 'image';
  if (text !== null && parsesAsJson(text)) return 'json';
  const isTextLike =
    base.startsWith('text/') || base.endsWith('+xml') || base === 'application/xml';
  if (isTextLike) return 'text';
  if (base === '' && text !== null) return 'text';
  return 'binary';
}

export function prettyJson(text: string): string {
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}

export function decodeText(bytes: ArrayBuffer): string | null {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

export function withBaseHref(html: string, baseUrl: string): string {
  if (/<base[\s>]/i.test(html)) return html;
  const href = baseUrl.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  const tag = `<base href="${href}">`;
  const head = html.match(/<head[^>]*>/i);
  if (head?.index !== undefined) {
    const at = head.index + head[0].length;
    return html.slice(0, at) + tag + html.slice(at);
  }
  const htmlTag = html.match(/<html[^>]*>/i);
  if (htmlTag?.index !== undefined) {
    const at = htmlTag.index + htmlTag[0].length;
    return html.slice(0, at) + tag + html.slice(at);
  }
  return tag + html;
}
