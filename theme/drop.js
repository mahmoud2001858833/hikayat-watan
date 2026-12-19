/* «رحلة القطرة»: مقطع عرضي تفاعلي يشرح ليش ينابيع ماعين حارة، وليش البحر الميت مالح. */
(function () {
  'use strict';
  const svg = document.getElementById('tdSvg'); if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const STEPS = [
    { at: 0, t: 'المطر', d: 'بالشتا بتنزل المي على جبال مادبا والمرتفعات الشرقية.' },
    { at: .12, t: 'التسرّب', d: 'المي بتتسرب بين شقوق الصخر، وبتنزل لأعماق بعيدة تحت الأرض. هالرحلة ممكن تطول سنين طويلة.' },
    { at: .42, t: 'حرارة الأرض', d: 'كل ما نزلت المي أعمق بتزيد الحرارة، وقرب صدوع وادي الأردن والبحر الميت بتسخن أكثر.' },
    { at: .58, t: 'الينبوع', d: 'المي السخنة بتطلع لفوق عبر الشقوق، وبتنبع شلالات حارة بوادي ماعين.' },
    { at: .82, t: 'البحر الميت', d: 'بتوصل لأخفض نقطة على اليابسة. الشمس بتبخّرها وبيضل الملح، وعشان هيك البحر الميت مالح كثير.' },
  ];
  const SURF = 'M1000 92C860 96 770 110 705 150C650 186 615 222 572 238C520 256 430 276 330 296L222 302H0';
  const DROP = 'M905 40C900 60 885 80 882 100C870 190 800 300 700 360C620 405 520 425 470 410C500 360 530 300 556 252C562 244 566 240 570 240C552 252 540 262 520 266C430 282 320 300 210 306C180 280 160 230 150 160';
  svg.innerHTML =
    '<defs>' +
    '<linearGradient id="tdSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2230"/><stop offset="1" stop-color="#3a2c26"/></linearGradient>' +
    '<linearGradient id="tdRock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a3e"/><stop offset=".5" stop-color="#5e3a2a"/><stop offset="1" stop-color="#2a1712"/></linearGradient>' +
    '<radialGradient id="tdHeat" cx=".5" cy="1" r=".7"><stop offset="0" stop-color="#ff7a2e" stop-opacity=".95"/><stop offset=".5" stop-color="#c2421b" stop-opacity=".35"/><stop offset="1" stop-color="#c2421b" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="tdSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fc7c9"/><stop offset="1" stop-color="#2f6f78"/></linearGradient>' +
    '<radialGradient id="tdDropG" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".35" style="stop-color:var(--dc,#9fd3ff)"/><stop offset="1" style="stop-color:var(--dc,#9fd3ff);stop-opacity:.85"/></radialGradient>' +
    '<clipPath id="tdUnder"><path d="' + SURF + 'V440H1000Z"/></clipPath>' +
    '</defs>' +
    '<rect width="1000" height="440" fill="url(#tdSky)"/>' +
    '<g class="td-stars">' + Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 137) % 1000}" cy="${(i * 53) % 120 + 8}" r="${i % 3 ? .9 : 1.5}"/>`).join('') + '</g>' +
    '<g class="td-cloud"><ellipse cx="905" cy="34" rx="62" ry="18"/><ellipse cx="870" cy="40" rx="36" ry="14"/><ellipse cx="940" cy="42" rx="34" ry="13"/></g>' +
    '<g class="td-rain">' + Array.from({ length: 9 }, (_, i) => `<path d="M${860 + i * 11} ${52 + (i % 3) * 6}l-3 18" style="animation-delay:${-i * .17}s"/>`).join('') + '</g>' +
    '<path d="' + SURF + 'V440H1000Z" fill="url(#tdRock)"/>' +
    '<g clip-path="url(#tdUnder)" class="td-strata">' + [0, 1, 2, 3, 4].map(i => `<path transform="translate(0 ${30 + i * 34})" d="${SURF}"/>`).join('') + '</g>' +
    '<ellipse class="td-heat" cx="470" cy="440" rx="300" ry="120" fill="url(#tdHeat)" clip-path="url(#tdUnder)"/>' +
    '<path class="td-fault" d="M455 440L490 380L505 340L530 300L548 262L566 240"/>' +
    '<path class="td-path" d="' + DROP + '"/>' +
    '<path d="M0 302H222V336C150 330 70 334 0 330Z" fill="url(#tdSea)"/>' +
    '<g class="td-salt">' + Array.from({ length: 14 }, (_, i) => `<rect x="${20 + i * 14}" y="${300 - (i % 3)}" width="5" height="5" transform="rotate(45 ${22 + i * 14} ${302})"/>`).join('') + '</g>' +
    '<g class="td-steam">' + [0, 1, 2].map(i => `<path d="M${560 + i * 9} 232c-6-10 6-18 0-28" style="animation-delay:${-i * .6}s"/>`).join('') + '</g>' +
    '<path class="td-fall" d="M570 240C560 250 548 258 530 264"/>' +
    '<g class="td-labels"><text x="905" y="128">جبال مادبا</text><text x="590" y="214">ينابيع ماعين</text><text x="112" y="364">البحر الميت −430 م</text><text x="470" y="432">حرارة باطن الأرض</text></g>' +
    '<g id="tdDrop"><circle class="td-glow" r="22"/><path class="td-d" d="M0 -14C6 -5 10 1 10 6A10 10 0 0 1 -10 6C-10 1 -6 -5 0 -14Z" fill="url(#tdDropG)"/></g>';
  const path = svg.querySelector('.td-path'), drop = svg.querySelector('#tdDrop'), L = path.getTotalLength();
  const R = document.getElementById('tdR'), cap = document.getElementById('tdCap'), list = document.getElementById('tdSteps'), play = document.getElementById('tdPlay');
  const root = document.getElementById('twDrop');
  STEPS.forEach((s, i) => { const li = document.createElement('li'); const b = document.createElement('button'); b.type = 'button'; b.textContent = s.t; b.dataset.i = i; li.append(b); list.append(li); });
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const C = { cold: [159, 211, 255], hot: [255, 138, 64], warm: [255, 200, 130], sea: [190, 235, 235] };
  function color(t) {
    if (t < .42) return C.cold;
    if (t < .58) return mix(C.cold, C.hot, (t - .42) / .16);
    if (t < .7) return mix(C.hot, C.warm, (t - .58) / .12);
    return mix(C.warm, C.sea, Math.min(1, (t - .7) / .15));
  }
  let step = -1;
  function set(t) {
    t = Math.max(0, Math.min(1, t));
    const p = path.getPointAtLength(L * t);
    const c = color(t);
    drop.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${t > .9 ? (1 - (t - .9) * 6).toFixed(2) : 1})`);
    svg.style.setProperty('--dc', `rgb(${c})`);
    drop.style.opacity = t > .97 ? 0 : 1;
    root.style.setProperty('--heat', t < .42 ? 0 : t < .6 ? ((t - .42) / .18).toFixed(2) : Math.max(0, 1 - (t - .6) * 4).toFixed(2));
    root.classList.toggle('td-spring', t > .56);
    root.classList.toggle('td-sun', t > .84);
    let i = 0; STEPS.forEach((s, j) => { if (t >= s.at) i = j; });
    if (i !== step) { step = i; cap.innerHTML = ''; const b = document.createElement('b'); b.textContent = STEPS[i].t; cap.append(b, document.createTextNode(' ' + STEPS[i].d)); list.querySelectorAll('button').forEach((x, j) => { x.setAttribute('aria-pressed', String(j === i)); x.classList.toggle('done', j < i); }); }
    R.value = Math.round(t * 1000);
  }
  let anim = null;
  const ICON = { play: '<path d="M8 5v14l11-7z"/>', pause: '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>' };
  function stop() { if (anim) cancelAnimationFrame(anim); anim = null; root.classList.remove('td-playing'); play.querySelector('svg').innerHTML = ICON.play; play.setAttribute('aria-label', 'شغّل الرحلة'); }
  function run(from, to, ms) {
    stop(); root.classList.add('td-playing'); play.querySelector('svg').innerHTML = ICON.pause; play.setAttribute('aria-label', 'أوقف الرحلة');
    const t0 = performance.now();
    const tick = now => { const k = Math.min(1, (now - t0) / ms); const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; set(from + (to - from) * e); if (k < 1) anim = requestAnimationFrame(tick); else stop(); };
    anim = requestAnimationFrame(tick);
  }
  R.addEventListener('input', () => { stop(); set(R.value / 1000); });
  play.addEventListener('click', () => { if (anim) { stop(); return; } const from = R.value >= 990 ? 0 : R.value / 1000; run(from, 1, 11000 * (1 - from)); });
  list.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const s = STEPS[+b.dataset.i], n = STEPS[+b.dataset.i + 1]; run(R.value / 1000, n ? (s.at + n.at) / 2 : .93, 1300); });
  /* اسحب القطرة نفسها */
  let drag = false;
  const nearest = (x, y) => { let best = 0, bd = 1e9; for (let i = 0; i <= 200; i++) { const p = path.getPointAtLength(L * i / 200); const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bd) { bd = d; best = i / 200; } } return best; };
  const pt = e => { const m = svg.getScreenCTM().inverse(); const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return q; };
  drop.addEventListener('pointerdown', e => { drag = true; stop(); drop.setPointerCapture(e.pointerId); });
  drop.addEventListener('pointermove', e => { if (!drag) return; const q = pt(e); set(nearest(q.x, q.y)); });
  drop.addEventListener('pointerup', () => { drag = false; });
  set(0);
  /* أول ما يبيّن القسم بتبدأ الرحلة لحالها مرة وحدة */
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); setTimeout(() => { if (R.value == 0) run(0, 1, 11000); }, 500); } }, { threshold: .55 });
    io.observe(root);
  }
})();
