export type Result = { ok: true; value: string } | { ok: false; error: string };

export function encode(text: string, opts: { urlSafe?: boolean } = {}): Result {
  try {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    let value = btoa(binary);
    if (opts.urlSafe) value = value.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return { ok: true, value };
  } catch {
    return { ok: false, error: 'Não foi possível codificar o texto.' };
  }
}

export function decode(input: string, _opts: { urlSafe?: boolean } = {}): Result {
  try {
    const cleaned = input.replace(/\s+/g, '');
    if (cleaned === '') return { ok: true, value: '' };
    if (!/^[A-Za-z0-9+/_-]*={0,2}$/.test(cleaned)) {
      return { ok: false, error: 'Base64 inválido: caractere não permitido.' };
    }
    if (cleaned.includes('=') && cleaned.length % 4 !== 0) {
      return { ok: false, error: 'Base64 inválido: comprimento inválido.' };
    }
    const unpadded = cleaned.replace(/=+$/, '');
    const normalized = unpadded.replace(/-/g, '+').replace(/_/g, '/');
    if (normalized.length % 4 === 1) {
      return { ok: false, error: 'Base64 inválido: comprimento inválido.' };
    }
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
    const value = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return { ok: true, value };
  } catch {
    return { ok: false, error: 'Base64 inválido.' };
  }
}
