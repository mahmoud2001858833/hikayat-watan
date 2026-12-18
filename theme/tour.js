/* بداية جناح السياحة: «شو بتحب أساعدك فيه؟»، مخطط الثلاث نقرات، والرحلات الجاهزة.
   كلها بتشغّل أدوات دليل الحكاية (guide.js) عبر window.HikayaGuide. */
(function () {
  'use strict';
  const root = document.getElementById('tourWing');
  if (!root) return;
  const G = () => window.HikayaGuide;
  const BY = Object.fromEntries((window.GUIDE_SITES || []).map(s => [s.id, s]));
  const IMG = window.GUIDE_IMG || {};

  /* 1) شو بتحب أساعدك فيه؟ */
  root.addEventListener('click', e => {
    const b = e.target.closest('.tw-opt[data-do]'); if (!b || !G()) return;
    const d = b.dataset.do;
    if (d === 'day') G().plan({ days: 1, pace: 'normal', request: 'رحلة يوم واحد مريحة من الصبح للمسا' });
    if (d === 'near') G().near();
    if (d === 'photo') G().tool('id');
  });

  /* 2) رحلتك بثلاث نقرات */
  const pick = { group: 'family', days: 2, interests: ['history', 'nature'] };
  root.querySelectorAll('.tw-chips').forEach(box => box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = box.dataset.k, v = b.dataset.v;
    if (box.dataset.multi) {
      const i = pick[k].indexOf(v);
      if (i >= 0) { if (pick[k].length > 1) pick[k].splice(i, 1); } else pick[k].push(v);
      box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(pick[k].includes(x.dataset.v))));
    } else {
      pick[k] = k === 'days' ? +v : v;
      box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    }
  }));
  const go = document.getElementById('twGo');
  if (go) go.addEventListener('click', () => {
    if (!G()) return;
    G().plan({ days: pick.days, group: pick.group, interests: pick.interests, pace: pick.group === 'family' ? 'relaxed' : 'normal' });
  });

  /* 3) رحلات جاهزة: المواقع من القائمة الموثّقة، والمرشد بيفصّلها */
  const READY = [
    { t: 'الشمال الأخضر', d: 1, img: 'qais', ids: ['jerash', 'ajloun', 'qais'], i: ['history', 'nature'], w: 'أعمدة جرش، قلعة عجلون بين الغابات، وغروب على طبريا من أم قيس.' },
    { t: 'عمّان القديمة', d: 1, img: 'citadel', ids: ['citadel', 'theatre', 'museum'], i: ['history', 'family'], w: 'من جبل القلعة للمدرج الروماني، وبعدها متحف الأردن وحكاية عين غزال.' },
    { t: 'الأرض المقدسة والبحر الميت', d: 1, img: 'madaba', ids: ['madaba', 'nebo', 'maghtas', 'deadsea'], i: ['religious', 'history'], w: 'خريطة الفسيفساء، إطلالة نيبو، موقع المعمودية، وتطفو على أخفض نقطة بالأرض.' },
    { t: 'قصور الصحراء', d: 1, img: 'amra', ids: ['amra', 'kharanah', 'azraq'], i: ['history', 'adventure'], w: 'جداريات قصير عمرة، قصر الحرانة، وقلعة الأزرق بحجارتها السوداء.' },
    { t: 'الوردية والرمل', d: 3, img: 'petra', ids: ['petra', 'littlepetra', 'rum'], i: ['history', 'adventure', 'nature'], w: 'يومين بالبترا وسيق البارد، وليلة تحت نجوم وادي رم.' },
    { t: 'طريق الملوك', d: 4, img: 'karak', ids: ['madaba', 'karak', 'dana', 'shobak', 'petra'], i: ['history', 'nature'], w: 'أقدم طريق بالأردن: قلاع الكرك والشوبك، ومحمية ضانا، وصولاً للبترا.' },
  ];
  const list = document.getElementById('twReadyList');
  if (list) READY.forEach(r => {
    const a = document.createElement('article');
    a.className = 'tw-trip';
    const pic = document.createElement('div');
    pic.className = 'tw-pic';
    if (IMG[r.img]) pic.style.backgroundImage = `url(img/${IMG[r.img]}.webp)`;
    const days = document.createElement('span');
    days.className = 'tw-days';
    days.textContent = r.d === 1 ? 'يوم واحد' : r.d === 2 ? 'يومين' : `${r.d} أيام`;
    pic.append(days);
    const h = document.createElement('h3'); h.textContent = r.t;
    const p = document.createElement('p'); p.textContent = r.w;
    const stops = document.createElement('p'); stops.className = 'tw-stops';
    stops.textContent = r.ids.map(id => BY[id] ? BY[id].n.replace(/ \(.*\)$/, '') : '').filter(Boolean).join(' ← ');
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = 'صمّم لي هالرحلة';
    b.addEventListener('click', () => G() && G().plan({ days: r.d, interests: r.i, request: `رحلة «${r.t}»: ${r.ids.map(id => BY[id] ? BY[id].n : id).join('، ')}` }));
    a.append(pic, h, p, stops, b);
    list.append(a);
  });

  /* 4) السياحة العلاجية */
  const SPRINGS = [
    { id: 'deadsea', k: '−430 م', c: 'أخفض نقطة على اليابسة', w: 'تطفو على مي شديدة الملوحة، والطين الأسود والأملاح معروفة بالعناية بالبشرة.' },
    { id: 'main', k: 'شلالات', c: 'مي معدنية حارة', w: 'شلالات حارة بتنزل بوادٍ صخري بين مادبا والبحر الميت، من أقدم منتجعات الاستشفاء بالأردن.' },
    { id: 'afra', k: 'ينابيع', c: 'كبريتية بين الصخور', w: 'برك مي حارة بوادٍ ضيّق شمال الطفيلة، بيقصدها الناس للراحة وتخفيف وجع المفاصل.' },
    { id: 'himma', k: 'اليرموك', c: 'عرفها الرومان', w: 'ينابيع معدنية حارة على ضفة نهر اليرموك بأقصى الشمال، قريبة من أم قيس.' },
  ];
  const springs = document.getElementById('twSprings');
  if (springs) SPRINGS.forEach((x, i) => {
    const s = BY[x.id]; if (!s) return;
    const a = document.createElement('article'); a.className = 'tw-spring';
    const n = document.createElement('span'); n.className = 'tw-n'; n.textContent = String(i + 1).padStart(2, '0');
    const k = document.createElement('p'); k.className = 'tw-k'; k.textContent = x.k;
    const c = document.createElement('p'); c.className = 'tw-c'; c.textContent = x.c;
    const h = document.createElement('h3'); h.textContent = s.n;
    const p = document.createElement('p'); p.textContent = x.w;
    const row = document.createElement('div'); row.className = 'tw-row';
    const go = document.createElement('a'); go.className = 'btn small'; go.target = '_blank'; go.rel = 'noopener';
    go.href = `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lon}&travelmode=driving`; go.textContent = 'خذني لهناك';
    const q = document.createElement('button'); q.type = 'button'; q.className = 'btn ghost small'; q.textContent = 'اسأل المرشد';
    q.addEventListener('click', () => G() && G().ask(`احكيلي عن ${s.n} كمكان للاستشفاء: شو بميزه، وأحسن وقت للزيارة، وشو لازم أنتبه له؟`));
    row.append(go, q);
    a.append(n, k, c, h, p, row);
    springs.append(a);
  });
  const need = document.getElementById('twNeed');
  if (need) need.addEventListener('click', e => { const b = e.target.closest('button[data-q]'); if (b && G()) G().ask(b.dataset.q); });
  const wellGo = document.getElementById('twWellGo');
  if (wellGo) wellGo.addEventListener('click', () => G() && G().plan({ days: 2, group: pick.group, pace: 'relaxed', interests: ['wellness', 'nature'], request: 'رحلة استشفاء هادئة: البحر الميت، حمامات ماعين، حمامات عفرا، مع وقت راحة طويل' }));
})();
