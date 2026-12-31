import { afterEach, describe, expect, it } from 'vitest';
import { createCompanion, isAllowedOrigin, parseTarget } from './companion.mjs';

const PRODUCTION_ORIGIN = 'https://moesio-f.github.io';
let server;

async function start(fetchImpl) {
  const logs = [];
  server = createCompanion(fetchImpl, (line) => logs.push(line));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { base: `http://127.0.0.1:${server.address().port}`, logs };
}

afterEach(async () => {
  delete process.env.COMPANION_DEBUG;
  delete process.env.COMPANION_LOG_FULL;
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
    const { base, logs } = await start(async () => new Response('unused'));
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
    expect(logs).toHaveLength(1);
    expect(logs[0]).toContain('OPTIONS');
    expect(logs[0]).toContain('https://example.com/');
    expect(logs[0]).toContain('acrm=POST');
    expect(logs[0]).toContain('acrh=authorization, content-type');
    expect(logs[0]).toContain('204');
  });

  it('rejects disallowed origins and logs them', async () => {
    const { base, logs } = await start(async () => new Response('unused'));
    const response = await fetch(`${base}/?url=https%3A%2F%2Fexample.com`, {
      headers: { Origin: 'https://evil.example' },
    });
    expect(response.status).toBe(403);
    expect(logs[0]).toContain('origin=https://evil.example');
    expect(logs[0]).toContain('403');
  });

  it('forwards method, headers, and body and returns upstream status and body', async () => {
    let seen;
    const { base, logs } = await start(async (url, init) => {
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
    expect(logs).toHaveLength(1);
    expect(logs[0]).toContain('POST');
    expect(logs[0]).toContain('https://api.example.com/items');
    expect(logs[0]).toContain(`origin=${PRODUCTION_ORIGIN}`);
    expect(logs[0]).toContain('201');
    expect(logs[0]).toContain('application/json');
    expect(logs[0]).toContain('11 B');
    expect(logs[0]).toMatch(/\d+ms/);
    expect(logs[0]).not.toContain('Bearer token');
    expect(logs[0]).not.toContain('\x1b[');
  });

  it('rejects a missing target with 400 and logs it', async () => {
    const { base, logs } = await start(async () => new Response('unused'));
    const response = await fetch(`${base}/`, { headers: { Origin: PRODUCTION_ORIGIN } });
    expect(response.status).toBe(400);
    expect(logs[0]).toContain('400');
  });

  it('logs the upstream failure cause on 502', async () => {
    const { base, logs } = await start(async () => {
      throw new TypeError('fetch failed', { cause: new Error('getaddrinfo ENOTFOUND api.example.com') });
    });
    const response = await fetch(`${base}/?url=${encodeURIComponent('https://api.example.com')}`, {
      headers: { Origin: PRODUCTION_ORIGIN },
    });
    expect(response.status).toBe(502);
    expect(logs[0]).toContain('502');
    expect(logs[0]).toContain('getaddrinfo ENOTFOUND api.example.com');
  });

  it('redacts sensitive headers by default and allows full logging on opt-in', async () => {
    const { base, logs } = await start(async () => new Response('ok'));
    await fetch(`${base}/?url=${encodeURIComponent('https://api.example.com/')}`, {
      headers: { Origin: PRODUCTION_ORIGIN, Authorization: 'Bearer secret-token', 'X-Api-Key': 'key-123' },
    });
    expect(logs.join('\n')).not.toContain('secret-token');
    expect(logs.join('\n')).not.toContain('key-123');

    process.env.COMPANION_LOG_FULL = '1';
    await fetch(`${base}/?url=${encodeURIComponent('https://api.example.com/')}`, {
      headers: { Origin: PRODUCTION_ORIGIN, Authorization: 'Bearer secret-token' },
    });
    expect(logs.join('\n')).toContain('secret-token');
  });

  it('verbose logging adds headers and a body excerpt', async () => {
    process.env.COMPANION_DEBUG = '1';
    const { base, logs } = await start(async () =>
      new Response('hello verbose body', {
        status: 200,
        headers: { 'content-type': 'text/plain', 'x-trace': 'abc' },
      }),
    );
    await fetch(`${base}/?url=${encodeURIComponent('https://api.example.com/')}`, {
      headers: { Origin: PRODUCTION_ORIGIN, 'X-Custom': 'value' },
    });
    const output = logs.join('\n');
    expect(output).toContain('req headers:');
    expect(output).toContain('"x-custom":"value"');
    expect(output).toContain('res headers:');
    expect(output).toContain('"x-trace":"abc"');
    expect(output).toContain('hello verbose body');
  });

  it('logs client disconnect when the client gives up', async () => {
    const { base, logs } = await start(() => new Promise(() => {}));
    const controller = new AbortController();
    const pending = fetch(`${base}/?url=${encodeURIComponent('https://api.example.com/')}`, {
      headers: { Origin: PRODUCTION_ORIGIN },
      signal: controller.signal,
    }).catch(() => {});
    setTimeout(() => controller.abort(), 50);
    await pending;
    const deadline = Date.now() + 2000;
    while (!logs.some((line) => line.includes('cliente desconectou')) && Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    expect(logs.some((line) => line.includes('cliente desconectou'))).toBe(true);
  });

  it('answers GET /health without calling the upstream', async () => {
    let called = false;
    const { base, logs } = await start(async () => {
      called = true;
      return new Response('unused');
    });
    const response = await fetch(`${base}/health`, { headers: { Origin: PRODUCTION_ORIGIN } });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(response.headers.get('access-control-allow-origin')).toBe(PRODUCTION_ORIGIN);
    expect(called).toBe(false);
    expect(logs[0]).toContain('/health');
    expect(logs[0]).toContain('200');

    const rejected = await fetch(`${base}/health`, { headers: { Origin: 'https://evil.example' } });
    expect(rejected.status).toBe(403);
  });
});
