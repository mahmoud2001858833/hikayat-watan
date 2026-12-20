/* زيتونة الافتتاح لجناح التاريخ: شجرة مرسومة بالكود، وجذورها بتنزل مع النزول للقاعات */
(function () {
  'use strict';
  const root = document.getElementById('oliveHero');
  const svg = document.getElementById('ohSvg');
  if (!root || !svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mk = (tag, a, parent) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };
  let seed = 17; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const defs = mk('defs', {}, svg);
  const sun = mk('radialGradient', { id: 'ohSun', cx: '50%', cy: '40%', r: '55%' }, defs);
  mk('stop', { offset: '0', 'stop-color': '#F3E3BE', 'stop-opacity': '.9' }, sun);
  mk('stop', { offset: '1', 'stop-color': '#F3E3BE', 'stop-opacity': '0' }, sun);
  const soil = mk('radialGradient', { id: 'ohSoil', cx: '50%', cy: '0%', r: '75%' }, defs);
  mk('stop', { offset: '0', 'stop-color': '#CDB894', 'stop-opacity': '.6' }, soil);
  mk('stop', { offset: '.6', 'stop-color': '#CDB894', 'stop-opacity': '.18' }, soil);
  mk('stop', { offset: '1', 'stop-color': '#CDB894', 'stop-opacity': '0' }, soil);
  const leafShade = mk('radialGradient', { id: 'ohShade', cx: '50%', cy: '45%', r: '50%' }, defs);
  mk('stop', { offset: '0', 'stop-color': '#3F4F31', 'stop-opacity': '.75' }, leafShade);
  mk('stop', { offset: '1', 'stop-color': '#3F4F31', 'stop-opacity': '0' }, leafShade);
  const bark = mk('linearGradient', { id: 'ohBark', x1: '0', y1: '0', x2: '1', y2: '0' }, defs);
  mk('stop', { offset: '0', 'stop-color': '#4A3F33' }, bark);
  mk('stop', { offset: '.45', 'stop-color': '#7A6A55' }, bark);
  mk('stop', { offset: '1', 'stop-color': '#3D342A' }, bark);

  mk('ellipse', { cx: 400, cy: 270, rx: 330, ry: 250, fill: 'url(#ohSun)' }, svg);
  mk('ellipse', { cx: 400, cy: 600, rx: 400, ry: 400, fill: 'url(#ohSoil)' }, svg).setAttribute('style','clip-path:polygon(0 50%,100% 50%,100% 100%,0 100%)');
  mk('path', { d: 'M90 602 Q 400 590 710 602', stroke: '#B9A47E', 'stroke-width': 1.2, fill: 'none', opacity: .6 }, svg);

  // الجذور (تُرسم مع النزول)
  const roots = mk('g', { class: 'oh-roots', fill: 'none', 'stroke-linecap': 'round' }, svg);
  [
    ['M392 606 C 392 690 372 780 396 1000', 9],
    ['M368 606 C 326 640 262 664 206 724 C 168 764 146 808 126 862', 6],
    ['M424 606 C 470 640 534 664 592 722 C 632 764 654 812 680 866', 6],
    ['M376 612 C 348 684 306 726 290 812', 4],
    ['M412 612 C 444 684 478 742 500 830', 4],
    ['M262 668 C 236 700 228 740 232 780', 2.4],
    ['M540 666 C 566 700 578 742 574 786', 2.4],
    ['M206 724 C 178 716 150 722 118 742', 2],
    ['M592 722 C 624 714 652 720 684 742', 2],
    ['M386 760 C 356 800 340 850 344 906', 2.4],
    ['M398 820 C 424 860 436 906 430 950', 2]
  ].forEach(([d, w], i) => mk('path', { d, 'stroke-width': w, stroke: i ? '#8A7458' : '#6E5B45', pathLength: 1, class: 'oh-root' }, roots));

  const tree = mk('g', { class: 'oh-tree' }, svg);
  // الجذع: ثلاث فروع ملتوية
  mk('path', { fill: 'url(#ohBark)', d: 'M326 606 C 352 560 350 520 334 470 C 320 426 298 392 266 352 L 292 338 C 326 370 352 402 372 434 C 380 400 378 360 364 310 L 392 304 C 404 350 406 396 398 432 C 420 396 452 366 500 334 L 516 354 C 470 386 446 422 432 472 C 420 522 432 562 470 606 Z' }, tree);
  mk('path', { d: 'M352 590 C 366 540 360 500 350 470 M410 588 C 400 540 408 500 418 470 M380 560 C 384 530 380 500 386 470', stroke: '#2F2821', 'stroke-width': 2, fill: 'none', opacity: .45 }, tree);
  mk('ellipse', { cx: 392, cy: 520, rx: 9, ry: 14, fill: '#2F2821', opacity: .5 }, tree);

  const canopy = mk('g', { class: 'oh-canopy' }, tree);
  const twigs = [[279, 345, 196, 282], [279, 345, 238, 224], [279, 345, 150, 330], [378, 307, 356, 196], [378, 307, 300, 180], [378, 307, 402, 140], [378, 307, 440, 206], [508, 344, 604, 290], [508, 344, 560, 228], [508, 344, 652, 340], [440, 206, 482, 150], [356, 196, 322, 262]];
  twigs.forEach(([x1, y1, x2, y2]) => mk('path', { d: `M${x1} ${y1} Q ${(x1 + x2) / 2 + 10} ${(y1 + y2) / 2 - 12} ${x2} ${y2}`, stroke: '#5A4C3D', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, canopy));

  const clusters = [[400, 230, 120, 70], [300, 240, 90, 60], [500, 240, 90, 60], [196, 282, 70, 46], [238, 224, 62, 44], [150, 330, 56, 38], [300, 180, 66, 46], [356, 196, 60, 46], [402, 140, 74, 46], [440, 206, 64, 46], [482, 150, 64, 44], [560, 228, 70, 46], [604, 290, 66, 44], [652, 340, 52, 36], [322, 262, 54, 40], [470, 270, 60, 40], [260, 300, 50, 34], [540, 300, 50, 34]];
  const COL = ['#55663F', '#647550', '#6F7F55', '#7E8C62', '#4A5A37', '#8E9A72'];
  clusters.forEach(([cx, cy, rx, ry]) => mk('ellipse', { cx, cy: cy + 6, rx: rx * 1.05, ry: ry * 1.05, fill: 'url(#ohShade)' }, canopy));
  const leaves = mk('g', {}, canopy);
  clusters.forEach(([cx, cy, rx, ry], ci) => {
    const n = Math.round(rx * 1.7);
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd());
      const x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
      const L = 20 + rnd() * 14, w = 3.6 + rnd() * 1.8, rot = (a * 57.3) + (rnd() - .5) * 70;
      const under = rnd() < .22;
      mk('path', { d: `M0 0 Q ${L / 2} ${-w} ${L} 0 Q ${L / 2} ${w} 0 0 Z`, fill: under ? '#B7C0A2' : COL[(i + ci) % COL.length], transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})`, opacity: (.82 + rnd() * .18).toFixed(2) }, leaves);
    }
  });
  const olives = mk('g', { class: 'oh-olives' }, canopy);
  const OC = ['#3B2A36', '#4A3140', '#5F6B2C', '#6E3A44'];
  for (let i = 0; i < 26; i++) {
    const c = clusters[i % clusters.length], a = rnd() * Math.PI * 2, r = .3 + rnd() * .6;
    const x = c[0] + Math.cos(a) * c[2] * r * .8, y = c[1] + Math.sin(a) * c[3] * r * .8 + 6;
    const g = mk('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(rnd() * 40 - 20).toFixed(0)})` }, olives);
    mk('ellipse', { rx: 4.6, ry: 6.4, fill: OC[i % OC.length] }, g);
    mk('ellipse', { cx: -1.4, cy: -2.2, rx: 1.3, ry: 1.9, fill: '#fff', opacity: .35 }, g);
  }

  // النزول: الجذور بتكبر مع التمرير
  const rootEls = [...roots.querySelectorAll('.oh-root')];
  let ticking = false;
  function update() {
    ticking = false;
    const r = root.getBoundingClientRect(), vh = innerHeight || 1;
    const p = Math.max(0, Math.min(1, (vh * .15 - r.top) / (r.height * .75)));
    rootEls.forEach((el, i) => {
      const start = i === 0 ? 0 : Math.min(.5, .06 * i);
      const q = i === 0 ? Math.min(1, p / .5) : Math.max(0, Math.min(1, (p - start) / (1 - start)));
      const shown = .3 + .7 * q;
      el.style.strokeDashoffset = (1 - shown).toFixed(3);
    });
    root.style.setProperty('--oh-p', p.toFixed(3));
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  if (REDUCED) rootEls.forEach(el => { el.style.strokeDashoffset = 0; });
  else { addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); update(); }
  requestAnimationFrame(() => root.classList.add('in'));

  const down = document.getElementById('ohDown');
  if (down) down.addEventListener('click', () => { const t = document.getElementById('top'); if (t) t.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }); });
})();
