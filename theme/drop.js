/* «ليش المي بتطلع سخنة؟»: مقطع عرضي تفاعلي لرحلة قطرة من جبال مادبا لينابيع ماعين الحارة وللبحر الميت. */
(function () {
  'use strict';
  const svg = document.getElementById('tdSvg'); if (!svg) return;
  const root = document.getElementById('twDrop');
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const IC = {
    rain: '<path d="M7 15a4 4 0 0 1 .5-8A5.5 5.5 0 0 1 18 8a3.5 3.5 0 0 1 0 7z"/><path d="M8 18.5l-1 2.5M12 18l-1 3M16 18.5l-1 2.5"/>',
    seep: '<path d="M3 9h18M3 15h18M3 21h18"/><path d="M12 2v10m-3-3 3 3 3-3"/>',
    heat: '<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-6 1 1 2 2 2 3.5 0-3 1-5.5 1-7.5z"/>',
    spring: '<path d="M8 3.5c-1 1.5 1 2.5 0 4M12 2.5c-1 1.5 1 2.5 0 4M16 3.5c-1 1.5 1 2.5 0 4"/><path d="M3 14c2 0 2-1.5 4.5-1.5S10 14 12 14s2-1.5 4.5-1.5S19 14 21 14M3 19c2 0 2-1.5 4.5-1.5S10 19 12 19s2-1.5 4.5-1.5S19 19 21 19"/>',
    sea: '<circle cx="12" cy="8" r="3.5"/><path d="M12 1.5V3M5.5 8H4M20 8h-1.5M7.6 3.6l1 1M16.4 3.6l-1 1"/><path d="M3 16c2 0 2-1.5 4.5-1.5S10 16 12 16s2-1.5 4.5-1.5S19 16 21 16M3 20.5h18"/>',
  };
  const STEPS = [
    { at: 0, ic: 'rain', t: 'المطر', where: 'فوق جبال مادبا', pin: 0,
      d: 'بالشتا بتتجمع الغيوم فوق جبال مادبا والمرتفعات الشرقية، وبتنزل المي عالصخر.',
      f: 'مادبا عالية، أكثر من 700 متر فوق سطح البحر، فالمي بتبدأ رحلتها من فوق كثير.' },
    { at: .12, ic: 'seep', t: 'التسرّب', where: 'بين شقوق الصخر', pin: 0,
      d: 'المي ما بتضل عالسطح. بتتسرب بين شقوق الصخر الجيري والرملي وبتنزل لأعماق بعيدة، ورحلتها هون ممكن تطول سنين طويلة.',
      f: 'الصخر الرملي مليان مسامات صغيرة، وبيشتغل مثل الإسفنجة اللي بتخزّن المي تحت الأرض.' },
    { at: .42, ic: 'heat', t: 'حرارة الأرض', where: 'بالأعماق قرب الصدوع', pin: 1,
      d: 'كل ما نزلت المي أعمق بتسخن أكثر. وقرب صدوع وادي الأردن والبحر الميت، حرارة باطن الأرض أقرب للسطح.',
      f: 'بشكل عام، الحرارة تحت الأرض بتزيد تقريباً 25 لـ 30 درجة مع كل كيلومتر لتحت.' },
    { at: .58, ic: 'spring', t: 'الينبوع', where: 'شلالات ماعين', pin: 2,
      d: 'المي السخنة أخفّ، فبتطلع لفوق عبر الشقوق والصدوع، وبتنبع شلالات حارة بتنزل بين صخور وادي ماعين.',
      f: 'حمامات ماعين تحت مستوى سطح البحر، ومي بعض ينابيعها بتقارب 60 درجة.' },
    { at: .82, ic: 'sea', t: 'البحر الميت', where: 'أخفض نقطة على اليابسة', pin: 3,
      d: 'المي بتكمّل نزول لحد البحر الميت. هناك الشمس بتبخّرها، والمي بتطير والملح بيضل، وعشان هيك البحر الميت مالح كثير.',
      f: 'ملوحة البحر الميت قرابة عشرة أضعاف ملوحة البحار العادية، فبتطفو عليه بسهولة.' },
  ];
  const SURF = 'M1000 92C860 96 770 110 705 150C650 186 615 222 572 238C520 256 430 276 330 296L222 302H0';
  const DROP = 'M905 40C900 60 885 80 882 100C870 190 800 300 700 360C620 405 520 425 470 410C500 360 530 300 556 252C562 244 566 240 570 240C552 252 540 262 520 266C430 282 320 300 210 306C180 280 160 230 150 160';
  const BANDS = [[0, '#9a6b48'], [34, '#80563b'], [92, '#634232'], [172, '#432820'], [256, '#2a1813']];
  const n = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join('');
  svg.innerHTML =
    '<defs>' +
    '<linearGradient id="tdSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121826"/><stop offset="1" stop-color="#36302f"/></linearGradient>' +
    '<linearGradient id="tdSkyD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f93bb"/><stop offset=".7" stop-color="#d9c29a"/><stop offset="1" stop-color="#e9b980"/></linearGradient>' +
    '<radialGradient id="tdSunG"><stop offset="0" stop-color="#fff6dc"/><stop offset=".25" stop-color="#ffe3a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffd48a" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="tdHeat" cx=".5" cy=".85" r=".6"><stop offset="0" stop-color="#ffb347"/><stop offset=".35" stop-color="#ff6a2a" stop-opacity=".75"/><stop offset=".7" stop-color="#b8321a" stop-opacity=".25"/><stop offset="1" stop-color="#b8321a" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="tdSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd6d2"/><stop offset="1" stop-color="#2c6a72"/></linearGradient>' +
    '<linearGradient id="tdShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>' +
    '<radialGradient id="tdDropG" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".35" style="stop-color:var(--dc,#9fd3ff)"/><stop offset="1" style="stop-color:var(--dc,#9fd3ff);stop-opacity:.9"/></radialGradient>' +
    '<clipPath id="tdUnder"><path d="' + SURF + 'V460H1000Z"/></clipPath>' +
    '</defs>' +
    '<rect width="1000" height="460" fill="url(#tdSky)"/><rect class="sky-day" width="1000" height="460" fill="url(#tdSkyD)"/>' +
    '<g class="td-stars">' + n(40, i => `<circle cx="${(i * 137 + 40) % 1000}" cy="${(i * 53) % 150 + 8}" r="${i % 4 ? .9 : 1.6}" opacity="${.35 + (i % 5) * .12}"/>`) + '</g>' +
    '<g class="td-sun"><circle cx="330" cy="78" r="70" fill="url(#tdSunG)"/><circle cx="330" cy="78" r="20" fill="#fff4d6"/></g>' +
    '<g class="td-cloud"><ellipse cx="905" cy="36" rx="66" ry="19" fill="#c6ccd8"/><ellipse cx="866" cy="42" rx="38" ry="15" fill="#b6bdca"/><ellipse cx="944" cy="44" rx="36" ry="14" fill="#b6bdca"/><ellipse cx="760" cy="58" rx="40" ry="11" fill="#9aa2b2" opacity=".6"/></g>' +
    '<g class="td-rain">' + n(14, i => `<path d="M${848 + i * 9} ${54 + (i % 3) * 6}l-3 20" style="animation-delay:${-i * .13}s"/>`) + '</g>' +
    '<g clip-path="url(#tdUnder)">' + BANDS.map(([o, c]) => `<path transform="translate(0 ${o})" d="${SURF}V460H1000Z" fill="${c}"/>`).join('') +
    '<rect y="0" width="1000" height="460" fill="url(#tdShade)"/>' +
    '<ellipse class="td-heat" cx="480" cy="470" rx="320" ry="150" fill="url(#tdHeat)"/>' +
    '<g class="td-iso"><ellipse cx="480" cy="500" rx="330" ry="190"/><ellipse cx="480" cy="500" rx="230" ry="130"/><ellipse cx="480" cy="500" rx="140" ry="82"/></g>'.replace(/ellipse/g, 'ellipse') +
    '<g class="td-cracks">' + ['M955 93l-6 40 8 30-5 34', 'M905 95l4 36-7 26', 'M840 100l-5 30 6 22', 'M760 116l-3 26 5 30'].map(d => `<path class="td-crack" d="${d}"/>`).join('') + '</g>' +
    '</g>' +
    '<g class="td-iso"><text x="640" y="330">20°</text><text x="640" y="402">40°</text><text x="560" y="430">60°</text></g>' +
    '<text class="td-layer-l" x="948" y="116">حجر جيري</text><text class="td-layer-l" x="948" y="222">حجر رملي</text><text class="td-layer-l" x="948" y="238">بيخزّن المي</text><text class="td-layer-l" x="948" y="312">صخور أعمق</text>' +
    '<path class="td-fault" d="M455 460L490 380L505 340L530 300L548 262L566 240"/><text class="td-fault-l" x="395" y="372">شقوق وصدوع</text>' +
    '<path class="td-path" d="' + DROP + '"/><path class="td-trail" d="' + DROP + '"/><g class="td-flow"></g>' +
    '<path d="M0 302H222V340C150 334 70 338 0 334Z" fill="url(#tdSea)"/>' +
    '<g class="td-sea-w"><path d="M20 312h40M90 318h50M160 311h40M40 326h60"/></g>' +
    '<g class="td-salt">' + n(16, i => `<rect x="${12 + i * 13}" y="${299 - (i % 3)}" width="5" height="5" transform="rotate(45 ${14 + i * 13} 301)"/>`) + n(6, i => `<rect x="${226 + i * 9}" y="${300 - i * 1.2}" width="4" height="4" transform="rotate(45 ${228 + i * 9} ${302 - i * 1.2})"/>`) + '</g>' +
    '<g class="td-evap">' + n(5, i => `<path d="M${40 + i * 38} 296c-6-10 6-18 0-28" style="animation-delay:${-i * .55}s"/>`) + '</g>' +
    '<ellipse class="td-pool" cx="528" cy="266" rx="20" ry="4"/>' +
    '<g class="td-steam">' + n(4, i => `<path d="M${548 + i * 9} 240c-6-10 6-18 0-28" style="animation-delay:${-i * .5}s"/>`) + '</g>' +
    '<path class="td-fall" d="M570 240C560 250 548 258 530 264"/>' +
    '<g class="td-pins">' +
      [[905, 94, 905, 130, 'جبال مادبا'], [470, 410, 470, 448, 'باطن الأرض'], [572, 238, 608, 212, 'ينابيع ماعين'], [110, 302, 112, 372, 'البحر الميت −430 م']]
        .map(([cx, cy, tx, ty, l], i) => `<g class="td-pin" data-p="${i}"><circle cx="${cx}" cy="${cy}" r="5"/><text x="${tx}" y="${ty}">${l}</text></g>`).join('') +
    '</g>' +
    '<g id="tdDrop"><circle class="td-ring" r="16"/><circle class="td-glow" r="24"/><path class="td-d" d="M0 -15C6 -5 11 1 11 6.5A11 11 0 0 1 -11 6.5C-11 1 -6 -5 0 -15Z" fill="url(#tdDropG)"/><ellipse cx="-3.5" cy="3" rx="2.4" ry="3.6" fill="#fff" opacity=".7"/></g>';

  const path = svg.querySelector('.td-path'), trail = svg.querySelector('.td-trail'), drop = svg.querySelector('#tdDrop'), L = path.getTotalLength();
  const cloud = svg.querySelector('.td-cloud'), flowG = svg.querySelector('.td-flow'), pins = [...svg.querySelectorAll('.td-pin')];
  trail.style.strokeDasharray = `0 ${L}`;
  const SAMP = Array.from({ length: 601 }, (_, i) => path.getPointAtLength(L * i / 600));
  const at = t => SAMP[Math.max(0, Math.min(600, Math.round(t * 600)))];
  const R = document.getElementById('tdR'), list = document.getElementById('tdSteps'), play = document.getElementById('tdPlay'), card = document.getElementById('tdCard'), track = document.getElementById('tdTrack');
  const tempEl = document.getElementById('tdTemp'), whereEl = document.getElementById('tdWhere'), merc = document.getElementById('tdMerc');
  const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
  STEPS.forEach((s, i) => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.dataset.i = i; b.innerHTML = ico(s.ic) + `<em>0${i + 1}</em>`;
    b.append(document.createTextNode(s.t)); li.append(b); list.append(li);
    const nd = document.createElement('span'); nd.className = 'td-node'; nd.style.setProperty('--at', s.at); track.insertBefore(nd, track.querySelector('.td-knob'));
  });
  const nodes = [...track.querySelectorAll('.td-node')];
  const dots = Array.from({ length: 34 }, () => { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', '2'); flowG.append(c); return c; });

  /* الحرارة واللون حسب مكان القطرة: أرقام تقريبية للتوضيح */
  const lerp = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
  const KEYS = [[0, 10], [.12, 12], [.42, 30], [.55, 62], [.62, 58], [.82, 34], [1, 31]];
  function temp(t) { for (let i = 1; i < KEYS.length; i++) if (t <= KEYS[i][0]) return lerp(KEYS[i - 1][1], KEYS[i][1], (t - KEYS[i - 1][0]) / (KEYS[i][0] - KEYS[i - 1][0])); return 31; }
  const COLD = [159, 211, 255], WARM = [255, 205, 140], HOT = [255, 128, 56];
  function color(T) { const k = (T - 10) / 52; return k < .5 ? COLD.map((v, i) => Math.round(lerp(v, WARM[i], k * 2))) : WARM.map((v, i) => Math.round(lerp(v, HOT[i], (k - .5) * 2))); }

  let step = -1, cur = 0;
  function showCard(i) {
    const s = STEPS[i];
    card.innerHTML = `<div class="ic">${ico(s.ic)}</div>`;
    const h = document.createElement('h4'); h.textContent = s.t; const sm = document.createElement('small'); sm.textContent = `الخطوة ${i + 1} من ${STEPS.length}`; h.append(sm);
    const p = document.createElement('p'); p.textContent = s.d;
    const f = document.createElement('p'); f.className = 'fact'; const fb = document.createElement('b'); fb.textContent = 'هل بتعرف؟'; f.append(fb, document.createTextNode(s.f));
    card.append(h, p, f);
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
  }
  function set(t) {
    t = Math.max(0, Math.min(1, t)); cur = t;
    const p = at(t), T = temp(t), c = color(T);
    const sc = t > .9 ? Math.max(.2, 1 - (t - .9) * 7) : 1;
    drop.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${sc.toFixed(2)})`);
    drop.style.opacity = t > .985 ? 0 : 1;
    trail.style.strokeDasharray = `${(L * t).toFixed(1)} ${L}`;
    root.style.setProperty('--dc', `rgb(${c})`);
    root.style.setProperty('--t', t.toFixed(4));
    root.style.setProperty('--heat', (t < .3 ? 0 : t < .55 ? (t - .3) / .25 : Math.max(0, 1 - (t - .55) * 3.5)).toFixed(2));
    const day = Math.max(0, Math.min(1, (t - .66) / .2));
    root.style.setProperty('--day', day.toFixed(2));
    cloud.style.opacity = (t < .15 ? 1 : .75 * (1 - day)).toFixed(2);
    root.classList.toggle('td-dry', t > .14);
    root.classList.toggle('td-spring', t > .55 && t < .9);
    root.classList.toggle('td-sunny', day > .6);
    tempEl.textContent = Math.round(T) + '°';
    merc.style.height = Math.round(10 + (T - 10) / 55 * 85) + '%';
    let i = 0; STEPS.forEach((s, j) => { if (t >= s.at) i = j; });
    nodes.forEach((nd, j) => nd.classList.toggle('done', t >= STEPS[j].at));
    if (i !== step) {
      step = i; whereEl.textContent = STEPS[i].where;
      list.querySelectorAll('button').forEach((x, j) => { x.setAttribute('aria-pressed', String(j === i)); x.classList.toggle('done', j < i); });
      pins.forEach((g, j) => g.classList.toggle('on', j === STEPS[i].pin));
      showCard(i);
    }
    R.value = Math.round(t * 1000);
    R.setAttribute('aria-valuetext', `${STEPS[i].t}، حوالي ${Math.round(T)} درجة`);
    if (RM.matches) drawFlow(0);
  }
  /* مي ماشية ورا القطرة على الطريق اللي قطعته */
  function drawFlow(ph) {
    const span = Math.min(cur, .5);
    dots.forEach((d, k) => {
      if (cur < .02) { d.setAttribute('opacity', 0); return; }
      const u = ((k / dots.length + ph) % 1), tt = cur - span * (1 - u);
      if (tt < 0) { d.setAttribute('opacity', 0); return; }
      const q = at(tt); d.setAttribute('cx', q.x.toFixed(1)); d.setAttribute('cy', q.y.toFixed(1));
      d.setAttribute('fill', `rgb(${color(temp(tt))})`); d.setAttribute('opacity', (.15 + u * .7).toFixed(2));
    });
  }
  let vis = false, amb = 0;
  function ambient(now) { amb = vis && !RM.matches ? requestAnimationFrame(ambient) : 0; drawFlow((now / 2600) % 1); }

  let anim = null;
  const ICON = { play: '<path d="M8 5v14l11-7z"/>', pause: '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>' };
  function stop() { if (anim) cancelAnimationFrame(anim); anim = null; root.classList.remove('td-playing'); play.querySelector('svg').innerHTML = ICON.play; play.setAttribute('aria-label', 'شغّل الرحلة'); }
  function run(from, to, ms) {
    stop(); if (RM.matches) { set(to); return; }
    root.classList.add('td-playing'); play.querySelector('svg').innerHTML = ICON.pause; play.setAttribute('aria-label', 'أوقف الرحلة');
    const t0 = performance.now();
    const tick = now => { const k = Math.min(1, (now - t0) / ms); const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; set(from + (to - from) * e); if (k < 1) anim = requestAnimationFrame(tick); else stop(); };
    anim = requestAnimationFrame(tick);
  }
  /* التشغيل الكامل: بيوقف شوي عند كل محطة عشان تلحق تقرأ */
  function tour(from) {
    stop(); if (RM.matches) { set(1); return; }
    root.classList.add('td-playing'); play.querySelector('svg').innerHTML = ICON.pause; play.setAttribute('aria-label', 'أوقف الرحلة');
    const stops = STEPS.map((s, i) => STEPS[i + 1] ? (s.at + STEPS[i + 1].at) / 2 : .97).filter(x => x > from + .01);
    let a = from, idx = 0, t0 = performance.now(), hold = 0;
    const tick = now => {
      if (idx >= stops.length) { stop(); return; }
      const b = stops[idx], ms = 2600 * (b - a) / .25 + 600;
      if (hold) { if (now - hold > 2200) { hold = 0; a = b; idx++; t0 = now; } anim = requestAnimationFrame(tick); return; }
      const k = Math.min(1, (now - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      set(a + (b - a) * e);
      if (k >= 1) hold = now;
      anim = requestAnimationFrame(tick);
    };
    anim = requestAnimationFrame(tick);
  }
  R.addEventListener('input', () => { stop(); set(R.value / 1000); });
  play.addEventListener('click', () => { if (anim) { stop(); return; } tour(cur >= .96 ? 0 : cur); });
  list.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i, s = STEPS[i], nx = STEPS[i + 1]; run(cur, nx ? (s.at + nx.at) / 2 : .97, 1400); });
  /* اسحب القطرة نفسها */
  let drag = false;
  const nearest = (x, y) => { let best = 0, bd = 1e9; for (let i = 0; i <= 600; i += 2) { const p = SAMP[i], d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bd) { bd = d; best = i / 600; } } return best; };
  const pt = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  drop.addEventListener('pointerdown', e => { drag = true; stop(); drop.setPointerCapture(e.pointerId); });
  drop.addEventListener('pointermove', e => { if (!drag) return; const q = pt(e); set(nearest(q.x, q.y)); });
  drop.addEventListener('pointerup', () => { drag = false; });
  set(0);
  if ('IntersectionObserver' in window) {
    let first = true;
    new IntersectionObserver(es => {
      vis = es[0].isIntersecting;
      if (vis && !amb && !RM.matches) amb = requestAnimationFrame(ambient);
      if (vis && first && es[0].intersectionRatio > .5) { first = false; if (!RM.matches) setTimeout(() => { if (cur === 0 && !anim) tour(0); }, 600); }
    }, { threshold: [0, .55] }).observe(root);
  }
})();
