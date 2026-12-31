#!/usr/bin/env node
// Local companion for the HTTP requester tool.
import { readFileSync, realpathSync } from 'node:fs';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

export const DEFAULT_PORT = 8787;

const PRODUCTION_ORIGIN = 'https://moesio-f.github.io';
const STRIP_REQUEST = new Set(['host', 'connection', 'content-length', 'origin']);
const STRIP_RESPONSE = new Set(['content-length', 'content-encoding', 'transfer-encoding', 'connection']);
const SENSITIVE_REQUEST_HEADERS = new Set(['authorization', 'cookie', 'x-api-key', 'proxy-authorization']);
const BODY_EXCERPT_BYTES = 512;
const ANSI = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
};

function paint(text, code, useColor) {
  return useColor ? `${code}${text}${ANSI.reset}` : text;
}

function statusPaint(status, useColor) {
  if (status >= 500) return paint(String(status), `${ANSI.bold}${ANSI.red}`, useColor);
  if (status >= 400) return paint(String(status), `${ANSI.bold}${ANSI.yellow}`, useColor);
  if (status >= 300) return paint(String(status), `${ANSI.bold}${ANSI.cyan}`, useColor);
  if (status >= 200) return paint(String(status), `${ANSI.bold}${ANSI.green}`, useColor);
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

export function createCompanion(
  fetchImpl = fetch,
  logImpl = (line) => process.stdout.write(`${line}\n`),
  config = {},
) {
  const useColor = config.color ?? Boolean(process.stdout.isTTY);
  let emittedDetails = false;
  return createServer(async (req, res) => {
    const started = Date.now();
    const full = config.logFull ?? process.env.COMPANION_LOG_FULL === '1';
    const verbose = config.debug ?? process.env.COMPANION_DEBUG === '1';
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
    let reqHeadersForLog = null;
    let resHeadersForLog = null;
    let bodyExcerptForLog = null;
    const emitHeaders = (name, headers) => {
      logImpl(paint(`  ${name}`, `${ANSI.bold}${ANSI.cyan}`, useColor));
      const entries = Object.entries(headers);
      const width = Math.min(Math.max(...entries.map(([key]) => key.length + 1)), 28);
      for (const [key, value] of entries) {
        const label = `${key}:`.padEnd(width);
        logImpl(`${paint(`    ${label}`, ANSI.cyan, useColor)} ${value}`);
      }
    };
    const finish = (status, note = '') => {
      if (logged) return;
      logged = true;
      const hasDetails =
        (verbose || full) && reqHeadersForLog
          ? true
          : verbose && (resHeadersForLog !== null || bodyExcerptForLog !== null);
      if (hasDetails && emittedDetails) logImpl('');
      if (hasDetails) emittedDetails = true;
      const time = new Date(started).toTimeString().slice(0, 8);
      const statusText =
        typeof status === 'number'
          ? statusPaint(status, useColor)
          : paint(status, `${ANSI.bold}${ANSI.yellow}`, useColor);
      const parts = [
        paint(time, ANSI.dim, useColor),
        paint(req.method ?? 'GET', `${ANSI.bold}${ANSI.cyan}`, useColor),
        label,
        paint(`origin=${origin ?? '-'}`, ANSI.dim, useColor),
        paint('→', ANSI.dim, useColor),
        statusText,
      ];
      if (note) parts.push(note);
      parts.push(paint(`${Date.now() - started}ms`, ANSI.dim, useColor));
      logImpl(parts.join(' '));
      if (verbose || full) {
        if (reqHeadersForLog) emitHeaders('req.headers', reqHeadersForLog);
      }
      if (verbose) {
        if (resHeadersForLog) emitHeaders('res.headers', resHeadersForLog);
        if (bodyExcerptForLog !== null) {
          logImpl(paint('  body', `${ANSI.bold}${ANSI.cyan}`, useColor));
          for (const line of bodyExcerptForLog.split(/\r?\n/)) logImpl(`    ${line}`);
        }
      }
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
      if (verbose || full) reqHeadersForLog = redactHeaders(req.headers, full);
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
        const lower = name.toLowerCase();
        // Upstream CORS headers (e.g. a wildcard or a different origin) would override ours.
        if (!STRIP_RESPONSE.has(lower) && !lower.startsWith('access-control-')) res.setHeader(name, value);
      }
      if (verbose) resHeadersForLog = responseHeaders;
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
      if (verbose && excerptBytes > 0) bodyExcerptForLog = Buffer.concat(excerpt).toString('utf8');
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

const HELP = `Uso: tools-companion [opções]

Encaminha pedidos HTTP do navegador para contornar bloqueios de CORS.

Opções:
  -p, --port <porta>  Porta local (padrão: 8787; env PORT)
      --debug         Mostra headers e trecho do corpo (env COMPANION_DEBUG=1)
      --log-full      Não censura headers sensíveis (env COMPANION_LOG_FULL=1)
  -v, --version       Mostra a versão
  -h, --help          Mostra esta ajuda

Exemplo:
  npx -y --allow-git=all github:moesio-f/tools --port 9000 --debug`;

export function parseCliArgs(argv = process.argv.slice(2), env = process.env) {
  const { values } = parseArgs({
    args: argv,
    options: {
      port: { type: 'string', short: 'p' },
      debug: { type: 'boolean' },
      'log-full': { type: 'boolean' },
      version: { type: 'boolean', short: 'v' },
      help: { type: 'boolean', short: 'h' },
    },
    strict: true,
    allowPositionals: false,
  });
  const rawPort = values.port ?? (env.PORT || String(DEFAULT_PORT));
  const port = Number(rawPort);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(`Porta inválida: ${rawPort}`);
  }
  return {
    port,
    debug: Boolean(values.debug) || env.COMPANION_DEBUG === '1',
    logFull: Boolean(values['log-full']) || env.COMPANION_LOG_FULL === '1',
    help: Boolean(values.help),
    version: Boolean(values.version),
  };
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

function runCli() {
  let options;
  try {
    options = parseCliArgs();
  } catch (error) {
    console.error(`Erro: ${error.message}`);
    console.error('Use --help para ver as opções.');
    process.exitCode = 1;
    return;
  }
  if (options.help) {
    console.log(HELP);
    return;
  }
  if (options.version) {
    const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
    console.log(pkg.version);
    return;
  }
  const server = createCompanion(fetch, undefined, { debug: options.debug, logFull: options.logFull });
  server.on('error', (error) => {
    console.error(`Erro: ${error.message}`);
    process.exitCode = 1;
  });
  server.listen(options.port, '127.0.0.1', () => {
    const port = server.address().port;
    console.log(`Companion local em http://127.0.0.1:${port}. Ctrl+C para encerrar.`);
    console.log(
      'Se a página mostrar falha e nenhuma requisição aparecer aqui, o navegador bloqueou o pedido antes de chegar ao companion (permissão de rede local, CORS ou Origin).',
    );
    console.log(
      'Log: uma linha por pedido. --debug (COMPANION_DEBUG=1) mostra headers e corpo; --log-full (COMPANION_LOG_FULL=1) desativa a censura de dados sensíveis.',
    );
  });
}

if (isMainModule()) runCli();
