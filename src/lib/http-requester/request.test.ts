import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PROXY_TEMPLATE,
  applyProxyTemplate,
  headerRowsToPairs,
  normalizeUrl,
} from './request';

describe('normalizeUrl', () => {
  it('adds https:// when the scheme is missing', () => {
    expect(normalizeUrl('example.com/path')).toEqual({
      ok: true,
      value: 'https://example.com/path',
    });
  });

  it('keeps an explicit http:// scheme', () => {
    expect(normalizeUrl('http://example.com')).toEqual({
      ok: true,
      value: 'http://example.com/',
    });
  });

  it('rejects other schemes', () => {
    expect(normalizeUrl('ftp://example.com')).toEqual({
      ok: false,
      error: 'URL inválida: use http:// ou https://.',
    });
  });

  it('rejects empty and unparsable input', () => {
    expect(normalizeUrl('   ').ok).toBe(false);
    expect(normalizeUrl('https://').ok).toBe(false);
  });
});

describe('applyProxyTemplate', () => {
  it('substitutes the encoded target URL', () => {
    expect(applyProxyTemplate('https://proxy.example/?url={url}', 'https://a.b/c?x=1&y=2')).toEqual({
      ok: true,
      value: 'https://proxy.example/?url=https%3A%2F%2Fa.b%2Fc%3Fx%3D1%26y%3D2',
    });
  });

  it('rejects a template without the token', () => {
    expect(applyProxyTemplate('https://proxy.example/', 'https://a.b/').ok).toBe(false);
  });

  it('defaults to the loopback companion template containing the token', () => {
    expect(DEFAULT_PROXY_TEMPLATE).toBe('http://127.0.0.1:8787/?url={url}');
  });
});

describe('headerRowsToPairs', () => {
  it('drops empty keys and preserves order', () => {
    expect(
      headerRowsToPairs([
        { key: 'Authorization', value: 'Bearer token' },
        { key: '', value: 'ignored' },
        { key: 'Accept', value: 'application/json' },
      ]),
    ).toEqual([
      ['Authorization', 'Bearer token'],
      ['Accept', 'application/json'],
    ]);
  });

  it('trims key and value whitespace', () => {
    expect(headerRowsToPairs([{ key: '  X-Test  ', value: '  1  ' }])).toEqual([['X-Test', '1']]);
  });
});
