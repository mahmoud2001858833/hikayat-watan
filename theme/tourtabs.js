/* جناح السياحة بأقسام: بداية (الترحيب + «شو بتحب أساعدك فيه؟») وأربعة أقسام، كل قسم بيفتح لحاله.
   الروابط القديمة (#twPlan، #atlas، #twWell، #guide…) بتفتح القسم اللي فيه العنصر وبتنزل عليه. */
(function () {
  'use strict';
  const wing = document.getElementById('tourWing'); if (!wing) return;
  const $ = id => document.getElementById(id);
  const SECS = [
    { id: 'tour-plan', t: 'خطّط رحلتك', k: 'القسم الأول', d: 'اختر من المسافر وكم يوماً وماذا تحب، أو ابدأ من رحلة جاهزة.', parts: ['twPlan', 'twReady'] },
    { id: 'tour-sites', t: 'المواقع', k: 'القسم الثاني', d: 'أطلس مواقع الأردن من الشمال إلى الجنوب، مع الصور والحكاية والطريق.', parts: ['atlas'], own: 1 },
    { id: 'tour-well', t: 'الاستشفاء', k: 'القسم الثالث', d: 'البحر الميت والينابيع الحارة، ولماذا يخرج الماء ساخناً.', parts: ['twWell'], own: 1 },
    { id: 'tour-tools', t: 'الخريطة والأدوات', k: 'القسم الرابع', d: 'خريطة من مكانك، مخطط متقدّم، وصوّر معلماً لتعرف حكايته.', parts: ['guide'] },
  ];
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const BY = {};
  SECS.forEach((s, i) => {
    const sec = el('section', 'tsec'); sec.id = s.id; sec.setAttribute('aria-label', s.t);
    if (!s.own) { // الأطلس والاستشفاء إلهم ترويسة خاصة فيهم
      const head = el('header', 'ts-top wrap');
      head.append(el('p', 'ld-k', s.k), el('h2', null, s.t), el('p', 'ts-d', s.d));
      sec.append(head);
    }
    s.parts.forEach(p => { const n = $(p); if (n) sec.append(n); });
    const nx = SECS[i + 1];
    if (nx) {
      const a = el('a', 'ts-next wrap'); a.href = '#' + nx.id;
      const tx = el('span'); tx.append(el('small', null, 'القسم التالي'), el('b', null, nx.t));
      a.append(tx, el('i', null, '←'));
      sec.append(a);
    } else {
      const a = el('a', 'ts-next wrap'); a.href = '#tour';
      const tx = el('span'); tx.append(el('small', null, 'انتهت الجولة؟'), el('b', null, 'ارجع إلى البداية'));
      a.append(tx, el('i', null, '←'));
      sec.append(a);
    }
    wing.append(sec);
    BY[s.id] = sec;
  });

  /* شريط الأقسام الثابت */
  const nav = el('nav', 'hallnav tournav'); nav.setAttribute('aria-label', 'أقسام السياحة');
  const inn = el('div', 'hn-in wrap');
  const home = el('a', null, 'البداية'); home.href = '#tour'; home.dataset.s = '';
  inn.append(home);
  SECS.forEach(s => { const a = el('a', null, s.t); a.href = '#' + s.id; a.dataset.s = s.id; inn.append(a); });
  nav.append(inn);
  wing.prepend(nav);

  /* البداية: «شو بتحب أساعدك فيه؟» بيصير مدخل الأقسام */
  const opt = (href, sel) => { const a = wing.querySelector(sel); if (a) a.setAttribute('href', href); };
  opt('#tour-plan', '#tourStart a.tw-opt[href="#twPlan"]');
  opt('#tour-sites', '#tourStart a.tw-opt[href="#atlas"]');
  opt('#tour-well', '#tourStart a.tw-opt[href="#twWell"]');
  const start = wing.querySelector('.wh-acts a[href="#tourStart"]');
  if (start) start.setAttribute('href', '#tour-plan'), start.textContent = 'خطّط رحلتك';

  function secOf(hash) {
    const id = decodeURIComponent((hash || '').replace(/^#/, ''));
    if (BY[id]) return id;
    if (/^(atlas|at)-/.test(id)) return 'tour-sites';
    if (/^guide-/.test(id)) return 'tour-tools';
    const n = id && document.getElementById(id);
    const s = n && n.closest && n.closest('.tsec');
    return s ? s.id : '';
  }
  let cur = null;
  function apply() {
    if (document.documentElement.getAttribute('data-wing') !== 'tour') return;
    const s = secOf(location.hash);
    if (s === cur) return;
    cur = s;
    wing.dataset.sec = s;
    SECS.forEach(x => BY[x.id].classList.toggle('on', x.id === s));
    inn.querySelectorAll('a').forEach(a => a.setAttribute('aria-current', a.dataset.s === s ? 'page' : 'false'));
    const id = decodeURIComponent(location.hash.replace(/^#/, ''));
    if (!s || BY[id]) requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(0, 0)));
    const act = inn.querySelector('[aria-current="page"]'); if (act) act.scrollIntoView({ block: 'nearest', inline: 'center' });
    requestAnimationFrame(() => dispatchEvent(new Event('resize'))); // الخريطة والأطلس بيعيدوا قياس حالهم
  }
  addEventListener('hashchange', apply);
  addEventListener('wing:change', () => { cur = null; apply(); });
  apply();
})();
