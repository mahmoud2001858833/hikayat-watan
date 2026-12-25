/* «حمّام في قلب الصحراء»: جولة تفاعلية داخل حمّام قصير عمرة الأموي، غرفة غرفة، والحرارة بتزيد مع كل خطوة. */
(function () {
  'use strict';
  const svg = document.getElementById('hmSvg'); if (!svg) return;
  const $ = id => document.getElementById(id);
  const RED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ROOMS = [
    { p: 'البئر', k: 'خارج الحمّام', t: 'البئر والساقية', temp: 8, tl: 'منعش', steam: 0,
      d: 'الحمّام في قلب الصحراء، فمن أين يأتي الماء؟ من بئر عميقة إلى جانبه. كانت دابة تدير الساقية، فيصعد الماء ويجري في قناة إلى خزّان يغذّي الحمّام.',
      h: 'اضغط على الساقية لتديرها، وانظر إلى أين يذهب الماء.' },
    { p: 'الاستقبال', k: 'الغرفة الأولى', t: 'قاعة الاستقبال', temp: 18, tl: 'معتدل', steam: 0,
      d: 'قاعة بثلاثة أقبية، جدرانها وسقوفها مغطاة برسوم جدارية: صيد وبناء وحياة يومية. رسومها من أهم الرسوم الباقية من العصر الأموي، وصار الموقع تراثاً عالمياً سنة 1985.',
      h: 'اضغط على النقاط المضيئة على الجدران.' },
    { p: 'تبديل الملابس', k: 'الغرفة الثانية', t: 'غرفة تبديل الملابس', temp: 30, tl: 'بارد', steam: .1,
      d: 'أول غرف الحمّام. هنا يخلع المستحم ثيابه ويستريح على المصاطب. وعلى سقفها رسوم مرحة لحيوانات، منها دبّ يعزف على آلة وترية.',
      h: 'اضغط على السقف لترى الرسم.' },
    { p: 'الدافئة', k: 'الغرفة الثالثة', t: 'الغرفة الدافئة', temp: 62, tl: 'دافئ', steam: .45,
      d: 'أرضيتها مرفوعة على أعمدة صغيرة، والهواء الساخن يمر من تحتها وفي قنوات داخل الجدران. هذا نظام تدفئة من تحت الأرض اسمه «الهايبوكوست»، ورثه الأمويون عن الرومان.',
      h: 'اضغط «اكشف الأرضية» وانظر ماذا تحت قدميك.' },
    { p: 'الساخنة', k: 'الغرفة الرابعة', t: 'الغرفة الساخنة', temp: 96, tl: 'حار', steam: .9,
      d: 'أسخن الغرف، بجانب الموقد مباشرة. فوقها قبّة رُسمت عليها السماء بأبراجها ونجومها، وهي من أقدم رسوم قبة السماء الباقية في العالم.',
      h: 'اسحب القبة بإصبعك أو بالفأرة لتدور السماء.' },
    { p: 'الموقد', k: 'خلف الحمّام', t: 'الموقد: قلب الحرارة', temp: 100, tl: 'نار', steam: .5,
      d: 'من هنا تبدأ الحرارة كلها. كان خلف الغرفة الساخنة موقد يُحرق فيه الحطب، وفوقه قِدر كبير يسخّن الماء. ويمر الهواء الساخن والدخان تحت أرضيات الغرف وفي قنوات الجدران قبل أن يخرجا من المدخنة.',
      h: 'اضغط «زِد الحطب» ثلاث مرات، وانظر كيف يسخن الماء.' },
  ];
  const ZOD = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'السنبلة', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];
  const defs = '<defs>' +
    '<linearGradient id="hmSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2d6a8"/><stop offset="1" stop-color="#e9b98a"/></linearGradient>' +
    '<radialGradient id="hmDoor" cx=".5" cy=".7" r=".7"><stop offset="0" stop-color="#ffdca6"/><stop offset=".6" stop-color="#b86a3e"/><stop offset="1" stop-color="#3a1d12"/></radialGradient>' +
    '<radialGradient id="hmFire" cx=".5" cy="1" r=".8"><stop offset="0" stop-color="#ff8a3a" stop-opacity=".9"/><stop offset="1" stop-color="#ff8a3a" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="hmDome" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2a3a5e"/><stop offset="1" stop-color="#121a2e"/></radialGradient>' +
    '<clipPath id="hmDomeC"><circle cx="500" cy="200" r="150"/></clipPath>' +
    '</defs>';
  /* غرفة داخلية بقبو */
  function room(c, inner) {
    return `<g class="hm-room">
      <path d="M0 0H1000L840 200Q500 40 160 200Z" fill="${c.ceil}"/>
      <path d="M0 0L160 200V470L0 600Z" fill="${c.side}"/><path d="M1000 0L840 200V470L1000 600Z" fill="${c.side}"/>
      <path d="M160 470V200Q500 40 840 200V470Z" fill="${c.wall}"/>
      <path class="hm-floor" d="M0 600L160 470H840L1000 600Z" fill="${c.floor}"/>
      <g class="hm-tiles" stroke="rgba(0,0,0,.12)">${[1, 2, 3].map(i => `<path d="M${160 - i * 53} ${470 + i * 43}H${840 + i * 53}"/>`).join('')}${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${260 + i * 80} 470L${120 + i * 127} 600"/>`).join('')}</g>
      ${inner}
      <path d="M445 470V360Q500 310 555 360V470Z" fill="url(#hmDoor)" class="hm-door"/>
    </g>`;
  }
  const hot = (x, y, key, t) => `<g class="hm-hot" data-k="${key}" tabindex="0" role="button" aria-label="${t}" transform="translate(${x} ${y})"><circle r="22" class="hm-ring"/><circle r="9"/></g>`;
  const fig = (x, y, s, c) => `<g fill="${c}" transform="translate(${x} ${y}) scale(${s})"><circle cy="-34" r="8"/><path d="M-9 -24Q0 -28 9 -24L12 10H-12Z"/><path d="M-6 10L-8 34M6 10L8 34" stroke="${c}" stroke-width="5"/></g>`;
  const beast = (x, y, s, c) => `<g fill="${c}" transform="translate(${x} ${y}) scale(${s})"><ellipse rx="26" ry="11"/><circle cx="26" cy="-10" r="7"/><path d="M-18 6L-22 26M-8 8L-10 26M10 8L12 26M18 6L22 26" stroke="${c}" stroke-width="4"/><path d="M30 -16L36 -26" stroke="${c}" stroke-width="3"/></g>`;
  const SCENES = [
    /* 0 البئر */
    () => `<g class="hm-room">
      <rect width="1000" height="600" fill="url(#hmSky)"/><circle cx="820" cy="110" r="46" fill="#fff4d8" opacity=".9"/>
      <path d="M0 430Q300 400 600 420T1000 410V600H0Z" fill="#d7a979"/><path d="M0 470Q400 450 1000 470V600H0Z" fill="#c8956a"/>
      <g fill="#c99c74" stroke="#9c7050" stroke-width="2"><path d="M560 430V300Q616 248 672 300Q728 248 784 300V430Z"/><path d="M784 430V320H920V430Z"/><path d="M800 320Q830 280 860 320"/><path d="M860 320Q890 280 920 320"/></g>
      <rect x="760" y="250" width="60" height="50" fill="#b98d66" stroke="#9c7050" stroke-width="2"/>
      <g class="hm-wheel" tabindex="0" role="button" aria-label="أدر الساقية"><g class="hm-spin"><circle cx="230" cy="330" r="74" fill="none" stroke="#7a4e30" stroke-width="7"/>${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M230 330L${(230 + 74 * Math.cos(a)).toFixed(1)} ${(330 + 74 * Math.sin(a)).toFixed(1)}" stroke="#7a4e30" stroke-width="4"/><rect x="${(222 + 74 * Math.cos(a)).toFixed(1)}" y="${(322 + 74 * Math.sin(a)).toFixed(1)}" width="16" height="14" rx="3" fill="#a5694a"/>`; }).join('')}<circle cx="230" cy="330" r="10" fill="#5a3520"/></g></g>
      <path d="M150 420H310V450H150Z" fill="#8f6446"/><ellipse cx="230" cy="420" rx="80" ry="14" fill="#5d3a26"/>
      <path class="hm-water" d="M300 440C380 446 460 440 560 436"/>
      <path class="hm-water up" d="M560 436C600 380 700 300 790 300"/>
    </g>`,
    /* 1 قاعة الاستقبال */
    () => room({ ceil: '#8b5e43', side: '#a87656', wall: '#d2a47c', floor: '#b4825f' },
      `<g opacity=".95"><rect x="190" y="230" width="210" height="160" rx="6" fill="#c99467"/><rect x="600" y="230" width="210" height="160" rx="6" fill="#c99467"/>
      ${beast(260, 330, 1.3, '#6f4a32')}${beast(340, 300, 1, '#7f5a3e')}${fig(220, 345, 1, '#4b6a68')}
      ${fig(640, 340, 1, '#3f5c6b')}${fig(690, 340, 1, '#6b3f3a')}${fig(740, 340, 1, '#5c6b3f')}${fig(790, 340, .9, '#6b5a3f')}
      <path d="M330 150Q500 90 670 150" stroke="#7e5236" stroke-width="3" fill="none"/>${fig(450, 170, .8, '#5b4030')}${fig(520, 160, .8, '#5b4030')}${fig(585, 172, .8, '#5b4030')}</g>
      ${hot(300, 270, 'hunt', 'مشهد الصيد')}${hot(520, 132, 'build', 'مشهد البنّائين')}${hot(710, 270, 'kings', 'لوحة الملوك')}${hot(500, 330, 'throne', 'الأمير على العرش')}`),
    /* 2 تبديل الملابس */
    () => room({ ceil: '#7e5a46', side: '#9d7a62', wall: '#cdb294', floor: '#a88a70' },
      `<path d="M160 430L40 520V560L160 460Z" fill="#8b6b55"/><path d="M840 430L960 520V560L840 460Z" fill="#8b6b55"/>
      ${[230, 330, 670, 770].map(x => `<path d="M${x - 35} 420V320Q${x} 280 ${x + 35} 320V420Z" fill="#a68a6e"/>`).join('')}
      <g class="hm-bear"><circle cx="500" cy="120" r="44" fill="#e8d6bb" stroke="#a47e5c" stroke-width="3"/><circle cx="488" cy="112" r="13" fill="#6b4a33"/><circle cx="479" cy="101" r="5" fill="#6b4a33"/><circle cx="497" cy="101" r="5" fill="#6b4a33"/><ellipse cx="492" cy="136" rx="14" ry="12" fill="#6b4a33"/><ellipse cx="516" cy="134" rx="11" ry="7" fill="#b06a3a"/><path d="M523 132L538 120" stroke="#6b4a33" stroke-width="3"/></g>
      ${hot(500, 120, 'bear', 'رسمة الدبّ على السقف')}`),
    /* 3 الدافئة */
    () => room({ ceil: '#7a4e3a', side: '#986048', wall: '#c98d68', floor: '#b07656' },
      `<g class="hm-under">${Array.from({ length: 4 }, (_, r) => Array.from({ length: 9 }, (_, i) => { const y = 488 + r * 28, w = 6 + r * 2, x0 = 160 - r * 36, span = 680 + r * 72; const x = x0 + (i + .5) * span / 9; return `<rect x="${(x - w / 2).toFixed(1)}" y="${y}" width="${w}" height="${14 + r * 4}" fill="#6b3b26"/>`; }).join('')).join('')}
      <path class="hm-air" d="M120 560C300 540 420 575 560 552S820 545 900 560"/><path class="hm-air" d="M160 520C320 505 460 530 600 512S800 510 860 520"/></g>
      ${[250, 750].map(x => `<rect class="hm-flue" x="${x}" y="230" width="14" height="240" rx="7"/>`).join('')}
      <g class="hm-reveal" tabindex="0" role="button" aria-label="اكشف الأرضية"><rect x="400" y="545" width="200" height="40" rx="20"/><text x="500" y="571">اكشف الأرضية</text></g>`),
    /* 4 الساخنة */
    () => room({ ceil: '#6b3d2c', side: '#8a4f38', wall: '#b9785a', floor: '#9d6248' },
      `<ellipse cx="500" cy="600" rx="520" ry="150" fill="url(#hmFire)" class="hm-fire"/>
      <circle cx="500" cy="200" r="158" fill="#d9b48a"/>
      <g class="hm-dome" tabindex="0" role="button" aria-label="قبة السماء، اسحبها لتدويرها"><circle cx="500" cy="200" r="150" fill="url(#hmDome)"/>
      <g clip-path="url(#hmDomeC)"><g class="hm-sky">
        ${Array.from({ length: 70 }, (_, i) => { const a = i * 2.39996, r = 12 + Math.sqrt(i / 70) * 132; return `<circle cx="${(500 + r * Math.cos(a)).toFixed(1)}" cy="${(200 + r * Math.sin(a)).toFixed(1)}" r="${i % 7 ? 1.4 : 2.6}" fill="#fbe9c4"/>`; }).join('')}
        <path d="M440 150L470 130L505 140L530 120M560 230L590 250L620 240M420 250L450 270L480 262L470 290" stroke="#e6c98f" stroke-width="1.2" fill="none" opacity=".8"/>
        <circle cx="500" cy="200" r="118" fill="none" stroke="#e6c98f" stroke-width="1" opacity=".55"/><circle cx="500" cy="200" r="92" fill="none" stroke="#e6c98f" stroke-width=".8" opacity=".35"/>
        ${ZOD.map((z, i) => { const a = (i / 12) * Math.PI * 2 - Math.PI / 2, x = 500 + 133 * Math.cos(a), y = 200 + 133 * Math.sin(a); return `<path d="M500 200L${(500 + 150 * Math.cos(a + Math.PI / 12)).toFixed(1)} ${(200 + 150 * Math.sin(a + Math.PI / 12)).toFixed(1)}" stroke="#e6c98f" stroke-width=".6" opacity=".35"/><text x="${x.toFixed(1)}" y="${y.toFixed(1)}" transform="rotate(${(a * 180 / Math.PI + 90).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})">${z}</text>`; }).join('')}
      </g></g></g>`),
    /* 5 الموقد */
    () => `<g class="hm-room">
      <rect width="1000" height="600" fill="#2b1a14"/><rect width="1000" height="600" fill="url(#hmSky)" opacity=".18"/>
      <path d="M0 0H1000V470H0Z" fill="#7d5640"/>
      <g stroke="rgba(0,0,0,.18)" stroke-width="2">${Array.from({ length: 9 }, (_, r) => `<path d="M0 ${40 + r * 50}H1000"/>` + Array.from({ length: 11 }, (_, i) => `<path d="M${(i * 100 + (r % 2) * 50)} ${40 + r * 50 - 50}V${40 + r * 50}"/>`).join('')).join('')}</g>
      <rect x="770" y="40" width="70" height="190" fill="#5c3d2c"/><g class="hm-smoke">${[0, 1, 2].map(i => `<circle cx="805" cy="30" r="${16 + i * 6}" fill="rgba(60,50,45,.5)" style="animation-delay:${-i * 1.1}s"/>`).join('')}</g>
      <path d="M0 470H1000V600H0Z" fill="#5a3a28"/>
      <path d="M380 470V330Q500 230 620 330V470Z" fill="#1a0e09" stroke="#3c2418" stroke-width="10"/>
      <ellipse class="hm-flame f1" cx="500" cy="460" rx="70" ry="40" fill="#ff7a2e"/>
      <ellipse class="hm-flame f2" cx="500" cy="440" rx="48" ry="60" fill="#ffb347"/>
      <ellipse class="hm-flame f3" cx="500" cy="430" rx="26" ry="70" fill="#ffe08a"/>
      <g fill="#6b4226" stroke="#3a2214" stroke-width="2"><rect x="430" y="455" width="140" height="14" rx="7" transform="rotate(-6 500 462)"/><rect x="440" y="458" width="120" height="13" rx="6" transform="rotate(8 500 464)"/></g>
      <g transform="translate(500 205)"><path d="M-90 0Q-95 70 0 80Q95 70 90 0Z" fill="#6f6a66" stroke="#3e3a37" stroke-width="4"/><ellipse rx="90" ry="18" fill="#8b8681" stroke="#3e3a37" stroke-width="4"/><ellipse class="hm-boil" rx="78" ry="13" fill="#7fc3e0"/></g>
      <g class="hm-bubbles">${Array.from({ length: 7 }, (_, i) => `<circle cx="${440 + i * 20}" cy="200" r="${3 + (i % 3)}" fill="#e8f6ff" style="animation-delay:${-i * .3}s"/>`).join('')}</g>
      <path class="hm-air hot" d="M620 420C700 400 760 420 860 380S960 300 1000 300"/>
      <g fill="#8b5a36" stroke="#4a2c18" stroke-width="2">${[0, 1, 2, 3, 4].map(i => `<rect x="${120 + (i % 3) * 18}" y="${440 - Math.floor(i / 3) * 16 - i * 2}" width="150" height="14" rx="7"/>`).join('')}</g>
      <g class="hm-reveal hm-wood" tabindex="0" role="button" aria-label="زِد الحطب"><rect x="400" y="530" width="200" height="40" rx="20"/><text x="500" y="556">زِد الحطب</text></g>
    </g>`,
  ];
  const TIPS = {
    hunt: ['مشهد الصيد', 'رسوم لصيد حُمر الوحش في البادية، تحكي عن حياة الأمراء الأمويين وحبهم للصيد.'],
    build: ['مشهد البنّائين', 'رسوم لعمّال وحِرفيين وهم يبنون: يقطعون الحجر ويحملونه. صورة نادرة للعمل اليومي قبل أكثر من 1200 سنة.'],
    kings: ['لوحة الملوك', 'لوحة مشهورة لملوك من ممالك ذلك الزمن، فوق بعضهم أسماؤهم بالعربية واليونانية: قيصر الروم، ولذريق ملك القوط في الأندلس، وكسرى ملك الفرس، والنجاشي ملك الحبشة. وتبيّن كم كانت الدولة الأموية على صلة بالعالم.'],
    throne: ['الأمير على العرش', 'في صدر القاعة، في القبو الأوسط، رسم لأمير جالس على عرش وحوله حاشيته. وكانت هذه القاعة مكان استقبال الضيوف والجلسات قبل دخول الحمّام.'],
    bear: ['دبّ يعزف', 'من الرسوم المرحة في سقف هذه الغرفة: دبّ يعزف على آلة وترية. لم يكن الحمّام للنظافة وحدها، بل كان مكان راحة وفرح.'],
  };
  const st = $('hmStage'), tip = $('hmTip');
  let cur = -1, ang = 0, timer = null, fire = 0;
  const SECRETS = ['wheel', 'hunt', 'build', 'kings', 'throne', 'bear', 'floor', 'dome', 'fire'];
  const found = new Set();
  function find(k) { if (!SECRETS.includes(k) || found.has(k)) return; found.add(k); const c = $('hmSec'); if (c) { c.textContent = `اكتشفت ${found.size} من ${SECRETS.length} أسرار`; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); } if (found.size === SECRETS.length) { const q = $('hmQuiz'); if (q) q.hidden = false; } }
  function setFire(n) { fire = n; st.dataset.fire = n; $('hmBar').style.width = (40 + n * 20) + '%'; $('hmTempT').textContent = ['خامد', 'دافئ', 'حار', 'يغلي'][n]; const t = svg.querySelector('.hm-scene:not(.out) .hm-wood text'); if (t) t.textContent = n >= 3 ? 'طفّي وابدأ من جديد' : 'زِد الحطب'; if (n === 3) { find('fire'); TIPS.fire = ['المي بتغلي', 'هيك كان الحمّام يشتغل: نار بالموقد، مي سخنة بالقِدر، وهوا حار تحت الأرض. من هون بتبدأ الحرارة اللي حسّيتها بالغرف.']; showTip('fire'); } }
  svg.innerHTML = defs + '<g id="hmLayer"></g>';
  const layer = $('hmLayer');
  const plan = $('hmPlan');
  ROOMS.forEach((r, i) => { const li = document.createElement('li'); const b = document.createElement('button'); b.type = 'button'; b.dataset.i = i; b.append(Object.assign(document.createElement('span'), { textContent: String(i + 1).padStart(2, '0') }), document.createTextNode(r.p)); li.append(b); plan.append(li); });
  function showTip(k) { const t = TIPS[k]; if (!t) return; tip.innerHTML = ''; tip.append(Object.assign(document.createElement('b'), { textContent: t[0] }), document.createTextNode(t[1])); tip.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => tip.classList.remove('on'), 7000); }
  function go(i) {
    if (i < 0 || i >= ROOMS.length || i === cur) return;
    const fwd = i > cur, old = layer.querySelector('.hm-scene:not(.out)');
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'hm-scene in' + (fwd ? '' : ' back')); g.innerHTML = SCENES[i]();
    layer.append(g);
    if (old) { old.classList.add('out'); if (!fwd) old.classList.add('back'); setTimeout(() => old.remove(), RED ? 0 : 900); }
    requestAnimationFrame(() => requestAnimationFrame(() => g.classList.remove('in')));
    cur = i; ang = 0;
    const R = ROOMS[i];
    $('hmK').textContent = R.k; $('hmT').textContent = R.t; $('hmD').textContent = R.d; $('hmF').textContent = R.h; $('hmHint').textContent = R.h;
    $('hmBar').style.width = R.temp + '%'; $('hmTempT').textContent = R.tl;
    if (i === 5) setFire(0); else delete st.dataset.fire;
    const q = $('hmQuiz'); if (q && i === ROOMS.length - 1) q.hidden = false;
    st.style.setProperty('--steam', R.steam); st.dataset.room = i;
    $('hmPrev').disabled = i === 0;
    $('hmNext').textContent = i === ROOMS.length - 1 ? 'ارجع للبئر' : 'ادخل الغرفة التالية';
    plan.querySelectorAll('button').forEach((b, j) => { b.setAttribute('aria-current', j === i ? 'step' : 'false'); b.classList.toggle('done', j < i); });
    tip.classList.remove('on');
  }
  $('hmNext').addEventListener('click', () => go(cur === ROOMS.length - 1 ? 0 : cur + 1));
  $('hmPrev').addEventListener('click', () => go(cur - 1));
  plan.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); });
  $('hm').addEventListener('keydown', e => { if (e.target.closest('input,textarea')) return; if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur + 1); } if (e.key === 'ArrowRight') { e.preventDefault(); go(cur - 1); } if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.hm-hot,.hm-wheel,.hm-reveal')) { e.preventDefault(); e.target.closest('g').dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  svg.addEventListener('click', e => {
    const h = e.target.closest('.hm-hot'); if (h) { showTip(h.dataset.k); find(h.dataset.k); return; }
    if (e.target.closest('.hm-wood')) { setFire(fire >= 3 ? 0 : fire + 1); return; }
    if (e.target.closest('.hm-wheel')) { find('wheel'); st.classList.remove('spin'); void st.offsetWidth; st.classList.add('spin'); clearTimeout(st._s); st._s = setTimeout(() => st.classList.remove('spin'), 5000); return; }
    if (e.target.closest('.hm-reveal')) { st.classList.toggle('cut'); find('floor'); const t = svg.querySelector('.hm-scene:not(.out) .hm-reveal text'); if (t) t.textContent = st.classList.contains('cut') ? 'رجّع الأرضية' : 'اكشف الأرضية'; }
  });
  /* تدوير القبة */
  let drag = null;
  const center = () => { const r = svg.getBoundingClientRect(), k = r.width / 1000; return { x: r.left + 500 * k, y: r.top + 200 * k }; };
  const angleOf = e => { const c = center(); return Math.atan2(e.clientY - c.y, e.clientX - c.x) * 180 / Math.PI; };
  const spinSky = () => { const s = svg.querySelector('.hm-scene:not(.out) .hm-sky'); if (s) s.setAttribute('transform', `rotate(${ang.toFixed(2)} 500 200)`); };
  svg.addEventListener('pointerdown', e => { if (!e.target.closest('.hm-dome')) return; drag = { a: angleOf(e), base: ang }; find('dome'); svg.setPointerCapture(e.pointerId); st.classList.add('dragging'); });
  svg.addEventListener('pointermove', e => { if (!drag) return; ang = drag.base + angleOf(e) - drag.a; spinSky(); });
  svg.addEventListener('pointerup', () => { drag = null; st.classList.remove('dragging'); });
  if (!RED) (function idle() { if (!drag && cur === 4) { ang += .04; spinSky(); } requestAnimationFrame(idle); })();
  /* اختبر حالك */
  const QZ = [
    ['من أين كان يأتي ماء الحمّام في قلب الصحراء؟', ['من بئر عميقة وساقية تديرها دابة', 'من نهر يمر بجانبه', 'من ماء المطر وحده'], 0],
    ['ما اسم نظام التدفئة من تحت الأرض؟', ['الساقية', 'الهايبوكوست', 'القبّة'], 1],
    ['ماذا رُسم على قبّة الغرفة الساخنة؟', ['لوحة الملوك', 'مشهد الصيد', 'السماء والأبراج والنجوم'], 2],
  ];
  const qz = $('hmQuiz');
  if (qz) {
    const box = qz.querySelector('.hm-qs'), res = qz.querySelector('.hm-qres');
    let ok = 0, done = 0;
    const build = () => {
      box.innerHTML = ''; res.textContent = ''; ok = done = 0;
      QZ.forEach(([q, opts, a], qi) => {
        const fs = document.createElement('fieldset');
        fs.append(Object.assign(document.createElement('legend'), { textContent: (qi + 1) + '. ' + q }));
        opts.forEach((o, oi) => {
          const b = document.createElement('button'); b.type = 'button'; b.textContent = o;
          b.addEventListener('click', () => {
            if (fs.dataset.done) return; fs.dataset.done = 1; done++; if (oi === a) ok++;
            const bs = fs.querySelectorAll('button'); b.classList.add(oi === a ? 'ok' : 'no'); bs[a].classList.add('ok'); bs.forEach(x => { x.disabled = true; });
            if (done === QZ.length) res.textContent = ok === QZ.length ? `${ok} من ${QZ.length}: صرت دليلاً في قصير عمرة!` : `${ok} من ${QZ.length}. ارجع إلى الغرف وجرّب مرة ثانية.`;
          });
          fs.append(b);
        });
        box.append(fs);
      });
    };
    build();
    qz.querySelector('.hm-qreset').addEventListener('click', build);
  }
  /* البخار */
  const steam = document.createElement('div'); steam.className = 'hm-steam'; steam.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 14; i++) { const p = document.createElement('i'); p.style.left = (5 + Math.random() * 90) + '%'; p.style.animationDelay = (-Math.random() * 8) + 's'; p.style.animationDuration = (6 + Math.random() * 5) + 's'; p.style.setProperty('--w', (60 + Math.random() * 120) + 'px'); steam.append(p); }
  st.append(steam);
  go(0);
})();
