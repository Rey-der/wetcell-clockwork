#!/usr/bin/env node
// Local static server for the cockpit and the demo. Binds to 127.0.0.1 only, serves the repository read-only.
//   node tools/serve.mjs [port]      default 4173
import {createServer} from 'node:http';
import {readFile, stat} from 'node:fs/promises';
import {dirname, extname, join, normalize, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.txt': 'text/plain; charset=utf-8', '.bib': 'text/plain; charset=utf-8'};

export function start(port = 4173) {
  const server = createServer(async (request, response) => {
    try {
      if (request.method !== 'GET' && request.method !== 'HEAD') { response.writeHead(405).end(); return; }
      let path = decodeURIComponent(new URL(request.url, 'http://x').pathname);
      if (path === '/') { response.writeHead(302, {Location: '/cockpit/'}).end(); return; }
      if (path.endsWith('/')) path += 'index.html';
      const file = normalize(join(ROOT, path));
      if (file !== ROOT && !file.startsWith(ROOT + sep)) { response.writeHead(403).end(); return; }
      if (file.split(sep).some(part => part === '.git' || part === 'node_modules')) { response.writeHead(404).end(); return; }
      const info = await stat(file).catch(() => null);
      if (!info || !info.isFile()) { response.writeHead(404, {'Content-Type': 'text/plain'}).end('not found'); return; }
      response.writeHead(200, {'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'});
      response.end(request.method === 'HEAD' ? undefined : await readFile(file));
    } catch (error) { response.writeHead(500).end(String(error)); }
  });
  return new Promise(done => server.listen(port, '127.0.0.1', () => done(server)));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2]) || 4173;
  await start(port);
  console.log(`serving on http://127.0.0.1:${port}/  (cockpit: /cockpit/, demo: /demo/)`);
}
