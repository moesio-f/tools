import { describe, expect, it } from 'vitest';
import { decode, encode } from './codec';

function value(result: ReturnType<typeof encode>): string {
  if (!result.ok) throw new Error(result.error);
  return result.value;
}

describe('base64 codec', () => {
  it('round-trips accents and emoji', () => {
    const text = 'José 🦕';
    expect(value(decode(value(encode(text))))).toBe(text);
    expect(value(decode(value(encode(text, { urlSafe: true })), { urlSafe: true }))).toBe(text);
  });

  it('maps empty input to empty output', () => {
    expect(encode('')).toEqual({ ok: true, value: '' });
    expect(decode('')).toEqual({ ok: true, value: '' });
  });

  it('decodes standard padded input', () => {
    expect(decode('aGVsbG8=')).toEqual({ ok: true, value: 'hello' });
  });

  it('ignores whitespace when decoding', () => {
    expect(decode('aGVs\nbG8=')).toEqual({ ok: true, value: 'hello' });
    expect(decode('aGVs\tbG8=\r\n')).toEqual({ ok: true, value: 'hello' });
  });

  it('rejects illegal characters', () => {
    expect(decode('aGVsbG8!!').ok).toBe(false);
  });

  it('rejects non-canonical padding bits', () => {
    expect(decode('AB').ok).toBe(false);
    expect(decode('AB==').ok).toBe(false);
    expect(decode('TWF').ok).toBe(false);
  });

  it('accepts valid unpadded input', () => {
    expect(decode('aGVsbG8')).toEqual({ ok: true, value: 'hello' });
    expect(decode('TWE')).toEqual({ ok: true, value: 'Ma' });
  });

  it('emits URL-safe output without +, / or = and decodes it back', () => {
    const text = '>>>??';
    expect(value(encode(text))).toBe('Pj4+Pz8=');
    const safe = value(encode(text, { urlSafe: true }));
    expect(safe).not.toMatch(/[+/=]/);
    expect(decode(safe, { urlSafe: true })).toEqual({ ok: true, value: text });
  });

  it('decodes JWT-style unpadded URL-safe input', () => {
    expect(decode('eyJhbGciOiJIUzI1NiJ9', { urlSafe: true })).toEqual({
      ok: true,
      value: '{"alg":"HS256"}',
    });
  });

  it('keeps standard padding when URL-safe is off', () => {
    expect(value(encode('hello'))).toBe('aGVsbG8=');
  });
});
