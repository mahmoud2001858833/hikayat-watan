/* الزيارة الافتراضية: جولة بمحطات داخل مشهد ثلاثي الأبعاد، ومشي حر، ومنظر من الأعلى، وضوء النهار كله، ومرشد يحرّك المشهد. */
(function () {
  'use strict';
  const P = JSON.parse(document.getElementById('place').textContent), API = 'https://esifpjjehdnpkhyilctv.supabase.co/functions/v1/volunteer-initiatives/hikaya';
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(pointer:coarse)').matches, q = new URLSearchParams(location.search);
  let en = 0; try { en = localStorage.getItem('visit.lang') === 'en' ? 1 : 0; } catch (e) { /* نافذة خاصة */ }
  const W = {
    home: ['مواقع الأردن', 'Sites of Jordan'], tour: ['جولة', 'Tour'], walk: ['امشِ', 'Walk'], air: ['من الأعلى', 'From above'], ask: ['اسأل المرشد', 'Ask the guide'], lang: ['English', 'العربية'], sound: ['الصوت', 'Sound'], full: ['ملء الشاشة', 'Full screen'], hide: ['أخفِ البطاقات', 'Hide panels'],
    next: ['المحطة التالية', 'Next stop'], prev: ['السابقة', 'Previous'], read: ['استمع', 'Listen'], stop: ['أوقف القراءة', 'Stop'], light: ['الضوء', 'Light'], close: ['إغلاق', 'Close'], send: ['اسأل', 'Ask'], mic: ['تكلّم', 'Speak'], see: ['ماذا أرى؟', 'What am I seeing?'],
    ph: ['خذني إلى % وقت الغروب', 'Take me to % at sunset'], loading: ['نحمّل المشهد', 'Loading the scene'], build: ['نبني المكان حجراً حجراً', 'Building the place stone by stone'],
    fail: ['لم يستطع هذا الجهاز فتح المشهد ثلاثي الأبعاد. جرّب متصفحاً أحدث، أو اقرأ الجولة مكتوبة.', 'This device could not open the 3D scene. Try a newer browser, or read the tour as text.'], back: ['اقرأ الجولة مكتوبة', 'Read the tour as text'],
    walkHint: touch ? ['حرّك الدائرة لتمشي، واسحب الشاشة لتنظر حولك.', 'Move the circle to walk, drag the screen to look.'] : ['امشِ بالأسهم أو W A S D، وانظر بالفأرة، واضغط Esc لتستعيد المؤشر.', 'Walk with the arrows or W A S D, look with the mouse, press Esc to free the pointer.'],
    airHint: ['اسحب لتدور حول المكان، وقرّب بالعجلة أو بإصبعين.', 'Drag to circle the place; zoom with the wheel or two fingers.'], lookHint: ['اسحب المشهد لتنظر حولك.', 'Drag the scene to look around.'],
    hello: ['اطلب مني أن آخذك إلى أي محطة، أو أن أغيّر وقت النهار، أو اسأل عما تراه.', 'Ask me to take you to a stop, change the time of day, or explain what you see.'], wait: ['لحظة...', 'One moment...'], net: ['المرشد يحتاج إلى إنترنت. ما زلت أستطيع نقلك بين المحطات وتغيير الضوء.', 'The guide needs an internet connection. I can still move you between stops and change the light.'],
    went: ['وصلنا إلى', 'Here we are:'], litto: ['غيّرت الضوء إلى', 'The light is now'], ans: ['هذه إجابة من الذكاء الاصطناعي، وقد تخطئ في التفاصيل.', 'This answer comes from AI and can get details wrong.'],
  }, t = k => W[k][en];
  const HOURS = [[5.4, 'الفجر', 'Dawn', 'فجر شروق dawn sunrise'], [8, 'الصباح', 'Morning', 'صباح ضحي morning'], [12, 'الظهر', 'Noon', 'ظهر ظهيره noon midday'], [15.4, 'العصر', 'Afternoon', 'عصر afternoon'], [17.75, 'الغروب', 'Sunset', 'غروب مغرب sunset'], [21, 'الليل', 'Night', 'ليل ليلا مساء قمر night evening']];
  const hourName = h => HOURS.reduce((a, b) => Math.abs(b[0] - h) < Math.abs(a[0] - h) ? b : a)[1 + en];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const $ = s => box.querySelector(s); let box, K = null, open = false;

  // ——— ما يراه الزائر حول المشهد
  function shell() {
    box = document.createElement('div'); box.id = 'scene'; box.setAttribute('role', 'application'); box.setAttribute('aria-label', P.n[0]);
    box.append(document.getElementById('engine').content.cloneNode(true)); const ui = document.createElement('div'); ui.innerHTML = `
<div class="v-fade"></div><div id="pins"></div>
<header class="vw v-top"><div class="v-name"><a href="/sites"></a><h1></h1></div><nav class="v-tools"><button data-a="ask" aria-pressed="false"></button><button data-a="lang"></button><button data-a="sound" aria-pressed="true"></button><button data-a="full"></button></nav></header>
<section class="vw v-card" aria-live="polite"><h2></h2><p></p><div class="v-act"><button data-a="next"></button><button data-a="prev"></button><button data-a="read"></button></div></section>
<section class="vw v-ask" hidden aria-label="المرشد"><header><h2></h2><button data-a="ask"></button></header><div class="v-log" role="log" aria-live="polite"></div><div class="v-quick"></div><form><input maxlength="300" autocomplete="off"><button class="mic" type="button" data-a="mic" hidden></button><button type="submit"></button></form></section>
<p class="vw v-hint" role="status" hidden></p>
<footer class="vw v-foot"><div class="v-modes" role="group"><button data-m="tour"></button><button data-m="walk"></button><button data-m="air"></button></div><ol class="v-thread"></ol><div class="v-light"><label for="vHour"><span></span><b></b></label><input id="vHour" type="range" min="5" max="22" step="0.05"></div></footer>
<div class="v-load"><h2></h2><p role="status"></p><i></i></div>`; box.append(...ui.children); document.body.append(box);
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) ACT[b.dataset.a](b); else if (b.dataset.m) mode(b.dataset.m); else if (b.dataset.s) go(+b.dataset.s); else if (b.dataset.q) ask(b.dataset.q); else if (b.dataset.p) { const p = b.nextElementSibling; p.hidden = !p.hidden; } });
    $('#vHour').addEventListener('input', e => { sunTo = null; setHour(+e.target.value); }); $('.v-ask form').addEventListener('submit', e => { e.preventDefault(); const i = $('.v-ask input'), v = i.value.trim(); i.value = ''; if (v) ask(v); });
    if (window.SpeechRecognition || window.webkitSpeechRecognition) $('.mic').hidden = false; words();
  }
  function words() {
    box.dir = en ? 'ltr' : 'rtl'; box.lang = en ? 'en' : 'ar'; $('.v-name a').textContent = t('home'); $('.v-name h1').textContent = P.n[en]; $('.v-load h2').textContent = P.n[en];
    for (const [s, k] of [['[data-a=lang]', 'lang'], ['[data-a=sound]', 'sound'], ['[data-a=full]', 'full'], ['.v-tools [data-a=ask]', 'ask'], ['.v-ask h2', 'ask'], ['.v-ask header button', 'close'], ['.v-ask [type=submit]', 'send'], ['.mic', 'mic'], ['[data-a=next]', 'next'], ['[data-a=prev]', 'prev'], ['[data-m=tour]', 'tour'], ['[data-m=walk]', 'walk'], ['[data-m=air]', 'air'], ['.v-light label span', 'light']]) $(s).textContent = t(k);
    { const s = P.stops[Math.min(2, P.stops.length - 1)]; $('.v-ask input').placeholder = t('ph').replace('%', s.n[en]); } $('.v-quick').innerHTML = `<button data-a="see">${t('see')}</button>` + P.stops.slice(1, 4).map(s => `<button data-q="${esc(s.n[en])}">${esc(s.n[en])}</button>`).join('');
    $('.v-thread').innerHTML = P.stops.map((s, i) => `<li><button data-s="${i}">${esc(s.n[en])}</button></li>`).join(''); if (!$('.v-log').children.length || $('.v-log').children.length === 1) $('.v-log').innerHTML = `<p>${t('hello')}</p>`; card(); setHour(hour, true);
    $('[data-a=full]').hidden = !document.documentElement.requestFullscreen; voice();
  }
  function card() {
    const s = P.stops[at]; $('.v-card h2').textContent = s.n[en]; $('.v-card p').textContent = s.t[en]; $('.v-card p').scrollTop = 0; $('[data-a=prev]').hidden = at === 0; $('[data-a=next]').hidden = at === P.stops.length - 1;
    box.querySelectorAll('.v-thread button').forEach((b, i) => { b.classList.toggle('seen', seen.has(i)); if (i === at) { b.setAttribute('aria-current', 'step'); const o = b.parentNode.parentNode; if (o.scrollWidth > o.clientWidth) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm ? 'auto' : 'smooth' }); } else b.removeAttribute('aria-current'); });
    $('#pins').innerHTML = view === 'tour' ? s.pins.map((p, i) => `<div class="v-pin" data-i="${i}"><button data-p="1">${esc(p[1][en])}</button><p hidden>${esc(p[2][en])}</p></div>`).join('') : '';
  }
  let hintT = 0; function hint(k) { const h = $('.v-hint'); h.textContent = t(k); h.hidden = false; clearTimeout(hintT); hintT = setTimeout(() => { h.hidden = true; }, 6500); }

  // ——— الضوء
  let hour = P.hour, sunTo = null, sunN = 0;
  function setHour(h, only) { hour = h; if (K && !only) K.hour(h); $('#vHour').value = h; $('.v-light b').textContent = hourName(h); $('#vHour').setAttribute('aria-valuetext', hourName(h)); }
  const lightTo = h => { if (calm || !K) setHour(h); else sunTo = h; };

  // ——— الكاميرا: زاويتان وموضع
  let view = 'tour', at = Math.max(0, P.stops.findIndex(s => s.id === location.hash.slice(1))), fly = null, still = 0, off = { y: 0, p: 0 }, fov = 60, zoom = 60; const seen = new Set();
  const pose = { p: [0, 0, 0], y: 0, t: 0 }, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), ease = k => k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2, turn = (a, b, k) => a + (((b - a) % 6.2832 + 9.4248) % 6.2832 - 3.1416) * k;
  const aim = (p, l) => { const d = [l[0] - p[0], l[1] - p[1], l[2] - p[2]]; return [Math.atan2(d[0], d[2]), Math.atan2(d[1], Math.hypot(d[0], d[2]))]; };
  /** اللقطة عند المحطة: انسياب بطيء بين a وb، ذهاباً وإياباً */
  const shot = (s, k) => { const u = s.b && !calm ? .5 - .5 * Math.cos(k * .18) : 0, p = mix(s.a, s.b || s.a, u), [y, e] = aim(p, s.m ? mix(s.l, s.m, u) : s.l); return { p, y, t: e }; };
  const orb = { az: P.air.az, el: P.air.el, r: P.air.r, v: calm ? 0 : .035 };
  const above = () => { const c = P.air.c, r = orb.r, p = [c[0] + Math.sin(orb.az) * Math.cos(orb.el) * r, c[1] + Math.sin(orb.el) * r, c[2] + Math.cos(orb.az) * Math.cos(orb.el) * r], [y, e] = aim(p, c); return { p, y, t: e }; };
  function begin(to) { const d = Math.hypot(...to.p.map((v, i) => v - pose.p[i])); fly = { from: { p: pose.p.slice(), y: pose.y, t: pose.t }, k: 0, T: calm ? .01 : Math.max(1.8, Math.min(7, 1.6 + d / 34)), up: Math.min(46, d * .2) }; off = { y: 0, p: 0 }; zoom = 60; still = 0; }
  function go(i, quick) {
    at = Math.max(0, Math.min(P.stops.length - 1, i)); seen.add(at); const s = P.stops[at]; if (view !== 'tour') { view = 'tour'; leave(); } modes(); card(); hush(); history.replaceState(null, '', '#' + s.id); if (!K) return;
    K.player.mode = 'first'; K.player.put(s.w[0], s.w[1], s.w[2]); if (quick) { Object.assign(pose, shot(s, 0)); fly = null; still = 0; K.crowd.gather(); } else begin(shot(s, 0)); if (s.hour && !dayPick) lightTo(s.hour); if (told) speak();
  }
  let dayPick = false;
  addEventListener('resize', () => box && foot());
  const foot = () => { const f = $('.v-foot'); if (f) box.style.setProperty('--foot', f.offsetHeight + 'px'); };
  const modes = () => { foot(); box.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === view))); $('.v-card').hidden = view !== 'tour' || (innerWidth < 900 && !$('.v-ask').hidden); box.classList.toggle('thumb', touch && view === 'walk'); };
  function leave() { K.player.enabled = false; K.player.still(); if (document.pointerLockElement) document.exitPointerLock(); }
  function mode(m) {
    if (m === 'tour') return go(at); if (view === 'walk') leave(); view = m; modes(); card(); hush(); const s = P.stops[at];
    if (m === 'walk') { fly = null; K.player.mode = 'first'; K.player.put(s.w[0], s.w[1], s.w[2]); K.player.enabled = true; K.cam.fov = 60; K.cam.updateProjectionMatrix(); fov = 60; K.crowd.gather(); hint('walkHint'); } else { orb.az = P.air.az; begin(above()); hint('airHint'); }
  }
  function cam(dt, c) {
    if (sunTo !== null && K) { const d = sunTo - hour; if (Math.abs(d) < .03) { setHour(sunTo); sunTo = null; } else if (++sunN % 3 === 0) setHour(hour + Math.sign(d) * Math.min(Math.abs(d), Math.max(.03, Math.abs(d) * .07))); }
    if (view === 'walk') { pose.p = c.position.toArray(); pose.y = K ? K.player.yaw : 0; pose.t = K ? K.player.pitch : 0; return false; }
    if (view === 'air' && !fly) orb.az += orb.v * dt; else if (!fly) still += dt; const to = view === 'air' ? above() : shot(P.stops[at], still);
    if (fly) { fly.k = Math.min(1, fly.k + dt / fly.T); const k = ease(fly.k), f = fly.from; pose.p = mix(f.p, to.p, k); pose.p[1] += Math.sin(k * Math.PI) * fly.up; if (K) pose.p[1] = Math.max(pose.p[1], K.w.h(pose.p[0], pose.p[2]) + 1.4); pose.y = turn(f.y, to.y, k); pose.t = f.t + (to.t - f.t) * k - Math.sin(k * Math.PI) * Math.min(.16, fly.up * .006); if (fly.k >= 1) fly = null; } else Object.assign(pose, to);
    const y = pose.y + off.y, e = Math.max(-1.4, Math.min(1.4, pose.t + off.p)); c.position.set(...pose.p); c.lookAt(pose.p[0] + Math.sin(y) * Math.cos(e), pose.p[1] + Math.sin(e), pose.p[2] + Math.cos(y) * Math.cos(e));
    const wide = innerWidth < innerHeight ? 1.18 : 1; fov += (zoom * wide - fov) * Math.min(1, dt * 6); if (Math.abs(c.fov - fov) > .02) { c.fov = fov; c.updateProjectionMatrix(); } c.updateMatrixWorld(); pins(c); return true;
  }
  let V3 = null; function pins(c) { const L = $('#pins').children; if (!L.length || !K) return; V3 = V3 || new K.THREE.Vector3(); for (const e of L) { const p = P.stops[at].pins[+e.dataset.i][0]; V3.set(...p).project(c); const x = (V3.x + 1) / 2 * innerWidth, y = (1 - V3.y) / 2 * innerHeight, ok = !fly && V3.z < 1 && x > 40 && x < innerWidth - 40 && y > 90 && y < innerHeight - 110; e.style.visibility = ok ? '' : 'hidden'; if (ok) e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; } }
  function hands() {
    const v = document.getElementById('view'), D = new Map(); let pinch = 0;
    v.addEventListener('pointerdown', e => { if (view === 'walk') return; D.set(e.pointerId, [e.clientX, e.clientY]); v.setPointerCapture(e.pointerId); pinch = 0; });
    v.addEventListener('pointermove', e => { const o = D.get(e.pointerId); if (!o || view === 'walk') return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; D.set(e.pointerId, [e.clientX, e.clientY]); if (D.size === 2) { const [a, b] = [...D.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) near(pinch / d); pinch = d; return; } if (view === 'air') { orb.v = 0; orb.az -= dx * .005; orb.el = Math.max(.12, Math.min(1.35, orb.el + dy * .004)); } else { const k = .0024 * fov / 60; off.y = Math.max(-2.6, Math.min(2.6, off.y + dx * k)); off.p = Math.max(-1.1, Math.min(1.1, off.p + dy * k)); } });
    for (const n of ['pointerup', 'pointercancel']) v.addEventListener(n, e => { D.delete(e.pointerId); pinch = 0; }); v.addEventListener('wheel', e => { if (view === 'walk') return; e.preventDefault(); near(1 + Math.sign(e.deltaY) * .08); }, { passive: false });
    const near = k => { if (view === 'air') orb.r = Math.max(P.air.r * .3, Math.min(P.air.r * 1.9, orb.r * k)); else zoom = Math.max(24, Math.min(72, zoom * k)); };
    // مفاتيح اللعبة الأخرى (الهاتف والسيارة والطيران) لا مكان لها هنا
    addEventListener('keydown', e => { if (!open || e.target.matches?.('input')) { e.stopImmediatePropagation(); return; } const move = /^(Key[WASD]|Arrow|Shift|Space)/.test(e.code); if (view === 'walk' && move) return; e.stopImmediatePropagation(); if (e.code === 'ArrowLeft') go(at + (en ? -1 : 1)); if (e.code === 'ArrowRight') go(at + (en ? 1 : -1)); if (e.code === 'Escape' && !$('.v-ask').hidden) ACT.ask(); if (e.code === 'KeyH') box.classList.toggle('quiet'); }, true);
  }

  // ——— القراءة بصوت الجهاز
  let told = false; const voiceOf = () => window.speechSynthesis ? speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith(en ? 'en' : 'ar')) : null; const voice = () => { $('[data-a=read]').hidden = !voiceOf(); $('[data-a=read]').textContent = t(told ? 'stop' : 'read'); };
  function speak(x) { if (!voiceOf()) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(x || P.stops[at].t[en]); u.voice = voiceOf(); u.lang = u.voice.lang; u.rate = .95; speechSynthesis.speak(u); } const hush = () => { if (window.speechSynthesis) speechSynthesis.cancel(); };

  // ——— المرشد: يفهم المكان والوقت هنا على الجهاز، وما سوى ذلك يجيب عنه الذكاء الاصطناعي في الخادم
  const norm = s => ' ' + s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^\u0621-\u064Aa-z0-9 ]/g, ' ').replace(/ +/g, ' ').trim() + ' ';
  const has = (s, w) => new RegExp(` (?:[وبفكل]|ال|وال|بال|لل|فال|كال)?${w} `).test(s);
  function sense(x) {
    const s = norm(x), n = s.trim().split(' ').length; let i = -1, best = 0; P.stops.forEach((p, j) => { let c = norm(p.n[0]).trim() === s.trim() || norm(p.n[1]).trim() === s.trim() ? 9 : 0; for (const w of p.k.split(' ')) if (has(s, w)) c++; if (s.includes(norm(p.n[0]).trim().replace(/^ال/, '')) || s.includes(norm(p.n[1]).trim().replace(/^the /, ''))) c += 3; if (c > best) { best = c; i = j; } }); if (has(s, 'التاليه') || has(s, 'next')) i = at + 1; if (has(s, 'السابقه') || has(s, 'previous')) i = at - 1; if (i >= P.stops.length || i < 0) i = -1;
    const h = HOURS.find(v => v[3].split(' ').some(w => has(s, w))), move = /خذني|خدني|اذهب|انتقل|وديني|روح|اعرض|ارني|فرجيني|اصعد|انزل|take|go |show|bring/.test(s), quest = /[؟?]|لماذا|كيف|متي|من بني|ما هو|ما هي|احك|اشرح|قصه|هل |كم |why|how|when|who|what|tell/.test(s + (/[؟?]/.test(x) ? '?' : ''));
    return { i, h: h && (move || !quest || n < 4) ? h : null, walk: /امشي|تجول|اتمشي| walk /.test(s), air: /طاير|من فوق|من الاعلي|من السماء| above | aerial /.test(s), see: /ماذا اري|شو هذا|ما هذا|what am i|what is this/.test(s), move, quest };
  }
  const log = (x, c) => { const p = document.createElement('p'); p.textContent = x; if (c) p.className = c; const l = $('.v-log'); l.append(p); l.scrollTop = 1e6; return p; }, talk = [];
  async function post(b, ms) { const c = new AbortController(), k = setTimeout(() => c.abort(), ms || 45000); try { return await (await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b), signal: c.signal })).json(); } catch (e) { return { ok: false, off: true }; } finally { clearTimeout(k); } }
  async function ask(x) {
    if ($('.v-ask').hidden) ACT.ask(); log(x, 'me'); const s = sense(x), done = []; if (s.see && s.i < 0) return ACT.see();
    if (s.h) { dayPick = true; lightTo(s.h[0]); done.push(`${t('litto')} ${s.h[1 + en]}.`); } if (s.i >= 0 && (s.move || !s.quest)) { go(s.i); done.push(`${t('went')} ${P.stops[s.i].n[en]}.`); } else if (s.walk) { mode('walk'); done.push(t('walkHint')); } else if (s.air) { mode('air'); done.push(t('airHint')); }
    if (done.length && !s.quest) { log(done.join(' ') + (s.i >= 0 ? '\n' + P.stops[s.i].t[en] : '')); return; }
    const w = log(t('wait')); talk.push({ role: 'user', content: x.slice(0, 300) }); let r = guideNew ? await post({ action: 'guide_scene', place: P.id, stop: P.stops[at].id, hour: +hour.toFixed(1), lang: en ? 'en' : 'ar', messages: talk.slice(-8) }) : { ok: false };
    if (!r.ok && !r.off) { guideNew = false; r = await post({ action: 'guide_chat', messages: [...talk.slice(-7, -1), { role: 'user', content: `أنا الآن داخل مشهد ثلاثي الأبعاد في «${P.n[0]}»، وأقف عند «${P.stops[at].n[0]}». أجب بثلاث جمل على الأكثر${en ? ' وباللغة الإنجليزية' : ''}: ${x.slice(0, 300)}` }] }); }
    if (!r.ok) { w.textContent = done.join(' ') || t('net'); w.className = done.length ? '' : 'err'; talk.pop(); return; }
    w.textContent = r.reply; talk.push({ role: 'assistant', content: String(r.reply).slice(0, 1000) }); $('.v-log').scrollTop = 1e6; if (told) speak(r.reply); const i = P.stops.findIndex(v => v.id === r.go); if (i >= 0 && i !== at) go(i); if (typeof r.hour === 'number' && r.hour >= 5 && r.hour <= 22) { dayPick = true; lightTo(r.hour); } if (r.view === 'walk' || r.view === 'air') mode(r.view);
  }
  let guideNew = true;
  function picture() { const v = document.getElementById('view'), c = document.createElement('canvas'), k = Math.min(1, 1024 / v.width); K.frame(performance.now()); c.width = v.width * k; c.height = v.height * k; c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); return c; }
  const ACT = {
    next: () => go(at + 1), prev: () => go(at - 1), read: () => { told = !told; if (told) speak(); else hush(); voice(); }, lang: () => { en = 1 - en; try { localStorage.setItem('visit.lang', en ? 'en' : 'ar'); } catch (e) { /* نافذة خاصة */ } told = false; hush(); words(); modes(); },
    sound: () => { const s = K.sound; s.mute(s.on); $('[data-a=sound]').setAttribute('aria-pressed', String(s.on)); }, full: () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); },
    ask: () => { const a = $('.v-ask'); a.hidden = !a.hidden; $('.v-tools [data-a=ask]').setAttribute('aria-pressed', String(!a.hidden)); if (!a.hidden) { if (document.pointerLockElement) document.exitPointerLock(); if (!touch) $('.v-ask input').focus(); } modes(); },
    see: async () => { log(t('see'), 'me'); const w = log(t('wait')), r = await post({ action: 'guide_identify', image: picture().toDataURL('image/jpeg', .82) }, 60000), s = P.stops[at]; g = r.result || {}; w.textContent = r.ok && g.story && !en ? `${g.name}\n${g.story}${g.look_for && g.look_for.length ? '\nلاحظ: ' + g.look_for.join('، ') : ''}` : `${s.n[en]}\n${s.t[en]}`; $('.v-log').scrollTop = 1e6; },
    mic: b => { const R = window.SpeechRecognition || window.webkitSpeechRecognition, r = new R(); r.lang = en ? 'en-US' : 'ar-JO'; b.classList.add('on'); r.onresult = e => ask(e.results[0][0].transcript); r.onend = r.onerror = () => b.classList.remove('on'); r.start(); },
  };

  // ——— الدخول
  function enter() {
    if (open) return; open = true; shell(); document.body.classList.add('in-visit'); $('.v-load').style.backgroundImage = `url(/img/visit/${P.id}.webp)`; const say = $('.v-load p'); say.textContent = t('loading'); setHour(hour, true);
    window.VISIT = { region: P.region, hour, quality: q.get('q') || (touch ? (Math.min(screen.width, screen.height) < 500 ? 'low' : 'medium') : undefined), cam, step: k => { $('.v-load i').style.setProperty('--k', Math.round(k * 92) + '%'); if (k > .8) say.textContent = t('build'); },
      failed: () => { say.innerHTML = `${t('fail')} <a href="${location.pathname}">${t('back')}</a>`; },
      ready: k => { K = k; if (q.has('mute')) K.sound.mute(true); K.start(); K.player.enabled = false; if (q.has('mute')) $('[data-a=sound]').setAttribute('aria-pressed', 'false'); go(at, true); document.title = P.n[en]; hands(); const t0 = performance.now(), wait = () => { if (!K.city.settled && performance.now() - t0 < 25000) return setTimeout(wait, 150); $('.v-load i').style.setProperty('--k', '100%'); $('.v-load').classList.add('gone'); hint('lookHint'); still = 0; window.__V = { K, go, mode, ask, sense, lightTo, pose, orb, P, picture }; }; setTimeout(wait, 700); } };
    const s = document.createElement('script'); s.type = 'module'; s.src = '/visit/game.js' + (P.v ? '?v=' + P.v : ''); s.onerror = window.VISIT.failed; document.head.append(s);
  }
  document.querySelectorAll('[data-enter]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); const i = P.stops.findIndex(s => s.id === b.dataset.enter); if (i >= 0) at = i; enter(); }));
  if (q.has('enter')) enter();
})();
