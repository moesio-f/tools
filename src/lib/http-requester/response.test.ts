import { describe, expect, it } from 'vitest';
import { classifyResponse, decodeText, prettyJson, withBaseHref } from './response';

describe('classifyResponse', () => {
  it('classifies by content type', () => {
    expect(classifyResponse('application/json; charset=utf-8', '{"a":1}')).toBe('json');
    expect(classifyResponse('application/problem+json', 'oops')).toBe('json');
    expect(classifyResponse('text/html; charset=utf-8', '<p>x</p>')).toBe('html');
    expect(classifyResponse('image/png', null)).toBe('image');
    expect(classifyResponse('text/plain', 'hello')).toBe('text');
    expect(classifyResponse('application/xml', '<a/>')).toBe('text');
    expect(classifyResponse('application/octet-stream', null)).toBe('binary');
    expect(classifyResponse('application/pdf', null)).toBe('binary');
  });

  it('sniffs JSON when the type is missing or generic', () => {
    expect(classifyResponse('', '{"a":1}')).toBe('json');
    expect(classifyResponse('', 'plain text')).toBe('text');
    expect(classifyResponse('', null)).toBe('binary');
  });
});

describe('prettyJson', () => {
  it('indents valid JSON', () => {
    expect(prettyJson('{"a":1}')).toBe('{\n  "a": 1\n}');
  });

  it('returns invalid JSON unchanged', () => {
    expect(prettyJson('{invalid')).toBe('{invalid');
    expect(prettyJson('not json')).toBe('not json');
  });
});

describe('decodeText', () => {
  it('decodes valid UTF-8 and rejects binary garbage', () => {
    expect(decodeText(new TextEncoder().encode('José').buffer)).toBe('José');
    expect(decodeText(new Uint8Array([0xff, 0xfe, 0x00, 0x80]).buffer)).toBeNull();
  });
});

describe('withBaseHref', () => {
  it('injects a base tag after head', () => {
    const html = '<html><head><title>t</title></head><body>x</body></html>';
    expect(withBaseHref(html, 'https://example.com/a/b')).toContain(
      '<head><base href="https://example.com/a/b">',
    );
  });

  it('leaves html with an existing base untouched', () => {
    const html = '<head><base href="https://other.example/"></head>';
    expect(withBaseHref(html, 'https://example.com/')).toBe(html);
  });
});
