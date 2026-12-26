/* التشغيل بلا إنترنت. الصفحات والأكواد: من الشبكة أولاً ثم من النسخة المحفوظة، فلا يرى الزائر نسخة قديمة وهو متصل.
   الصور: من المحفوظ أولاً (أسماؤها لا تتغير). الصوت والفيديو والمرشد الذكي تحتاج إلى إنترنت.
   القائمة أدناه يكتبها tools/build.mjs. */
const CACHE = 'hikaya-627f589b2b';
const SHELL = ["/","/sites","/sites/himma","/sites/qais","/sites/pella","/sites/jimal","/sites/ajloun","/sites/jerash","/sites/salt","/sites/citadel","/sites/theatre","/sites/museum","/sites/iraqamir","/sites/azraq","/sites/maghtas","/sites/azraqwet","/sites/amra","/sites/nebo","/sites/deadsea","/sites/kharanah","/sites/madaba","/sites/main","/sites/mukawir","/sites/rasas","/sites/mujib","/sites/karak","/sites/mazar","/sites/afra","/sites/dana","/sites/feynan","/sites/shobak","/sites/littlepetra","/sites/petra","/sites/rum","/sites/aqaba","/manifest.webmanifest","/img/icon-192.png","/guide/guide.css","/ai/hikaya-ai.css","/theme/museum.css","/theme/intro.css","/theme/wings.css","/atlas/atlas.css","/theme/halls.css","/theme/hammam.css?v=2","/theme/wings.js","/theme/halls.js","/theme/hammam.js?v=2","/country/jo.js","/guide/sites.js","/guide/road.js","/atlas/geo.js","/atlas/atlas.js","/theme/tour.js","/theme/tourtabs.js","/theme/drop.js","/theme/olive-hero.js","/guide/guide.js","/ai/hikaya-ai.js","/sites/sw-reg.js","/sites/site.css","/sites/site.js"];
const IMAGES = ["/img/mon_ajloun.webp","/img/mon_amra.webp","/img/mon_dana.webp","/img/mon_jimal.webp","/img/mon_karak.webp","/img/mon_madaba.webp","/img/mon_qais.webp","/img/mon_rum.webp","/img/mon_salt.webp","/img/ph_ajloun.webp","/img/ph_amra.webp","/img/ph_aqaba.webp","/img/ph_azraq.webp","/img/ph_azraqwet.webp","/img/ph_citadel.webp","/img/ph_dana.webp","/img/ph_deadsea.webp","/img/ph_feynan.webp","/img/ph_himma.webp","/img/ph_iraqamir.webp","/img/ph_jerash.webp","/img/ph_jimal.webp","/img/ph_karak.webp","/img/ph_kharanah.webp","/img/ph_littlepetra.webp","/img/ph_madaba.webp","/img/ph_maghtas.webp","/img/ph_main.webp","/img/ph_mazar.webp","/img/ph_mujib.webp","/img/ph_mukawir.webp","/img/ph_museum.webp","/img/ph_nebo.webp","/img/ph_pella.webp","/img/ph_petra.webp","/img/ph_qais.webp","/img/ph_rasas.webp","/img/ph_rum.webp","/img/ph_salt.webp","/img/ph_shobak.webp","/img/ph_theatre.webp"];
const CDN = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com', 'cdn.jsdelivr.net'];
const WAIT = 8000;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('hikaya-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
/* الصور تُحفظ بعد أن تنتهي الصفحة من التحميل، ولا تُحفظ مسبقاً لمن فعّل توفير البيانات */
self.addEventListener('message', e => {
  if (e.data !== 'images') return;
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    for (const u of IMAGES) if (!(await c.match(u))) await c.add(u).catch(() => { });
  })());
});

const keep = async (req, res) => { if (res.ok && !res.redirected || res.type === 'opaque') await (await caches.open(CACHE)).put(req, res); };
async function fresh(e, req, key) {
  const net = fetch(req).then(res => { e.waitUntil(keep(key, res.clone())); return res; });
  net.catch(() => { });
  const late = new Promise((_, no) => setTimeout(() => no(new Error('timeout')), WAIT));
  try { return await Promise.race([net, late]); }
  catch (err) { return (await caches.match(key)) || (req.mode === 'navigate' && await caches.match('/')) || net; }
}
async function saved(e, req) {
  const hit = await caches.match(req); if (hit) return hit;
  const res = await fetch(req); e.waitUntil(keep(req, res.clone())); return res;
}
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET' || req.headers.has('range')) return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    if (/^\/(audio|video|game|visit\/assets)\//.test(u.pathname) || /\.(mp4|mp3|webm|m4a)$/.test(u.pathname)) return;
    if (u.pathname.startsWith('/img/')) { e.respondWith(saved(e, req)); return; }
    e.respondWith(fresh(e, req, req.mode === 'navigate' ? u.origin + (u.pathname.replace(/\/$/, '') || '/') : req));
  } else if (CDN.includes(u.hostname)) e.respondWith(saved(e, req));
});
