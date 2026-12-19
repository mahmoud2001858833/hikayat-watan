/* جناح التاريخ كمتحف بقاعات: بهو فيه خط زمني وخمس قاعات وجواز، وكل قاعة تفتح لحالها بفصولها.
   الفصول نفسها ما تغيّرت، بس انتقلت داخل قاعاتها، فكل الروابط القديمة (#museum، #piece-…) بتفتح قاعتها. */
(function () {
  'use strict';
  const story = document.getElementById('story');
  if (!story) return;
  const ORD = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة'];
  const HALLS = [
    { id: 'hall-watch', t: 'قاعة العرض', s: 'شاهد الحكاية', img: 'mon_qais', ch: ['cinema', 'minute'], d: 'فيلم الحكاية في ثلاث دقائق، وأربعة أفلام قصيرة عن الأردن، كل واحد بدقيقة.' },
    { id: 'hall-land', t: 'قاعة الأرض', s: 'استكشف المكان', img: 'mon_dana', ch: ['mapch', 'quran', 'piece'], d: 'خريطة المحافظات ومعالمها، ومواضع الأردن في القرآن الكريم، وقطع تراثية تحكي بصوتها.' },
    { id: 'hall-museum', t: 'قاعة المتحف', s: 'تراث بين يديك', img: 'mon_amra', ch: ['museum', 'grandma', 'hammam'], d: 'متحف مصغّر بقطع من بيوت الطلاب واستوديو ترميم بالذكاء الاصطناعي، وجدة أردنية تسمعها وتسألها، وجولة داخل حمّام أموي في الصحراء.' },
    { id: 'hall-play', t: 'قاعة التحدي', s: 'العب وتعلّم', img: 'mon_karak', ch: ['quizch', 'order', 'guess'], d: 'ثلاثة تحديات: حدّد المكان والزمن، رتّب الأحداث، واعرف المعلم من صورة غامضة.' },
    { id: 'hall-school', t: 'قاعة المدرسة', s: 'الحكاية بأيدينا', img: 'mon_ajloun', ch: ['stitch', 'fazaa', 'classesCh'], d: 'زيتونة الأسماء، وسجل الفزعة، وتحدي الصفوف: الحكاية يكتبها الطلاب.' },
  ];
  const PASS = { id: 'hall-pass', t: 'جوازك', s: 'اجمع أختامك', img: 'mon_jimal', ch: ['passport'], d: 'اثنا عشر ختماً تجمعها من القاعات، وشهادة باسمك في الآخر.' };
  const ALL = [...HALLS, PASS];
  const BY = Object.fromEntries(ALL.map(h => [h.id, h]));
  const ERAS = [
    ['نحو 7000 ق.م', 'عين غزال', 'من أقدم تماثيل الإنسان'],
    ['الألف الأول ق.م', 'عمّون ومؤاب وأدوم', 'ممالك الأردن القديمة'],
    ['حتى 106م', 'الأنباط', 'البترا عاصمتهم'],
    ['القرون 1–4م', 'الرومان', 'جرش وأم قيس'],
    ['629–636م', 'الفتح الإسلامي', 'مؤتة واليرموك'],
    ['القرن 8م', 'الأمويون', 'قصير عمرة والقصور'],
    ['1184م', 'الأيوبيون', 'قلعة عجلون'],
    ['1916م', 'الثورة العربية الكبرى', 'نهضة العرب'],
    ['1946م', 'الاستقلال', 'المملكة الأردنية الهاشمية'],
  ];
  const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; };
  const pad = n => String(n).padStart(2, '0');
  const img = k => `url(img/${k}.webp)`;
  const TITLES = {};
  document.querySelectorAll('#story section.ch').forEach(c => { const h = c.querySelector(':scope > .ch-head h2'); if (h && c.id) TITLES[c.id] = h.textContent.trim(); });
  const titleOf = id => TITLES[id] || id;

  /* 1) القاعات: ننقل الفصول جوّاها */
  const anchor = document.getElementById('passport');
  const halls = {};
  ALL.forEach((H, hi) => {
    const sec = el('section', 'hall'); sec.id = H.id; sec.setAttribute('aria-label', H.t);
    const top = el('header', 'hl-top wrap');
    const k = el('p', 'hl-k', H === PASS ? 'جواز الحكاية' : 'القاعة ' + ORD[hi]);
    const h2 = el('h2', null, H.t); const p = el('p', 'hl-d', H.d);
    top.append(k, h2, p);
    if (H.ch.length > 1) {
      const j = el('nav', 'hl-jump'); j.setAttribute('aria-label', 'فصول ' + H.t);
      H.ch.forEach((id, i) => { const a = el('a'); a.href = '#' + id; a.append(el('span', null, pad(i + 1)), el('b', null, titleOf(id))); j.append(a); });
      top.append(j);
    }
    const bg = el('div', 'hl-art'); bg.style.backgroundImage = img(H.img); bg.setAttribute('aria-hidden', 'true');
    top.prepend(bg);
    sec.append(top);
    H.ch.forEach((id, i) => {
      const c = document.getElementById(id); if (!c) return;
      const of = c.querySelector('.op-of'); if (of) of.textContent = H.ch.length > 1 ? `${i + 1} من ${H.ch.length} في ${H.t}` : H.t;
      const n = c.querySelector('.op-n'); if (n) n.textContent = pad(i + 1);
      sec.append(c);
    });
    halls[H.id] = sec;
  });
  /* آخر كل قاعة: القاعة الجاية */
  ALL.forEach((H, i) => {
    const N = ALL[(i + 1) % ALL.length];
    const a = el('a', 'hl-next wrap'); a.href = '#' + N.id;
    const im = el('span', 'hl-next-img'); im.style.backgroundImage = img(N.img);
    const tx = el('span', 'hl-next-t'); tx.append(el('small', null, 'القاعة التالية'), el('b', null, N.t), el('span', null, N.d));
    a.append(im, tx, el('i', null, '←'));
    halls[H.id].append(a);
  });

  /* 2) البهو */
  const lobby = el('section', 'halls wrap'); lobby.id = 'halls'; lobby.setAttribute('aria-label', 'قاعات جناح التاريخ');
  const hd = el('div', 'hl-head');
  hd.append(el('p', 'ld-k', 'جناح التاريخ · أثر الأردن'), el('h2', null, 'خمس قاعات، وحكاية واحدة'), el('p', null, 'من تماثيل عين غزال إلى اليوم. اختار القاعة اللي بتحبها، وكل قاعة بتحكيلك جانب من الحكاية.'));
  const tl = el('ol', 'hl-time'); tl.setAttribute('aria-label', 'خط زمني مختصر لتاريخ الأردن');
  ERAS.forEach(e => { const li = el('li'); li.append(el('small', null, e[0]), el('b', null, e[1]), el('span', null, e[2])); tl.append(li); });
  const grid = el('div', 'hl-grid');
  HALLS.forEach((H, i) => {
    const a = el('a', 'hl-card c' + i); a.href = '#' + H.id;
    const im = el('span', 'hl-img'); im.style.backgroundImage = img(H.img);
    const body = el('span', 'hl-body');
    body.append(el('span', 'hl-n', pad(i + 1)), el('span', 'hl-ck', 'القاعة ' + ORD[i] + ' · ' + H.s), el('b', null, H.t), el('span', 'hl-cd', H.d));
    const ul = el('span', 'hl-ch'); H.ch.forEach(id => ul.append(el('span', null, titleOf(id))));
    body.append(ul, el('span', 'hl-go', 'ادخل القاعة'));
    a.append(im, body); grid.append(a);
  });
  const pass = el('a', 'hl-pass'); pass.href = '#hall-pass';
  const pt = el('span', 'hl-pt'); pt.append(el('small', null, 'جواز الحكاية'), el('b', null, 'اجمع اثني عشر ختماً من القاعات'));
  const pc = el('span', 'hl-pc'); const src = document.getElementById('navPass');
  const sync = () => { const m = (src && src.textContent.match(/(\d+)\s*\/\s*(\d+)/)) || [0, 0, 12]; pc.textContent = m[1] + ' / ' + m[2]; pass.style.setProperty('--p', (m[1] / m[2] * 100) + '%'); };
  sync(); if (src) new MutationObserver(sync).observe(src, { childList: true, characterData: true, subtree: true });
  pass.append(pt, pc, el('span', 'hl-pbar'), el('span', 'hl-go', 'افتح جوازك'));
  lobby.append(hd, tl, grid, pass);
  const fihris = document.getElementById('fihris');
  if (fihris) fihris.replaceWith(lobby); else document.getElementById('top').after(lobby);
  const wb = document.getElementById('wordBar'); if (wb) wb.parentElement.classList.add('wb-wrap');
  lobby.after(...ALL.map(H => halls[H.id]));

  /* 3) شريط القاعات الثابت */
  const nav = el('nav', 'hallnav'); nav.setAttribute('aria-label', 'قاعات التاريخ');
  const inner = el('div', 'wrap hn-in');
  const back = el('a', 'hn-back', 'كل القاعات'); back.href = '#history';
  inner.append(back);
  ALL.forEach(H => { const a = el('a', null, H.t); a.href = '#' + H.id; a.dataset.h = H.id; inner.append(a); });
  nav.append(inner); story.prepend(nav);
  const barH = () => { const b = document.querySelector('.bar'); document.documentElement.style.setProperty('--barH', (b ? b.offsetHeight : 64) + 'px'); };
  barH(); addEventListener('resize', barH);

  /* 4) التنقل */
  function hallOf(hash) {
    const id = decodeURIComponent((hash || '').replace(/^#/, ''));
    if (!id) return '';
    if (BY[id]) return id;
    if (/^piece-/.test(id)) return 'hall-museum';
    const e = document.getElementById(id); const h = e && e.closest && e.closest('.hall');
    return h ? h.id : '';
  }
  let cur = null;
  function apply() {
    const h = hallOf(location.hash);
    if (h === cur) return;
    cur = h;
    if (h) story.setAttribute('data-hall', h); else story.removeAttribute('data-hall');
    ALL.forEach(H => halls[H.id].classList.toggle('on', H.id === h));
    nav.querySelectorAll('a[data-h]').forEach(a => a.setAttribute('aria-current', a.dataset.h === h ? 'page' : 'false'));
    const on = nav.querySelector('a[aria-current="page"]'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
    const id = decodeURIComponent(location.hash.replace(/^#/, ''));
    if (!h || BY[id]) requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(0, 0)));
    requestAnimationFrame(() => { window.dispatchEvent(new Event('resize')); window.dispatchEvent(new CustomEvent('hall:change', { detail: { hall: h } })); });
  }
  addEventListener('hashchange', apply);
  apply();
})();
