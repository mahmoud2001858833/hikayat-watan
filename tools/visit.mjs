// صفحات «الزيارة الافتراضية» وملفات محرّكها: node tools/visit.mjs [مجلد محرّك عمّان]  ثم node tools/build.mjs
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url';
import { VISITS } from './visit-content.mjs';
const ROOT = fileURLToPath(new URL('..', import.meta.url)), OUT = ROOT + 'visit/', ENG = process.argv[2] || '';
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const cp = (a, b) => { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b); }, dir = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? dir(d + '/' + e.name).map(f => e.name + '/' + f) : e.name.startsWith('.') ? [] : [e.name]);
  for (const f of ['game.js', 'play.js', 'worker.js']) cp(`${ENG}/${process.argv[3] || 'dist'}/${f}`, OUT + f);
  for (const d of ['tex', 'tex512', 'people', 'people1024', 'fonts', ...VISITS.map(v => v.region)]) for (const f of dir(`${ENG}/assets/${d}`)) cp(`${ENG}/assets/${d}/${f}`, `${OUT}assets/${d}/${f}`);
  // ما يحتاجه المحرّك من عناصر الصفحة، وهي مخفية في الزيارة
  const h = fs.readFileSync(ENG + '/index.html', 'utf8'); fs.writeFileSync(ROOT + 'tools/visit-engine.html', h.slice(h.indexOf('<canvas id="view"'), h.indexOf('<script type="module"')).trim() + '\n');
  const all = dir(OUT.slice(0, -1)).map(f => fs.statSync(OUT + f).size); console.log(all.length + ' ملفاً، ' + (all.reduce((a, b) => a + b, 0) / 1e6).toFixed(1) + ' MB');
}
const ver = () => { const k = createHash('sha256'); for (const f of ['game.js', 'play.js', 'worker.js']) k.update(fs.readFileSync(OUT + f)); return k.digest('hex').slice(0, 8); };
export function visitPages({ head, foot, esc, BASE, SITES }) {
  const v = ver(), engine = fs.readFileSync(ROOT + 'tools/visit-engine.html', 'utf8'), css = '<link rel="stylesheet" href="/visit/visit.css">\n</head>', H = o => head(o).replace('</head>', css).replace(/\/img\/og\/visit-/g, '/img/visit/og-');
  const page = p => { const s = SITES.find(x => x.id === p.site), url = '/visit/' + p.id, data = JSON.stringify({ ...p, v, src: undefined, made: undefined, d: undefined, mb: undefined }).replace(/</g, '\\u003c');
    return H({ title: `${p.n[0]}: زيارة ثلاثية الأبعاد | حكاية وطن`, desc: p.d[0], path: url, og: 'visit-' + p.id, ld: { '@context': 'https://schema.org', '@type': 'VirtualLocation', name: p.n[0], alternateName: p.n[1], description: p.d[0], url: BASE + url } }) + `<main id="main">
<section class="vp-hero" style="background-image:url(/img/visit/${p.id}.webp)"><div class="wrap"><p class="st-crumb"><a href="/visit">الزيارة الافتراضية</a></p><h1>${esc(p.n[0])}</h1><p>${esc(p.d[0])}</p><div class="st-acts"><button class="btn" type="button" data-enter>ادخل المشهد</button><a class="btn ghost" href="/sites/${s.id}">حكاية الموقع والطريق إليه</a></div><small>تحميل المشهد أول مرة: نحو ${p.mb[0]} ميغابايت على الهاتف و${p.mb[1]} على الحاسوب. ولا يحتاج إلى تطبيق.</small></div></section>
<section class="wrap vp-sec"><h2>محطات الجولة</h2><ol class="vp-stops">${p.stops.map(x => `<li><h3><a href="#${x.id}" data-enter="${x.id}">${esc(x.n[0])}</a></h3><p>${esc(x.t[0])}</p></li>`).join('')}</ol></section>
<section class="wrap vp-sec st-src"><h2>كيف بُني المشهد</h2><p>${esc(p.made[0])}</p><p>استعنّا بأداة الذكاء الاصطناعي Claude في كتابة الشيفرة ونمذجة المشاهد وصياغة النصوص. ومرشد المشهد يجيب بنموذج Gemini من Google، وقد يخطئ، فارجع إلى المصادر.${p.id === 'theatre' ? ' ولافتات المحلات في المشهد عامة ولا تمثّل متاجر بعينها.' : ''}</p><ul>${p.src.map(([n, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join('')}</ul></section>
</main>
<template id="engine">
${engine}</template>
<script type="application/json" id="place">${data}</script>
<script src="/visit/visit.js" defer></script>
` + foot; };
  const hub = () => H({ title: 'الزيارة الافتراضية ثلاثية الأبعاد | حكاية وطن', desc: 'ادخل آثار الأردن من متصفحك: مشاهد ثلاثية الأبعاد بجولة ومرشد ذكي وضوء يتغيّر من الفجر إلى الليل.', path: '/visit', og: 'visit-' + VISITS[0].id, ld: { '@context': 'https://schema.org', '@type': 'ItemList', name: 'الزيارة الافتراضية', itemListElement: VISITS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.n[0], url: `${BASE}/visit/${p.id}` })) } }) + `<main id="main"><section class="wrap st-ih"><h1>الزيارة الافتراضية</h1><p class="st-lead">ادخل المكان، وامشِ بين أعمدته، وغيّر ضوء النهار، واسأل المرشد عما تراه.</p><div class="vp-list">${VISITS.map(p => `<a class="vp-item" href="/visit/${p.id}"><img src="/img/visit/${p.id}.webp" alt="" width="1600" height="900"><span><b>${esc(p.n[0])}</b>${esc(p.d[0])}</span></a>`).join('')}</div></section></main>
` + foot;
  fs.writeFileSync(OUT + 'index.html', hub()); for (const p of VISITS) fs.writeFileSync(`${OUT}${p.id}.html`, page(p)); return ['/visit', ...VISITS.map(p => '/visit/' + p.id)];
}
