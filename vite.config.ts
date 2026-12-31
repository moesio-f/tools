import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import type { Plugin } from 'vite';

const BASE = '/tools/';
const PDFJS_ASSETS = ['cmaps', 'standard_fonts', 'wasm', 'iccs'];
const pdfjsRoot = path.resolve('node_modules/pdfjs-dist');
const MIME: Record<string, string> = {
  '.bcmap': 'application/octet-stream',
  '.wasm': 'application/wasm',
  '.pfb': 'application/octet-stream',
  '.icc': 'application/octet-stream',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
};

function pdfjsAssets(): Plugin {
  let base = BASE;
  let outDir = path.resolve('dist');

  return {
    name: 'pdfjs-assets',
    configResolved(config) {
      base = config.base;
      outDir = path.resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      const basePath = base.replace(/\/$/, '');
      server.middlewares.use((req, res, next) => {
        let url = (req.url ?? '').split('?')[0] ?? '';
        if (url.startsWith(`${basePath}/`)) url = url.slice(basePath.length);
        if (!url.startsWith('/pdfjs/')) return next();
        const rel = decodeURIComponent(url.slice('/pdfjs/'.length));
        const allowed = PDFJS_ASSETS.some((dir) => rel === dir || rel.startsWith(`${dir}/`));
        if (!allowed) return next();
        const file = path.resolve(pdfjsRoot, rel);
        if (
          !file.startsWith(`${pdfjsRoot}${path.sep}`) ||
          !fs.existsSync(file) ||
          fs.statSync(file).isDirectory()
        ) {
          return next();
        }
        res.setHeader('Content-Type', MIME[path.extname(file)] ?? 'application/octet-stream');
        fs.createReadStream(file).pipe(res);
        return;
      });
    },
    writeBundle() {
      const target = path.join(outDir, 'pdfjs');
      for (const dir of PDFJS_ASSETS) {
        const source = path.join(pdfjsRoot, dir);
        if (fs.existsSync(source)) {
          fs.cpSync(source, path.join(target, dir), { recursive: true });
        }
      }
    },
  };
}

export default defineConfig({
  base: BASE,
  plugins: [svelte(), tailwindcss(), pdfjsAssets()],
  test: {
    include: ['src/**/*.test.ts', 'companion/**/*.test.mjs'],
  },
});
