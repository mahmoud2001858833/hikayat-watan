// صور المشاركة والأيقونات: شغّل tools/serve.mjs على 4611 ومتصفح Chrome بالخيار --remote-debugging-port=9334 ثم: node tools/og.mjs [id…]
import fs from 'node:fs'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
import { SITES, map } from './build.mjs';
const ROOT = fileURLToPath(new URL('..', import.meta.url)), ORIGIN = 'http://localhost:4611', w = {};
vm.runInNewContext(['country/jo.js', 'guide/sites.js'].map(f => fs.readFileSync(ROOT + f, 'utf8')).join('\n'), { window: w });
const t = await (await fetch('http://127.0.0.1:9334/json/new?about:blank', { method: 'PUT' })).json(), W = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => W.onopen = r);
let n = 0; const P = new Map(); W.onmessage = m => { const d = JSON.parse(m.data); if (d.id) P.get(d.id)?.(d.result ?? d); };
const S = (method, params = {}) => new Promise(r => { P.set(++n, r); W.send(JSON.stringify({ id: n, method, params })); });
await S('Page.enable'); await S('Runtime.enable'); await S('Page.navigate', { url: ORIGIN + '/robots.txt' }); await new Promise(r => setTimeout(r, 800));
const FONT = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600&display=block">';
async function shot(file, W_, H, html, png) {
  await S('Emulation.setDeviceMetricsOverride', { width: W_, height: H, deviceScaleFactor: 1, mobile: false });
  await S('Runtime.evaluate', { awaitPromise: true, expression: `(async()=>{document.open();document.write(${JSON.stringify(html)});document.close();await Promise.all([...document.querySelectorAll('link')].map(l=>l.sheet?1:new Promise(r=>{l.onload=l.onerror=r})));await Promise.all(['700 80px Amiri','400 30px "IBM Plex Sans Arabic"','500 30px "IBM Plex Sans Arabic"'].map(f=>document.fonts.load(f,'حكاية')));await Promise.all([...document.images].map(i=>i.decode()));await new Promise(r=>setTimeout(r,120))})()` });
  const r = await S('Page.captureScreenshot', png ? { format: 'png' } : { format: 'jpeg', quality: 82 }); fs.writeFileSync(ROOT + file, Buffer.from(r.data, 'base64'));
}
const css = `*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;background:#F8F5EF;color:#1D1A17;font-family:"IBM Plex Sans Arabic";display:grid;grid-template-columns:1fr 520px;overflow:hidden}.t{padding:64px 72px 56px 40px;display:flex;flex-direction:column}.t b{font:700 34px Amiri;color:#8C3A28}.t h1{font:700 92px/1.2 Amiri;margin-top:auto;text-wrap:balance}.t h1.l{font-size:70px}.t p{font-size:30px;line-height:1.6;color:#5F574F;margin-top:18px}.t p+p{margin-top:2px}.p{margin:40px 0 0 48px;border-radius:260px 260px 0 0;overflow:hidden;background:#EFE8DB;display:grid;place-items:center}.p img{width:100%;height:100%;object-fit:cover}.p svg{height:430px;margin-top:96px}path{fill:#E2D7C2;stroke:#EFE8DB;stroke-width:2}path.on{fill:#CDB07A}.o{fill:#A08F74}.r{fill:rgba(140,58,40,.18);stroke:#8C3A28;stroke-width:1.5}circle.p{fill:#8C3A28}`;
const wrap = (tx, pic) => `<!doctype html><html lang="ar" dir="rtl"><head>${FONT}<style>${css}</style></head><body><div class="t"><b>حكاية وطن</b>${tx}</div><div class="p">${pic}</div></body></html>`;
const icon = (r, k) => `<!doctype html><style>*{margin:0}body{background:transparent;overflow:hidden}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%" style="display:block"><rect width="64" height="64" rx="${r}" fill="#A81E2A"/><g transform="translate(32 32) scale(${k}) translate(-32 -32)"><path d="M14 46L50 18M14 18l36 28" stroke="#F7E7BC" stroke-width="5" stroke-linecap="round"/></g></svg>`;
const only = process.argv.slice(2);
if (!only.length) {
  await S('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  await shot('img/icon-192.png', 192, 192, icon(14, 1), 1); await shot('img/icon-512.png', 512, 512, icon(14, 1), 1); await shot('img/icon-mask.png', 512, 512, icon(0, .8), 1);
  await S('Emulation.setDefaultBackgroundColorOverride', {});
  await shot('img/og/home.jpg', 1200, 630, wrap('<h1>أرضٌ تُروى، وطريقٌ يُمشى</h1><p>33 موقعاً، ومرشد ذكي يصمم رحلتك، وتاريخ الأردن في خمس قاعات</p>', '<img src="/img/ph_petra.webp">'));
}
for (const s of SITES) if (!only.length || only.includes(s.id)) await shot(`img/og/${s.id}.jpg`, 1200, 630, wrap(`<h1${s.n.length > 14 ? ' class="l"' : ''}>${s.n}</h1><p>${s.en}</p><p>محافظة ${w.COUNTRY.regions[s.gov]}${s.u ? '، تراث عالمي' : ''}</p>`, w.GUIDE_IMG[s.id] ? `<img src="/img/${w.GUIDE_IMG[s.id]}.webp">` : map(s)));
await S('Page.close'); console.log('تم'); process.exit(0);
