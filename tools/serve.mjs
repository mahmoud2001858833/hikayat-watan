// خادم محلي للتجربة يحاكي الروابط النظيفة في Vercel: node tools/serve.mjs [port]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url))), PORT = +(process.argv[2] || 4611);
const T = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', svg: 'image/svg+xml', json: 'application/json', webmanifest: 'application/manifest+json', xml: 'application/xml', txt: 'text/plain; charset=utf-8', mp3: 'audio/mpeg', mp4: 'video/mp4' };
http.createServer((q, r) => {
  let p; try { p = decodeURIComponent(new URL(q.url, 'http://x').pathname); } catch { r.writeHead(400).end(); return; }
  const base = path.join(ROOT, p); if (base !== ROOT && !base.startsWith(ROOT + path.sep)) { r.writeHead(403).end(); return; }
  const f = [base, base + '.html', path.join(base, 'index.html')].find(x => fs.existsSync(x) && fs.statSync(x).isFile());
  if (!f) { r.writeHead(404, { 'Content-Type': T.html }).end('404'); return; }
  r.writeHead(200, { 'Content-Type': T[path.extname(f).slice(1)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(r);
}).listen(PORT, '127.0.0.1', () => console.log('http://localhost:' + PORT));
