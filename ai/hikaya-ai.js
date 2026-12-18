/* حكاية وطن — وحدة الذكاء الاصطناعي المتقدمة:
   1) جدة الأردن الذكية (صوت حي ثنائي الاتجاه Gemini 4 Live + موجة صوتية + RAG التراثي مع الإحصائيات والبديل الآلي)
   2) استوديو الترميم وإحياء التاريخ (عيّنات فورية + سحب مباشر قبل/بعد + جنباً لجنب + بطاقة معمارية + تكامل المتحف والجدة) */
(function () {
  'use strict';
  const API = 'https://esifpjjehdnpkhyilctv.supabase.co/functions/v1/volunteer-initiatives/hikaya';
  const GOVS = [
    ['', 'كل الأردن'], ['amman', 'عمّان'], ['irbid', 'إربد'], ['ajloun', 'عجلون'], ['jerash', 'جرش'],
    ['mafraq', 'المفرق'], ['zarqa', 'الزرقاء'], ['balqa', 'البلقاء'], ['madaba', 'مادبا'],
    ['karak', 'الكرك'], ['tafilah', 'الطفيلة'], ['maan', 'معان'], ['aqaba', 'العقبة'],
  ];

  const PROMPTS_BY_LANG = {
    ar: [
      'شو قصة العونة والفزعة في التراث الأردني؟',
      'احكيلي عن البترا وهندسة المياه عند الأنباط',
      'شو في حكايات جدات من عجلون والسلط؟',
      'ليش أم الجمال اسمها الواحة السوداء؟',
    ],
    en: [
      'Tell me about Petra water engineering by the Nabataeans',
      'What are Jordanian values of Al-Awneh and Fazaa?',
      'Why is Umm al-Jimal called the Black Oasis?',
      'Describe As-Salt heritage and hospitality',
    ],
    fr: [
      'Raconte-moi Pétra et le génie hydraulique nabatéen',
      'Quelles sont les valeurs de Fazaa en Jordanie ?',
      'Parle-moi des châteaux du désert à Zarqa',
    ],
    es: [
      'Cuéntame sobre Petra y los nabateos',
      '¿Qué es Umm al-Jimal en Jordania?',
      '¿Qué significa Al-Awneh en la tradición jordana?',
    ],
  };

  const DEMO_PRESETS = [
    { id: 'jerash', label: 'قوس هادريان — جرش', mode: 'reconstruct', gov: 'jerash', hint: 'قوس هادريان في جرش الرومانية', src: 'img/ph_jerash.webp' },
    { id: 'petra', label: 'البترا الصخرية — معان', mode: 'reconstruct', gov: 'maan', hint: 'واجهة البترا النبطية في معان', src: 'img/petra1.webp' },
    { id: 'citadel', label: 'جبل القلعة — عمّان', mode: 'reconstruct', gov: 'amman', hint: 'معبد هرقل والقصر الأموي في جبل القلعة', src: 'img/ph_citadel.webp' },
    { id: 'jimal', label: 'أم الجمال — المفرق', mode: 'reconstruct', gov: 'mafraq', hint: 'مباني البازلت الأسود في أم الجمال', src: 'img/ph_jimal.webp' },
    { id: 'dallah', label: 'دلة القهوة التراثية', mode: 'restore', gov: '', hint: 'دلة القهوة العربية التراثية', src: 'img/dallah_place.webp' },
  ];

  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toastMsg = (t) => (window.toast ? window.toast(t) : alert(t));
  const getJudge = () => {
    try { return sessionStorage.getItem('hikaya.judge') || ''; } catch { return ''; }
  };
  const setJudge = (code) => {
    try {
      if (code) sessionStorage.setItem('hikaya.judge', code);
      else sessionStorage.removeItem('hikaya.judge');
    } catch {}
  };

  async function postApi(body, timeoutMs = 60000) {
    const c = new AbortController();
    const timer = setTimeout(() => c.abort(), timeoutMs);
    const judgePasscode = getJudge();
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...body, ...(judgePasscode ? { judgePasscode } : {}) }),
        signal: c.signal,
      });
      return await res.json();
    } catch (e) {
      return { ok: false, error: e.name === 'AbortError' ? 'انتهت مهلة الطلب، حاول مرة أخرى.' : 'تعذّر الاتصال بالخادم.' };
    } finally {
      clearTimeout(timer);
    }
  }

  let askGrandmaFromOutside = null;

  /* =========================================================================
     1) «جدة الأردن الذكية» — Live Voice AI (WebSocket) + Waveform + RAG
     ========================================================================= */
  const grandmaMount = document.getElementById('aiGrandmaMount');
  if (grandmaMount) {
    grandmaMount.innerHTML = `
      <div class="hai-box" id="haiGrandmaBox">
        <div class="hai-head">
          <h3>
            <span>جدة الأردن الذكية</span>
            <span class="hai-badge">صوت حي Gemini 4 + RAG التراثي</span>
            <span class="hai-badge warn" id="haiRagStats" hidden>ذاكرة التراث...</span>
          </h3>
          <div class="hai-controls">
            <select id="haiLang" aria-label="لغة التحدث مع الجدة">
              <option value="ar">العربية (لهجة أردنية دافئة)</option>
              <option value="en">English (Jordanian Heritage)</option>
              <option value="fr">Français</option>
              <option value="es">Español</option>
            </select>
            <select id="haiGov" aria-label="تصفية حسب المحافظة">
              ${GOVS.map(([id, ar]) => `<option value="${id}">${esc(ar)}</option>`).join('')}
            </select>
            <button type="button" class="btn ghost small" id="haiMuteBtn" aria-pressed="false" title="تفعيل أو كتم نطق الجدة">الصوت: يعمل</button>
            <button type="button" class="btn ghost small" id="haiJudgeBtn">رمز التحكيم</button>
          </div>
        </div>

        <p class="note">تحدّث بصوتك مباشرة أو اكتب سؤالك بلغة أي سائح أو طالب؛ تبحث الجدة أولاً دلالياً في قصص الجدات المعتمدة ومعالم الـ 12 محافظة لتجيبك مع ذكر المصدر ومن روى القصة.</p>

        <div class="hai-pipe" id="haiVoicePipe" aria-label="مراحل المعالجة">
          <span class="hai-step" data-s="input">1. صوتك / سؤالك</span>
          <span class="hai-pipe-arrow">←</span>
          <span class="hai-step" data-s="rag">2. بحث RAG التراثي الموثّق</span>
          <span class="hai-pipe-arrow">←</span>
          <span class="hai-step" data-s="reply">3. سرد الجدة بالصوت الحي</span>
        </div>

        <div class="hai-orb-row">
          <button type="button" class="hai-mic" id="haiMicBtn" aria-label="بدء المحادثة الصوتية مع الجدة">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" y1="19" x2="12" y2="22"/>
            </svg>
          </button>
          <div class="hai-status">
            <b id="haiVoiceState">اضغط الميكروفون للتحدث مع الجدة مباشرة</b>
            <span class="note" id="haiVoiceHint">يدعم البث الصوتي الثنائي (Gemini 4 Live) مع إمكانية مقاطعة الجدة في أي لحظة، أو اكتب/سجّل برسالة تفاعلية.</span>
          </div>
          <canvas class="hai-wave" id="haiWave" width="170" height="44" aria-hidden="true"></canvas>
          <button type="button" class="btn ghost small" id="haiVoiceClear" hidden>مسح الحوار</button>
        </div>

        <div class="hai-chips" id="haiChips" aria-label="أسئلة مقترحة"></div>

        <div class="hai-text-ask">
          <input type="text" id="haiAskIn" maxlength="300" placeholder="اكتب سؤالك هنا: مثلاً «شو قصص الجدات عن عجلون؟» أو «احكيلي عن البترا»">
          <button type="button" class="btn" id="haiAskBtn">اسأل الجدة</button>
        </div>

        <div class="hai-transcript" id="haiTranscript" hidden aria-live="polite"></div>
        <div id="haiSourcesWrap" hidden>
          <div class="row" style="justify-content:space-between;margin-bottom:6px">
            <span class="note" style="font-family:var(--display)">المصادر المستشهد بها من ذاكرة «حكاية وطن» (RAG):</span>
            <span class="hai-badge" id="haiRagModeBadge">RAG</span>
          </div>
          <div class="hai-sources" id="haiSources"></div>
        </div>
      </div>`;

    const micBtn = document.getElementById('haiMicBtn');
    const stateEl = document.getElementById('haiVoiceState');
    const hintEl = document.getElementById('haiVoiceHint');
    const transEl = document.getElementById('haiTranscript');
    const clearBtn = document.getElementById('haiVoiceClear');
    const askIn = document.getElementById('haiAskIn');
    const askBtn = document.getElementById('haiAskBtn');
    const srcWrap = document.getElementById('haiSourcesWrap');
    const srcList = document.getElementById('haiSources');
    const ragBadge = document.getElementById('haiRagModeBadge');
    const ragStatsEl = document.getElementById('haiRagStats');
    const langSel = document.getElementById('haiLang');
    const govSel = document.getElementById('haiGov');
    const chipsEl = document.getElementById('haiChips');
    const muteBtn = document.getElementById('haiMuteBtn');
    const judgeBtn = document.getElementById('haiJudgeBtn');
    const pipeEl = document.getElementById('haiVoicePipe');
    const waveCanvas = document.getElementById('haiWave');
    const waveCtx = waveCanvas ? waveCanvas.getContext('2d') : null;

    let mutedAudio = false;
    let waveEnergy = 0.06;
    let waveRaf = null;

    function setPipe(stage) {
      const order = ['input', 'rag', 'reply'];
      const idx = order.indexOf(stage);
      pipeEl.querySelectorAll('.hai-step').forEach((el) => {
        const sIdx = order.indexOf(el.dataset.s);
        el.classList.toggle('done', idx >= 0 && sIdx < idx);
        el.classList.toggle('active', idx >= 0 && sIdx === idx);
      });
    }

    function drawWave() {
      if (!waveCtx) return;
      const w = waveCanvas.width;
      const h = waveCanvas.height;
      waveCtx.clearRect(0, 0, w, h);
      const bars = 22;
      const gap = w / bars;
      const now = performance.now() / 160;
      const isLive = micBtn.classList.contains('live') || micBtn.classList.contains('speaking');
      waveCtx.fillStyle = micBtn.classList.contains('speaking') ? '#A8462F' : '#3B5A44';
      for (let i = 0; i < bars; i++) {
        const amp = isLive
          ? Math.max(0.16, Math.min(0.95, waveEnergy * (0.55 + 0.45 * Math.sin(now + i * 0.6))))
          : 0.12 + 0.05 * Math.sin(now * 0.35 + i * 0.5);
        const bh = Math.max(4, amp * (h - 10));
        waveCtx.fillRect(i * gap + 2, (h - bh) / 2, Math.max(3, gap - 4), bh);
      }
      waveEnergy = Math.max(0.08, waveEnergy * 0.92);
      waveRaf = requestAnimationFrame(drawWave);
    }
    if (waveCtx) drawWave();

    function refreshJudgeUi() {
      const active = Boolean(getJudge());
      judgeBtn.classList.toggle('hai-judge-on', active);
      judgeBtn.textContent = active ? 'وضع التحكيم مفعّل' : 'رمز التحكيم';
    }
    refreshJudgeUi();

    judgeBtn.addEventListener('click', async () => {
      const cur = getJudge();
      const entered = window.prompt('أدخل رمز التحكيم السري لفتح الحصص المفتوحة للعرض (اتركه فارغاً للإلغاء):', cur);
      if (entered === null) return;
      const clean = entered.trim();
      if (!clean) { setJudge(''); refreshJudgeUi(); toastMsg('تم إلغاء رمز التحكيم.'); return; }
      const chk = await postApi({ action: 'judge_check', judgePasscode: clean });
      if (chk.ok && chk.valid) {
        setJudge(clean);
        refreshJudgeUi();
        toastMsg('تم تفعيل وضع التحكيم المفتوح.');
      } else {
        setJudge('');
        refreshJudgeUi();
        toastMsg('رمز التحكيم غير صحيح.');
      }
    });

    muteBtn.addEventListener('click', () => {
      mutedAudio = !mutedAudio;
      muteBtn.setAttribute('aria-pressed', String(mutedAudio));
      muteBtn.textContent = mutedAudio ? 'الصوت: مكتوم' : 'الصوت: يعمل';
      if (mutedAudio && recAudioEl) { try { recAudioEl.pause(); } catch {} }
    });

    function renderChips() {
      const list = PROMPTS_BY_LANG[langSel.value] || PROMPTS_BY_LANG.ar;
      chipsEl.innerHTML = `<span class="note" style="font-size:12.5px">جرّب سؤالاً:</span>` +
        list.map((q) => `<button type="button" class="hai-chip">${esc(q)}</button>`).join('');
      chipsEl.querySelectorAll('.hai-chip').forEach((btn) => {
        btn.addEventListener('click', () => {
          askIn.value = btn.textContent;
          askBtn.click();
        });
      });
    }
    langSel.addEventListener('change', renderChips);
    renderChips();

    // Load RAG knowledge stats badge cleanly on startup
    postApi({ action: 'rag_stats' }, 10000).then((st) => {
      if (!st || !st.ok) return;
      ragStatsEl.hidden = false;
      ragStatsEl.textContent = `${st.sites || 31} معلماً · ${st.folklore || 14} مادة · ${st.approvedEntries || 0} قصة طلبة`;
    });

    const turns = [];
    let recAudioEl = null;

    function addTurn(role, text, audioData) {
      if (!text || !text.trim()) return;
      const last = turns[turns.length - 1];
      if (last && last.role === role && last.liveStream) {
        last.text += text;
        last.bodyEl.textContent = last.text;
      } else {
        const div = document.createElement('div');
        div.className = `hai-turn ${role}`;
        div.setAttribute('dir', 'auto');
        const head = document.createElement('div');
        head.className = 'hai-turn-head';
        const lbl = document.createElement('span');
        lbl.textContent = role === 'user' ? 'أنت' : 'جدة الأردن الذكية';
        head.appendChild(lbl);
        if (role === 'model' && audioData && audioData.audioBase64) {
          const playBtn = document.createElement('button');
          playBtn.type = 'button';
          playBtn.className = 'hai-play-btn';
          playBtn.textContent = 'استماع مجدداً';
          playBtn.addEventListener('click', () => playTtsClip(audioData.audioBase64, audioData.audioMime));
          head.appendChild(playBtn);
        }
        const bodyEl = document.createElement('div');
        bodyEl.textContent = text;
        div.appendChild(head);
        div.appendChild(bodyEl);
        transEl.appendChild(div);
        turns.push({ role, text, el: div, bodyEl, liveStream: true });
      }
      transEl.hidden = false;
      clearBtn.hidden = false;
      transEl.scrollTop = transEl.scrollHeight;
    }

    function finalizeStream(role) {
      for (let i = turns.length - 1; i >= 0; i--) {
        if (turns[i].role === role) turns[i].liveStream = false;
      }
    }

    function playTtsClip(b64, mime) {
      if (!b64 || mutedAudio) return;
      if (recAudioEl) { try { recAudioEl.pause(); } catch {} }
      recAudioEl = new Audio(`data:${mime || 'audio/wav'};base64,${b64}`);
      micBtn.classList.add('speaking');
      waveEnergy = 0.85;
      recAudioEl.onended = () => { micBtn.classList.remove('speaking'); waveEnergy = 0.1; };
      recAudioEl.onpause = () => { micBtn.classList.remove('speaking'); };
      recAudioEl.play().catch(() => { micBtn.classList.remove('speaking'); });
    }

    function sourceTypeLabel(st) {
      if (st === 'hikaya_entry') return { txt: 'قصة طالب / جدة', cls: 'thread' };
      if (st === 'folklore_note') return { txt: 'موسوعة التراث', cls: 'warn' };
      return { txt: 'معلم أردني موثّق', cls: '' };
    }

    function renderSources(matches, mode) {
      if (!Array.isArray(matches) || !matches.length) return;
      srcWrap.hidden = false;
      if (ragBadge) {
        ragBadge.textContent = mode === 'hybrid_vector' ? 'بحث دلالي بالمتجهات pgvector' : 'بحث موثّق مباشر';
      }
      srcList.innerHTML = matches.map((m) => {
        const meta = sourceTypeLabel(m.source_type);
        const pct = Math.max(25, Math.min(99, Math.round(Number(m.score || 0.5) * 100)));
        return `
          <div class="hai-src-card">
            <div class="hai-src-top">
              <span class="hai-badge ${meta.cls}">${esc(meta.txt)}</span>
              <small>${pct}% صلة</small>
            </div>
            <strong>${esc(m.title)}</strong>
            <span>${esc(String(m.content || '').slice(0, 175))}${String(m.content || '').length > 175 ? '…' : ''}</span>
            <small>${esc(m.gov_ar || 'الأردن')} · ${esc(m.attribution || '')}</small>
            <div class="hai-score-bar" aria-hidden="true"><i style="width:${pct}%"></i></div>
          </div>`;
      }).join('');
    }

    clearBtn.addEventListener('click', () => {
      turns.length = 0;
      transEl.innerHTML = '';
      transEl.hidden = true;
      clearBtn.hidden = true;
      srcList.innerHTML = '';
      srcWrap.hidden = true;
      setPipe('');
    });

    // PCM helpers for Gemini 4 Live WebSocket
    const b64ToBytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const bytesToB64 = (bytes) => {
      let s = '';
      for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
      return btoa(s);
    };

    const live = {
      ws: null,
      ctx: null,
      stream: null,
      worklet: null,
      nextPlayTime: 0,
      sourcesPlaying: new Set(),
      active: false,
      setupDone: false,
    };

    function clearPlaybackQueue() {
      for (const s of live.sourcesPlaying) {
        try { s.stop(); } catch {}
      }
      live.sourcesPlaying.clear();
      if (live.ctx) live.nextPlayTime = live.ctx.currentTime;
      micBtn.classList.remove('speaking');
    }

    function playPcm24k(b64) {
      if (!live.ctx || mutedAudio) return;
      const bytes = b64ToBytes(b64);
      const samples = bytes.length / 2;
      const buf = live.ctx.createBuffer(1, samples, 24000);
      const ch = buf.getChannelData(0);
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      let peak = 0;
      for (let i = 0; i < samples; i++) {
        const v = view.getInt16(i * 2, true) / 32768;
        ch[i] = v;
        if (Math.abs(v) > peak) peak = Math.abs(v);
      }
      waveEnergy = Math.max(waveEnergy, Math.min(1, peak * 1.6));

      const src = live.ctx.createBufferSource();
      src.buffer = buf;
      src.connect(live.ctx.destination);
      const startAt = Math.max(live.ctx.currentTime + 0.02, live.nextPlayTime);
      src.start(startAt);
      live.nextPlayTime = startAt + buf.duration;
      micBtn.classList.add('speaking');
      live.sourcesPlaying.add(src);
      src.onended = () => {
        live.sourcesPlaying.delete(src);
        if (!live.sourcesPlaying.size) micBtn.classList.remove('speaking');
      };
    }

    function stopLive(message) {
      live.active = false;
      live.setupDone = false;
      clearPlaybackQueue();
      if (live.worklet) { try { live.worklet.disconnect(); } catch {} live.worklet = null; }
      if (live.stream) { live.stream.getTracks().forEach((t) => t.stop()); live.stream = null; }
      if (live.ws) { try { live.ws.close(); } catch {} live.ws = null; }
      if (live.ctx) { try { live.ctx.close(); } catch {} live.ctx = null; }
      micBtn.classList.remove('live', 'speaking');
      stateEl.textContent = message || 'اضغط الميكروفون للتحدث مع الجدة مباشرة';
    }

    async function startLiveSession() {
      if (live.active) { stopLive(); setPipe(''); return; }
      setPipe('input');
      stateEl.textContent = 'جارٍ تجهيز الجلسة الصوتية الحية...';
      hintEl.textContent = 'يتم طلب توكن آمن مؤقت والاتصال بالذاكرة التراثية...';

      const tok = await postApi({ action: 'live_token', lang: langSel.value, gov: govSel.value || null }, 20000);
      if (!tok.ok || !tok.wsEndpoint) {
        hintEl.textContent = tok.error || 'سيتم استخدام الوضع التفاعلي البديل عبر تسجيل الرسالة.';
        await startFallbackRecorder();
        return;
      }

      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx({ sampleRate: 16000 });
        await ctx.resume();
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: { channelCount: 1, sampleRate: 16000, echoCancellation: true, noiseSuppression: true },
        });

        const workletCode = `
          class PcmCapture extends AudioWorkletProcessor {
            process(inputs) {
              const ch = inputs[0] && inputs[0][0];
              if (ch && ch.length) this.port.postMessage(ch);
              return true;
            }
          }
          registerProcessor('hai-pcm-capture', PcmCapture);
        `;
        const blobUrl = URL.createObjectURL(new Blob([workletCode], { type: 'application/javascript' }));
        await ctx.audioWorklet.addModule(blobUrl);
        URL.revokeObjectURL(blobUrl);

        const source = ctx.createMediaStreamSource(stream);
        const node = new AudioWorkletNode(ctx, 'hai-pcm-capture');
        const muteGain = ctx.createGain();
        muteGain.gain.value = 0;
        source.connect(node);
        node.connect(muteGain);
        muteGain.connect(ctx.destination);

        const ws = new WebSocket(tok.wsEndpoint);
        live.ctx = ctx;
        live.stream = stream;
        live.worklet = node;
        live.ws = ws;
        live.active = true;
        live.nextPlayTime = ctx.currentTime;
        micBtn.classList.add('live');

        let pcmBuf = [];
        node.port.onmessage = (ev) => {
          if (!live.active || !live.setupDone || ws.readyState !== WebSocket.OPEN) return;
          const f32 = ev.data;
          let sum = 0;
          for (let i = 0; i < f32.length; i++) {
            pcmBuf.push(f32[i]);
            sum += Math.abs(f32[i]);
          }
          const avg = sum / Math.max(1, f32.length);
          if (avg > 0.015) waveEnergy = Math.max(waveEnergy, Math.min(1, avg * 6));
          if (pcmBuf.length >= 1600) {
            const int16 = new Int16Array(pcmBuf.length);
            for (let i = 0; i < pcmBuf.length; i++) {
              const s = Math.max(-1, Math.min(1, pcmBuf[i]));
              int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
            }
            pcmBuf = [];
            ws.send(JSON.stringify({
              realtimeInput: {
                audio: {
                  data: bytesToB64(new Uint8Array(int16.buffer)),
                  mimeType: 'audio/pcm;rate=16000',
                },
              },
            }));
          }
        };

        const fallbackTimer = setTimeout(() => {
          if (!live.setupDone) {
            stopLive('تأخر البث المباشر، جارٍ التحويل للتسجيل التفاعلي...');
            startFallbackRecorder();
          }
        }, 6000);

        ws.onopen = () => {
          ws.send(JSON.stringify({ setup: { model: tok.model } }));
        };

        ws.onmessage = async (event) => {
          let msg;
          try {
            const txt = typeof event.data === 'string' ? event.data : await event.data.text();
            msg = JSON.parse(txt);
          } catch { return; }

          if (msg.setupComplete) {
            clearTimeout(fallbackTimer);
            live.setupDone = true;
            setPipe('input');
            stateEl.textContent = 'متصل بـ Gemini 4 Live — تكلّم مع الجدة مباشرة (اضغط للإيقاف)';
            hintEl.textContent = 'يمكنك التحدث بحرية ومقاطعة الجدة في أي لحظة.';
          }

          if (msg.serverContent) {
            const sc = msg.serverContent;
            if (sc.interrupted) clearPlaybackQueue();
            if (sc.inputTranscription && sc.inputTranscription.text) addTurn('user', sc.inputTranscription.text);
            if (sc.outputTranscription && sc.outputTranscription.text) {
              setPipe('reply');
              addTurn('model', sc.outputTranscription.text);
            }
            if (sc.turnComplete) { finalizeStream('user'); finalizeStream('model'); setPipe('input'); }
            if (sc.modelTurn && Array.isArray(sc.modelTurn.parts)) {
              setPipe('reply');
              for (const p of sc.modelTurn.parts) {
                if (p.inlineData && p.inlineData.data) playPcm24k(p.inlineData.data);
              }
            }
          }

          if (msg.toolCall && Array.isArray(msg.toolCall.functionCalls)) {
            setPipe('rag');
            stateEl.textContent = 'الجدة تبحث في ذاكرة «حكاية وطن» التراثية...';
            const responses = [];
            for (const fc of msg.toolCall.functionCalls) {
              if (fc.name === 'search_jordan_heritage') {
                const args = fc.args || {};
                const rag = await postApi({ action: 'rag_search', query: args.query || '', gov: args.gov || govSel.value || null, limit: 4 }, 15000);
                if (rag.ok && rag.matches) renderSources(rag.matches, rag.mode);
                responses.push({
                  name: fc.name,
                  id: fc.id,
                  response: { result: rag.ok ? { matches: rag.matches } : { matches: [] } },
                });
              }
            }
            if (responses.length && ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ toolResponse: { functionResponses: responses } }));
            }
            stateEl.textContent = 'متصل بـ Gemini 4 Live — الجدة تروي الحكاية...';
          }
        };

        ws.onerror = () => {
          clearTimeout(fallbackTimer);
          const wasSetup = live.setupDone;
          stopLive();
          if (!wasSetup) startFallbackRecorder();
        };

        ws.onclose = () => {
          clearTimeout(fallbackTimer);
          if (live.active) {
            stopLive('انتهت الجلسة الصوتية. اضغط للبدء من جديد.');
            setPipe('');
          }
        };
      } catch (e) {
        stopLive();
        hintEl.textContent = 'تحوّل تلقائي للوضع التفاعلي: ' + (e.message || '');
        await startFallbackRecorder();
      }
    }

    // Fallback MediaRecorder push-to-talk
    let mediaRec = null;
    let recChunks = [];

    async function startFallbackRecorder() {
      if (mediaRec && mediaRec.state === 'recording') {
        mediaRec.stop();
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        recChunks = [];
        mediaRec = new MediaRecorder(stream);
        micBtn.classList.add('live');
        setPipe('input');
        stateEl.textContent = 'جارٍ تسجيل سؤالك... اضغط الميكروفون للإرسال';
        mediaRec.ondataavailable = (e) => { if (e.data && e.data.size) recChunks.push(e.data); };
        mediaRec.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          micBtn.classList.remove('live');
          const blob = new Blob(recChunks, { type: mediaRec.mimeType || 'audio/webm' });
          const reader = new FileReader();
          reader.onload = async () => {
            const b64 = String(reader.result || '').split(',')[1] || '';
            await runVoiceTurn({ audioBase64: b64, mimeType: blob.type || 'audio/webm' });
          };
          reader.readAsDataURL(blob);
        };
        mediaRec.start();
      } catch {
        micBtn.classList.remove('live');
        setPipe('');
        stateEl.textContent = 'تعذّر الوصول للميكروفون — اكتب سؤالك في المربع أدناه وسأرد عليك صوتياً ونصياً.';
      }
    }

    async function runVoiceTurn(payload) {
      askBtn.disabled = true;
      setPipe('rag');
      stateEl.textContent = 'الجدة تبحث دلالياً في قصص الجدات والمعالم...';
      const history = turns.slice(-6).map((t) => ({ role: t.role, text: t.text }));
      const r = await postApi({
        action: 'voice_turn',
        lang: langSel.value,
        gov: govSel.value || null,
        history,
        wantAudio: !mutedAudio,
        ...payload,
      }, 60000);
      askBtn.disabled = false;
      if (!r.ok) {
        setPipe('');
        stateEl.textContent = r.error || 'تعذّر الرد الآن.';
        return;
      }
      setPipe('reply');
      if (r.transcript) addTurn('user', r.transcript);
      finalizeStream('user');
      if (r.reply) addTurn('model', r.reply, { audioBase64: r.audioBase64, audioMime: r.audioMime });
      finalizeStream('model');
      if (r.sources) renderSources(r.sources, r.ragMode);
      stateEl.textContent = 'اضغط الميكروفون للتحدث أو اكتب سؤالاً آخر';
      if (r.audioBase64) playTtsClip(r.audioBase64, r.audioMime);
    }

    askGrandmaFromOutside = (questionText, govCode) => {
      if (govCode && govSel) govSel.value = govCode;
      askIn.value = questionText || '';
      const sec = document.getElementById('grandma');
      if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => askBtn.click(), 380);
    };

    micBtn.addEventListener('click', startLiveSession);
    askBtn.addEventListener('click', () => {
      const q = askIn.value.trim();
      if (!q) { askIn.focus(); return; }
      askIn.value = '';
      if (live.active && live.setupDone && live.ws && live.ws.readyState === WebSocket.OPEN) {
        setPipe('rag');
        addTurn('user', q);
        finalizeStream('user');
        live.ws.send(JSON.stringify({ realtimeInput: { text: q } }));
        return;
      }
      runVoiceTurn({ text: q });
    });
    askIn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); askBtn.click(); }
    });
  }

  /* =========================================================================
     2) «استوديو ترميم وإحياء التاريخ» (عيّنات فورية + مقارنة تفاعلية متقدمة)
     ========================================================================= */
  const restoreMount = document.getElementById('aiRestoreMount');
  if (restoreMount) {
    restoreMount.innerHTML = `
      <div class="hai-box" id="haiRestoreBox">
        <div class="hai-head">
          <h3>
            <span>استوديو الترميم وإحياء التاريخ بالذكاء الاصطناعي</span>
            <span class="hai-badge">مقارنة تفاعلية قبل / بعد</span>
          </h3>
        </div>
        <p class="note">ارفع صورة تراثية قديمة لترميمها وتلوينها تاريخياً، أو صورة معلم أثري متهدم لتوليد تصوّر بصري كيف كان في عزه قديماً مع الحفاظ على زاوية التصوير الأصلية.</p>

        <div class="hai-pipe" id="haiResPipe" aria-label="خطوات المعالجة">
          <span class="hai-step" data-s="gate">1. بوابة الأمان والصلة</span>
          <span class="hai-pipe-arrow">←</span>
          <span class="hai-step" data-s="edit">2. الترميم / الإعمار (Nano Banana 3)</span>
          <span class="hai-pipe-arrow">←</span>
          <span class="hai-step" data-s="compare">3. المقارنة والتوثيق</span>
        </div>

        <div class="hai-modes" role="group" aria-label="اختر نوع المعالجة">
          <button type="button" class="hai-mode" data-m="restore" aria-pressed="true">ترميم وتلوين صورة تراثية قديمة</button>
          <button type="button" class="hai-mode" data-m="reconstruct" aria-pressed="false">إعادة إعمار بصري لمعلم أثري متهدم</button>
        </div>

        <div class="hai-presets-wrap">
          <span class="note" style="font-size:12.5px">أو جرّب فوراً بنقرة واحدة من أرشيف المعالم الأردنية:</span>
          <div class="hai-presets" id="haiResPresets">
            ${DEMO_PRESETS.map((p) => `
              <button type="button" class="hai-preset" data-id="${esc(p.id)}">
                <img src="${esc(p.src)}" alt="" loading="lazy">
                <span>${esc(p.label)}</span>
              </button>`).join('')}
          </div>
        </div>

        <div class="hai-controls">
          <select id="haiResGov" aria-label="المحافظة">
            ${GOVS.map(([id, ar]) => `<option value="${id}">${esc(ar)}</option>`).join('')}
          </select>
          <input type="text" id="haiResHint" maxlength="100" style="flex:1;min-width:200px" placeholder="اسم المعلم أو وصف سريع (اختياري، مثلاً: مدرج جرش / ثوب سلطي)">
        </div>

        <div class="hai-drop" id="haiResDrop" role="button" tabindex="0">
          <b style="font-family:var(--display);font-size:18px">اسحب الصورة هنا أو اضغط للاختيار بالكاميرا أو المعرض</b>
          <span class="note">صورة أبيض وأسود، أداة تراثية، أو معلم أثري (تُضغط تلقائياً على جهازك قبل الرفع)</span>
        </div>
        <input type="file" id="haiResFile" accept="image/*" hidden>

        <div class="row">
          <button type="button" class="btn" id="haiResGo" disabled>ابدأ الترميم بالذكاء الاصطناعي</button>
          <span class="note" id="haiResMsg" role="status"></span>
        </div>

        <div class="hai-compare-wrap" id="haiResOut" hidden></div>
      </div>`;

    let curMode = 'restore';
    let origDataUrl = '';
    let origFile = null;

    const drop = document.getElementById('haiResDrop');
    const fileIn = document.getElementById('haiResFile');
    const goBtn = document.getElementById('haiResGo');
    const msgEl = document.getElementById('haiResMsg');
    const outEl = document.getElementById('haiResOut');
    const govEl = document.getElementById('haiResGov');
    const hintEl = document.getElementById('haiResHint');
    const resPipe = document.getElementById('haiResPipe');

    function setResPipe(stage) {
      const order = ['gate', 'edit', 'compare'];
      const idx = order.indexOf(stage);
      resPipe.querySelectorAll('.hai-step').forEach((el) => {
        const sIdx = order.indexOf(el.dataset.s);
        el.classList.toggle('done', idx >= 0 && sIdx < idx);
        el.classList.toggle('active', idx >= 0 && sIdx === idx);
      });
    }

    function setMode(mode) {
      curMode = mode === 'reconstruct' ? 'reconstruct' : 'restore';
      restoreMount.querySelectorAll('.hai-mode').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === curMode)));
      goBtn.textContent = curMode === 'reconstruct'
        ? 'ابدأ إعادة الإعمار البصري'
        : 'ابدأ الترميم بالذكاء الاصطناعي';
    }

    restoreMount.querySelectorAll('.hai-mode').forEach((btn) => {
      btn.addEventListener('click', () => setMode(btn.dataset.m));
    });

    function compressBlobForAi(blobOrFile) {
      return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(blobOrFile);
        const im = new Image();
        im.onload = () => {
          const scale = Math.min(1, 1024 / Math.max(im.naturalWidth, im.naturalHeight));
          const c = document.createElement('canvas');
          c.width = Math.max(64, Math.round(im.naturalWidth * scale));
          c.height = Math.max(64, Math.round(im.naturalHeight * scale));
          const g = c.getContext('2d');
          g.fillStyle = '#ffffff';
          g.fillRect(0, 0, c.width, c.height);
          g.drawImage(im, 0, 0, c.width, c.height);
          URL.revokeObjectURL(url);
          resolve(c.toDataURL('image/jpeg', 0.88));
        };
        im.onerror = () => {
          URL.revokeObjectURL(url);
          reject(new Error('تعذّر قراءة الصورة المختارة.'));
        };
        im.src = url;
      });
    }

    async function pickFile(file, labelNote) {
      if (!file) return;
      try {
        origDataUrl = await compressBlobForAi(file);
        origFile = file instanceof File ? file : null;
        drop.innerHTML = `<img src="${origDataUrl}" alt="الصورة الأصلية المختارة">`;
        goBtn.disabled = false;
        setResPipe('');
        msgEl.textContent = labelNote || 'الصورة جاهزة. اضغط زر المعالجة للبدء.';
      } catch (e) {
        msgEl.textContent = e.message;
      }
    }

    document.getElementById('haiResPresets').querySelectorAll('.hai-preset').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const preset = DEMO_PRESETS.find((p) => p.id === btn.dataset.id);
        if (!preset) return;
        document.getElementById('haiResPresets').querySelectorAll('.hai-preset').forEach((b) => b.classList.toggle('selected', b === btn));
        setMode(preset.mode);
        govEl.value = preset.gov || '';
        hintEl.value = preset.hint || '';
        msgEl.textContent = 'جارٍ تحميل العينة التراثية...';
        try {
          const resp = await fetch(preset.src);
          const blob = await resp.blob();
          const f = new File([blob], preset.id + '.webp', { type: blob.type || 'image/webp' });
          await pickFile(f, `تم تحميل عيّنة «${preset.label}». اضغط زر المعالجة الآن.`);
        } catch {
          msgEl.textContent = 'تعذّر تحميل العيّنة، جرب اختيار صورة من جهازك.';
        }
      });
    });

    drop.addEventListener('click', () => fileIn.click());
    drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileIn.click(); } });
    drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('drag'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('drag'));
    drop.addEventListener('drop', (e) => {
      e.preventDefault();
      drop.classList.remove('drag');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        pickFile(e.dataTransfer.files[0]);
      }
    });
    fileIn.addEventListener('change', () => { if (fileIn.files[0]) pickFile(fileIn.files[0]); fileIn.value = ''; });

    function renderComparison(result) {
      const card = result.card || {};
      const details = Array.isArray(card.restoredDetails) ? card.restoredDetails : [];
      outEl.hidden = false;
      outEl.innerHTML = `
        <div class="hai-view-tabs" role="group" aria-label="طريقة العرض">
          <button type="button" class="hai-mode" data-v="wipe" aria-pressed="true">مقارنة بالمسح التفاعلي</button>
          <button type="button" class="hai-mode" data-v="side" aria-pressed="false">جنباً إلى جنب</button>
          <button type="button" class="btn ghost small" id="haiHoldOrig">اضغط مطولاً لمعاينة الأصل</button>
        </div>

        <div id="haiWipeStage">
          <div class="hai-compare" id="haiComp">
            <img src="${esc(origDataUrl)}" alt="الأصل قبل المعالجة">
            <div class="hai-after-layer" id="haiAfterLayer" style="clip-path: inset(0 0 0 50%)">
              <img src="${esc(result.restoredUrl)}" alt="النتيجة بعد المعالجة بالذكاء الاصطناعي">
            </div>
            <div class="hai-divider" id="haiDivider" style="left:50%"></div>
            <div class="hai-handle" id="haiHandle" style="left:50%">⇄</div>
            <span class="hai-lbl before">قبل</span>
            <span class="hai-lbl after">بعد (AI)</span>
          </div>
          <input type="range" class="hai-range" id="haiSlider" min="0" max="100" value="50" aria-label="اسحب للمقارنة بين قبل وبعد">
        </div>

        <div class="hai-side-grid" id="haiSideStage" hidden>
          <div class="hai-side-box"><span>الأصل قبل</span><img src="${esc(origDataUrl)}" alt="الأصل"></div>
          <div class="hai-side-box"><span style="background:rgba(59,90,68,.88)">بعد (${result.mode === 'reconstruct' ? 'إعمار AI' : 'ترميم AI'})</span><img src="${esc(result.restoredUrl)}" alt="النتيجة"></div>
        </div>

        <div class="hai-card-info">
          <div class="row" style="justify-content:space-between">
            <strong style="font-family:var(--display);font-size:18px">${esc(card.detectedElement || 'صورة معالجة')}</strong>
            <span class="hai-badge warn">${esc(card.historicalEra || 'تراث أردني')}</span>
          </div>
          <div class="hai-facts">
            <div class="hai-fact"><b>الخامات والألوان التاريخية</b><span>${esc(card.architecturalMaterials || 'خامات وألوان تراثية أردنية')}</span></div>
            <div class="hai-fact"><b>خلاصة المعالجة</b><span>${esc(card.changesSummaryAr || '')}</span></div>
          </div>
          ${details.length ? `<ul class="hai-details-list">${details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
          ${card.didYouKnowAr ? `<div class="hai-spotlight"><b>هل تعلم؟</b> ${esc(card.didYouKnowAr)}</div>` : ''}
          ${card.changesSummaryEn ? `<p class="note" dir="ltr">${esc(card.changesSummaryEn)}</p>` : ''}
          <p class="note">${esc(result.disclaimer || 'تصوّر بصري بالذكاء الاصطناعي للأغراض التعليمية.')}</p>
          <div class="row" style="margin-top:6px">
            <a class="btn ghost small" href="${esc(result.restoredUrl)}" target="_blank" rel="noopener" download="hikaya-restored.png">فتح / حفظ النتيجة</a>
            <button type="button" class="btn small" id="haiAttachMuseum">أرفقها مع قطعة في المتحف المصغّر</button>
            ${askGrandmaFromOutside ? `<button type="button" class="btn ghost small" id="haiAskGrandmaSite">اسأل الجدة الذكية عن هذا المعلم</button>` : ''}
          </div>
        </div>`;

      const comp = document.getElementById('haiComp');
      const slider = document.getElementById('haiSlider');
      const afterLayer = document.getElementById('haiAfterLayer');
      const divider = document.getElementById('haiDivider');
      const handle = document.getElementById('haiHandle');
      const wipeStage = document.getElementById('haiWipeStage');
      const sideStage = document.getElementById('haiSideStage');

      const applyPct = (pct) => {
        const clamped = Math.max(0, Math.min(100, Number(pct)));
        afterLayer.style.clipPath = `inset(0 0 0 ${clamped}%)`;
        divider.style.left = clamped + '%';
        handle.style.left = clamped + '%';
        slider.value = String(Math.round(clamped));
      };
      slider.addEventListener('input', () => applyPct(slider.value));

      // Direct pointer/touch scrubbing right over the comparison image
      let dragging = false;
      const movePointer = (clientX) => {
        const rect = comp.getBoundingClientRect();
        if (!rect.width) return;
        const pct = ((clientX - rect.left) / rect.width) * 100;
        applyPct(pct);
      };
      comp.addEventListener('pointerdown', (e) => {
        dragging = true;
        comp.setPointerCapture(e.pointerId);
        movePointer(e.clientX);
      });
      comp.addEventListener('pointermove', (e) => { if (dragging) movePointer(e.clientX); });
      comp.addEventListener('pointerup', () => { dragging = false; });
      comp.addEventListener('pointercancel', () => { dragging = false; });

      outEl.querySelectorAll('.hai-view-tabs .hai-mode').forEach((btn) => {
        btn.addEventListener('click', () => {
          const v = btn.dataset.v;
          outEl.querySelectorAll('.hai-view-tabs .hai-mode').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
          wipeStage.hidden = v !== 'wipe';
          sideStage.hidden = v !== 'side';
        });
      });

      const holdBtn = document.getElementById('haiHoldOrig');
      let savedPct = 50;
      const showOrig = () => { savedPct = Number(slider.value); applyPct(100); };
      const restoreAfter = () => applyPct(savedPct);
      holdBtn.addEventListener('pointerdown', showOrig);
      holdBtn.addEventListener('pointerup', restoreAfter);
      holdBtn.addEventListener('pointerleave', restoreAfter);

      document.getElementById('haiAttachMuseum').addEventListener('click', () => {
        window.__hikayaRestoredAttachment = {
          restoredPhoto: result.restoredPath,
          restoreMode: result.mode,
          restoreSummary: String(card.changesSummaryAr || '').slice(0, 220),
          origFile,
        };
        const titleIn = document.getElementById('mTitleIn');
        const storyIn = document.getElementById('mStoryIn');
        if (titleIn && !titleIn.value.trim()) titleIn.value = String(card.detectedElement || '').slice(0, 60);
        if (storyIn && !storyIn.value.trim()) storyIn.value = String(card.changesSummaryAr || '').slice(0, 480);
        const msg = document.getElementById('mMsg');
        if (msg) msg.textContent = 'تم إرفاق نتيجة الترميم بالذكاء الاصطناعي جاهزة مع نموذج المتحف!';
        const form = document.getElementById('museumForm');
        if (form) form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });

      const askG = document.getElementById('haiAskGrandmaSite');
      if (askG && askGrandmaFromOutside) {
        askG.addEventListener('click', () => {
          askGrandmaFromOutside(card.suggestedQuestionAr || `احكيلي عن ${card.detectedElement}`, govEl.value || '');
        });
      }
    }

    goBtn.addEventListener('click', async () => {
      if (!origDataUrl) return;
      goBtn.disabled = true;
      setResPipe('gate');
      msgEl.textContent = 'جارٍ فحص الأمان والصلة...';
      const stageTimer = setTimeout(() => {
        setResPipe('edit');
        msgEl.textContent = curMode === 'reconstruct'
          ? 'الذكاء الاصطناعي يعيد إعمار المعلم تاريخياً مع الحفاظ على زاوية الصورة...'
          : 'الذكاء الاصطناعي يرمّم الصورة ويلونها بدقة تاريخية...';
      }, 1500);

      const r = await postApi({
        action: 'heritage_vision_edit',
        mode: curMode,
        image: origDataUrl,
        gov: govEl.value || '',
        siteHint: hintEl.value.trim(),
      }, 120000);

      clearTimeout(stageTimer);
      goBtn.disabled = false;
      if (!r.ok) {
        setResPipe('');
        msgEl.textContent = r.error || 'تعذّر إتمام المعالجة.';
        return;
      }
      setResPipe('compare');
      msgEl.textContent = r.cached ? 'تم استرجاع المعالجة المخزنة فوراً!' : 'تمت المعالجة بنجاح — اسحب فوق الصورة مباشرة للمقارنة.';
      renderComparison(r);
    });
  }
})();
