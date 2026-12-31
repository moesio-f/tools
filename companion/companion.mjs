#!/usr/bin/env node
// Local companion for the HTTP requester tool.
import { realpathSync } from 'node:fs';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';

export const DEFAULT_PORT = 8787;

const PRODUCTION_ORIGIN = 'https://moesio-f.github.io';
const STRIP_REQUEST = new Set(['host', 'connection', 'content-length', 'origin']);
const STRIP_RESPONSE = new Set(['content-length', 'content-encoding', 'transfer-encoding', 'connection']);
const SENSITIVE_REQUEST_HEADERS = new Set(['authorization', 'cookie', 'x-api-key', 'proxy-authorization']);
const BODY_EXCERPT_BYTES = 512;
const ANSI = { reset: '\x1b[0m', dim: '\x1b[2m', red: '\x1b[31m', green: '\x1b[32m', yellow: '\x1b[33m', cyan: '\x1b[36m' };

function paint(text, code, useColor) {
  return useColor ? `${code}${text}${ANSI.reset}` : text;
}

function statusPaint(status, useColor) {
  if (status >= 500) return paint(String(status), ANSI.red, useColor);
  if (status >= 400) return paint(String(status), ANSI.yellow, useColor);
  if (status >= 300) return paint(String(status), ANSI.cyan, useColor);
  if (status >= 200) return paint(String(status), ANSI.green, useColor);
  return paint(String(status), ANSI.dim, useColor);
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function redactHeaders(headers, full = false) {
  const out = {};
  for (const [name, value] of Object.entries(headers)) {
    if (value === undefined) continue;
    const text = Array.isArray(value) ? value.join(', ') : value;
    out[name] = !full && SENSITIVE_REQUEST_HEADERS.has(name.toLowerCase()) ? '***' : text;
  }
  return out;
}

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

export function createCompanion(fetchImpl = fetch, logImpl = (line) => process.stdout.write(`${line}\n`)) {
  const useColor = Boolean(process.stdout.isTTY);
  return createServer(async (req, res) => {
    const started = Date.now();
    const full = process.env.COMPANION_LOG_FULL === '1';
    const verbose = process.env.COMPANION_DEBUG === '1';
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

    const requestUrl = req.url ?? '/';
    const pathname = (() => {
      try {
        return new URL(requestUrl, 'http://127.0.0.1').pathname;
      } catch {
        return '';
      }
    })();
    const target = pathname === '/health' ? null : parseTarget(requestUrl);
    const label = pathname === '/health' ? '/health' : (target?.href ?? requestUrl);
    let logged = false;
    const finish = (status, note = '') => {
      if (logged) return;
      logged = true;
      const time = new Date(started).toTimeString().slice(0, 8);
      const statusText =
        typeof status === 'number' ? statusPaint(status, useColor) : paint(status, ANSI.yellow, useColor);
      const parts = [
        paint(time, ANSI.dim, useColor),
        paint(req.method ?? 'GET', ANSI.cyan, useColor),
        label,
        paint(`origin=${origin ?? '-'}`, ANSI.dim, useColor),
        '→',
        statusText,
        paint(`${Date.now() - started}ms`, ANSI.dim, useColor),
      ];
      if (note) parts.push(note);
      logImpl(parts.join(' '));
    };

    if (req.method === 'OPTIONS') {
      if (!originAllowed) {
        finish(403, 'origem não permitida');
        return sendJson(res, 403, { error: 'origin_not_allowed' });
      }
      setCors();
      const allowedMethods =
        req.headers['access-control-request-method'] ?? 'GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS';
      const allowedHeaders = req.headers['access-control-request-headers'] ?? 'content-type, authorization';
      res.setHeader('Access-Control-Allow-Methods', allowedMethods);
      res.setHeader('Access-Control-Allow-Headers', allowedHeaders);
      res.setHeader('Access-Control-Max-Age', '86400');
      res.writeHead(204);
      res.end();
      finish(204, `preflight acrm=${allowedMethods} acrh=${allowedHeaders}`);
      return;
    }

    if (!originAllowed) {
      finish(403, 'origem não permitida');
      return sendJson(res, 403, { error: 'origin_not_allowed' });
    }

    if (req.method === 'GET' && pathname === '/health') {
      setCors();
      sendJson(res, 200, { ok: true });
      finish(200, 'health');
      return;
    }

    if (!target) {
      setCors();
      sendJson(res, 400, { error: 'invalid_target_url' });
      finish(400, 'url alvo inválida');
      return;
    }

    const controller = new AbortController();
    let disconnected = false;
    let upstreamStatus = null;
    res.on('close', () => {
      if (res.writableEnded) return;
      disconnected = true;
      controller.abort();
      finish('cliente desconectou');
    });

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
      if (verbose || full) {
        logImpl(paint(`  req headers: ${JSON.stringify(redactHeaders(req.headers, full))}`, ANSI.dim, useColor));
      }
      const init = { method: req.method, headers, signal: controller.signal };
      if (body.length > 0 && req.method !== 'GET' && req.method !== 'HEAD') init.body = body;

      const upstream = await fetchImpl(target, init);
      upstreamStatus = upstream.status;
      if (disconnected) return;
      setCors();
      res.setHeader('Access-Control-Expose-Headers', '*');
      const responseHeaders = {};
      for (const [name, value] of upstream.headers.entries()) {
        responseHeaders[name] = value;
        if (!STRIP_RESPONSE.has(name.toLowerCase())) res.setHeader(name, value);
      }
      if (verbose) {
        logImpl(paint(`  res headers: ${JSON.stringify(responseHeaders)}`, ANSI.dim, useColor));
      }
      res.writeHead(upstream.status);
      let bytes = 0;
      const excerpt = [];
      let excerptBytes = 0;
      if (upstream.body) {
        for await (const chunk of upstream.body) {
          if (disconnected) return;
          const buf = Buffer.from(chunk);
          bytes += buf.length;
          if (verbose && excerptBytes < BODY_EXCERPT_BYTES) {
            const slice = buf.subarray(0, BODY_EXCERPT_BYTES - excerptBytes);
            excerpt.push(slice);
            excerptBytes += slice.length;
          }
          res.write(chunk);
        }
      }
      res.end();
      if (verbose && excerptBytes > 0) {
        logImpl(paint(`  body: ${Buffer.concat(excerpt).toString('utf8')}`, ANSI.dim, useColor));
      }
      finish(upstream.status, `${upstream.headers.get('content-type') ?? '-'} ${formatSize(bytes)}`);
    } catch (error) {
      if (disconnected) return;
      const cause = error?.cause?.message ?? error?.message ?? String(error);
      if (!res.headersSent) {
        setCors();
        sendJson(res, 502, { error: 'upstream_fetch_failed' });
        finish(502, `upstream_fetch_failed: ${cause}`);
      } else {
        res.destroy();
        finish(upstreamStatus ?? 502, `erro no corpo: ${cause}`);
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
    console.log(`Companion local em http://127.0.0.1:${port}. Ctrl+C para encerrar.`);
    console.log(
      'Se a página mostrar falha e nenhuma requisição aparecer aqui, o navegador bloqueou o pedido antes de chegar ao companion (permissão de rede local, CORS ou Origin).',
    );
    console.log(
      'Opções: COMPANION_DEBUG=1 mostra headers e trecho do corpo; COMPANION_LOG_FULL=1 desativa a censura de dados sensíveis.',
    );
  });
}
