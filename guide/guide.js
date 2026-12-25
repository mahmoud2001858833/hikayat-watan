/* دليل الحكاية — مرشد سياحي توليدي: موقعك، خريطة وطريق، رحلة يصممها الذكاء الاصطناعي، لوحات مولّدة، وتعرّف على صور المعالم.
   المواقع وأوقات القيادة من بيانات مدققة (sites.js) والذكاء الاصطناعي يرتّب ويحكي ويرسم فقط. */
(function () {
  'use strict';
  const API = 'https://esifpjjehdnpkhyilctv.supabase.co/functions/v1/volunteer-initiatives/hikaya';
  const CTRY = window.COUNTRY || {}, CN = CTRY.name || 'البلد', CIN = CTRY.inName || ('في ' + CN);
  const SITES = window.GUIDE_SITES || [], IMGS = window.GUIDE_IMG || {};
  const BY = Object.fromEntries(SITES.map(s => [s.id, s]));
  const root = document.getElementById('guide');
  if (!root || !SITES.length) return;
  const $ = (sel, el) => (el || root).querySelector(sel);
  const $$ = (sel, el) => [...(el || root).querySelectorAll(sel)];
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const note = t => (window.toast ? window.toast(t) : alert(t));
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const imgUrl = id => IMGS[id] ? `img/${IMGS[id]}.webp` : null;
  const TAGS = { all: 'الكل', history: 'تاريخ وآثار', nature: 'طبيعة', religious: 'ديني', adventure: 'مغامرة', family: 'للعائلة', sea: 'بحر', wellness: 'استشفاء', unesco: 'تراث عالمي' };

  async function api(body, ms) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 60000);
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: c.signal });
      return await r.json();
    } catch (e) { return { ok: false, error: e.name === 'AbortError' ? 'تأخر الرد، جرّب مرة أخرى.' : navigator.onLine === false ? 'المرشد يحتاج إلى إنترنت. يمكنك الآن تصفّح المواقع والمسافات، فهي محفوظة على جهازك.' : 'تعذّر الاتصال بالدليل.' }; }
    finally { clearTimeout(t); }
  }
  function km(a, b) {
    const R = 6371, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lon - a.lon) * r;
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  const fmtMin = m => m >= 60 ? `${Math.floor(m / 60)} س${m % 60 ? ' ' + (m % 60) + ' د' : ''}` : `${m} د`;
  const gmaps = (from, to) => `https://www.google.com/maps/dir/?api=1${from ? `&origin=${from.lat},${from.lon}` : ''}&destination=${to.lat},${to.lon}&travelmode=driving`;

  /* ---------- Leaflet عند الحاجة ---------- */
  let leafletP = null;
  function leaflet() {
    if (window.L && window.L.map) return Promise.resolve(window.L);
    if (leafletP) return leafletP;
    leafletP = new Promise((ok, no) => {
      const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.append(css);
      const s = document.createElement('script'); s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; s.onload = () => ok(window.L); s.onerror = () => { leafletP = null; no(new Error('leaflet')); }; document.head.append(s);
    });
    return leafletP;
  }
  function baseMap(el, L) {
    const m = L.map(el, { zoomControl: true, attributionControl: true, scrollWheelZoom: false }).setView(CTRY.mapCenter || [31.2, 36.0], CTRY.mapZoom || 7);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(m);
    m.on('focus', () => m.scrollWheelZoom.enable()); m.on('blur', () => m.scrollWheelZoom.disable());
    return m;
  }
  const pin = (L, label, cls) => L.divIcon({ className: '', html: `<div class="gpin ${cls || ''}"><span>${esc(label)}</span></div>`, iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28] });

  /** طريق حقيقي على الشوارع (OSRM)، وإن تعذّر فخط مستقيم مع تقدير. */
  async function roadRoute(points) {
    const url = `https://router.project-osrm.org/route/v1/driving/${points.map(p => `${p.lon.toFixed(5)},${p.lat.toFixed(5)}`).join(';')}?overview=full&geometries=geojson`;
    try {
      const c = new AbortController(); setTimeout(() => c.abort(), 9000);
      const j = await (await fetch(url, { signal: c.signal })).json();
      const r = j.routes && j.routes[0];
      if (!r) throw 0;
      return { line: r.geometry.coordinates.map(([x, y]) => [y, x]), km: Math.round(r.distance / 1000), min: Math.round(r.duration / 60), road: true };
    } catch (e) {
      let d = 0; for (let i = 1; i < points.length; i++) d += km(points[i - 1], points[i]) * 1.3;
      return { line: points.map(p => [p.lat, p.lon]), km: Math.round(d), min: Math.round(d / 65 * 60), road: false };
    }
  }

  /* ---------- التبويبات ---------- */
  $$('.gtab').forEach(b => b.addEventListener('click', () => show(b.dataset.p)));
  function show(p) {
    $$('.gtab').forEach(b => b.setAttribute('aria-selected', String(b.dataset.p === p)));
    $$('.gpane').forEach(x => { x.hidden = x.dataset.p !== p; });
    if (p === 'map') initMap();
    if (p === 'plan' && plan.map) setTimeout(() => plan.map.invalidateSize(), 50);
  }

  /* ---------- 1) الخريطة وموقعي ---------- */
  const M = { map: null, L: null, me: null, meMark: null, markers: {}, filter: 'all', sel: null, route: null };
  let mapP = null; // نداءين بنفس اللحظة (قريب مني + ظهور القسم) لازم يستنوا نفس الخريطة
  function initMap() {
    if (M.map) { setTimeout(() => M.map.invalidateSize(), 50); return Promise.resolve(); }
    return mapP || (mapP = buildMap().finally(() => { mapP = null; }));
  }
  async function buildMap() {
    try { M.L = await leaflet(); } catch (e) { $('#gMap').innerHTML = '<p class="note" style="padding:20px">تعذّر تحميل الخريطة. تحقق من الاتصال.</p>'; return; }
    M.map = baseMap($('#gMap'), M.L);
    SITES.forEach((s, i) => {
      const mk = M.L.marker([s.lat, s.lon], { icon: pin(M.L, i + 1, s.u ? 'u' : ''), title: s.n, keyboard: true }).addTo(M.map);
      mk.on('click', () => pick(s.id));
      M.markers[s.id] = mk;
    });
    renderList();
    const last = store.get('guide.me', null);
    if (last) setMe(last, false);
  }
  function renderChips() {
    $('#gChips').innerHTML = Object.entries(TAGS).map(([k, v]) => `<button class="gchip" type="button" data-k="${k}" aria-pressed="${k === M.filter}">${v}</button>`).join('');
  }
  $('#gChips').addEventListener('click', e => { const b = e.target.closest('.gchip'); if (!b) return; M.filter = b.dataset.k; renderChips(); renderList(); });
  function visible() {
    return SITES.filter(s => M.filter === 'all' || (M.filter === 'unesco' ? s.u : s.tags.includes(M.filter)));
  }
  function renderList() {
    let list = visible();
    if (M.me) list = list.map(s => ({ s, d: km(M.me, s) })).sort((a, b) => a.d - b.d).map(x => x.s);
    const ids = new Set(list.map(s => s.id));
    Object.entries(M.markers).forEach(([id, mk]) => { const el = mk.getElement(); if (el) el.style.display = ids.has(id) ? '' : 'none'; });
    $('#gList').innerHTML = list.map(s => {
      const im = imgUrl(s.id), d = M.me ? Math.round(km(M.me, s) * 1.3) : null;
      return `<button class="gitem${M.sel === s.id ? ' on' : ''}" type="button" data-id="${s.id}">${im ? `<img src="${im}" alt="" loading="lazy">` : '<span class="ph"></span>'}<span><b>${esc(s.n)}</b><small>${esc(s.x.split('،')[0].slice(0, 60))}</small></span>${d != null ? `<span class="km">~${d} كم</span>` : ''}</button>`;
    }).join('');
    $('#gCount').textContent = `${list.length} موقعاً${M.me ? '، مرتّبة من الأقرب لك' : ''}`;
  }
  $('#gList').addEventListener('click', e => { const b = e.target.closest('.gitem'); if (b) pick(b.dataset.id, true); });

  function pick(id, fly) {
    const s = BY[id]; if (!s) return;
    M.sel = id;
    Object.entries(M.markers).forEach(([k, mk]) => { const el = mk.getElement(); if (el) el.firstChild.classList.toggle('on', k === id); });
    if (fly && M.map) M.map.flyTo([s.lat, s.lon], 11, { duration: .8 });
    const im = imgUrl(id);
    const d = M.me ? Math.round(km(M.me, s) * 1.3) : null;
    $('#gCard').innerHTML = `
      <div class="gimg" style="${im ? `background-image:url(${im})` : ''}">${s.u ? '<span class="u">تراث عالمي · يونسكو</span>' : ''}</div>
      <div class="gbody">
        <h3>${esc(s.n)}</h3>
        <p>${esc(s.x)}</p>
        ${s.season ? `<p class="gwarn">تنبيه: ${esc(s.season)}.</p>` : ''}
        <p class="note">مدة الزيارة المقترحة: ${fmtMin(s.min)}${d != null ? ` · يبعد عنك نحو ${d} كم` : ''}</p>
        <div class="groute" id="gRouteInfo" aria-live="polite"></div>
        <div class="gacts">
          <button class="btn small" type="button" data-a="go">افتح الطريق</button>
          <button class="btn ghost small" type="button" data-a="art">ارسم لي المكان</button>
          <button class="btn ghost small" type="button" data-a="trip">رحلة تبدأ من هنا</button>
        </div>
        <div class="gart" id="gArtSite"></div>
      </div>`;
    $('#gCard').hidden = false;
    $('#gCard').dataset.id = id;
  }
  $('#gCard').addEventListener('click', async e => {
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const s = BY[$('#gCard').dataset.id]; if (!s) return;
    if (b.dataset.a === 'go') return goTo(s, b);
    if (b.dataset.a === 'art') return art($('#gArtSite'), { site: s.id }, s.n, b);
    if (b.dataset.a === 'trip') { $('#pRequest').value = `ابدأ الرحلة بزيارة ${s.n}`; show('plan'); $('#pRequest').focus(); }
  });

  function locate() {
    return new Promise((ok, no) => {
      if (!navigator.geolocation) return no(new Error('جهازك لا يدعم تحديد الموقع.'));
      navigator.geolocation.getCurrentPosition(p => ok({ lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy }),
        err => no(new Error(err.code === 1 ? 'اسمح للمتصفح بمعرفة موقعك أولاً.' : 'تعذّر تحديد موقعك، جرّب في مكان مكشوف.')),
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 120000 });
    });
  }
  function setMe(p, fly) {
    M.me = { lat: p.lat, lon: p.lon };
    store.set('guide.me', M.me);
    if (M.map) {
      if (M.meMark) M.meMark.setLatLng([p.lat, p.lon]);
      else M.meMark = M.L.marker([p.lat, p.lon], { icon: M.L.divIcon({ className: '', html: '<div class="gme"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }), title: 'أنت هنا' }).addTo(M.map).bindPopup('أنت هنا');
      if (fly) M.map.flyTo([p.lat, p.lon], 9, { duration: .8 });
    }
    const B = CTRY.bbox, inJo = !B || (p.lat > B.minLat && p.lat < B.maxLat && p.lon > B.minLon && p.lon < B.maxLon);
    $('#gMeInfo').textContent = inJo ? 'حدّدت موقعك. رُتّبت القائمة من الأقرب.' : 'موقعك خارج ' + CN + '، وستُحسب المسافات من موقعك الحالي.';
    renderList();
    const near = SITES.map(s => ({ s, d: km(M.me, s) })).sort((a, b) => a.d - b.d)[0];
    if (near && fly) pick(near.s.id, false);
  }
  $('#gLocate').addEventListener('click', async () => {
    const b = $('#gLocate'); b.disabled = true; b.textContent = 'جارٍ تحديد موقعك...';
    try { await initMap(); setMe(await locate(), true); } catch (e) { note(e.message); }
    b.disabled = false; b.textContent = 'حدّد موقعي';
  });

  async function goTo(s, btn) {
    if (!M.me) { try { setMe(await locate(), false); } catch (e) { note(e.message + ' سأفتح الطريق من خرائط Google.'); window.open(gmaps(null, s), '_blank', 'noopener'); return; } }
    btn.disabled = true; $('#gRouteInfo').textContent = 'أرسم الطريق...';
    const r = await roadRoute([M.me, s]);
    if (M.route) M.route.remove();
    M.route = M.L.polyline(r.line, { color: '#A8462F', weight: 5, opacity: .9, dashArray: r.road ? null : '8 8' }).addTo(M.map);
    M.map.fitBounds(M.route.getBounds(), { padding: [40, 40] });
    $('#gRouteInfo').innerHTML = `<span>المسافة ${r.km} كم</span><span>بالسيارة نحو ${fmtMin(r.min)}</span><a href="${gmaps(M.me, s)}" target="_blank" rel="noopener">افتح الملاحة في خرائط Google</a>${r.road ? '' : '<span class="gwarn">(تقدير، الخط مستقيم)</span>'}`;
    btn.disabled = false;
  }

  /* ---------- لوحات مولّدة ---------- */
  const STYLE_NAMES = { poster: 'ملصق سياحي', watercolor: 'ألوان مائية', mosaic: 'فسيفساء', embroidery: 'تطريز', photo: 'تصوير سينمائي' };
  let style = store.get('guide.style', 'poster');
  function renderStyles() {
    $$('.gstyles').forEach(box => {
      box.innerHTML = Object.entries(STYLE_NAMES).map(([k, v]) => `<button type="button" data-s="${k}" aria-pressed="${k === style}"><i style="background:${({ poster: 'linear-gradient(135deg,#C9694B,#E9C98F 60%,#3B5A44)', watercolor: 'radial-gradient(circle at 30% 40%,#E8C9A4,#B9D2C5 70%)', mosaic: 'repeating-conic-gradient(#B9714F 0 25%,#DCC9A3 0 50%) 0/10px 10px', embroidery: 'repeating-linear-gradient(45deg,#A8462F 0 3px,#F2E8D6 3px 9px)', photo: 'linear-gradient(#F0B46B,#7A4B3A)' })[k]}"></i>${v}</button>`).join('');
    });
  }
  root.addEventListener('click', e => { const b = e.target.closest('.gstyles button'); if (!b) return; style = b.dataset.s; store.set('guide.style', style); renderStyles(); });

  async function art(box, req, name, btn) {
    if (btn) btn.disabled = true;
    box.innerHTML = `<div class="gwait" style="padding:20px"><svg viewBox="0 0 220 60"><path d="M5 40 Q 40 5 75 35 T 145 30 T 215 25"/></svg><p style="font-size:18px">الذكاء الاصطناعي يرسم ${esc(name)} بأسلوب ${STYLE_NAMES[style]}...</p></div>`;
    const r = await api({ action: 'guide_image', style, ...req }, 120000);
    if (btn) btn.disabled = false;
    if (!r.ok) { box.innerHTML = `<p class="gwarn">${esc(r.error || 'تعذّر توليد الصورة.')}</p>`; return null; }
    box.innerHTML = `<img src="${r.image}" alt="لوحة مولّدة بالذكاء الاصطناعي: ${esc(name)}"><div class="gacts"><a class="btn ghost small" download="hikaya-${Date.now()}.png" href="${r.image}">احفظ اللوحة</a></div><p class="ghint">لوحة فنية مولّدة بالذكاء الاصطناعي، وليست صورة حقيقية للمكان.</p>`;
    return r.image;
  }

  /* ---------- 2) صمّم رحلتي ---------- */
  const plan = { data: store.get('guide.plan', null), map: null, layers: [], busy: false };
  const P = { days: 2, interests: ['history', 'nature'], pace: 'normal', group: 'family' };
  const months = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
  $('#pMonth').innerHTML = months.map((m, i) => `<option value="${i + 1}"${i === new Date().getMonth() ? ' selected' : ''}>${m}</option>`).join('');
  $('#pDays').addEventListener('input', e => { P.days = +e.target.value; $('#pDaysOut').textContent = P.days; });
  function seg(id, key, multi) {
    const box = $(id);
    const paint = () => $$('button', box).forEach(b => b.setAttribute('aria-pressed', String(multi ? P[key].includes(b.dataset.v) : P[key] === b.dataset.v)));
    box.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (multi) { const i = P[key].indexOf(b.dataset.v); if (i >= 0) P[key].splice(i, 1); else P[key].push(b.dataset.v); } else P[key] = b.dataset.v;
      paint();
    });
    paint();
    return paint;
  }
  const repaint = [seg('#pInterests', 'interests', true), seg('#pPace', 'pace'), seg('#pGroup', 'group')];

  async function startPoint() {
    const v = $('#pStart').value;
    const cities = CTRY.cities || {};
    if (v === 'me') {
      if (!M.me) { try { setMe(await locate(), false); } catch (e) { note(e.message + ' سأبدأ من عمّان.'); return { start: null, startName: 'عمّان' }; } }
      return { start: M.me, startName: 'موقعك الحالي' };
    }
    const c = cities[v] || cities.amman || Object.values(cities)[0];
    if (!c) return { start: null, startName: '' };
    return { start: { lat: c[0], lon: c[1] }, startName: c[2] };
  }

  async function makePlan(change) {
    if (plan.busy) return;
    plan.busy = true;
    const sp = await startPoint();
    const body = { action: 'guide_plan', days: P.days, interests: P.interests, pace: P.pace, group: P.group, month: +$('#pMonth').value, request: $('#pRequest').value, ...sp };
    if (change && plan.data) Object.assign(body, { previous: plan.data, change, days: plan.data.meta.days });
    $('#pOut').innerHTML = `<div class="gwait panel"><svg viewBox="0 0 220 60"><path d="M5 40 Q 40 5 75 35 T 145 30 T 215 25"/></svg><p>${change ? 'الدليل يعيد خياطة رحلتك...' : 'الدليل يخيط رحلتك من حكايات ' + CN + '...'}</p><span class="note">يختار المواقع، يرتّبها على الطريق، ويتأكد من ألا يطول وقت القيادة في أي يوم. قد ياخد دقيقة.</span></div>`;
    $('#pGo').disabled = true;
    const r = await api(body, 150000);
    plan.busy = false; $('#pGo').disabled = false;
    if (!r.ok) { $('#pOut').innerHTML = `<p class="gwarn panel" style="padding:16px">${esc(r.error || 'تعذّر تصميم الرحلة.')}</p>`; return; }
    plan.data = r.plan; plan.data.cover = null;
    store.set('guide.plan', plan.data);
    renderPlan();
    $('#pOut').scrollIntoView({ behavior: 'smooth', block: 'start' });
    cover();
  }
  $('#pGo').addEventListener('click', () => makePlan(null));

  const DAY_COLORS = ['#A8462F', '#3B5A44', '#9A6B22', '#2F5D7C', '#7A3E6B', '#5C6B2F', '#8C1722'];
  function renderPlan() {
    const d = plan.data; if (!d) return;
    const allStops = d.days.flatMap(x => x.stops);
    const totalDrive = d.days.reduce((a, x) => a + (x.drive || 0), 0);
    $('#pOut').innerHTML = `
      <div class="gplan">
        <div class="gcover" id="pCover" style="${d.cover ? `background-image:url(${d.cover})` : ''}">
          ${d.cover ? '' : '<div class="shimmer" id="pShim"></div>'}
          <div class="gen noprint"><button class="btn small" type="button" id="pCoverBtn">${d.cover ? 'ارسم غلافاً جديداً' : 'يُرسم الغلاف...'}</button>${d.cover ? `<a class="btn ghost small" style="background:rgba(251,243,228,.9)" download="rihla.png" href="${d.cover}">احفظ الغلاف</a>` : ''}</div>
          <div class="in">
            <span class="note" style="color:#E9DCC4">رحلة صمّمها دليل الحكاية بالذكاء الاصطناعي</span>
            <h3>${esc(d.title || 'رحلتك في ' + CN)}</h3>
            <p>${esc(d.summary)}</p>
            <div class="meta"><span>${d.days.length} ${d.days.length > 2 ? 'أيام' : d.days.length === 2 ? 'يومان' : 'يوم'}</span><span>${allStops.length} محطة</span><span>قيادة نحو ${fmtMin(totalDrive)}</span><span>البداية: ${esc(d.start.name)}</span></div>
          </div>
        </div>
        <div class="gplanmap" id="pMap" aria-label="خريطة الرحلة"></div>
        <p class="note noprint" id="pMapNote">خطوط الأيام مرسومة على الشوارع الحقيقية. كل لون يوم.</p>
        ${d.days.map((day, i) => `
          <article class="gday">
            <div class="dnum" style="background:${DAY_COLORS[i % 7]}"><span>اليوم</span><b>${i + 1}</b><span>${esc(day.theme || '')}</span></div>
            <div class="dbody">
              <h4>${esc(day.title)}</h4>
              ${day.stops.map(s => `
                <div class="gstop">
                  <div class="t">${esc(s.time || '')}</div>
                  <div>
                    ${s.drive ? `<div class="lg">بالسيارة ~${fmtMin(s.drive.min)} · ${s.drive.km} كم</div>` : ''}
                    <b>${esc(s.name)}</b> <span class="note">· ${fmtMin(s.minutes)}</span>
                    <p>${esc(s.story)}</p>
                    ${s.tip ? `<p class="tp">نصيحة: ${esc(s.tip)}</p>` : ''}
                    ${s.season ? `<p class="gwarn">تنبيه: ${esc(s.season)}.</p>` : ''}
                    <div class="sa noprint"><a class="btn ghost small" target="_blank" rel="noopener" href="${gmaps(null, s)}">الطريق</a><button class="btn ghost small" type="button" data-art="${s.id}">ارسمه</button></div>
                    <div class="gart" data-artbox="${s.id}"></div>
                  </div>
                </div>`).join('')}
              ${day.back ? `<div class="gstop"><div class="t"></div><div><div class="lg">بالسيارة ~${fmtMin(day.back.min)} · ${day.back.km} كم</div><b>العودة إلى ${esc(day.back.to)}</b></div></div>` : ''}
              <div class="gextra">${day.night ? `<span><b>المبيت:</b> ${esc(day.night)}</span>` : ''}${day.food ? `<span><b>أكلة اليوم:</b> ${esc(day.food)}</span>` : ''}${day.drive ? `<span><b>قيادة اليوم:</b> ~${fmtMin(day.drive)}</span>` : ''}</div>
              ${day.tip ? `<p class="tp" style="color:var(--olive)">${esc(day.tip)}</p>` : ''}
            </div>
          </article>`).join('')}
        ${(d.pack.length || d.notes.length) ? `<div class="panel" style="padding:16px 18px;display:grid;gap:10px">
          ${d.pack.length ? `<div><b style="font-family:var(--display)">خذ معك</b><ul class="glist2">${d.pack.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
          ${d.notes.length ? `<div><b style="font-family:var(--display)">انتبه</b><ul class="glist2">${d.notes.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
          <p class="ghint">الأماكن وأوقات القيادة من بيانات مدققة، والقيادة تقديرية. تحقّق من أوقات الدوام والرسوم من المصادر الرسمية قبل السفر.</p>
        </div>` : ''}
        <div class="panel noprint" style="padding:16px 18px;display:grid;gap:10px">
          <b style="font-family:var(--display);font-size:18px">عدّل رحلتك بكلمة</b>
          <div class="gquick">${['اجعلها أهدأ وأقل قيادة', 'زِد الطبيعة والمغامرة', 'ركّز على المواقع الدينية', 'مناسبة أكثر للأطفال', 'أضف البحر الميت'].map(q => `<button class="gchip" type="button" data-q="${q}">${q}</button>`).join('')}</div>
          <div class="grefine"><input id="pChange" type="text" maxlength="300" placeholder="مثلاً: اجعل اليوم الثاني في الشمال"><button class="btn" type="button" id="pRefine">عدّل</button></div>
          <div class="gacts"><button class="btn ghost small" type="button" id="pPrint">اطبع الرحلة / PDF</button><button class="btn ghost small" type="button" id="pShare">شارك الرحلة</button><button class="btn ghost small" type="button" id="pNew">رحلة جديدة</button></div>
        </div>
      </div>`;
    drawPlanMap();
  }

  async function drawPlanMap() {
    const d = plan.data; let L;
    try { L = await leaflet(); } catch (e) { $('#pMap').hidden = true; return; }
    if (plan.map) { plan.map.remove(); plan.map = null; }
    plan.map = baseMap($('#pMap'), L);
    const bounds = [];
    let n = 0;
    L.marker([d.start.lat, d.start.lon], { icon: L.divIcon({ className: '', html: '<div class="gme"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }) }).addTo(plan.map).bindPopup(esc(d.start.name));
    bounds.push([d.start.lat, d.start.lon]);
    let prev = d.start;
    for (let i = 0; i < d.days.length; i++) {
      const day = d.days[i], col = DAY_COLORS[i % 7];
      const pts = [prev, ...day.stops];
      day.stops.forEach(s => { n++; bounds.push([s.lat, s.lon]); L.marker([s.lat, s.lon], { icon: L.divIcon({ className: '', html: `<div class="gpin" style="background:${col}"><span>${n}</span></div>`, iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28] }) }).addTo(plan.map).bindPopup(`اليوم ${i + 1}: ${esc(s.name)}`); });
      plan.map.fitBounds(bounds, { padding: [30, 30] });
      if (pts.length > 1) {
        const r = await roadRoute(pts);
        if (!plan.map) return;
        L.polyline(r.line, { color: col, weight: 5, opacity: .85, dashArray: r.road ? null : '8 8' }).addTo(plan.map);
      }
      prev = day.stops[day.stops.length - 1] || prev;
    }
  }

  async function cover(again) {
    const d = plan.data; if (!d) return;
    const btn = $('#pCoverBtn'); if (btn) { btn.disabled = true; btn.textContent = 'يُرسم الغلاف...'; }
    if (again) { const c = $('#pCover'); if (c && !$('#pShim')) c.insertAdjacentHTML('afterbegin', '<div class="shimmer" id="pShim"></div>'); }
    const first = d.days[0] && d.days[0].stops[0];
    const r = await api({ action: 'guide_image', style, prompt: d.image_prompt || (first ? `${BY[first.id] ? BY[first.id].en : ''}, Jordan` : 'Jordan heritage landscape') }, 120000);
    if (plan.data !== d) return;
    if (r.ok) { d.cover = r.image; try { store.set('guide.plan', d); } catch (e) { } renderPlan(); }
    else {
      const b = $('#pCoverBtn'); if (b) { b.disabled = false; b.textContent = 'ارسم الغلاف'; }
      const s = $('#pShim'); if (s) s.remove();
      const c = $('#pCover'); if (c && first && imgUrl(first.id)) c.style.backgroundImage = `url(${imgUrl(first.id)})`;
      note(r.error || 'تعذّر رسم الغلاف.');
    }
  }

  $('#pOut').addEventListener('click', async e => {
    const t = e.target;
    if (t.closest('#pCoverBtn')) return cover(true);
    if (t.closest('#pRefine')) { const v = $('#pChange').value.trim(); if (!v) return $('#pChange').focus(); return makePlan(v); }
    const q = t.closest('[data-q]'); if (q) return makePlan(q.dataset.q);
    const a = t.closest('[data-art]'); if (a) { const s = BY[a.dataset.art]; return art($(`[data-artbox="${a.dataset.art}"]`), { site: s.id }, s.n, a); }
    if (t.closest('#pPrint')) return window.print();
    if (t.closest('#pNew')) { plan.data = null; store.set('guide.plan', null); $('#pOut').innerHTML = ''; $('#pForm').scrollIntoView({ behavior: 'smooth' }); return; }
    if (t.closest('#pShare')) {
      const d = plan.data;
      const text = `${d.title}\n${d.summary}\n\n` + d.days.map((x, i) => `اليوم ${i + 1}: ${x.title}\n` + x.stops.map(s => `• ${s.time || ''} ${s.name}`).join('\n')).join('\n\n') + `\n\nصمّمها دليل الحكاية — حكاية وطن\n${location.origin}/#guide`;
      try { if (navigator.share) await navigator.share({ title: d.title, text }); else { await navigator.clipboard.writeText(text); note('نُسخت الرحلة، الصقها حيث تريد.'); } } catch (e) { }
    }
  });
  $('#pOut').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'pChange') { e.preventDefault(); $('#pRefine').click(); } });

  /* ---------- 3) صوّر المعلم ---------- */
  const fileIn = $('#idFile');
  $('#idDrop').addEventListener('click', () => fileIn.click());
  $('#idDrop').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileIn.click(); } });
  $('#idDrop').addEventListener('dragover', e => e.preventDefault());
  $('#idDrop').addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) identify(f); });
  fileIn.addEventListener('change', () => { const f = fileIn.files[0]; if (f) identify(f); fileIn.value = ''; });
  function shrink(file) {
    return new Promise((ok, no) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => { const k = Math.min(1, 1280 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .84)); };
      img.onerror = () => no(new Error('تعذّرت قراءة هذه الصورة.'));
      img.src = url;
    });
  }
  async function identify(file) {
    let data; try { data = await shrink(file); } catch (e) { return note(e.message); }
    $('#idDrop').innerHTML = `<img src="${data}" alt="الصورة التي أرسلتها">`;
    $('#idOut').innerHTML = `<div class="gwait panel"><svg viewBox="0 0 220 60"><path d="M5 40 Q 40 5 75 35 T 145 30 T 215 25"/></svg><p>الدليل يتأمل الصورة...</p></div>`;
    const r = await api({ action: 'guide_identify', image: data }, 60000);
    if (!r.ok) { $('#idOut').innerHTML = `<p class="gwarn panel" style="padding:16px">${esc(r.error || 'تعذّر قراءة الصورة.')}</p>`; return; }
    const x = r.result, pct = Math.round(x.confidence * 100);
    $('#idOut').innerHTML = `<div class="panel" style="padding:18px;display:grid;gap:10px">
      <span class="note">${esc(x.kind || '')}</span>
      <h3 style="font-size:28px">${esc(x.name || 'لم أتعرّف عليه بثقة')}</h3>
      <div><div class="gconf"><i style="width:${pct}%"></i></div><span class="ghint">ثقة الدليل: ${pct}%${pct < 55 ? ' — قد يكون مخطئاً، جرّب صورة أوضح.' : ''}</span></div>
      ${x.story ? `<p>${esc(x.story)}</p>` : ''}
      ${x.look_for.length ? `<div><b style="font-family:var(--display)">لاحظ في صورتك</b><ul class="glist2">${x.look_for.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
      ${x.fact ? `<p class="tp" style="color:var(--olive)">هل تعلم؟ ${esc(x.fact)}</p>` : ''}
      <div class="gacts">${x.id ? `<button class="btn small" type="button" data-idgo="${x.id}">اعرضه على الخريطة</button><button class="btn ghost small" type="button" data-idart="${x.id}">ارسمه بأسلوب فني</button>` : ''}<button class="btn ghost small" type="button" id="idAgain">صورة أخرى</button></div>
      <div class="gart" id="idArt"></div>
      <p class="ghint">الصورة تُرسل للذكاء الاصطناعي للتعرّف عليها فقط، ولا تُحفظ.</p></div>`;
  }
  $('#idOut').addEventListener('click', e => {
    const g = e.target.closest('[data-idgo]'); if (g) { show('map'); setTimeout(() => pick(g.dataset.idgo, true), 300); return; }
    const a = e.target.closest('[data-idart]'); if (a) { const s = BY[a.dataset.idart]; return art($('#idArt'), { site: s.id }, s.n, a); }
    if (e.target.closest('#idAgain')) fileIn.click();
  });



  // the guide floats in a corner on every wing: a button, and a panel with the chat and a fold-out map
  const D = sel => document.querySelector(sel);
  const ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l1.9 4.6L19 9l-4 3.4L16.2 18 12 15.3 7.8 18 9 12.4 5 9l5.1-1.4z"/></svg>';
  const fab = document.createElement('button');
  fab.className = 'gfab'; fab.type = 'button'; fab.setAttribute('aria-haspopup', 'dialog');
  fab.innerHTML = `<i>${ICO}</i><span>المرشد الذكي</span>`;
  const dock = document.createElement('aside');
  dock.className = 'gdock'; dock.id = 'gDock'; dock.setAttribute('role', 'dialog'); dock.setAttribute('aria-label', 'المرشد الذكي');
  dock.innerHTML = `<div class="gd-h"><span class="av">${ICO}</span><span><b>المرشد الذكي</b><small>يعرف مكانك، يرسم طريقك، ويصمم رحلتك</small></span><span class="sp"></span>
    <button type="button" id="cMapT" aria-pressed="false" aria-label="الخريطة" title="الخريطة"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/></svg></button>
    <button type="button" id="cNew" aria-label="محادثة جديدة" title="محادثة جديدة"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4"/></svg></button>
    <button type="button" id="cX" aria-label="إغلاق" title="إغلاق"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
    <div class="gcmap" id="cMap" aria-label="خريطة المرشد"></div>
    <div class="gcside">
      <div class="gclog" id="cLog" role="log" aria-live="polite"></div>
      <div class="gcsugg" id="cSugg"></div>
      <form class="gcform" id="cForm" autocomplete="off">
        <button class="gcloc" type="button" id="cLoc" aria-label="شارك موقعي" title="شارك موقعي"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7"/></svg></button>
        <input type="text" id="cIn" maxlength="500" placeholder="أريد رحلة يومين للعائلة في الشمال…" aria-label="رسالتك للمرشد">
        <button class="btn" type="submit" id="cSend">أرسل</button>
      </form>
      <p class="ghint">المواقع والمسافات من بيانات مدققة. تأكد من الأوقات والأسعار من المصادر الرسمية.</p>
    </div>`;
  document.body.append(fab, dock);
  const R0 = document.documentElement;
  function mapOn(on) {
    dock.classList.toggle('mapon', on); D('#cMapT').setAttribute('aria-pressed', String(on));
    if (on) chatMap().then(() => setTimeout(() => C.map && C.map.invalidateSize(), 480));
  }
  function openDock() { R0.classList.add('dock-open'); setTimeout(() => D('#cIn').focus({ preventScroll: true }), 300); }
  function closeDock() { R0.classList.remove('dock-open'); fab.focus({ preventScroll: true }); }
  fab.addEventListener('click', openDock);
  D('#cX').addEventListener('click', closeDock);
  D('#cMapT').addEventListener('click', () => mapOn(!dock.classList.contains('mapon')));
  D('#cNew').addEventListener('click', () => { C.log = []; saveChat(); renderChat(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && R0.classList.contains('dock-open')) closeDock(); });
  document.addEventListener('click', e => { if (e.target.closest('[data-open-guide]')) { e.preventDefault(); openDock(); } });
  /* ---------- 0) اسأل الدليل: محادثة تعرف مكانك وترسم الخريطة وتصمم الرحلة ---------- */
  const C = { map: null, L: null, marks: [], route: null, me: null, log: [], busy: false };
  try { C.log = JSON.parse(sessionStorage.getItem('guide.chat') || '[]').slice(-30); } catch (e) { C.log = []; }
  const saveChat = () => { try { sessionStorage.setItem('guide.chat', JSON.stringify(C.log.slice(-30))); } catch (e) { } };
  const WELCOME = 'أهلاً بك! أنا دليل الحكاية. اسألني عن أي مكان ' + CIN + '، أو أخبرني بما تحب وكم يوماً لديك، فأصمّم لك رحلة وأرسم لك الطريق على الخريطة.';
  const FIRST = ['ما أقرب موقع أثري إليّ؟', 'رحلة يومين للعائلة في الشمال', 'أين أذهب في الشتاء؟'];
  let chatMapP = null; // one shared setup: the map fold and the first answer may both ask for it at once
  function chatMap() {
    if (C.map) { setTimeout(() => C.map.invalidateSize(), 50); return Promise.resolve(true); }
    if (!chatMapP) chatMapP = leaflet().then(L => {
      C.L = L; C.map = baseMap(D('#cMap'), L);
      if (M.me) chatMe(M.me);
      return true;
    }, () => { chatMapP = null; D('#cMap').innerHTML = '<p class="note" style="padding:20px">تعذّر تحميل الخريطة.</p>'; return false; });
    return chatMapP;
  }
  function chatMe(p) {
    C.me = { lat: p.lat, lon: p.lon };
    if (!C.map) return;
    if (C.meMark) C.meMark.setLatLng([p.lat, p.lon]);
    else C.meMark = C.L.marker([p.lat, p.lon], { icon: C.L.divIcon({ className: '', html: '<div class="gme"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }), title: 'أنت هنا' }).addTo(C.map);
  }
  async function chatShow(ids) {
    const opening = !dock.classList.contains('mapon');
    if (opening) mapOn(true);
    if (!(await chatMap())) return;
    if (opening) { await new Promise(r => setTimeout(r, 480)); C.map.invalidateSize(); }
    C.marks.forEach(m => m.remove()); C.marks = [];
    const pts = ids.map(id => BY[id]).filter(Boolean);
    pts.forEach((s, i) => {
      const mk = C.L.marker([s.lat, s.lon], { icon: pin(C.L, i + 1, s.u ? 'u' : ''), title: s.n }).addTo(C.map);
      mk.bindTooltip(s.n, { direction: 'top', offset: [0, -26] });
      C.marks.push(mk);
    });
    const all = pts.map(s => [s.lat, s.lon]); if (C.me) all.push([C.me.lat, C.me.lon]);
    if (all.length === 1) C.map.flyTo(all[0], 11, { duration: .8 });
    else if (all.length) C.map.flyToBounds(all, { padding: [40, 40], duration: .8, maxZoom: 11 });
  }
  async function chatRoute(id) {
    const s = BY[id]; if (!s || !C.me) return null;
    if (!dock.classList.contains('mapon')) await chatShow([id]);
    if (!C.map) return null;
    const r = await roadRoute([C.me, s]);
    if (C.route) C.route.remove();
    C.route = C.L.polyline(r.line, { color: '#8C3A28', weight: 5, opacity: .9, dashArray: r.road ? null : '8 8' }).addTo(C.map);
    C.map.flyToBounds(C.route.getBounds(), { padding: [40, 40], duration: .8 });
    return r;
  }
  async function chatLocate() {
    try { const p = await locate(); setMe(p, false); chatMe(p); return true; }
    catch (e) { note(e.message); return false; }
  }
  // the model's text: escape it, then allow only line breaks and "• " bullets
  const fmtReply = t => esc(String(t || '').replace(/\*\*|__|^#+\s*/gm, '')).split('\n').map(l => l.trim()).filter(Boolean).map(l => /^[•\-]\s*/.test(l) ? `<li>${l.replace(/^[•\-]\s*/, '')}</li>` : `<p>${l}</p>`).join('').replace(/(<li>.*?<\/li>)+/g, m => `<ul>${m}</ul>`);
  function siteChips(ids) {
    return `<div class="gcsites">${ids.map(id => BY[id]).filter(Boolean).map(s => { const im = imgUrl(s.id); return `<button type="button" class="gcsite" data-cs="${s.id}">${im ? `<img src="${im}" alt="" loading="lazy">` : '<span class="ph"></span>'}<span>${esc(s.n)}</span></button>`; }).join('')}</div>`;
  }
  // بطاقة صغيرة تحت الجواب عن موقع أو موقعين: المسافة على الطريق من عمّان وصفحة الموقع
  function siteFacts(ids) {
    const road = window.GUIDE_ROAD || {};
    return ids.map(id => BY[id]).filter(Boolean).map(s => { const r = road[s.id]; return `<p class="gcroute">${esc(s.n)}${r && r[0] >= 5 ? `: ${r[0]} كم من عمّان، نحو ${fmtMin(r[1])} بالسيارة` : ''} · <a href="/sites/${s.id}">صفحة الموقع</a></p>`; }).join('');
  }
  function bubble(m) {
    const div = document.createElement('div');
    div.className = 'gcmsg ' + (m.role === 'user' ? 'me' : 'ai');
    if (m.role === 'user') div.textContent = m.content;
    else {
      div.innerHTML = fmtReply(m.content) + (m.ids && m.ids.length ? siteChips(m.ids) + (m.ids.length < 3 && !m.plan ? siteFacts(m.ids) : '') : '') +
        (m.route ? `<p class="gcroute">الطريق إلى ${esc(BY[m.route.id] ? BY[m.route.id].n : '')}: نحو ${m.route.km} كم، ${fmtMin(m.route.min)} بالسيارة${m.route.road ? '' : ' (تقدير)'} · <a href="${gmaps(C.me, BY[m.route.id])}" target="_blank" rel="noopener">افتحه في خرائط Google</a></p>` : '') +
        (m.locate ? '<button type="button" class="btn small ghost" data-cl="1">شارك موقعي</button>' : '') +
        (m.plan ? `<div class="gcplan"><b>${esc(m.plan)}</b><button type="button" class="btn small" data-cp="1">افتح الرحلة كاملة</button></div>` : '');
    }
    return div;
  }
  // stick to the newest message, also after the site photos in it load
  function toEnd() { const l = D('#cLog'); const go = () => { l.scrollTop = l.scrollHeight; }; requestAnimationFrame(go); setTimeout(go, 350); l.querySelectorAll('img').forEach(i => { if (!i.complete) i.addEventListener('load', go, { once: true }); }); }
  function renderChat() {
    const log = D('#cLog');
    log.innerHTML = '';
    log.append(bubble({ role: 'assistant', content: WELCOME }));
    C.log.forEach(m => log.append(bubble(m)));
    toEnd();
    if (!C.log.length) sugg(FIRST);
  }
  function sugg(items) {
    D('#cSugg').innerHTML = (items || []).map(t => `<button type="button" class="gchip">${esc(t)}</button>`).join('');
  }
  function typing(on) {
    let el = D('#cLog .gctyping');
    if (on && !el) { el = document.createElement('div'); el.className = 'gcmsg ai gctyping'; el.innerHTML = '<i></i><i></i><i></i>'; D('#cLog').append(el); D('#cLog').scrollTop = 1e9; }
    if (!on && el) el.remove();
  }
  async function ask(text) {
    text = String(text || '').trim();
    if (!text || C.busy) return;
    C.busy = true; D('#cSend').disabled = true; sugg([]);
    C.log.push({ role: 'user', content: text }); saveChat();
    D('#cLog').append(bubble({ role: 'user', content: text })); typing(true); toEnd();
    const planLike = /رحل|جدول|برنامج|خط[ةه]|يوم|trip|itinerar/i.test(text);
    const body = { action: 'guide_chat', messages: C.log.slice(-12).map(m => ({ role: m.role, content: m.content })), loc: C.me || M.me || undefined, plan: plan.data || undefined };
    const r = await api(body, planLike ? 170000 : 60000);
    typing(false);
    C.busy = false; D('#cSend').disabled = false;
    if (!r.ok) { const m = { role: 'assistant', content: r.error || 'حدث خلل، جرّب مرة أخرى.' }; D('#cLog').append(bubble(m)); return; }
    const m = { role: 'assistant', content: r.reply || '' };
    let next = [];
    for (const a of r.actions || []) {
      if (a.type === 'show') { m.ids = a.ids; await chatShow(a.ids); }
      if (a.type === 'locate') { m.locate = true; if (a.then && a.then.type === 'route') m.pending = a.then.id; }
      if (a.type === 'route') { const rr = await chatRoute(a.id); if (rr) m.route = { id: a.id, km: rr.km, min: rr.min, road: rr.road }; }
      if (a.type === 'suggest') next = a.items;
      if (a.type === 'plan' && r.plan) {
        plan.data = r.plan; plan.data.cover = null; store.set('guide.plan', plan.data);
        renderPlan(); cover();
        m.plan = r.plan.title || 'رحلتك';
        const ids = r.plan.days.flatMap(d => d.stops.map(s => s.id));
        if (!m.ids) { m.ids = ids; await chatShow(ids); }
      }
    }
    C.log.push(m); saveChat();
    D('#cLog').append(bubble(m)); toEnd();
    sugg(next);
  }
  D('#cForm').addEventListener('submit', e => { e.preventDefault(); const v = D('#cIn').value; D('#cIn').value = ''; ask(v); });
  D('#cSugg').addEventListener('click', e => { const b = e.target.closest('.gchip'); if (b) ask(b.textContent); });
  D('#cLoc').addEventListener('click', async () => { await chatMap(); if (await chatLocate()) { C.map.flyTo([C.me.lat, C.me.lon], 10, { duration: .8 }); ask('هذا موقعي، فماذا يوجد حولي؟'); } });
  D('#cLog').addEventListener('click', async e => {
    const s = e.target.closest('[data-cs]'); if (s) { const site = BY[s.dataset.cs]; if (C.map) C.map.flyTo([site.lat, site.lon], 12, { duration: .8 }); return; }
    if (e.target.closest('[data-cp]')) { closeDock(); if (location.hash !== '#guide') location.hash = '#guide'; show('plan'); setTimeout(() => $('#pOut').scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); return; }
    const l = e.target.closest('[data-cl]');
    if (l) {
      await chatMap(); l.disabled = true;
      if (await chatLocate()) {
        const last = [...C.log].reverse().find(m => m.pending);
        if (last) { const rr = await chatRoute(last.pending); if (rr) { const m = { role: 'assistant', content: `رسمت لك الطريق إلى ${BY[last.pending].n}.`, route: { id: last.pending, km: rr.km, min: rr.min, road: rr.road } }; delete last.pending; C.log.push(m); saveChat(); D('#cLog').append(bubble(m)); } }
        else ask('هذا موقعي، فماذا يوجد حولي؟');
      } else l.disabled = false;
    }
  });
  // other sections (the atlas) can hand a question to the guide
  window.addEventListener('guide:ask', e => { openDock(); const t = e.detail && e.detail.text; if (t) setTimeout(() => ask(t), 350); });


  /* ---------- مدخل للأقسام الثانية (صفحة السياحة): خطط، اسأل، أقرب مكان، صوّر ---------- */
  function goTools(p) {
    if (location.hash !== '#guide') location.hash = '#guide';
    show(p);
    setTimeout(() => root.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
  }
  window.HikayaGuide = {
    plan(o) {
      o = o || {};
      if (o.days) { P.days = Math.min(7, Math.max(1, +o.days)); $('#pDays').value = P.days; $('#pDaysOut').textContent = P.days; }
      if (o.group) P.group = o.group;
      if (o.pace) P.pace = o.pace;
      if (Array.isArray(o.interests) && o.interests.length) P.interests = o.interests.slice();
      repaint.forEach(f => f());
      $('#pRequest').value = o.request || '';
      if (o.start) $('#pStart').value = o.start;
      goTools('plan');
      setTimeout(() => makePlan(null), 450);
    },
    ask(text) { window.dispatchEvent(new CustomEvent('guide:ask', { detail: { text } })); },
    async near() {
      goTools('map');
      await initMap();
      try { setMe(await locate(), true); } catch (e) { note(e.message); }
    },
    tool(p) { goTools(p); if (p === 'id') setTimeout(() => fileIn.click(), 500); },
  };

  /* ---------- بداية ---------- */
  renderChips(); renderStyles();
  // رابط «اسأل المرشد» من صفحة موقع: /?ask=petra
  const asked = BY[new URLSearchParams(location.search).get('ask')];
  if (asked) { history.replaceState(null, '', location.pathname + location.hash); setTimeout(() => window.dispatchEvent(new CustomEvent('guide:ask', { detail: { site: asked.id, text: `حدّثني عن ${asked.n}، وكيف أرتّب زيارته؟` } })), 600); }
  if (plan.data) renderPlan();
  renderChat();
  window.addEventListener('wing:change', () => setTimeout(() => { if (M.map) M.map.invalidateSize(); if (plan.map) plan.map.invalidateSize(); }, 60));
  const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); initMap(); } }, { rootMargin: '300px' });
  io.observe(root);
})();
