// يولّد صفحات المواقع وخريطة الموقع: node tools/build.mjs
// المصادر: guide/sites.js (الأسماء والإحداثيات)، tools/sites-content.mjs (النصوص)، tools/road.json (مسافات الطرق من OSRM).
// عند ربط نطاق جديد غيّر BASE هنا فقط ثم أعد التشغيل (وعدّل الوسوم المطلقة في index.html تلقائياً).
import fs from 'node:fs'; import { createHash } from 'node:crypto'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
import { CONTENT } from './sites-content.mjs'; import { visitPages } from './visit.mjs'; import { VISITS } from './visit-content.mjs';
export const BASE = 'https://hikayat-watan-f6hi.vercel.app';
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const w = {}; vm.runInNewContext(['country/jo.js', 'guide/sites.js', 'atlas/geo.js'].map(f => fs.readFileSync(ROOT + f, 'utf8')).join('\n'), { window: w });
const G = w.ATLAS_GEO, GOV = w.COUNTRY.regions, IMG = w.GUIDE_IMG, ROAD = JSON.parse(fs.readFileSync(ROOT + 'tools/road.json', 'utf8'));
export const SITES = [...w.GUIDE_SITES].sort((a, b) => b.lat - a.lat);
// صور ويكيميديا كومنز: المصوّر والترخيص وصفحة الأصل (الصور الثلاث عشرة الأولى رفعها الفريق وليست هنا)
const CREDIT = JSON.parse(fs.readFileSync(ROOT + 'tools/photo-credits.json', 'utf8'));
const licence = c => c.lic === 'Public domain' ? 'ملكية عامة' : `<a href="${esc(c.licurl)}" target="_blank" rel="license noopener"><bdi lang="en">${esc(c.lic)}</bdi></a>`;
const credit = c => `<bdi>${esc(c.by)}</bdi>، <a href="${esc(c.page)}" target="_blank" rel="noopener">ويكيميديا كومنز</a>، ${licence(c)}`;
const TAG = { history: 'تاريخ وآثار', nature: 'طبيعة', religious: 'ديني', adventure: 'مغامرة', family: 'للعائلة', sea: 'بحر', wellness: 'استشفاء' };
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const xy = s => [(s.lon - G.minx) * G.k * G.s + 10, (G.maxy - s.lat) * G.s + 10];
const visit = m => m >= 420 ? 'يوم كامل' : m >= 240 ? 'نصف يوم' : m < 60 ? m + ' دقيقة' : (h => (h === 1 ? 'ساعة' : h === 2 ? 'ساعتان' : h + ' ساعات') + ({ 0: '', 15: ' وربع', 30: ' ونصف' }[m % 60] ?? ` و${m % 60} دقيقة`))(Math.floor(m / 60));
const drive = m => { m = Math.max(5, Math.round(m / 5) * 5); const h = Math.floor(m / 60), r = m % 60; if (!h) return m < 11 ? m + ' دقائق' : m + ' دقيقة'; const H = h === 1 ? 'ساعة' : h === 2 ? 'ساعتان' : h + ' ساعات'; return !r ? H : r === 30 ? H + ' ونصف' : r === 15 ? H + ' وربع' : `${H} و${r} ${r < 11 ? 'دقائق' : 'دقيقة'}`; };
const crow = (a, b) => { const r = Math.PI / 180, h = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lon - a.lon) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
export function map(s, cls = 'st-map') {
  const [x, y] = xy(s), left = x > G.w / 2;
  return `<svg class="${cls}" viewBox="0 0 ${G.w} ${G.h}" role="img" aria-label="موقع ${esc(s.n)} على خريطة الأردن">${Object.entries(G.g).map(([id, g]) => `<path d="${g.d}"${id === s.gov ? ' class="on"' : ''}/>`).join('')}${SITES.map(o => { const [a, b] = xy(o); return `<circle class="o" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="3.4"/>`; }).join('')}<circle class="r" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="19"/><circle class="p" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8"/></svg>`;
}
const head = ({ title, desc, path, og, ld }) => `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${BASE}${path}">
<meta name="theme-color" content="#F8F5EF">
<meta property="og:type" content="article"><meta property="og:site_name" content="حكاية وطن"><meta property="og:locale" content="ar_JO">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${BASE}${path}">
<meta property="og:image" content="${BASE}/img/og/${og}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/img/icon-192.png"><link rel="apple-touch-icon" href="/img/icon-192.png"><link rel="manifest" href="/manifest.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600&display=swap">
<link rel="stylesheet" href="/sites/site.css">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
<a class="skip" href="#main">تخطَّ إلى المحتوى</a>
<header class="st-bar"><div class="wrap"><a class="brand" href="/">حكاية وطن</a><nav aria-label="أقسام المنصة"><a href="/#tour">السياحة</a><a href="/#history">تاريخ الأردن</a><a href="/sites"${path === '/sites' ? ' aria-current="page"' : ''}>المواقع</a></nav></div></header>
`;
const foot = `<footer class="st-foot"><div class="wrap"><b>حكاية وطن</b><p>مشروع مدرسي أردني من إنشاء فريق آفاق العلم. ليس موقعاً رسمياً، فتحقّق من أوقات الدوام والرسوم من <a href="https://www.visitjordan.com" target="_blank" rel="noopener">المصادر الرسمية</a> قبل الزيارة.</p></div></footer>
<script src="/sites/site.js" defer></script>
<script src="/sites/sw-reg.js" defer></script>
</body>
</html>
`;
const card = (s, extra = '') => `<a class="st-card" href="/sites/${s.id}">${IMG[s.id] ? `<img src="/img/${IMG[s.id]}.webp" alt="" width="1120" height="630" loading="lazy" decoding="async">` : `<span class="st-ph">${map(s, 'st-mini').replace(/role="img" aria-label="[^"]*"/, 'aria-hidden="true"')}</span>`}<b>${esc(s.n)}</b><span>${GOV[s.gov]}${extra}</span></a>`;
function page(s, i) {
  const c = CONTENT[s.id]; if (!c) throw new Error('لا نص للموقع ' + s.id);
  const path = '/sites/' + s.id, r = ROAD[s.id], near = SITES.filter(o => o !== s).map(o => [o, crow(s, o)]).sort((a, b) => a[1] - b[1]).slice(0, 3), prev = SITES[i - 1], next = SITES[i + 1];
  const ways = [['وسط عمّان', r.amman], ['مطار الملكة علياء', r.airport], ['العقبة', r.aqaba]].filter(([, v]) => v[0] >= 5);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'TouristAttraction', name: s.n, alternateName: s.en, description: c.d, url: BASE + path, image: `${BASE}/img/og/${s.id}.jpg`, geo: { '@type': 'GeoCoordinates', latitude: s.lat, longitude: s.lon }, address: { '@type': 'PostalAddress', addressRegion: GOV[s.gov], addressCountry: 'JO' }, inLanguage: 'ar' },
    { '@type': 'BreadcrumbList', itemListElement: [['حكاية وطن', '/'], ['المواقع', '/sites'], [s.n, path]].map(([name, p], k) => ({ '@type': 'ListItem', position: k + 1, name, item: BASE + p })) }] };
  return head({ title: `${s.n}: الحكاية والطريق | حكاية وطن`, desc: c.d, path, og: s.id, ld }) + `<main id="main">
<section class="st-hero wrap">
  <div class="st-tx">
    <p class="st-crumb"><a href="/sites">مواقع الأردن</a> <span aria-hidden="true">/</span> ${GOV[s.gov]}</p>
    <h1>${esc(s.n)}</h1>
    <p class="st-en" lang="en" dir="ltr">${esc(s.en)}</p>
    <p class="st-lead">${esc(s.x)}</p>
    <ul class="st-tags">${s.u ? '<li class="u">تراث عالمي</li>' : ''}<li>مدة الزيارة: ${visit(s.min)}</li>${s.tags.map(t => `<li>${TAG[t]}</li>`).join('')}</ul>
    <div class="st-acts">${VISIT[s.id] ? `<a class="btn" href="/visit/${VISIT[s.id]}">ادخله بثلاثة أبعاد</a>` : ''}${VISITS.filter(v => v.site === s.id && v.id !== VISIT[s.id]).map(v => `<a class="btn" href="/visit/${v.id}">${v.n[0]} بثلاثة أبعاد</a>`).join('')}<a class="btn${VISIT[s.id] ? ' ghost' : ''}" href="https://www.google.com/maps/dir/?api=1&amp;destination=${s.lat},${s.lon}&amp;travelmode=driving" target="_blank" rel="noopener">افتح الطريق</a><a class="btn ghost" href="/?ask=${s.id}#at-site-${s.id}" rel="nofollow">اسأل المرشد</a><button class="btn ghost" type="button" data-share>شارك الصفحة</button></div>
    <p class="st-msg" role="status" aria-live="polite"></p>
  </div>
  ${IMG[s.id] ? `<div class="st-pw"><figure class="st-pic"><img src="/img/${IMG[s.id]}.webp" alt="${esc(CREDIT[s.id]?.alt ?? s.n)}" width="1120" height="630" fetchpriority="high"></figure>${CREDIT[s.id] ? `<p class="st-cr">${esc(CREDIT[s.id].alt)}. الصورة: ${credit(CREDIT[s.id])}، بعد القصّ.</p>` : ''}</div>` : `<figure class="st-pic map">${map(s)}</figure>`}
</section>
<div class="wrap st-body">
  <section class="st-story"><h2>الحكاية</h2>${c.story.map(p => `<p>${esc(p)}</p>`).join('')}${c.extra ? `<p><a class="btn" href="${c.extra[1]}">${esc(c.extra[0])}</a></p>` : ''}</section>
  <section class="st-see"><h2>ماذا ترى فيه</h2><dl>${c.see.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl></section>
  <section class="st-way${IMG[s.id] ? '' : ' solo'}"><div><h2>كيف تصل</h2><table><thead><tr><th scope="col">من</th><th scope="col">المسافة</th><th scope="col">بالسيارة</th></tr></thead><tbody>${ways.map(([n, v]) => `<tr><th scope="row">${n}</th><td>${v[0]} كم</td><td>${drive(v[1])}</td></tr>`).join('')}</tbody></table><p class="st-note">المسافات على الطرق، والأوقات تقريبية دون ازدحام.</p></div>${IMG[s.id] ? map(s) : ''}</section>
  <section class="st-tip"><h2>قبل أن تذهب</h2><p>${esc(c.tip)}</p>${s.season ? `<p><b>${esc(s.season)}.</b></p>` : ''}</section>
  <section class="st-src"><h2>المصادر</h2><ul>${c.src.map(([n, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${n}</a></li>`).join('')}</ul><p class="st-note">المعلومات مختصرة للتعريف، ومن المفيد أن يراجعها معلم التاريخ قبل استعمالها في بحث.</p></section>
</div>
<section class="wrap st-near"><h2>مواقع قريبة</h2><div class="st-grid">${near.map(([o, d]) => card(o, `، على نحو ${Math.max(1, Math.round(d))} كم`)).join('')}</div><p class="st-note">المسافة بين المواقع بخط مستقيم، وطريق السيارة أطول.</p></section>
<nav class="wrap st-pn" aria-label="المواقع من الشمال إلى الجنوب">${prev ? `<a rel="prev" href="/sites/${prev.id}"><span>إلى الشمال</span><b>${esc(prev.n)}</b></a>` : '<i></i>'}${next ? `<a rel="next" href="/sites/${next.id}"><span>إلى الجنوب</span><b>${esc(next.n)}</b></a>` : '<i></i>'}</nav>
</main>
` + foot;
}
const VISIT = { ...Object.fromEntries([...VISITS].reverse().map(v => [v.site, v.id])), citadel: 'theatre' }; // المواقع التي لها زيارة ثلاثية الأبعاد
function index() {
  const desc = 'ثلاثة وثلاثون موقعاً أردنياً من أم قيس إلى العقبة: حكاية كل موقع، وما تراه فيه، والطريق إليه، ومصادر المعلومات.';
  const ld = { '@context': 'https://schema.org', '@type': 'ItemList', name: 'مواقع الأردن', itemListElement: SITES.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.n, url: `${BASE}/sites/${s.id}` })) };
  return head({ title: 'مواقع الأردن الأثرية والطبيعية | حكاية وطن', desc, path: '/sites', og: 'home', ld }) + `<main id="main"><section class="wrap st-ih"><h1>مواقع الأردن</h1><p class="st-lead">ثلاثة وثلاثون موقعاً مرتبة من الشمال إلى الجنوب. افتح أي موقع لتقرأ حكايته وتعرف الطريق إليه.</p></section><section class="wrap" aria-label="كل المواقع"><div class="st-grid all">${SITES.map(s => card(s, s.u ? '، تراث عالمي' : '')).join('')}</div></section>
<section class="wrap st-crs" id="photos"><h2>مصادر الصور</h2><p class="st-note">هذه الصور من ويكيميديا كومنز بتراخيص تسمح باستعمالها مع ذكر المصوّر. قصصناها وصغّرناها، والنسخ المعدّلة متاحة بالترخيص نفسه.</p><ul>${SITES.filter(s => CREDIT[s.id]).map(s => `<li><b>${esc(s.n)}</b>: ${credit(CREDIT[s.id])}</li>`).join('')}</ul></section></main>
` + foot;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(ROOT + 'sites/index.html', index());
  SITES.forEach((s, i) => fs.writeFileSync(`${ROOT}sites/${s.id}.html`, page(s, i)));
  const visits = visitPages({ head, foot, esc, BASE, SITES });
  fs.writeFileSync(ROOT + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', '/sites', ...SITES.map(s => '/sites/' + s.id), ...visits].map(p => `<url><loc>${BASE}${p}</loc></url>`).join('\n')}\n</urlset>\n`);
  fs.writeFileSync(ROOT + 'robots.txt', `User-agent: *\nAllow: /\nDisallow: /*?ask=\n\nSitemap: ${BASE}/sitemap.xml\n`);
  const f = ROOT + 'index.html', h = fs.readFileSync(f, 'utf8'), n = h.replace(/(<link rel="canonical" href=")[^"]*/, `$1${BASE}/`).replace(/(<meta property="og:url" content=")[^"]*/, `$1${BASE}/`).replace(/(<meta property="og:image" content=")[^"]*/, `$1${BASE}/img/og/home.jpg`);
  if (n !== h) fs.writeFileSync(f, n);
  // المسافات على الطرق للأطلس والمرشد: [كم، دقيقة] من عمّان
  fs.writeFileSync(ROOT + 'guide/road.js', `/* يولّده tools/build.mjs من tools/road.json: [كم، دقيقة] على الطرق من وسط عمّان */\nwindow.GUIDE_ROAD = ${JSON.stringify(Object.fromEntries(SITES.map(s => [s.id, ROAD[s.id].amman])))};\n/* من tools/photo-credits.json: [الوصف، المصوّر، الترخيص، صفحة الأصل، رابط الترخيص] */\nwindow.GUIDE_CREDIT = ${JSON.stringify(Object.fromEntries(Object.entries(CREDIT).map(([k, c]) => [k, [c.alt, c.by, c.lic === 'Public domain' ? 'ملكية عامة' : c.lic, c.page, c.licurl]])))};\n`);
  // قائمة الملفات المحفوظة للتشغيل بلا إنترنت، ورقم النسخة من محتواها
  const own = [...fs.readFileSync(ROOT + 'index.html', 'utf8').matchAll(/(?:src|href)="((?:theme|guide|atlas|country|ai|sites)\/[^"]+\.(?:js|css)(?:\?[^"]*)?)"/g)].map(m => '/' + m[1]);
  const shell = ['/', '/sites', ...SITES.map(s => '/sites/' + s.id), '/manifest.webmanifest', '/img/icon-192.png', ...new Set([...own, '/sites/site.css', '/sites/site.js', '/sites/sw-reg.js'])];
  const imgs = fs.readdirSync(ROOT + 'img').filter(f => /^(ph|mon)_.*\.webp$/.test(f)).map(f => '/img/' + f);
  const file = u => { const p = ROOT + u.slice(1).split('?')[0]; return fs.existsSync(p) && fs.statSync(p).isFile() ? p : fs.existsSync(p + '.html') ? p + '.html' : p.replace(/\/$/, '') + '/index.html'; };
  const hash = createHash('sha256'); shell.forEach(u => hash.update(fs.readFileSync(file(u))));
  const sw = fs.readFileSync(ROOT + 'sw.js', 'utf8').replace(/const CACHE = '[^']*'/, `const CACHE = 'hikaya-${hash.digest('hex').slice(0, 10)}'`).replace(/const SHELL = \[[^\]]*\]/, 'const SHELL = ' + JSON.stringify(shell)).replace(/const IMAGES = \[[^\]]*\]/, 'const IMAGES = ' + JSON.stringify(imgs));
  fs.writeFileSync(ROOT + 'sw.js', sw);
  console.log(SITES.length + ' صفحة، ' + shell.length + ' ملفاً محفوظاً، ' + imgs.length + ' صورة');
}
