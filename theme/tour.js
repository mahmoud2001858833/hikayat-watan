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
    if (!k) return; // صناديق ثانية (مثل «شو بتدوّر عليه؟») إلها منطقها الخاص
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

  /* 4) السياحة العلاجية: الينابيع، وفلتر «شو بتدوّر عليه؟»، وقائمة قبل ما تنزل عالمي */
  const SPRINGS = [
    { id: 'deadsea', k: '−430 م', c: 'أخفض نقطة على اليابسة', type: 'ملح وطين', area: 'الأغوار الجنوبية', w: 'تطفو على مي شديدة الملوحة، والطين الأسود والأملاح معروفة بالعناية بالبشرة.',
      need: { relax: 'طفو هادي ومنظر مفتوح على البحر.', skin: 'الطين والأملاح أشهر إشي بيقصده الناس للعناية بالبشرة.', family: 'شطوط ومنتجعات فيها خدمات للعيلة، مع انتباه للأطفال بالمي المالحة.' } },
    { id: 'main', k: 'شلالات', c: 'مي معدنية حارة', type: 'شلالات حارة', area: 'بين مادبا والبحر الميت', w: 'شلالات حارة بتنزل بوادٍ صخري بين مادبا والبحر الميت، من أقدم منتجعات الاستشفاء بالأردن.',
      need: { relax: 'صوت الشلالات والوادي الصخري بيريّح البال.', skin: 'مي معدنية حارة، وقريبة من البحر الميت فبتجمع الثنتين بيوم.', joints: 'من أشهر الأماكن اللي بيقصدها الناس لتخفيف وجع المفاصل والعضلات.', family: 'منتجع منظم وقريب من عمّان، مناسب ليوم عيلة هادي.' } },
    { id: 'afra', k: 'ينابيع', c: 'كبريتية بين الصخور', type: 'ينابيع كبريتية حارة', area: 'شمال الطفيلة', w: 'برك مي حارة بوادٍ ضيّق شمال الطفيلة، بيقصدها الناس للراحة وتخفيف وجع المفاصل.',
      need: { relax: 'وادي ضيق وهادي بعيد عن زحمة المدن.', joints: 'برك حارة بيقصدها الناس للراحة وتخفيف وجع المفاصل.' } },
    { id: 'himma', k: 'اليرموك', c: 'عرفها الرومان', type: 'ينابيع معدنية حارة', area: 'أقصى الشمال قرب أم قيس', w: 'ينابيع معدنية حارة على ضفة نهر اليرموك بأقصى الشمال، قريبة من أم قيس.',
      need: { relax: 'زاوية خضرا بأقصى الشمال، وبتنضم لزيارة أم قيس.', joints: 'ينابيع حارة معروفة من زمان الرومان.' } },
  ];
  const NEEDS = { relax: 'استرخاء وراحة بال', skin: 'عناية بالبشرة', joints: 'مفاصل وعضلات', family: 'عطلة هادئة للعيلة' };
  const springs = document.getElementById('twSprings');
  const cards = {};
  if (springs) SPRINGS.forEach((x, i) => {
    const s = BY[x.id]; if (!s) return;
    const a = document.createElement('article'); a.className = 'tw-spring'; a.dataset.id = x.id;
    const n = document.createElement('span'); n.className = 'tw-n'; n.textContent = String(i + 1).padStart(2, '0');
    const k = document.createElement('p'); k.className = 'tw-k'; k.textContent = x.k;
    const c = document.createElement('p'); c.className = 'tw-c'; c.textContent = x.c;
    const h = document.createElement('h3'); h.textContent = s.n;
    const tags = document.createElement('p'); tags.className = 'tw-tags';
    [x.type, x.area].forEach(t => { const b = document.createElement('span'); b.textContent = t; tags.append(b); });
    const p = document.createElement('p'); p.textContent = x.w;
    const why = document.createElement('p'); why.className = 'tw-why'; why.hidden = true;
    const row = document.createElement('div'); row.className = 'tw-row';
    const go = document.createElement('a'); go.className = 'btn small'; go.target = '_blank'; go.rel = 'noopener';
    go.href = `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lon}&travelmode=driving`; go.textContent = 'خذني لهناك';
    const q = document.createElement('button'); q.type = 'button'; q.className = 'btn ghost small'; q.textContent = 'اسأل المرشد';
    q.addEventListener('click', () => G() && G().ask(`احكيلي عن ${s.n} كمكان للاستشفاء: شو بميزه، وأحسن وقت للزيارة، وشو لازم أنتبه له؟`));
    row.append(go, q);
    a.append(n, k, c, h, tags, p, why, row);
    springs.append(a);
    cards[x.id] = { a, why };
  });
  const need = document.getElementById('twNeed'), match = document.getElementById('twMatch');
  let cur = null;
  function pickNeed(key, b) {
    need.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b && key !== cur)));
    if (key === cur) key = null;
    cur = key;
    if (key === 'hospital') {
      Object.values(cards).forEach(o => { o.a.classList.remove('dim', 'hit'); o.why.hidden = true; });
      const med = root.querySelector('.tw-med'); if (med) { med.classList.remove('flash'); void med.offsetWidth; med.classList.add('flash'); med.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      match.hidden = true; return;
    }
    const hits = SPRINGS.filter(x => key && x.need[key]);
    SPRINGS.forEach(x => { const o = cards[x.id]; if (!o) return; const on = !!(key && x.need[key]);
      o.a.classList.toggle('hit', on); o.a.classList.toggle('dim', !!key && !on);
      o.why.hidden = !on; o.why.textContent = on ? x.need[key] : ''; });
    if (!key) { match.hidden = true; return; }
    match.hidden = false; match.innerHTML = '';
    const t = document.createElement('p'); const lb = document.createElement('b'); lb.textContent = 'مناسب إلك: ';
    t.append(lb, document.createTextNode(hits.map(x => BY[x.id] ? BY[x.id].n : x.id).join('، ')));
    const ask = document.createElement('button'); ask.type = 'button'; ask.className = 'btn ghost small'; ask.textContent = 'خلّي المرشد يرتّبها إلي';
    ask.addEventListener('click', () => G() && G().ask(b.dataset.q));
    match.append(t, ask);
    if (springs) springs.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  if (need) need.addEventListener('click', e => { const b = e.target.closest('button[data-need]'); if (b) pickNeed(b.dataset.need, b); });
  const wellGo = document.getElementById('twWellGo');
  if (wellGo) wellGo.addEventListener('click', () => G() && G().plan({ days: 2, group: pick.group, pace: 'relaxed', interests: ['wellness', 'nature'], request: 'رحلة استشفاء هادئة: البحر الميت، حمامات ماعين، حمامات عفرا، مع وقت راحة طويل' }));

  /* قبل ما تنزل عالمي: بتنحفظ عالجهاز */
  const clist = document.getElementById('tcList');
  if (clist) {
    const KEY = 'hw.wellCheck';
    let done = {}; try { done = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
    const btns = [...clist.querySelectorAll('button[data-k]')];
    const paint = () => {
      const n = btns.filter(b => done[b.dataset.k]).length;
      btns.forEach(b => b.setAttribute('aria-pressed', String(!!done[b.dataset.k])));
      document.getElementById('tcRing').style.strokeDasharray = `${Math.round(n / btns.length * 100)} 100`;
      document.getElementById('tcSum').textContent = n === btns.length ? 'جاهز للرحلة. استمتع وانتبه لحالك' : `جهّزت ${n} من ${btns.length}`;
      document.getElementById('twCheck').classList.toggle('all', n === btns.length);
    };
    clist.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; done[b.dataset.k] = !done[b.dataset.k]; try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (er) {} paint(); });
    paint();
  }
})();
