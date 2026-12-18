/* حكاية وطن — وحدة الذكاء الاصطناعي:
   1) جدة الأردن الذكية (محادثة صوتية حية Gemini Live + RAG التراثي مع بديل آلي عبر voice_turn)
   2) استوديو ترميم وتلوين الصور وإعادة الإعمار البصري للمعالم مع مقارنة قبل/بعد وربط بالمتحف المصغّر */
(function () {
  'use strict';
  const API = 'https://esifpjjehdnpkhyilctv.supabase.co/functions/v1/volunteer-initiatives/hikaya';
  const GOVS = [
    ['', 'كل الأردن'], ['amman', 'عمّان'], ['irbid', 'إربد'], ['ajloun', 'عجلون'], ['jerash', 'جرش'],
    ['mafraq', 'المفرق'], ['zarqa', 'الزرقاء'], ['balqa', 'البلقاء'], ['madaba', 'مادبا'],
    ['karak', 'الكرك'], ['tafilah', 'الطفيلة'], ['maan', 'معان'], ['aqaba', 'العقبة'],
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

  /* =========================================================================
     1) «جدة الأردن الذكية» — Live Voice AI (WebSocket) + RAG + Turn-based Fallback
     ========================================================================= */
  const grandmaMount = document.getElementById('aiGrandmaMount');
  if (grandmaMount) {
    grandmaMount.innerHTML = `
      <div class="hai-box" id="haiGrandmaBox">
        <div class="hai-head">
          <h3>
            <span>جدة الأردن الذكية</span>
            <span class="hai-badge">صوت حي + RAG التراثي</span>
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
            <button type="button" class="btn ghost small" id="haiJudgeBtn">رمز التحكيم</button>
          </div>
        </div>
        <p class="note">تحدّث مباشرة بصوتك أو اكتب سؤالك عن تاريخ الأردن وقصص الجدات؛ تبحث الجدة أولاً في قصص الطلبة المعتمدة ودليل المعالم الـ 12 لتجيبك بدقة مع ذكر المصدر.</p>

        <div class="hai-orb-row">
          <button type="button" class="hai-mic" id="haiMicBtn" aria-label="بدء المحادثة الصوتية مع الجدة">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" y1="19" x2="12" y2="22"/>
            </svg>
          </button>
          <div class="hai-status">
            <b id="haiVoiceState">اضغط الميكروفون للتحدث مع الجدة</b>
            <span class="note" id="haiVoiceHint">يدعم البث الصوتي الفوري (Gemini 4 Live) مع بديل تلقائي لأي جهاز.</span>
          </div>
          <button type="button" class="btn ghost small" id="haiVoiceClear" hidden>مسح الحوار</button>
        </div>

        <div class="hai-text-ask">
          <input type="text" id="haiAskIn" maxlength="300" placeholder="أو اكتب سؤالك هنا: مثلاً «شو قصص الجدات عن عجلون؟» أو «احكيلي عن البترا»">
          <button type="button" class="btn" id="haiAskBtn">اسأل الجدة</button>
        </div>

        <div class="hai-transcript" id="haiTranscript" hidden aria-live="polite"></div>
        <div id="haiSourcesWrap" hidden>
          <p class="note" style="margin-bottom:6px;font-family:var(--display)">المصادر المستشهد بها من ذاكرة «حكاية وطن» (RAG):</p>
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
    const langSel = document.getElementById('haiLang');
    const govSel = document.getElementById('haiGov');

    document.getElementById('haiJudgeBtn').addEventListener('click', async () => {
      const cur = getJudge();
      const entered = window.prompt('أدخل رمز التحكيم السري لفتح الحصص المفتوحة للعرض (اتركه فارغاً للإلغاء):', cur);
      if (entered === null) return;
      const clean = entered.trim();
      if (!clean) { setJudge(''); toastMsg('تم إلغاء رمز التحكيم.'); return; }
      const chk = await postApi({ action: 'judge_check', judgePasscode: clean });
      if (chk.ok && chk.valid) {
        setJudge(clean);
        toastMsg('تم تفعيل وضع التحكيم المفتوح.');
      } else {
        setJudge('');
        toastMsg('رمز التحكيم غير صحيح.');
      }
    });

    const turns = [];
    function addTurn(role, text) {
      if (!text || !text.trim()) return;
      const last = turns[turns.length - 1];
      if (last && last.role === role && last.liveStream) {
        last.text += text;
        last.el.textContent = (role === 'user' ? 'أنت: ' : 'الجدة: ') + last.text;
      } else {
        const div = document.createElement('div');
        div.className = `hai-turn ${role}`;
        div.textContent = (role === 'user' ? 'أنت: ' : 'الجدة: ') + text;
        transEl.appendChild(div);
        turns.push({ role, text, el: div, liveStream: true });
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

    function renderSources(matches) {
      if (!Array.isArray(matches) || !matches.length) return;
      srcWrap.hidden = false;
      srcList.innerHTML = matches.map((m) => `
        <div class="hai-src-card">
          <strong>${esc(m.title)}</strong>
          <span>${esc(String(m.content || '').slice(0, 170))}${String(m.content || '').length > 170 ? '…' : ''}</span>
          <small>${esc(m.gov_ar || 'الأردن')} · ${esc(m.attribution || '')}</small>
        </div>`).join('');
    }

    clearBtn.addEventListener('click', () => {
      turns.length = 0;
      transEl.innerHTML = '';
      transEl.hidden = true;
      clearBtn.hidden = true;
      srcList.innerHTML = '';
      srcWrap.hidden = true;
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
      if (!live.ctx) return;
      const bytes = b64ToBytes(b64);
      const samples = bytes.length / 2;
      const buf = live.ctx.createBuffer(1, samples, 24000);
      const ch = buf.getChannelData(0);
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      for (let i = 0; i < samples; i++) ch[i] = view.getInt16(i * 2, true) / 32768;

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
      stateEl.textContent = message || 'اضغط الميكروفون للتحدث مع الجدة';
    }

    async function startLiveSession() {
      if (live.active) { stopLive(); return; }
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
          for (let i = 0; i < f32.length; i++) pcmBuf.push(f32[i]);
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
            stopLive('تأخر البث المباشر، جرّب الضغط للتسجيل.');
            startFallbackRecorder();
          }
        }, 5000);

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
            stateEl.textContent = 'متصل الآن — تكلّم مع الجدة مباشرة (اضغط للإيقاف)';
            hintEl.textContent = 'البث الصوتي الثنائي مفعّل: يمكنك مقاطعة الجدة في أي لحظة.';
          }

          if (msg.serverContent) {
            const sc = msg.serverContent;
            if (sc.interrupted) clearPlaybackQueue();
            if (sc.inputTranscription && sc.inputTranscription.text) addTurn('user', sc.inputTranscription.text);
            if (sc.outputTranscription && sc.outputTranscription.text) addTurn('model', sc.outputTranscription.text);
            if (sc.turnComplete) { finalizeStream('user'); finalizeStream('model'); }
            if (sc.modelTurn && Array.isArray(sc.modelTurn.parts)) {
              for (const p of sc.modelTurn.parts) {
                if (p.inlineData && p.inlineData.data) playPcm24k(p.inlineData.data);
              }
            }
          }

          if (msg.toolCall && Array.isArray(msg.toolCall.functionCalls)) {
            const responses = [];
            for (const fc of msg.toolCall.functionCalls) {
              if (fc.name === 'search_jordan_heritage') {
                const args = fc.args || {};
                const rag = await postApi({ action: 'rag_search', query: args.query || '', gov: args.gov || govSel.value || null, limit: 4 }, 15000);
                if (rag.ok && rag.matches) renderSources(rag.matches);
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
          if (live.active) stopLive('انتهت الجلسة الصوتية. اضغط للبدء من جديد.');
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
    let recAudioEl = null;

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
        stateEl.textContent = 'جارٍ تسجيل سؤالك... اضغط للإرسال';
        mediaRec.ondataavailable = (e) => { if (e.data && e.data.size) recChunks.push(e.data); };
        mediaRec.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          micBtn.classList.remove('live');
          const blob = new Blob(recChunks, { type: mediaRec.mimeType || 'audio/webm' });
          stateEl.textContent = 'الجدة تبحث في الذاكرة وتجهّز الرد...';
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
        stateEl.textContent = 'تعذّر الوصول للميكروفون — استخدم مربع الكتابة أدناه.';
      }
    }

    async function runVoiceTurn(payload) {
      askBtn.disabled = true;
      stateEl.textContent = 'الجدة تبحث في السجلات الموثّقة...';
      const history = turns.slice(-6).map((t) => ({ role: t.role, text: t.text }));
      const r = await postApi({
        action: 'voice_turn',
        lang: langSel.value,
        gov: govSel.value || null,
        history,
        ...payload,
      }, 60000);
      askBtn.disabled = false;
      if (!r.ok) {
        stateEl.textContent = r.error || 'تعذّر الرد الآن.';
        return;
      }
      if (r.transcript) addTurn('user', r.transcript);
      finalizeStream('user');
      if (r.reply) addTurn('model', r.reply);
      finalizeStream('model');
      if (r.sources) renderSources(r.sources);
      stateEl.textContent = 'اضغط الميكروفون للتحدث أو اكتب سؤالاً آخر';
      if (r.audioBase64) {
        if (recAudioEl) { try { recAudioEl.pause(); } catch {} }
        recAudioEl = new Audio(`data:${r.audioMime || 'audio/wav'};base64,${r.audioBase64}`);
        recAudioEl.play().catch(() => {});
      }
    }

    micBtn.addEventListener('click', startLiveSession);
    askBtn.addEventListener('click', () => {
      const q = askIn.value.trim();
      if (!q) { askIn.focus(); return; }
      askIn.value = '';
      if (live.active && live.setupDone && live.ws && live.ws.readyState === WebSocket.OPEN) {
        addTurn('user', q);
        finalizeStream('user');
        live.ws.send(JSON.stringify({ realtimeInput: { text: q } }));
        return;
      }
      runVoiceTurn({ text: q, wantAudio: true });
    });
    askIn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); askBtn.click(); }
    });
  }

  /* =========================================================================
     2) «استوديو ترميم وإحياء التاريخ» (ترميم الصور القديمة + إعادة إعمار المعالم)
     ========================================================================= */
  const restoreMount = document.getElementById('aiRestoreMount');
  if (restoreMount) {
    restoreMount.innerHTML = `
      <div class="hai-box" id="haiRestoreBox">
        <div class="hai-head">
          <h3>
            <span>استوديو الترميم وإحياء التاريخ بالذكاء الاصطناعي</span>
            <span class="hai-badge">قبل / بعد تفاعلي</span>
          </h3>
        </div>
        <p class="note">ارفع صورة تراثية قديمة لإصلاح تلفها وتلوينها تاريخياً، أو صورة معلم أثري متهدم لتوليد تصوّر بصري كيف كان في عزه قديماً مع الحفاظ على زاوية الصورة الأصلية.</p>

        <div class="hai-modes" role="group" aria-label="اختر نوع المعالجة">
          <button type="button" class="hai-mode" data-m="restore" aria-pressed="true">ترميم وتلوين صورة تراثية قديمة</button>
          <button type="button" class="hai-mode" data-m="reconstruct" aria-pressed="false">إعادة إعمار بصري لمعلم أثري متهدم</button>
        </div>

        <div class="hai-controls">
          <select id="haiResGov" aria-label="المحافظة">
            ${GOVS.map(([id, ar]) => `<option value="${id}">${esc(ar)}</option>`).join('')}
          </select>
          <input type="text" id="haiResHint" maxlength="100" style="flex:1;min-width:200px" placeholder="اسم المعلم أو وصف سريع (اختياري، مثلاً: مدرج جرش / ثوب سلطي)">
        </div>

        <div class="hai-drop" id="haiResDrop" role="button" tabindex="0">
          <b style="font-family:var(--display);font-size:18px">اضغط لاختيار صورة أو التقطها بالكاميرا</b>
          <span class="note">صورة أبيض وأسود، أداة تراثية، أو معلم أثري (يُضغط حجمها تلقائياً على جهازك)</span>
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
    let lastResult = null;

    const drop = document.getElementById('haiResDrop');
    const fileIn = document.getElementById('haiResFile');
    const goBtn = document.getElementById('haiResGo');
    const msgEl = document.getElementById('haiResMsg');
    const outEl = document.getElementById('haiResOut');
    const govEl = document.getElementById('haiResGov');
    const hintEl = document.getElementById('haiResHint');

    restoreMount.querySelectorAll('.hai-mode').forEach((btn) => {
      btn.addEventListener('click', () => {
        curMode = btn.dataset.m;
        restoreMount.querySelectorAll('.hai-mode').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        goBtn.textContent = curMode === 'reconstruct'
          ? 'ابدأ إعادة الإعمار البصري'
          : 'ابدأ الترميم بالذكاء الاصطناعي';
      });
    });

    function compressForAi(file) {
      return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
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
          resolve(c.toDataURL('image/jpeg', 0.86));
        };
        im.onerror = () => {
          URL.revokeObjectURL(url);
          reject(new Error('تعذّر قراءة الصورة المختارة.'));
        };
        im.src = url;
      });
    }

    async function pickFile(file) {
      if (!file) return;
      try {
        origDataUrl = await compressForAi(file);
        origFile = file;
        drop.innerHTML = `<img src="${origDataUrl}" alt="الصورة الأصلية المختارة">`;
        goBtn.disabled = false;
        msgEl.textContent = 'الصورة جاهزة. اضغط زر المعالجة للبدء.';
      } catch (e) {
        msgEl.textContent = e.message;
      }
    }

    drop.addEventListener('click', () => fileIn.click());
    drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileIn.click(); } });
    fileIn.addEventListener('change', () => { if (fileIn.files[0]) pickFile(fileIn.files[0]); fileIn.value = ''; });

    function renderComparison(result) {
      lastResult = result;
      const card = result.card || {};
      outEl.hidden = false;
      outEl.innerHTML = `
        <div class="hai-compare" id="haiComp">
          <img src="${esc(origDataUrl)}" alt="الأصل قبل الترميم">
          <div class="hai-after-layer" id="haiAfterLayer" style="clip-path: inset(0 0 0 50%)">
            <img src="${esc(result.restoredUrl)}" alt="النتيجة بعد المعالجة بالذكاء الاصطناعي">
          </div>
          <div class="hai-divider" id="haiDivider" style="left:50%"></div>
          <div class="hai-handle" id="haiHandle" style="left:50%">⇄</div>
          <span class="hai-lbl before">قبل</span>
          <span class="hai-lbl after">بعد (AI)</span>
        </div>
        <input type="range" class="hai-range" id="haiSlider" min="0" max="100" value="50" aria-label="اسحب للمقارنة بين قبل وبعد">
        <div class="hai-card-info">
          <div class="row" style="justify-content:space-between">
            <strong>${esc(card.detectedElement || 'صورة معالجة')}</strong>
            <span class="hai-badge warn">${esc(card.historicalEra || 'تراث أردني')}</span>
          </div>
          <p>${esc(card.changesSummaryAr || '')}</p>
          ${card.changesSummaryEn ? `<p class="note" dir="ltr">${esc(card.changesSummaryEn)}</p>` : ''}
          <p class="note">${esc(result.disclaimer || 'تصوّر بصري بالذكاء الاصطناعي للأغراض التعليمية.')}</p>
          <div class="row" style="margin-top:6px">
            <a class="btn ghost small" href="${esc(result.restoredUrl)}" target="_blank" rel="noopener" download="hikaya-restored.png">فتح / حفظ النتيجة</a>
            <button type="button" class="btn small" id="haiAttachMuseum">أرفقها مع قطعة في المتحف المصغّر</button>
          </div>
        </div>`;

      const slider = document.getElementById('haiSlider');
      const afterLayer = document.getElementById('haiAfterLayer');
      const divider = document.getElementById('haiDivider');
      const handle = document.getElementById('haiHandle');
      const applyPct = (pct) => {
        const clamped = Math.max(0, Math.min(100, Number(pct)));
        afterLayer.style.clipPath = `inset(0 0 0 ${clamped}%)`;
        divider.style.left = clamped + '%';
        handle.style.left = clamped + '%';
      };
      slider.addEventListener('input', () => applyPct(slider.value));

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
    }

    goBtn.addEventListener('click', async () => {
      if (!origDataUrl) return;
      goBtn.disabled = true;
      msgEl.textContent = curMode === 'reconstruct'
        ? 'الذكاء الاصطناعي يفحص المعلم ويعيد إعماره تاريخياً...'
        : 'الذكاء الاصطناعي يرمّم الصورة ويلونها بدقة تاريخية...';

      const r = await postApi({
        action: 'heritage_vision_edit',
        mode: curMode,
        image: origDataUrl,
        gov: govEl.value || '',
        siteHint: hintEl.value.trim(),
      }, 120000);

      goBtn.disabled = false;
      if (!r.ok) {
        msgEl.textContent = r.error || 'تعذّر إتمام المعالجة.';
        return;
      }
      msgEl.textContent = r.cached ? 'تم استرجاع المعالجة المخزنة فوراً!' : 'تمت المعالجة بنجاح — اسحب الشريط للمقارنة.';
      renderComparison(r);
    });
  }
})();
