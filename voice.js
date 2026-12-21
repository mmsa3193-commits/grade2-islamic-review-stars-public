/* صوت نجمة
   1) ملفات صوتية مولَّدة مسبقًا (جودة ثابتة) — الوضع الافتراضي.
   2) صوت المتصفح (Web Speech) بديلًا: للنصوص المتغيرة أو عند اختيار المعلمة.
   لا موسيقى إطلاقًا. المؤثرات الخفيفة اختيارية ويمكن إيقافها. */
(function () {
  'use strict';
  const listeners = new Set();
  let audio = null, ctx = null, last = null, speakingToken = 0;
  const S = () => window.Store.state.settings;

  function emit(on, text) { listeners.forEach(fn => fn(on, text)); }

  function unlock() {
    if (!audio) { audio = new Audio(); audio.preload = 'auto'; }
    // تفعيل عنصر الصوت ضمن لمسة المستخدمة (ضروري في سفاري الآيباد)
    try {
      audio.muted = true; audio.src = 'assets/audio/star_added.mp3';
      const p = audio.play(); const done = () => { if (/star_added/.test(audio.src)) { try { audio.pause(); } catch (e) { } } audio.muted = false; };
      if (p && p.then) p.then(done, done); else done();
    } catch (e) { audio.muted = false; }
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) { ctx = null; }
    if ('speechSynthesis' in window) { try { speechSynthesis.getVoices(); } catch (e) { } }
  }

  function stop() {
    speakingToken++;
    if (audio) { try { audio.pause(); audio.removeAttribute('src'); audio.load(); } catch (e) { } }
    if ('speechSynthesis' in window) { try { speechSynthesis.cancel(); } catch (e) { } }
    emit(false, null);
  }

  function arabicVoices() {
    if (!('speechSynthesis' in window)) return [];
    return speechSynthesis.getVoices().filter(v => /^ar/i.test(v.lang));
  }
  function pickBrowserVoice() {
    const all = 'speechSynthesis' in window ? speechSynthesis.getVoices() : [];
    const chosen = all.find(v => v.voiceURI === S().browserVoice);
    if (chosen) return chosen;
    const ar = arabicVoices();
    // تفضيل الأصوات الأنثوية العربية المعروفة
    return ar.find(v => /laila|lana|mariam|zariyah|salma|hoda|amina|female|google/i.test(v.name)) || ar[0] || null;
  }

  function speakBrowser(text, token) {
    return new Promise(resolve => {
      if (token !== speakingToken) return resolve('stopped');
      if (!('speechSynthesis' in window)) return resolve('unsupported');
      const v = pickBrowserVoice();
      if (!v) return resolve('no-arabic');
      const u = new SpeechSynthesisUtterance(text);
      u.voice = v; u.lang = v.lang || 'ar-SA';
      u.rate = S().rate; u.pitch = S().pitch;
      u.onend = u.onerror = () => resolve('done');
      if (token !== speakingToken) return resolve('stopped');
      speechSynthesis.speak(u);
    });
  }

  function playFile(file, token) {
    return new Promise(resolve => {
      if (!audio) audio = new Audio();
      const a = audio;
      const done = (r) => { a.onended = a.onerror = null; resolve(r); };
      a.onended = () => done('done');
      a.onerror = () => done('error');
      a.src = 'assets/audio/' + file + '.mp3';
      a.playbackRate = 1; a.muted = false;
      if (token !== speakingToken) return done('stopped');
      const p = a.play();
      if (p && p.catch) p.catch(() => done('blocked'));
    });
  }

  /* speak({key, say, text}) — key: مفتاح الملف الصوتي، say: نص مشكول للنطق، text: نص الفقاعة */
  async function speak(opts) {
    stop();
    const token = speakingToken;
    last = opts;
    const text = opts.text || '';
    if (S().muted) { emit(true, text); setTimeout(() => token === speakingToken && emit(false, text), 2600); return 'muted'; }
    emit(true, text);
    const file = opts.key && window.AUDIO_MANIFEST[opts.key];
    let r = 'none';
    if (S().voiceMode === 'recorded' && file) r = await playFile(file, token);
    if (token !== speakingToken) return 'stopped';
    if (r !== 'done' && r !== 'stopped' && opts.say !== false) {
      const spoken = opts.say || text;
      if (spoken && (S().voiceMode === 'browser' || !file || r === 'blocked' || r === 'error')) {
        r = await speakBrowser(spoken, token);
        if (r === 'no-arabic' || r === 'unsupported') window.dispatchEvent(new CustomEvent('najma-novoice', { detail: r }));
        if (r !== 'done') await new Promise(res => setTimeout(res, 1800));
      }
    }
    if (token === speakingToken) emit(false, text);
    return r;
  }
  function repeat() { if (last) return speak(last); }

  /* مؤثرات خفيفة جدًا (بدون موسيقى) */
  function sfx(kind) {
    if (!S().sfx || S().muted || !ctx) return;
    const t = ctx.currentTime;
    const g = ctx.createGain(); g.connect(ctx.destination);
    const o = ctx.createOscillator();
    if (kind === 'tick') {
      o.type = 'triangle'; o.frequency.setValueAtTime(1400, t);
      g.gain.setValueAtTime(0.035, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      o.connect(g); o.start(t); o.stop(t + 0.05);
    } else if (kind === 'pop') {
      o.type = 'sine'; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(880, t + 0.12);
      g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g); o.start(t); o.stop(t + 0.2);
    } else if (kind === 'ding') {
      o.type = 'sine'; o.frequency.setValueAtTime(1318, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      o.connect(g); o.start(t); o.stop(t + 0.75);
    } else if (kind === 'soft') {
      o.type = 'sine'; o.frequency.setValueAtTime(330, t);
      g.gain.setValueAtTime(0.04, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      o.connect(g); o.start(t); o.stop(t + 0.3);
    }
  }

  window.Voice = {
    speak, stop, repeat, unlock, sfx, arabicVoices, pickBrowserVoice,
    onChange: fn => listeners.add(fn),
    hasFile: key => !!window.AUDIO_MANIFEST[key],
    get last() { return last; }
  };
})();
