(function () {
  'use strict';

  const root = document.getElementById('atlas');
  if (!root || !Array.isArray(window.GUIDE_SITES) || !window.ATLAS_GEO) return;

  const G = window.ATLAS_GEO;
  const IMG_MAP = window.GUIDE_IMG || {};
  const scriptEl = document.querySelector('script[src*="atlas.js"]');
  const ROOT = scriptEl ? scriptEl.src.replace(/atlas\/atlas\.js.*$/, '') : '';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const C = window.COUNTRY || {};
  const CA = C.atlas || {};
  const GOV_AR = C.regions || {};

  const LENSES = [
    { key: 'all', label: 'الكل' },
    { key: 'history', label: 'تاريخ' },
    { key: 'nature', label: 'طبيعة' },
    { key: 'adventure', label: 'مغامرة' },
    { key: 'religious', label: 'روحانية' },
    { key: 'family', label: 'عائلية' },
    { key: 'sea', label: 'بحر' },
    { key: 'wellness', label: 'استشفاء' }
  ];

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function formatDuration(min) {
    if (min >= 420) return 'يوم كامل';
    if (min >= 240) return 'نصف يوم';
    if (min < 60) return min + ' دقيقة';
    const h = Math.floor(min / 60);
    const rem = min % 60;
    const hText = h === 1 ? 'ساعة' : h === 2 ? 'ساعتان' : h + ' ساعات';
    if (rem === 0) return hText;
    if (rem === 30) return hText + ' ونصف';
    if (rem === 15) return hText + ' وربع';
    return hText + ' و' + rem + ' دقيقة';
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const rad = Math.PI / 180;
    const dLat = (lat2 - lat1) * rad;
    const dLon = (lon2 - lon1) * rad;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * rad) * Math.cos(lat2 * rad) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function project(lat, lon) {
    return {
      x: (lon - G.minx) * G.k * G.s + 10,
      y: (G.maxy - lat) * G.s + 10
    };
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function svgEl(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const key in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, key)) {
          node.setAttribute(key, String(attrs[key]));
        }
      }
    }
    return node;
  }

  // ترتيب المواقع جغرافياً من الشمال إلى الجنوب
  const sites = window.GUIDE_SITES.slice()
    .sort(function (a, b) {
      return b.lat - a.lat;
    })
    .map(function (site, index) {
      const pt = project(site.lat, site.lon);
      return {
        data: site,
        num: index + 1,
        x: pt.x,
        y: pt.y
      };
    });

  // إعداد القسم وإمكانية الوصول
  if (!root.getAttribute('aria-label')) {
    root.setAttribute('aria-label', CA.kicker || 'الأطلس');
  }
  root.textContent = '';

  // ---------- 1. الترويسة والفلاتر ----------
  const head = el('header', 'at-head');
  head.appendChild(el('p', 'at-kicker', CA.kicker || 'الأطلس'));
  head.appendChild(el('h2', 'at-title', CA.title || ''));
  head.appendChild(
    el('p', 'at-lead', CA.lead || '')
  );

  const controls = el('div', 'at-controls');
  const chipsRow = el('div', 'at-chips');
  chipsRow.setAttribute('role', 'group');
  chipsRow.setAttribute('aria-label', 'تصفية المواقع حسب الاهتمام');

  const chipButtons = new Map();
  LENSES.forEach(function (lens) {
    const btn = el('button', 'tab at-chip', lens.label);
    btn.type = 'button';
    btn.setAttribute('aria-pressed', lens.key === 'all' ? 'true' : 'false');
    btn.addEventListener('click', function () {
      applyLens(lens.key);
    });
    chipButtons.set(lens.key, btn);
    chipsRow.appendChild(btn);
  });

  const geoWrap = el('div', 'at-geo-wrap');
  const geoBtn = el('button', 'btn small ghost at-geo-btn', 'احسب المسافة مني');
  geoBtn.type = 'button';
  const geoMsg = el('span', 'at-geo-msg');
  geoMsg.setAttribute('role', 'status');
  geoMsg.setAttribute('aria-live', 'polite');
  geoWrap.appendChild(geoBtn);
  geoWrap.appendChild(geoMsg);

  controls.appendChild(chipsRow);
  controls.appendChild(geoWrap);
  head.appendChild(controls);
  root.appendChild(head);

  // ---------- 2. الشبكة: البطاقات + الخريطة ----------
  const grid = el('div', 'at-grid');

  // الخريطة اللاصقة
  const mapCol = el('aside', 'at-map-col');
  mapCol.setAttribute('aria-label', 'خريطة المسار في ' + (C.name || 'البلد'));

  const mapBox = el('div', 'at-map-box');
  const mapStage = el('div', 'at-map-stage');

  const svg = svgEl('svg', {
    class: 'at-svg',
    viewBox: '0 0 ' + G.w + ' ' + G.h,
    role: 'group',
    'aria-label': 'خريطة ' + (C.name || 'البلد') + ' ومواقع الأطلس'
  });

  // طبقة المحافظات
  const govLayer = svgEl('g', { class: 'at-govs' });
  const govPaths = new Map();
  Object.keys(G.g).forEach(function (govId) {
    const path = svgEl('path', {
      class: 'at-gov',
      d: G.g[govId].d,
      'data-gov': govId
    });
    govPaths.set(govId, path);
    govLayer.appendChild(path);
  });
  svg.appendChild(govLayer);

  // خط المسار الذهبي
  const routeLine = svgEl('polyline', {
    class: 'at-route',
    points: ''
  });
  svg.appendChild(routeLine);

  // نقاط المواقع
  const dotsLayer = svgEl('g', { class: 'at-dots' });
  const dotLinks = new Map();
  sites.forEach(function (entry) {
    const s = entry.data;
    const link = svgEl('a', {
      class: 'at-dot',
      href: '#at-site-' + s.id,
      'aria-label': s.n
    });
    link.appendChild(
      svgEl('circle', {
        class: 'at-dot-hit',
        cx: entry.x.toFixed(1),
        cy: entry.y.toFixed(1),
        r: 13
      })
    );
    link.appendChild(
      svgEl('circle', {
        class: 'at-dot-pt',
        cx: entry.x.toFixed(1),
        cy: entry.y.toFixed(1),
        r: 6
      })
    );
    link.addEventListener('click', function (ev) {
      ev.preventDefault();
      scrollToSite(s.id);
    });
    dotLinks.set(s.id, link);
    dotsLayer.appendChild(link);
  });
  svg.appendChild(dotsLayer);

  // طبقة النقطة النشطة وتسميتها
  const activeLayer = svgEl('g', { class: 'at-active-layer', 'aria-hidden': 'true' });
  const activeRing = svgEl('circle', { class: 'at-active-ring', cx: 0, cy: 0, r: 14 });
  const activeDot = svgEl('circle', { class: 'at-active-dot', cx: 0, cy: 0, r: 6.5 });

  const labelGroup = svgEl('g', { class: 'at-active-label' });
  const labelBg = svgEl('rect', { class: 'at-label-bg', x: 0, y: 0, width: 0, height: 0, rx: 5, ry: 5 });
  const labelTxt = svgEl('text', { class: 'at-label-txt', x: 0, y: 0 });
  labelGroup.appendChild(labelBg);
  labelGroup.appendChild(labelTxt);

  activeLayer.appendChild(activeRing);
  activeLayer.appendChild(activeDot);
  activeLayer.appendChild(labelGroup);
  svg.appendChild(activeLayer);

  mapStage.appendChild(svg);
  mapBox.appendChild(mapStage);

  const mapFoot = el('div', 'at-map-foot');
  const counterEl = el('span', 'at-counter', '01 / ' + pad2(sites.length));
  const mapMeta = el('div', 'at-map-meta');
  const mapSiteEl = el('span', 'at-map-site', '');
  const mapGovEl = el('span', 'at-map-gov', '');
  mapMeta.appendChild(mapSiteEl);
  mapMeta.appendChild(mapGovEl);
  mapFoot.appendChild(counterEl);
  mapFoot.appendChild(mapMeta);
  mapBox.appendChild(mapFoot);
  mapCol.appendChild(mapBox);

  // ---------- 3. بطاقات المعروضات ----------
  const cardsCol = el('div', 'at-cards');
  const cardById = new Map();
  const distById = new Map();

  sites.forEach(function (entry) {
    const s = entry.data;
    const card = el('article', 'at-card');
    card.id = 'at-site-' + s.id;
    card.dataset.id = s.id;

    // الصورة أو اللوحة الطباعية
    const media = el('figure', 'at-media');
    const imgKey = IMG_MAP[s.id];
    if (imgKey) {
      const img = el('img');
      img.src = ROOT + 'img/' + imgKey + '.webp';
      img.alt = (window.GUIDE_CREDIT || {})[s.id] ? window.GUIDE_CREDIT[s.id][0] : s.n;
      img.loading = 'lazy';
      img.decoding = 'async';
      media.appendChild(img);
    } else {
      const plate = el('div', 'at-plate');
      plate.appendChild(el('span', 'at-plate-rule'));

      const center = el('div', 'at-plate-center');
      center.appendChild(el('span', 'at-plate-ar', s.n));
      center.appendChild(el('span', 'at-plate-en', s.en));
      plate.appendChild(center);

      const coords = el('span', 'at-plate-coords');
      coords.appendChild(el('span', 'at-coord-num', s.lat.toFixed(2) + '°'));
      coords.appendChild(document.createTextNode(' شمالاً · '));
      coords.appendChild(el('span', 'at-coord-num', s.lon.toFixed(2) + '°'));
      coords.appendChild(document.createTextNode(' شرقاً'));
      plate.appendChild(coords);
      media.appendChild(plate);
    }
    card.appendChild(media);

    // الرقم والعنوان
    const cardHead = el('div', 'at-card-head');
    const titles = el('div', 'at-card-titles');
    titles.appendChild(el('h3', 'at-name', s.n));
    titles.appendChild(el('span', 'at-en', s.en));

    const numEl = el('span', 'at-num', pad2(entry.num));
    numEl.setAttribute('aria-hidden', 'true');

    cardHead.appendChild(titles);
    cardHead.appendChild(numEl);
    card.appendChild(cardHead);

    // لوحة المتحف (البيانات)
    const plaque = el('div', 'at-plaque');
    plaque.appendChild(el('span', 'at-plaque-item', GOV_AR[s.gov] || s.gov));
    plaque.appendChild(el('span', 'at-plaque-item', formatDuration(s.min)));

    if (s.u) {
      const uWrap = el('span', 'at-plaque-item');
      uWrap.appendChild(el('span', 'at-unesco', 'تراث عالمي'));
      plaque.appendChild(uWrap);
    }

    const road = (window.GUIDE_ROAD || {})[s.id];
    if (road && road[0] >= 5) plaque.appendChild(el('span', 'at-plaque-item', road[0] + ' كم من عمّان'));

    const distItem = el('span', 'at-plaque-item at-dist');
    distItem.hidden = true;
    distById.set(s.id, distItem);
    plaque.appendChild(distItem);
    card.appendChild(plaque);

    // الوصف والموسم
    card.appendChild(el('p', 'at-blurb', s.x));
    const cr = (window.GUIDE_CREDIT || {})[s.id];
    if (cr) {
      const line = el('p', 'at-credit', 'الصورة: '), who = el('a', '', cr[1]);
      who.href = cr[3]; who.target = '_blank'; who.rel = 'noopener'; who.dir = 'auto';
      line.appendChild(who);
      line.appendChild(document.createTextNode('، '));
      const lic = el(cr[4] ? 'a' : 'span', '', cr[2]);
      if (cr[4]) { lic.href = cr[4]; lic.target = '_blank'; lic.rel = 'license noopener'; }
      line.appendChild(lic);
      card.appendChild(line);
    }
    if (s.season) {
      card.appendChild(el('p', 'at-season', s.season));
    }

    // أزرار الإجراءات
    const acts = el('div', 'at-acts');
    const dirLink = el('a', 'btn small', 'افتح الطريق');
    dirLink.href =
      'https://www.google.com/maps/dir/?api=1&destination=' +
      encodeURIComponent(s.lat + ',' + s.lon);
    dirLink.target = '_blank';
    dirLink.rel = 'noopener noreferrer';

    const askBtn = el('button', 'btn small ghost', 'اسأل المرشد عنه');
    askBtn.type = 'button';
    askBtn.addEventListener('click', function () {
      window.dispatchEvent(
        new CustomEvent('guide:ask', {
          detail: {
            site: s.id,
            text: 'حدّثني عن ' + s.n + '، وكيف أرتّب زيارته؟'
          }
        })
      );
    });

    const pageLink = el('a', 'btn small ghost', 'صفحة الموقع');
    pageLink.href = '/sites/' + s.id;

    acts.appendChild(dirLink);
    acts.appendChild(pageLink);
    const visit3d = { petra: 'petra', jerash: 'jerash', ajloun: 'ajloun', theatre: 'theatre', citadel: 'theatre' }[s.id];
    if (visit3d) { const v = el('a', 'btn small', 'ادخله بثلاثة أبعاد'); v.href = '/visit/' + visit3d; acts.appendChild(v); }
    acts.appendChild(askBtn);
    card.appendChild(acts);

    cardById.set(s.id, card);
    cardsCol.appendChild(card);
  });

  grid.appendChild(cardsCol);
  grid.appendChild(mapCol);
  root.appendChild(grid);

  // ---------- 4. الحالة والتحديثات ----------
  let currentLens = 'all';
  let visibleEntries = sites.slice();
  let activeId = sites.length ? sites[0].data.id : null;
  let lockUntil = 0;

  function positionActiveLabel(entry) {
    if (!entry) return;
    labelTxt.textContent = entry.data.n;
    labelTxt.setAttribute('x', '0');
    labelTxt.setAttribute('y', '0');

    let bb;
    try {
      bb = labelTxt.getBBox();
    } catch (_e) {
      return;
    }
    if (!bb || !bb.width) return;

    const padX = 11;
    const padY = 6;
    const pillW = bb.width + padX * 2;
    const pillH = bb.height + padY * 2;
    const offset = 18;

    let pillX = entry.x + offset;
    if (pillX + pillW > G.w - 8) {
      pillX = entry.x - offset - pillW;
    }
    if (pillX < 8) pillX = 8;
    if (pillX + pillW > G.w - 8) pillX = G.w - pillW - 8;

    let pillY = entry.y - pillH / 2;
    if (pillY < 8) pillY = 8;
    if (pillY + pillH > G.h - 8) pillY = G.h - pillH - 8;

    labelBg.setAttribute('x', pillX.toFixed(1));
    labelBg.setAttribute('y', pillY.toFixed(1));
    labelBg.setAttribute('width', pillW.toFixed(1));
    labelBg.setAttribute('height', pillH.toFixed(1));

    const txtX = pillX + pillW / 2 - (bb.x + bb.width / 2);
    const txtY = pillY + pillH / 2 - (bb.y + bb.height / 2);
    labelTxt.setAttribute('x', txtX.toFixed(1));
    labelTxt.setAttribute('y', txtY.toFixed(1));
  }

  function setActive(id) {
    if (!visibleEntries.length) return;

    let idx = visibleEntries.findIndex(function (e) {
      return e.data.id === id;
    });
    if (idx === -1) idx = 0;

    const entry = visibleEntries[idx];
    activeId = entry.data.id;

    // تمييز البطاقة النشطة
    cardById.forEach(function (card, cardId) {
      card.classList.toggle('on', cardId === activeId);
    });

    // تمييز المحافظة النشطة
    govPaths.forEach(function (path, govId) {
      path.classList.toggle('at-gov-on', govId === entry.data.gov);
    });

    // تحديث aria-current على نقاط الخريطة
    dotLinks.forEach(function (link, dotId) {
      if (dotId === activeId) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    // نمو الخط الذهبي حتى الموقع النشط فقط (ضمن المواقع الظاهرة)
    const pts = [];
    for (let i = 0; i <= idx; i++) {
      pts.push(visibleEntries[i].x.toFixed(1) + ',' + visibleEntries[i].y.toFixed(1));
    }
    routeLine.setAttribute('points', pts.join(' '));

    // تحريك النقطة النشطة وحلقتها وتسميتها
    activeRing.setAttribute('cx', entry.x.toFixed(1));
    activeRing.setAttribute('cy', entry.y.toFixed(1));
    activeDot.setAttribute('cx', entry.x.toFixed(1));
    activeDot.setAttribute('cy', entry.y.toFixed(1));
    positionActiveLabel(entry);

    // تحديث العداد والمحافظة
    counterEl.textContent = pad2(idx + 1) + ' / ' + pad2(visibleEntries.length);
    mapSiteEl.textContent = entry.data.n;
    mapGovEl.textContent = GOV_AR[entry.data.gov] || entry.data.gov;
  }

  function applyLens(lensKey) {
    currentLens = lensKey;

    chipButtons.forEach(function (btn, key) {
      btn.setAttribute('aria-pressed', key === lensKey ? 'true' : 'false');
    });

    visibleEntries = [];
    sites.forEach(function (entry) {
      const s = entry.data;
      const match = lensKey === 'all' || (Array.isArray(s.tags) && s.tags.indexOf(lensKey) !== -1);
      const card = cardById.get(s.id);
      const dot = dotLinks.get(s.id);

      if (card) card.hidden = !match;
      if (dot) dot.classList.toggle('at-dim', !match);
      if (match) visibleEntries.push(entry);
    });

    // الحفاظ على الموقع النشط إن بقي ظاهراً، وإلا اختيار أول موقع ظاهر
    const stillVisible = visibleEntries.some(function (e) {
      return e.data.id === activeId;
    });
    if (stillVisible) {
      setActive(activeId);
    } else if (visibleEntries.length) {
      setActive(visibleEntries[0].data.id);
    }

    // إظهار البطاقات الواقعة داخل مجال الرؤية بعد التصفية
    revealVisibleInViewport();
  }

  function scrollToSite(id) {
    const isVisible = visibleEntries.some(function (e) {
      return e.data.id === id;
    });
    if (!isVisible) {
      applyLens('all');
    }

    const card = cardById.get(id);
    if (!card) return;

    lockUntil = Date.now() + 750;
    setActive(id);

    const isMobile = window.matchMedia('(max-width: 860px)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    card.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: isMobile ? 'start' : 'center'
    });
  }

  // ---------- 5. حساب المسافة من المستخدم ----------
  let geoDone = false;
  geoBtn.addEventListener('click', function () {
    if (geoDone) return;
    if (!navigator.geolocation) {
      geoMsg.textContent = 'تعذّر تحديد موقعك';
      return;
    }

    geoBtn.disabled = true;
    geoMsg.textContent = '';

    navigator.geolocation.getCurrentPosition(
      function (pos) {
        geoDone = true;
        const userLat = pos.coords.latitude;
        const userLon = pos.coords.longitude;

        sites.forEach(function (entry) {
          const s = entry.data;
          const km = haversineKm(userLat, userLon, s.lat, s.lon);
          const rounded = Math.max(1, Math.round(km));
          const distEl = distById.get(s.id);
          if (distEl) {
            distEl.textContent = 'على بعد ' + rounded + ' كم';
            distEl.hidden = false;
          }
        });

        geoBtn.textContent = 'تم حساب المسافة';
        geoBtn.disabled = true;
      },
      function () {
        geoBtn.disabled = false;
        geoMsg.textContent = 'تعذّر تحديد موقعك';
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  });

  // ---------- 6. مراقبة التمرير والظهور ----------
  function revealVisibleInViewport() {
    const vh = window.innerHeight || 800;
    visibleEntries.forEach(function (entry) {
      const card = cardById.get(entry.data.id);
      if (!card || card.classList.contains('at-in')) return;
      const rect = card.getBoundingClientRect();
      if (rect.top < vh * 0.96 && rect.bottom > 0) {
        card.classList.add('at-in');
      }
    });
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window) {
    // مراقب تحديد البطاقة النشطة في منتصف الشاشة
    const activeObserver = new IntersectionObserver(
      function (entries) {
        if (Date.now() < lockUntil) return;
        for (let i = 0; i < entries.length; i++) {
          const item = entries[i];
          if (item.isIntersecting && !item.target.hidden) {
            const id = item.target.dataset.id;
            if (id && id !== activeId) {
              setActive(id);
            }
            break;
          }
        }
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    );

    cardById.forEach(function (card) {
      activeObserver.observe(card);
    });

    // مراقب الظهور الهادئ مرة واحدة
    if (reducedMotion) {
      cardById.forEach(function (card) {
        card.classList.add('at-in');
      });
    } else {
      const revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (item) {
            if (item.isIntersecting && !item.target.hidden) {
              item.target.classList.add('at-in');
              revealObserver.unobserve(item.target);
            }
          });
        },
        { rootMargin: '0px 0px -30px 0px', threshold: 0.05 }
      );

      cardById.forEach(function (card) {
        revealObserver.observe(card);
      });
    }
  } else {
    cardById.forEach(function (card) {
      card.classList.add('at-in');
    });
  }

  // معالجة أطراف الصفحة (أول وآخر موقع عند التمرير السريع أو قصر التذييل)
  let rafPending = false;
  window.addEventListener(
    'scroll',
    function () {
      if (rafPending || Date.now() < lockUntil || !visibleEntries.length) return;
      rafPending = true;
      window.requestAnimationFrame(function () {
        rafPending = false;
        const firstCard = cardById.get(visibleEntries[0].data.id);
        const lastCard = cardById.get(visibleEntries[visibleEntries.length - 1].data.id);
        if (!firstCard || !lastCard) return;

        const vh = window.innerHeight;
        if (firstCard.getBoundingClientRect().top > vh * 0.55) {
          if (activeId !== visibleEntries[0].data.id) {
            setActive(visibleEntries[0].data.id);
          }
          return;
        }
        if (
          window.scrollY + vh >= document.documentElement.scrollHeight - 24 &&
          lastCard.getBoundingClientRect().bottom <= vh + 40
        ) {
          const lastId = visibleEntries[visibleEntries.length - 1].data.id;
          if (activeId !== lastId) {
            setActive(lastId);
          }
        }
      });
    },
    { passive: true }
  );

  // the atlas may be built while its wing is hidden: measure the label again when the wing opens
  window.addEventListener('wing:change', function () {
    setTimeout(function () { setActive(activeId); revealVisibleInViewport(); }, 60);
  });

  // التشغيل الأولي
  setActive(activeId);
  revealVisibleInViewport();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      const current = visibleEntries.find(function (e) {
        return e.data.id === activeId;
      });
      if (current) positionActiveLabel(current);
    });
  }
})();
