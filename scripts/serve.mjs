#!/usr/bin/env node
// Static server for docs/ (the studio site): node scripts/serve.mjs [port]
// Addresses under /glyphfox/ work too, as on GitHub Pages. scripts/e2e.mjs
// imports studioServer() to serve the site to the browser smoke test.
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.webm': 'video/webm', '.mp4': 'video/mp4', '.vtt': 'text/vtt; charset=utf-8', '.webp': 'image/webp', '.gif': 'image/gif' };

// The universe page looks for its data at /universe-data/ on localhost. Serve
// the built package data when it exists (npm run build -w packages/universe),
// otherwise fetch it from the published package on jsDelivr, which is
// where the live site reads it. Either way the page never gets a 404.
const universeDist = join(root, '..', 'packages', 'universe', 'dist');
const universeVersion = (() => {
  try {
    return /VERSION\s*=\s*'([^']+)'/.exec(readFileSync(join(root, '..', 'packages', 'universe', 'src', 'version.js'), 'utf8'))[1];
  } catch {
    return 'latest';
  }
})();

function universeData(req, rest, res) {
  const file = join(universeDist, rest);
  if (!file.startsWith(universeDist)) return res.writeHead(403).end();
  if (existsSync(file) && statSync(file).isFile()) {
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache', 'access-control-allow-origin': '*' });
    return createReadStream(file).pipe(res);
  }
  // Proxy rather than redirect, so the browser only ever talks to this server.
  const cdn = `https://cdn.jsdelivr.net/npm/glyphfox-universe@${universeVersion}/dist/${rest.split(/[\\/]/).map(encodeURIComponent).join('/')}`;
  const head = req.method === 'HEAD';
  const hit = universeCache.get(cdn);
  const job = hit || fetch(cdn).then(async (r) => ({ status: r.status, type: r.headers.get('content-type') || 'application/octet-stream', body: Buffer.from(await r.arrayBuffer()) }));
  if (!hit) universeCache.set(cdn, job);
  job.then(
    ({ status, type, body }) => {
      if (status !== 200) universeCache.delete(cdn);
      res.writeHead(status, { 'content-type': type, 'content-length': body.length, 'cache-control': 'no-cache' });
      res.end(head ? undefined : body);
    },
    () => {
      universeCache.delete(cdn);
      res.writeHead(502).end();
    },
  );
}
const universeCache = new Map();

export function studioServer() {
  return createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    let path;
    try {
      path = normalize(decodeURIComponent(url.pathname)).replace(/^[\\/]+/, '');
    } catch {
      res.writeHead(400).end();
      return;
    }
    if (/^glyphfox(?:[\\/]|$)/.test(path)) path = path.slice('glyphfox'.length).replace(/^[\\/]+/, '');
    if (/^universe-data(?:[\\/]|$)/.test(path)) return universeData(req, path.slice('universe-data'.length).replace(/^[\\/]+/, ''), res);
    let file = join(root, path);
    if (!file.startsWith(root)) {
      res.writeHead(403).end();
      return;
    }
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file)) {
      res.writeHead(404, { 'content-type': TYPES['.html'] });
      createReadStream(join(root, '404.html')).on('error', () => res.end('not found')).pipe(res);
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    createReadStream(file).pipe(res);
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] || process.env.PORT || 4173);
  studioServer().listen(port, '127.0.0.1', () => console.log(`studio on http://localhost:${port}/`));
}
