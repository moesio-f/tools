#!/usr/bin/env node
// Local companion for the HTTP requester tool.
import { realpathSync } from 'node:fs';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';

export const DEFAULT_PORT = 8787;

const PRODUCTION_ORIGIN = 'https://moesio-f.github.io';
const STRIP_REQUEST = new Set(['host', 'connection', 'content-length', 'origin']);
const STRIP_RESPONSE = new Set(['content-length', 'content-encoding', 'transfer-encoding', 'connection']);

export function isAllowedOrigin(origin) {
  if (!origin) return false;
  if (origin === PRODUCTION_ORIGIN) return true;
  try {
    const url = new URL(origin);
    return (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      (url.hostname === 'localhost' || url.hostname === '127.0.0.1')
    );
  } catch {
    return false;
  }
}

export function parseTarget(requestUrl) {
  try {
    const url = new URL(requestUrl, 'http://127.0.0.1');
    const raw = url.searchParams.get('url');
    if (!raw) return null;
    const target = new URL(raw);
    if (target.protocol !== 'http:' && target.protocol !== 'https:') return null;
    return target;
  } catch {
    return null;
  }
}

function sendJson(res, status, value) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(value));
}

export function createCompanion(fetchImpl = fetch) {
  return createServer(async (req, res) => {
    const origin = req.headers.origin;
    // Browsers always send Origin on fetch; allow its absence for local CLI use.
    const originAllowed = !origin || isAllowedOrigin(origin);
    const corsOrigin = origin && isAllowedOrigin(origin) ? origin : null;
    const setCors = () => {
      if (!corsOrigin) return;
      res.setHeader('Access-Control-Allow-Origin', corsOrigin);
      res.setHeader('Access-Control-Allow-Private-Network', 'true');
      res.setHeader('Vary', 'Origin');
    };

    if (req.method === 'OPTIONS') {
      if (!originAllowed) return sendJson(res, 403, { error: 'origin_not_allowed' });
      setCors();
      res.setHeader(
        'Access-Control-Allow-Methods',
        req.headers['access-control-request-method'] ?? 'GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS',
      );
      res.setHeader(
        'Access-Control-Allow-Headers',
        req.headers['access-control-request-headers'] ?? 'content-type, authorization',
      );
      res.setHeader('Access-Control-Max-Age', '86400');
      res.writeHead(204);
      res.end();
      return;
    }

    if (!originAllowed) return sendJson(res, 403, { error: 'origin_not_allowed' });

    const target = parseTarget(req.url ?? '');
    if (!target) {
      setCors();
      return sendJson(res, 400, { error: 'invalid_target_url' });
    }

    try {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const body = Buffer.concat(chunks);
      const headers = {};
      for (const [name, value] of Object.entries(req.headers)) {
        if (value !== undefined && !STRIP_REQUEST.has(name.toLowerCase())) {
          headers[name] = Array.isArray(value) ? value.join(', ') : value;
        }
      }
      const init = { method: req.method, headers };
      if (body.length > 0 && req.method !== 'GET' && req.method !== 'HEAD') init.body = body;

      const upstream = await fetchImpl(target, init);
      setCors();
      res.setHeader('Access-Control-Expose-Headers', '*');
      for (const [name, value] of upstream.headers.entries()) {
        if (!STRIP_RESPONSE.has(name.toLowerCase())) res.setHeader(name, value);
      }
      res.writeHead(upstream.status);
      if (upstream.body) {
        for await (const chunk of upstream.body) res.write(chunk);
      }
      res.end();
    } catch {
      if (!res.headersSent) {
        setCors();
        sendJson(res, 502, { error: 'upstream_fetch_failed' });
      } else {
        res.destroy();
      }
    }
  });
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    // argv[1] is a symlink under node_modules/.bin when run via npx, so compare real paths.
    return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href;
  } catch {
    return false;
  }
}

if (isMainModule()) {
  const port = Number(process.env.PORT ?? DEFAULT_PORT);
  createCompanion().listen(port, '127.0.0.1', () => {
    console.log(`Companheiro local em http://127.0.0.1:${port}. Ctrl+C para encerrar.`);
  });
}
