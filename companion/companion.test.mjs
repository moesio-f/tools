import { afterEach, describe, expect, it } from 'vitest';
import { createCompanion, isAllowedOrigin, parseTarget } from './companion.mjs';

const PRODUCTION_ORIGIN = 'https://moesio-f.github.io';
let server;

async function start(fetchImpl) {
  server = createCompanion(fetchImpl);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return `http://127.0.0.1:${server.address().port}`;
}

afterEach(async () => {
  if (!server) return;
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  server = null;
});

describe('isAllowedOrigin', () => {
  it('allows the production origin and local development origins', () => {
    expect(isAllowedOrigin(PRODUCTION_ORIGIN)).toBe(true);
    expect(isAllowedOrigin('http://localhost:5173')).toBe(true);
    expect(isAllowedOrigin('http://127.0.0.1:4173')).toBe(true);
  });

  it('rejects other origins and missing values', () => {
    expect(isAllowedOrigin('https://evil.example')).toBe(false);
    expect(isAllowedOrigin('null')).toBe(false);
    expect(isAllowedOrigin(undefined)).toBe(false);
  });
});

describe('parseTarget', () => {
  it('reads and validates the url parameter', () => {
    expect(parseTarget('/?url=https%3A%2F%2Fexample.com%2Fa').href).toBe('https://example.com/a');
    expect(parseTarget('/')).toBeNull();
    expect(parseTarget('/?url=ftp%3A%2F%2Fexample.com')).toBeNull();
  });
});

describe('companion handler', () => {
  it('answers preflight for allowed origins with the private-network header', async () => {
    const base = await start(async () => new Response('unused'));
    const response = await fetch(`${base}/?url=https%3A%2F%2Fexample.com`, {
      method: 'OPTIONS',
      headers: {
        Origin: PRODUCTION_ORIGIN,
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'authorization, content-type',
      },
    });
    expect(response.status).toBe(204);
    expect(response.headers.get('access-control-allow-origin')).toBe(PRODUCTION_ORIGIN);
    expect(response.headers.get('access-control-allow-private-network')).toBe('true');
  });

  it('rejects disallowed origins', async () => {
    const base = await start(async () => new Response('unused'));
    const response = await fetch(`${base}/?url=https%3A%2F%2Fexample.com`, {
      headers: { Origin: 'https://evil.example' },
    });
    expect(response.status).toBe(403);
  });

  it('forwards method, headers, and body and returns upstream status and body', async () => {
    let seen;
    const base = await start(async (url, init) => {
      seen = { url: String(url), init };
      return new Response(JSON.stringify({ ok: true }), {
        status: 201,
        headers: { 'content-type': 'application/json', 'x-upstream': 'yes' },
      });
    });
    const response = await fetch(`${base}/?url=${encodeURIComponent('https://api.example.com/items')}`, {
      method: 'POST',
      headers: { Origin: PRODUCTION_ORIGIN, Authorization: 'Bearer token', 'Content-Type': 'application/json' },
      body: JSON.stringify({ a: 1 }),
    });
    expect(response.status).toBe(201);
    expect(response.headers.get('access-control-allow-origin')).toBe(PRODUCTION_ORIGIN);
    expect(await response.json()).toEqual({ ok: true });
    expect(seen.url).toBe('https://api.example.com/items');
    expect(seen.init.method).toBe('POST');
    expect(seen.init.headers.authorization).toBe('Bearer token');
    expect(seen.init.body.toString()).toBe('{"a":1}');
  });

  it('rejects a missing target with 400', async () => {
    const base = await start(async () => new Response('unused'));
    const response = await fetch(`${base}/`, { headers: { Origin: PRODUCTION_ORIGIN } });
    expect(response.status).toBe(400);
  });
});
