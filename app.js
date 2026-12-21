/* رحلة نجوم الدراسات الإسلامية — منطق التطبيق */
(function () {
  'use strict';
  const C = window.CONTENT, Q = C.Q, QURAN = window.QURAN;
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const IMG = n => n === 'najma' ? 'assets/img/najma/najma.webp' : n.startsWith('art/') ? `assets/img/${n}.webp` : `assets/img/fluent/${n}.png`;
  const ar = n => Number(n).toLocaleString('ar-EG');
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const S = () => Store.state.settings;
  const cls = () => Store.cls();
  const EXPORT = /[?&]cards\b/.test(location.search);

  /* ================= التحجيم 16:9 ================= */
  function fit() {
    const st = $('#stage');
    const s = Math.min(window.innerWidth / 1600, window.innerHeight / 900);
    st.style.transform = `scale(${s})`;
  }

  /* ================= السماء والنجوم ================= */
  function buildSky(el, count) {
    let h = '';
    for (let i = 0; i < count; i++) {
      const big = Math.random() < .22;
      const s = big ? 14 + Math.random() * 16 : 3 + Math.random() * 5;
      h += `<i class="st${big ? ' big' : ''}" style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;--s:${s}px;--d:${(Math.random() * 1.8).toFixed(2)}s;--t:${(2.5 + Math.random() * 3).toFixed(2)}s;--o:${(.55 + Math.random() * .45).toFixed(2)}"></i>`;
    }
    el.innerHTML = h;
  }

  /* ================= نجمة: الكلام والمزاج ================= */
  let bubbleHideT = null;
  function activeBubble() {
    const scr = currentScreen;
    if (scr === 'intro') return $('#intro-bubble');
    if (scr === 'hub') return $('#hub-bubble');
    if (['asks', 'ask', 'splash', 'classes'].includes(scr)) return null;
    return S().dock ? $('#dock-bubble') : null;
  }
  Voice.onChange((on, text) => {
    $$('.najma').forEach(n => n.classList.toggle('talking', on));
    const b = activeBubble();
    $$('.bubble').forEach(x => { if (x !== b) x.classList.remove('show'); });
    if (!b) return;
    clearTimeout(bubbleHideT);
    if (on && text) { b.textContent = text; b.classList.add('show'); }
    else if (!on) bubbleHideT = setTimeout(() => b.classList.remove('show'), 1600);
  });
  function say(key, extra) {
    const text = (extra && extra.text) || C.PHRASE_TEXT[key] || '';
    return Voice.speak({ key, say: C.PHRASES[key], text });
  }
  function sayQ(q) { return Voice.speak({ key: 'q_' + q.id, say: q.say, text: C.strip(q.say) }); }
  let moodT = null;
  function mood(m, ms = 2200) {
    const all = $$('.najma');
    all.forEach(n => n.classList.remove('happy', 'cheer', 'gentle', 'think'));
    if (!m) return;
    m.split(' ').forEach(x => all.forEach(n => n.classList.add(x)));
    clearTimeout(moodT);
    moodT = setTimeout(() => all.forEach(n => n.classList.remove('happy', 'cheer', 'gentle', 'think')), ms);
  }
  function toast(msg, ms = 2600) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), ms);
  }

  /* ================= الاحتفال ================= */
  function burstAt(el, n = 12) {
    if (S().reduceMotion) return;
    const st = $('#stage').getBoundingClientRect(), r = el.getBoundingClientRect(), k = st.width / 1600;
    const x = (r.left + r.width / 2 - st.left) / k, y = (r.top + r.height / 2 - st.top) / k;
    const box = $('#celebrate');
    for (let i = 0; i < n; i++) {
      const s = document.createElement('img'); s.src = IMG(i % 3 ? 'star' : 'sparkles'); s.className = 'burst';
      const a = Math.PI * 2 * i / n, d = 140 + Math.random() * 120;
      s.style.left = (x - 28) + 'px'; s.style.top = (y - 28) + 'px';
      s.style.setProperty('--x', Math.cos(a) * d + 'px'); s.style.setProperty('--y', Math.sin(a) * d + 'px');
      box.appendChild(s); setTimeout(() => s.remove(), 1200);
    }
  }
  function rain(n = 36) {
    if (S().reduceMotion) return;
    const box = $('#celebrate');
    for (let i = 0; i < n; i++) {
      const s = document.createElement('img'); s.src = IMG(rnd(['star', 'glowing-star', 'sparkles', 'star'])); s.className = 'fall';
      s.style.left = Math.random() * 1560 + 'px';
      s.style.setProperty('--s', 36 + Math.random() * 40 + 'px'); s.style.setProperty('--d', 3.2 + Math.random() * 2.6 + 's');
      s.style.setProperty('--dl', Math.random() * 2.2 + 's'); s.style.setProperty('--r', (Math.random() * 540 - 270) + 'deg');
      box.appendChild(s); setTimeout(() => s.remove(), 8500);
    }
  }
  function party(title, sub) {
    const L = $('#layer');
    const d = document.createElement('div'); d.className = 'party';
    d.innerHTML = `<div class="inner">${najmaSVG('cheer happy')}<h2>${esc(title)}</h2><p>${esc(sub || '')}</p><button class="btn gold" data-x>رائع! ✨</button></div>`;
    L.appendChild(d);
    rain(48); say('celebrate'); Voice.sfx('ding');
    const close = () => { d.remove(); Voice.stop(); };
    d.querySelector('[data-x]').onclick = close;
    return d;
  }

  /* ================= النجوم ================= */
  function updateJar() {
    const c = cls(); if (!c) return;
    $('#jar-count').textContent = ar(c.jar);
  }
  function award(n, fromEl, meta) {
    const c = cls(); if (!c || !n) return;
    c.jar += n;
    const st = c.students.find(s => s.id === c.current);
    if (st) st.stars += n;
    Store.log(Object.assign({ kind: 'star', n, student: st ? st.id : null }, meta || {}));
    Store.save();
    if (fromEl) flyStar(fromEl);
    setTimeout(updateJar, 700);
  }
  function flyStar(fromEl) {
    if (S().reduceMotion) return updateJar();
    const st = $('#stage').getBoundingClientRect(), k = st.width / 1600;
    const a = fromEl.getBoundingClientRect(), b = $('#jar-chip').getBoundingClientRect();
    const s = document.createElement('img'); s.src = IMG('glowing-star'); s.className = 'fly-star';
    s.style.left = ((a.left + a.width / 2 - st.left) / k - 35) + 'px'; s.style.top = ((a.top + a.height / 2 - st.top) / k - 35) + 'px';
    $('#stage').appendChild(s);
    requestAnimationFrame(() => {
      s.style.transform = `translate(${(b.left - a.left - a.width / 2 + 30) / k}px, ${(b.top - a.top - a.height / 2 + 26) / k}px) scale(.5)`;
      s.style.opacity = '.3';
    });
    setTimeout(() => { s.remove(); const j = $('#jar-chip'); j.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 400 }); }, 900);
  }

  /* ================= التنقل ================= */
  let currentScreen = 'splash';
  const NO_BAR = ['splash', 'intro', 'classes'];
  const NO_DOCK = ['splash', 'intro', 'classes', 'hub', 'asks', 'ask'];
  const enter = {};
  function go(name, arg) {
    Voice.stop(); closeLayer();
    $$('.screen').forEach(s => s.classList.remove('active'));
    $('#s-' + name).classList.add('active');
    currentScreen = name;
    $('#topbar').classList.toggle('hidden', NO_BAR.includes(name));
    $('#dock').classList.toggle('hidden', NO_DOCK.includes(name) || !S().dock);
    if (enter[name]) enter[name](arg);
  }
  function closeLayer() { $('#layer').innerHTML = ''; }
  function refreshTop() {
    const c = cls(); if (!c) return;
    $('#class-chip').textContent = Store.CLASS_NAMES[Store.state.activeClass];
    const st = c.students.find(s => s.id === c.current);
    $('#student-chip').classList.toggle('hidden', !st);
    if (st) $('#student-name').textContent = st.name;
    $('#btn-mute').classList.toggle('off', S().muted);
    updateJar();
  }

  /* ================= الافتتاحية ================= */
  enter.intro = async () => {
    const scr = $('#s-intro'), rm = S().reduceMotion;
    scr.classList.remove('play', 'sc2-on'); void scr.offsetWidth;
    $('#intro-actions').classList.remove('show');
    const words = ['رحلة', '<span class="gold">نجوم</span>', 'الدراسات', 'الإسلامية'];
    $('#intro-title').innerHTML = words.map((w, i) => `<span class="w" style="animation-delay:${.5 + i * .22}s">${w}</span>`).join(' ');
    scr.classList.add('play');
    const tok = ++introTok;
    const alive = () => tok === introTok && currentScreen === 'intro';
    // المشهد الأول: نجمة ترحّب بجانب الكتاب
    await wait(rm ? 150 : 900);
    if (!alive()) return;
    mood('happy', 3000);
    const r = await Promise.race([say('intro_welcome'), wait(9000)]);
    if (!alive()) return;
    if (r !== 'done') await wait(1600);
    if (!alive()) return;
    // المشهد الثاني: لوحة العنوان
    scr.classList.add('sc2-on');
    await wait(rm ? 100 : 700);
    if (!alive()) return;
    $('#intro-actions').classList.add('show');
    say('open_title');
  };
  let introTok = 0;

  /* ================= الفصول ================= */
  enter.classes = () => {
    const planets = { c1: 'moon', c2: 'seedling', c3: 'tulip' };
    $('#class-cards').innerHTML = Store.CLASS_IDS.map(id => {
      const c = Store.state.classes[id];
      return `<button class="class-card ${id}" data-c="${id}"><img class="planet" src="${IMG(planets[id])}" alt="">
        <div class="cname">${Store.CLASS_NAMES[id]}</div>
        <div class="cmeta"><span>👧 ${ar(c.students.length)} طالبة</span><span>⭐ ${ar(c.jar)}</span></div>
        ${c.demo ? '<div class="cmeta"><span>أسماء تجريبية</span></div>' : ''}</button>`;
    }).join('');
    $$('.class-card').forEach(b => b.onclick = () => {
      Store.state.activeClass = b.dataset.c; Store.save(true);
      Voice.sfx('pop'); refreshTop(); go('hub', true);
    });
    say('choose_class');
  };

  /* ================= الخريطة ================= */
  const HUB = [
    { id: 'names', title: 'عجلة الأسماء', sub: 'من صاحبة الدور؟', img: 'crown', bg: 'linear-gradient(160deg,#ffe3f0,#ffc3de)' },
    { id: 'qwheel', title: 'عجلة الأسئلة', sub: 'حسب المادة ونوع التحدي', img: 'question', bg: 'linear-gradient(160deg,#dafff3,#9ff0d6)' },
    { id: 'envelopes', title: 'أظرف المفاجآت', sub: 'افتحي ظرفًا واكتشفي', img: 'art/gift', bg: 'linear-gradient(160deg,#fff3cc,#ffe08a)' },
    { id: 'asks', title: 'نجمة تسأل', sub: 'أسئلة مصوّرة بصوت نجمة', img: 'najma', bg: 'linear-gradient(160deg,#efe7ff,#cdb8f5)' },
    { id: 'ask', title: 'اسألي نجمة', sub: 'بطاقة أو كتابة أو ميكروفون', img: 'speech', bg: 'linear-gradient(160deg,#e0f2ff,#b6dcff)' },
    { id: 'challenges', title: 'ساحة التحديات', sub: 'ألعاب وبطاقات مصوّرة', img: 'art/trophy', bg: 'linear-gradient(160deg,#fff3cc,#ffd0a8)' },
    { id: 'jar', title: 'صندوق النجوم', sub: 'نجوم الفصل والاحتفال', img: 'art/star', bg: 'linear-gradient(160deg,#ffe3f0,#efe7ff)' },
    { id: 'surahs', title: 'سور الحفظ', sub: 'ثماني سور بالرسم العثماني', img: 'art/book', bg: 'linear-gradient(160deg,#fff7e0,#f6e2b8)' }
  ];
  enter.hub = (fresh) => {
    $('#hub-najma-slot').innerHTML = `<div class="hub-najma">${najmaSVG('')}</div>`;
    $('#hub-grid').innerHTML = HUB.map(t => `<button class="tile" data-go="${t.id}" style="--tile-bg:${t.bg}"><img src="${IMG(t.img)}" alt=""><b>${t.title}</b><small>${t.sub}</small></button>`).join('');
    $$('#hub-grid .tile').forEach(b => b.onclick = () => { Voice.sfx('pop'); go(b.dataset.go); });
    refreshTop();
    const c = cls();
    if (c && c.demo && fresh) setTimeout(() => toast('الأسماء الحالية تجريبية — استوردي قوائم الفصول أو اكتبيها من ⚙️ لوحة المعلمة', 4200), 900);
    say('hub_welcome');
  };

  /* ================= عجلة الأسماء ================= */
  let namesWheel;
  enter.names = () => {
    if (!namesWheel) namesWheel = new Wheel($('#names-wheel'), () => { Voice.sfx('tick'); pointerTick('#names-wheel-wrap'); });
    drawNames();
    sceneFirst('names', '02-wheel', 'open_wheel');
  };
  function pointerTick(sel) { const p = $(sel + ' .wheel-pointer'); p.classList.remove('tick'); void p.getBoundingClientRect(); p.classList.add('tick'); }
  function drawNames() {
    const c = cls();
    namesWheel.setItems(c.students.map((s, i) => ({ label: s.name, dim: c.picked.includes(s.id), color: window.WHEEL_PALETTE[i % 8] })));
    const done = c.picked.length, all = c.students.length;
    $('#names-progress').style.width = (all ? done / all * 100 : 0) + '%';
    $('#names-progress-text').textContent = all ? `شاركت ${ar(done)} من ${ar(all)} طالبة في هذه الجولة` : 'أضيفي أسماء الطالبات من لوحة المعلمة';
  }
  async function spinNames() {
    const c = cls();
    if (namesWheel.spinning) return;
    if (c.students.length < 2) { toast('أضيفي اسمين على الأقل من لوحة المعلمة'); return openTeacher('names'); }
    let remaining = c.students.filter(s => !c.picked.includes(s.id));
    if (!remaining.length) { c.picked = []; drawNames(); remaining = c.students.slice(); }
    const target = rnd(remaining);
    const idx = c.students.indexOf(target);
    $('#names-spin').disabled = true;
    say('spin');
    await namesWheel.spin(idx, { duration: S().reduceMotion ? 900 : 5600 });
    c.picked.push(target.id); c.current = target.id;
    Store.log({ kind: 'pick', student: target.id }); Store.save(true);
    drawNames(); refreshTop();
    $('#names-spin').disabled = false;
    showNameCard(target, c.picked.length === c.students.length);
  }
  function showNameCard(st, roundDone) {
    const key = rnd(['name_1', 'name_2', 'name_3', 'name_4', 'name_5']);
    const d = document.createElement('div'); d.className = 'namecard';
    const pos = [[6, 8], [86, 6], [4, 70], [88, 72], [46, -4], [20, 88], [72, 90]];
    d.innerHTML = `<div class="card"><div class="stars-row">${pos.map((p, i) => `<img src="${IMG(i % 2 ? 'glowing-star' : 'star')}" style="left:${p[0]}%;top:${p[1]}%;animation-delay:${i * .2}s" alt="">`).join('')}</div>
      <img class="mascot" src="assets/img/art/mascot.webp" alt=""><div class="who">✨ نجمة الدور ✨</div><div class="nm">${esc(st.name)}</div>
      <div class="cheer">${esc(C.PHRASE_TEXT[key])}</div>
      <div class="actions">
        <button class="btn mint sm" data-a="qwheel"><img src="${IMG('question')}" alt="">عجلة الأسئلة</button>
        <button class="btn gold sm" data-a="envelopes"><img src="${IMG('love-letter')}" alt="">ظرف مفاجأة</button>
        <button class="btn sm" data-a="asks"><img src="${IMG('najma')}" alt="">نجمة تسأل</button>
        <button class="btn ghost sm" data-a="close">إغلاق</button>
      </div></div>`;
    $('#layer').appendChild(d);
    burstAt(d.querySelector('.nm'), 16); Voice.sfx('ding'); mood('happy cheer', 2000);
    say(key).then(() => { if (roundDone && document.body.contains(d)) say('names_round_done'); });
    d.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
      const a = b.dataset.a; d.remove();
      if (a !== 'close') go(a); else Voice.stop();
    });
  }

  /* ================= بطاقة السؤال (مشتركة) ================= */
  function surahRef(ref) { const [s, a] = ref.split(':'); return `[${QURAN.surahNames[s]}: ${ar(+a)}]`; }
  function ayahHTML(ref, words) {
    let t = QURAN.ayat[ref]; if (!t) return '';
    if (words) { const w = t.split(' '); t = (words[0] > 0 ? '... ' : '') + w.slice(words[0], words[1] + 1).join(' ') + (words[1] < w.length - 1 ? ' ...' : ''); }
    return `<span class="quran">﴿${t}﴾ <small style="font-family:var(--font);font-size:.55em;color:var(--ink-2)">${surahRef(ref)}</small></span>`;
  }
  function ayatRange(a, b) {
    const [s, x] = a.split(':'), y = +b.split(':')[1];
    let h = '';
    for (let i = +x; i <= y; i++) h += `${QURAN.ayat[s + ':' + i]} ﴿${ar(i)}﴾ `;
    return `<span class="quran">${h}</span><small>${'[سورة ' + QURAN.surahNames[s] + ']'}</small>`;
  }
  const lastWord = ref => { const w = QURAN.ayat[ref].split(' '); return w[w.length - 1]; };
  const isPicture = q => q.type === 'picture' || (q.type === 'mcq' && q.options && q.options.every(o => o.img));
  function displayType(q) { return isPicture(q) && q.type === 'mcq' ? 'picture' : q.type; }

  function renderQuestion(q, mount, opt = {}) {
    const T = C.TYPES[displayType(q)], L = C.LESSONS[q.lesson], SUB = C.SUBJECTS[L.subject];
    const card = document.createElement('div');
    card.className = 'qcard'; card.dataset.q = q.id;
    card.style.setProperty('--qc', T.color); card.style.setProperty('--sc', SUB.color);
    card.innerHTML = `<div class="qhead"><span class="qtype"><img src="${IMG(T.icon)}" alt="">${T.name}</span>
      <span class="qtag subj">${SUB.name}</span><span class="qtag">${esc(L.name)}</span>
      <div class="qtools">${opt.export ? '' : `<button class="icon-btn" data-t="repeat" title="إعادة السؤال"><svg viewBox="0 0 24 24" fill="#7c4dff"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.5a5 5 0 0 1 0 7" stroke="#7c4dff" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg></button>
      ${opt.closable ? '<button class="icon-btn" data-t="close" title="إغلاق"><svg viewBox="0 0 24 24" stroke="#7c4dff" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' : ''}`}</div></div>
      <div class="qtext">${esc(q.text)}</div>
      ${q.ayah ? `<div class="qayah">${ayahHTML(q.ayah)}</div>` : ''}
      <div class="qbody"></div><div class="feedback"></div><div class="qfoot"></div>`;
    mount.appendChild(card);
    const body = card.querySelector('.qbody'), fb = card.querySelector('.feedback'), foot = card.querySelector('.qfoot');
    let wrongs = 0, finished = false;
    const api = { card, q, get finished() { return finished; } };

    const tools = card.querySelector('[data-t=repeat]');
    if (tools) tools.onclick = () => sayQ(q);
    const closeB = card.querySelector('[data-t=close]');
    if (closeB) closeB.onclick = () => { Voice.stop(); opt.onClose && opt.onClose(); };

    function explainHTML() {
      let h = '';
      if (q.explain) h += esc(q.explain);
      if (q.ref) h += ayahHTML(q.ref, q.refWords);
      if (!h) { const c = card.querySelector('[data-ok="1"]'); if (c && c.textContent.trim()) h = 'الإجابة الصحيحة: ' + esc(c.textContent.trim()); }
      return h ? `<div class="explain">${h}</div>` : '';
    }
    function finish(ok, el) {
      if (finished) return; finished = true;
      if (ok) {
        Voice.sfx('ding'); mood('happy cheer', 2400); if (el) burstAt(el, 14);
        say(rnd(['correct_1', 'correct_2', 'correct_3', 'correct_4']));
        if (!opt.noStars) award(q.bonus || 1, el, { q: q.id, result: 'correct' });
      } else {
        mood('gentle', 2400); say('reveal_gentle');
        Store.log({ kind: 'answer', q: q.id, result: 'revealed', student: cls() && cls().current });
      }
      if (!opt.export) {
        fb.innerHTML = explainHTML();
        if (opt.footer) opt.footer(foot, ok);
      }
      opt.onDone && opt.onDone(ok);
    }
    function wrong(el) {
      wrongs++;
      Voice.sfx('soft'); mood('gentle', 2200);
      if (el) { el.classList.add('wrong'); }
      const maxTries = opt.maxTries || 2;
      if (wrongs >= maxTries) return 'reveal';
      say(wrongs === 1 && q.hint ? 'wrong_3' : rnd(['wrong_1', 'wrong_2']));
      if (q.hint) fb.innerHTML = `<span class="hint"><img src="${IMG('bulb')}" alt="">${esc(q.hint)}</span>`;
      return 'retry';
    }

    /* ----- اختيار من متعدد / مصور / موقف / أكملي الآية / صح وخطأ ----- */
    if (['mcq', 'picture', 'situation', 'complete', 'tf'].includes(q.type)) {
      let opts;
      if (q.type === 'tf') opts = [{ html: '<span class="big">✓</span>صح', ok: q.answer === true, cls: 'tf-true' }, { html: '<span class="big">✗</span>خطأ', ok: q.answer === false, cls: 'tf-false' }];
      else if (q.type === 'complete') {
        const w = QURAN.ayat[q.ref].split(' ');
        card.querySelector('.qtext').insertAdjacentHTML('afterend', `<div class="qayah"><span class="quran">﴿${w.slice(0, -1).join(' ')} <span class="blank">؟</span>﴾</span> <small style="font-size:22px;color:var(--ink-2)">${surahRef(q.ref)}</small></div>`);
        opts = shuffle([q.ref].concat(q.distract).map((r, i) => ({ html: `<span class="quran">${lastWord(r)}</span>`, ok: i === 0 })));
      } else opts = shuffle(q.options.map((o, i) => ({
        html: o.ayah ? `<span class="quran">﴿${QURAN.ayat[o.ayah]}﴾</span>` : `${o.img ? `<img src="${IMG(o.img)}" alt="">` : ''}<span>${esc(o.t)}</span>`,
        ok: i === q.answer, img: !!o.img, long: (o.t || '').length > 22
      })));
      const box = document.createElement('div'); box.className = 'opts'; box.style.setProperty('--n', opts.length);
      opts.forEach(o => {
        const b = document.createElement('button');
        b.className = 'opt' + (o.cls ? ' ' + o.cls : '') + (o.img ? ' has-img' : '') + (o.long ? ' small-txt' : '');
        b.innerHTML = o.html; b.dataset.ok = o.ok ? '1' : '0';
        b.onclick = () => {
          if (finished || b.classList.contains('wrong')) return;
          if (q.type === 'complete' && o.ok) card.querySelector('.blank').innerHTML = lastWord(q.ref);
          if (o.ok) { b.classList.add('correct'); finish(true, b); }
          else if (wrong(b) === 'reveal') { box.querySelector('[data-ok="1"]').classList.add('correct'); if (q.type === 'complete') card.querySelector('.blank').innerHTML = lastWord(q.ref); finish(false, null); }
        };
        box.appendChild(b);
      });
      body.appendChild(box);
    }

    /* ----- اكتشفي الخطأ ----- */
    else if (q.type === 'spot') {
      body.innerHTML = `<div class="tokens">${q.tokens.map((t, i) => `<button class="token" data-i="${i}">${esc(t)}</button>`).join('')}</div><div class="fixes" style="margin-top:22px"></div>`;
      let found = false;
      body.querySelectorAll('.token').forEach(tk => tk.onclick = () => {
        if (finished || found) return;
        if (+tk.dataset.i === q.wrong) {
          found = true; tk.classList.add('found'); Voice.sfx('pop'); mood('happy', 1500); say('spot_found');
          fb.innerHTML = '';
          const fx = body.querySelector('.fixes');
          shuffle(q.fixes.map((f, i) => ({ f, ok: i === 0 }))).forEach(o => {
            const b = document.createElement('button'); b.className = 'opt'; b.textContent = o.f; b.dataset.ok = o.ok ? '1' : '0';
            b.onclick = () => {
              if (finished || b.classList.contains('wrong')) return;
              if (o.ok) { tk.textContent = o.f; tk.classList.add('fixed'); b.classList.add('correct'); finish(true, tk); }
              else if (wrong(b) === 'reveal') { tk.textContent = q.fixes[0]; tk.classList.add('fixed'); finish(false); }
            };
            fx.appendChild(b);
          });
        } else {
          tk.classList.remove('wrong'); void tk.offsetWidth; tk.classList.add('wrong');
          if (wrong(null) === 'reveal') { const t = body.querySelector(`.token[data-i="${q.wrong}"]`); t.classList.add('found'); setTimeout(() => { t.textContent = q.fixes[0]; t.classList.add('fixed'); }, 600); finish(false); }
        }
      });
    }

    /* ----- رتبي البطاقات ----- */
    else if (q.type === 'order') {
      const items = q.items ? q.items.map(x => ({ html: `${x.img ? `<img src="${IMG(x.img)}" alt="">` : ''}<span>${esc(x.t)}</span>` }))
        : q.ayatOrder.map(r => ({ html: `<span class="quran">${QURAN.ayat[r]}</span>` }));
      items.forEach((x, i) => x.i = i);
      const n = items.length;
      body.innerHTML = `<div class="order-slots" style="--n:${n}">${items.map((_, i) => `<div class="slot" data-s="${i}"><span class="num">${ar(i + 1)}</span></div>`).join('')}</div>
        <div class="order-pool" style="--n:${n};margin-top:22px"></div>`;
      const pool = body.querySelector('.order-pool');
      let next = 0, errs = 0;
      let order = shuffle(items); if (n > 1 && order.every((x, i) => x.i === i)) order = order.reverse();
      order.forEach(x => {
        const b = document.createElement('button'); b.className = 'opt'; b.innerHTML = x.html; b.dataset.i = x.i;
        b.onclick = () => {
          if (finished || b.classList.contains('used')) return;
          if (x.i === next) {
            const slot = body.querySelector(`.slot[data-s="${next}"]`);
            slot.insertAdjacentHTML('beforeend', x.html); slot.classList.add('filled'); b.classList.add('used'); Voice.sfx('pop');
            next++;
            if (next === n) {
              finished = true; Voice.sfx('ding'); mood('happy cheer'); burstAt(body.querySelector('.order-slots'), 18); say('order_done');
              if (!opt.noStars) award(1, body.querySelector('.order-slots'), { q: q.id, result: 'correct' });
              fb.innerHTML = explainHTML(); if (opt.footer) opt.footer(foot, true); opt.onDone && opt.onDone(true);
            }
          } else {
            errs++; b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 500);
            Voice.sfx('soft'); mood('gentle', 1500);
            if (errs === 1 || errs % 3 === 0) say(rnd(['wrong_1', 'wrong_2']));
            fb.innerHTML = `<span class="hint"><img src="${IMG('bulb')}" alt="">ابحثي عن البطاقة رقم ${ar(next + 1)}</span>`;
          }
        };
        pool.appendChild(b);
      });
    }

    /* ----- شفهي / تحدي المجموعة / مفاجأة: لا تُكشف الإجابة قبل المحاولة ----- */
    else {
      const bonus = q.bonus || 1;
      body.innerHTML = `<div class="reveal-box"><img src="${IMG(q.type === 'group' ? 'handshake' : q.type === 'surprise' ? 'gift' : 'speech')}" alt="">
        <div>${q.type === 'group' ? 'فكّرن معًا ثم أجبن بصوتٍ واضح' : 'أجيبي أولًا، ثم نكشف الإجابة معًا'}${q.type === 'surprise' ? ` • جائزة المفاجأة: ${ar(bonus)} نجمة` : ''}</div>
        ${opt.export ? '' : '<button class="btn mint sm" data-r>انتهت المحاولة؟ اكشفي الإجابة</button>'}</div>`;
      const r = body.querySelector('[data-r]');
      if (r) r.onclick = () => {
        let ans = q.answerText ? esc(q.answerText) : '';
        if (q.ref) ans += ayahHTML(q.ref, q.refWords);
        if (q.answerAyat) ans += ayatRange(q.answerAyat[0], q.answerAyat[1]);
        body.innerHTML = `<div class="answer-box">${ans}</div>`;
        say('oral_reveal'); Voice.sfx('pop');
        foot.innerHTML = `<button class="btn mint sm" data-g="ok"><img src="${IMG('glowing-star')}" alt="">أجابت إجابةً صحيحة +${ar(bonus)}</button>
          <button class="btn ghost sm" data-g="try"><img src="${IMG('sparkling-heart')}" alt="">محاولة جميلة</button>`;
        foot.querySelectorAll('[data-g]').forEach(g => g.onclick = () => {
          const ok = g.dataset.g === 'ok';
          finished = true; foot.innerHTML = '';
          if (ok) { Voice.sfx('ding'); mood('happy cheer'); burstAt(g, 14); say(rnd(['correct_1', 'correct_2', 'correct_3'])); if (!opt.noStars) award(bonus, g, { q: q.id, result: 'correct' }); }
          else { mood('gentle'); say('wrong_2'); Store.log({ kind: 'answer', q: q.id, result: 'try', student: cls() && cls().current }); }
          if (opt.footer) opt.footer(foot, ok); opt.onDone && opt.onDone(ok);
        });
      };
    }
    return api;
  }

  function pickQuestion(filter) {
    const c = cls();
    const pool = Q.filter(filter);
    if (!pool.length) return null;
    let fresh = pool.filter(q => !c.seen.includes(q.id));
    if (!fresh.length) { c.seen = c.seen.filter(id => !pool.some(q => q.id === id)); fresh = pool; }
    const q = rnd(fresh); c.seen.push(q.id); Store.save();
    return q;
  }
  function openQuestionModal(q, { intro = true } = {}) {
    const m = document.createElement('div'); m.className = 'qmodal';
    $('#layer').appendChild(m);
    const close = () => { Voice.stop(); m.remove(); };
    renderQuestion(q, m, {
      closable: true, onClose: close,
      footer: (foot) => { foot.innerHTML += `<button class="btn sm" data-c>إغلاق ✓</button>`; foot.querySelector('[data-c]').onclick = close; }
    });
    const T = C.TYPES[displayType(q)];
    if (intro && T.intro) say(T.intro).then(r => { if (document.body.contains(m) && r !== undefined) sayQ(q); });
    else sayQ(q);
    return m;
  }

  /* ================= عجلة الأسئلة ================= */
  let qWheel, qFilter = 'all';
  const QW_ALL = [
    { label: 'التوحيد', f: q => C.LESSONS[q.lesson].subject === 'tawheed', color: '#8b5cf6' },
    { label: 'الفقه والسلوك', f: q => C.LESSONS[q.lesson].subject === 'fiqh', color: '#3fd6ad' },
    { label: 'القرآن الكريم', f: q => C.LESSONS[q.lesson].subject === 'quran', color: '#f06aa8' },
    { label: 'اكتشفي الخطأ', f: q => q.type === 'spot', color: '#ffc83d' },
    { label: 'صح أو خطأ', f: q => q.type === 'tf', color: '#a78bfa' },
    { label: 'موقف حياتي', f: q => q.type === 'situation', color: '#5eead4' },
    { label: 'تحدي المجموعة', f: q => q.type === 'group', color: '#ff8fc4' },
    { label: 'سؤال مفاجأة', f: q => q.type === 'surprise', color: '#ffd86b' }
  ];
  function qwSegments() {
    if (qFilter === 'all') return QW_ALL;
    const subj = q => C.LESSONS[q.lesson].subject === qFilter;
    const types = [...new Set(Q.filter(subj).map(displayType))];
    return types.map((t, i) => ({ label: C.TYPES[t].name, f: q => subj(q) && displayType(q) === t, color: window.WHEEL_PALETTE[i % 8] }));
  }
  enter.qwheel = () => {
    if (!qWheel) qWheel = new Wheel($('#q-wheel'), () => { Voice.sfx('tick'); pointerTick('#q-wheel-wrap'); });
    const F = [['all', 'كل المواد'], ['tawheed', 'التوحيد'], ['fiqh', 'الفقه والسلوك'], ['quran', 'القرآن الكريم']];
    $('#q-filter').innerHTML = F.map(([k, n]) => `<button data-f="${k}" class="${k === qFilter ? 'on' : ''}">${n}</button>`).join('');
    $$('#q-filter button').forEach(b => b.onclick = () => { qFilter = b.dataset.f; enter.qwheel(); Voice.sfx('pop'); });
    const segs = qwSegments();
    qWheel.setItems(segs);
    $('#q-wheel-desc').textContent = qFilter === 'all' ? 'ثلاث مواد وخمسة أنواع تحدٍّ. تتوقف العجلة على قسمٍ، فتختار نجمة سؤالًا لم يُطرح بعد.' :
      `أنواع التحدي المتاحة في ${C.SUBJECTS[qFilter].name}: ${segs.map(s => s.label).join('، ')}.`;
    say('qwheel');
  };
  async function spinQ() {
    if (qWheel.spinning) return;
    const segs = qwSegments();
    const idx = Math.floor(Math.random() * segs.length);
    $('#q-spin').disabled = true;
    Voice.stop();
    await qWheel.spin(idx, { duration: S().reduceMotion ? 900 : 5200 });
    $('#q-spin').disabled = false;
    const q = pickQuestion(segs[idx].f);
    if (q) { toast('✨ ' + segs[idx].label); openQuestionModal(q); }
  }

  /* ================= الأظرف ================= */
  const ENV_TYPES = ['picture', 'tf', 'spot', 'situation', 'oral', 'group', 'surprise'];
  const ENV_COLORS = { picture: '#8b5cf6', tf: '#17b890', spot: '#f0a92a', situation: '#ec5c9c', oral: '#6366f1', group: '#14a8a0', surprise: '#e11d74' };
  let envBoard = null;
  function newBoard() {
    const used = new Set();
    const board = [];
    ENV_TYPES.forEach(t => {
      const pool = shuffle(Q.filter(q => (t === 'picture' ? isPicture(q) : q.type === t)));
      pool.slice(0, 2).forEach(q => { used.add(q.id); board.push({ t, q: q.id, done: false }); });
    });
    envBoard = { cls: Store.state.activeClass, items: shuffle(board) };
  }
  enter.envelopes = () => {
    if (!envBoard || envBoard.cls !== Store.state.activeClass || envBoard.items.every(e => e.done)) newBoard();
    renderEnvelopes(); if (!sceneFirst('envelopes', '03-envelopes', 'open_envelopes')) say('envelopes_intro');
  };
  function renderEnvelopes() {
    $('#env-grid').innerHTML = envBoard.items.map((e, i) => `<button class="env ${e.done ? 'done' : ''}" data-i="${i}" style="--ec:${ENV_COLORS[e.t]};animation-delay:${i * .04}s">
      <div class="e-body"></div><div class="e-letter"><img src="${IMG(C.TYPES[e.t].icon)}" alt=""></div><div class="e-front"></div><div class="e-flap"></div>
      <div class="e-seal"><img src="${IMG('star')}" alt=""></div><span class="e-num">${ar(i + 1)}</span><span class="e-label">${C.TYPES[e.t].name}</span></button>`).join('');
    $('#env-legend').innerHTML = ENV_TYPES.map(t => `<span><i style="--ec:${ENV_COLORS[t]}"></i>${C.TYPES[t].name}</span>`).join('');
    $$('#env-grid .env').forEach(b => b.onclick = async () => {
      const e = envBoard.items[+b.dataset.i];
      if (e.done || b.classList.contains('open')) return;
      b.classList.add('open'); Voice.sfx('pop'); Voice.stop();
      await wait(S().reduceMotion ? 100 : 1100);
      e.done = true; b.classList.add('done');
      openQuestionModal(Q.find(q => q.id === e.q));
    });
  }

  /* ================= نجمة تسأل ================= */
  let asksFilter = 'all', asksCount = 0;
  enter.asks = () => {
    $('#asks-najma-slot').innerHTML = najmaSVG('');
    const F = [['all', 'الكل'], ['tawheed', 'التوحيد'], ['fiqh', 'الفقه'], ['quran', 'القرآن']];
    $('#asks-filter').innerHTML = F.map(([k, n]) => `<button data-f="${k}" class="${k === asksFilter ? 'on' : ''}">${n}</button>`).join('');
    $$('#asks-filter button').forEach(b => b.onclick = () => { asksFilter = b.dataset.f; enter.asks(); });
    asksCount = 0; nextAsk(true);
  };
  function nextAsk(first) {
    const area = $('#asks-area'); area.innerHTML = '';
    const q = pickQuestion(q => ['mcq', 'picture', 'situation', 'complete', 'tf'].includes(q.type) && (asksFilter === 'all' || C.LESSONS[q.lesson].subject === asksFilter));
    if (!q) return;
    renderQuestion(q, area, {
      footer: (foot) => { foot.innerHTML = `<button class="btn sm" data-n><img src="${IMG('najma')}" alt="">سؤال جديد من نجمة</button>`; foot.querySelector('[data-n]').onclick = () => nextAsk(); }
    });
    mood('think', 1500);
    if (first) say('najma_asks_intro').then(r => { if (currentScreen === 'asks' && r !== 'stopped') sayQ(q); });
    else sayQ(q);
    asksCount++;
  }

  /* ================= اسألي نجمة ================= */
  const norm = s => (s || '').replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[^\u0600-\u06FF\s]/g, ' ').replace(/\s+/g, ' ').trim();
  function matchAnswer(text) {
    const t = ' ' + norm(text) + ' ';
    if (t.trim().length < 2) return null;
    let best = null, score = 0;
    C.ANSWERS.forEach(a => {
      let s = 0;
      a.keys.forEach(k => { const nk = norm(k); if (nk.length >= 2 && t.includes(nk)) s += nk.length + (nk.includes(' ') ? 4 : 0); });
      if (norm(a.q) === t.trim()) s += 100;
      if (s > score) { score = s; best = a; }
    });
    return score >= 3 ? best : null;
  }
  function addMsg(html, who, extra) {
    const m = document.createElement('div'); m.className = 'msg ' + who + (extra ? ' ' + extra : ''); m.innerHTML = html;
    const ch = $('#chat'); ch.appendChild(m); ch.scrollTop = ch.scrollHeight; return m;
  }
  function ask(text) {
    if (!text || !text.trim()) return;
    addMsg(esc(text), 'me');
    const a = matchAnswer(text);
    if (a) {
      addMsg(`${esc(a.a)}${a.ref ? ayahHTML(a.ref, a.refWords) : ''}<span class="src">📚 من بنك إجابات نجمة المراجَع</span>`, 'bot');
      mood('happy', 2500); Voice.speak({ key: 'a_' + a.id, say: a.say, text: '' });
    } else {
      addMsg(`${esc(C.PHRASE_TEXT.ask_unknown)}<span class="src">👩‍🏫 سؤالٌ للمعلمة</span>`, 'bot', 'unknown');
      mood('think gentle', 2500); say('ask_unknown', { text: '' });
    }
  }
  enter.ask = () => {
    $('#ask-najma-slot').innerHTML = najmaSVG('');
    $('#chat').innerHTML = '';
    addMsg(esc(C.PHRASE_TEXT.ask_greeting), 'bot');
    $('#ask-cards').innerHTML = shuffle(C.ANSWERS).slice(0, 8).map(a => `<button data-a="${a.id}">${esc(a.q)}</button>`).join('');
    $$('#ask-cards button').forEach(b => b.onclick = () => { const a = C.ANSWERS.find(x => x.id === b.dataset.a); ask(a.q); });
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    $('#mic-btn').classList.toggle('unsupported', !SR);
    if (!sceneFirst('ask', '04-dialogue', 'open_dialogue')) say('ask_greeting', { text: '' });
  };
  let micConsent = false, rec = null;
  function startMic() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { say('mic_unsupported', { text: '' }); toast('الميكروفون غير مدعوم في هذا المتصفح — اكتبي السؤال أو اختاري بطاقة'); return; }
    if (rec) { try { rec.stop(); } catch (e) { } return; }
    if (!micConsent) return micDialog();
    Voice.stop();
    rec = new SR(); rec.lang = 'ar-SA'; rec.interimResults = false; rec.maxAlternatives = 1;
    $('#mic-btn').classList.add('listening'); toast('🎤 نجمة تستمع الآن... تحدّثي بوضوح');
    rec.onresult = e => { const t = e.results[0][0].transcript; ask(t); };
    rec.onerror = e => { toast(e.error === 'not-allowed' ? 'لم يُسمح باستخدام الميكروفون' : 'لم أسمع جيدًا، حاولي مرة أخرى'); };
    rec.onend = () => { $('#mic-btn').classList.remove('listening'); rec = null; };
    try { rec.start(); } catch (e) { rec = null; $('#mic-btn').classList.remove('listening'); }
  }
  function micDialog() {
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div class="sheet" style="height:auto;width:900px"><div class="sheet-head"><img src="${IMG('mic')}" width="56" alt=""><h2>استخدام الميكروفون</h2></div>
      <div class="sheet-body"><p class="notice info">يحوّل الميكروفون سؤال الطالبة إلى نصّ فقط ليبحث عنه في بنك الإجابات.<br>
      • لا يحفظ التطبيق أي تسجيلٍ صوتي ولا يرسله لأي مكان.<br>• قد يعالج المتصفح نفسه الصوت عبر خدمة الشركة المصنّعة (Google أو Apple) لتحويله إلى نص.<br>• يمكن دائمًا الكتابة أو اختيار بطاقة بدلًا من الميكروفون.</p>
      <div class="row" style="justify-content:center"><button class="btn mint sm" data-ok>موافقة المعلمة — تشغيل</button><button class="btn ghost sm" data-no>لا، شكرًا</button></div></div></div>`;
    $('#layer').appendChild(m);
    m.querySelector('[data-ok]').onclick = () => { micConsent = true; m.remove(); startMic(); };
    m.querySelector('[data-no]').onclick = () => m.remove();
  }

  /* ================= ساحة التحديات ================= */
  const CH = [
    { id: 'spot', title: 'اكتشفي الخطأ', sub: 'المسي الكلمة الخطأ ثم صحّحيها', img: 'puzzle', bg: 'linear-gradient(160deg,#fff3cc,#ffe08a)' },
    { id: 'pick', title: 'اختاري الصورة', sub: 'ثلاث صور وإجابة واحدة', img: 'search', bg: 'linear-gradient(160deg,#efe7ff,#cdb8f5)' },
    { id: 'order', title: 'رتّبي البطاقات', sub: 'آيات وآداب بالترتيب', img: 'books', bg: 'linear-gradient(160deg,#dafff3,#9ff0d6)' },
    { id: 'minute', title: 'تحدي الدقيقة', sub: 'صح أو خطأ للفصل كلّه', img: 'stopwatch', bg: 'linear-gradient(160deg,#ffe3f0,#ffc3de)' },
    { id: 'jar', title: 'صندوق النجوم', sub: 'نجوم الفصل والاحتفال الجماعي', img: 'art/star', bg: 'linear-gradient(160deg,#fff3cc,#efe7ff)' },
    { id: 'cards', title: 'البطاقات المصوّرة', sub: `${ar((window.PICTURE_CARDS || []).length)} بطاقة من دليل المعلمة`, img: 'art/gift', bg: 'linear-gradient(160deg,#dafff3,#ffe3f0)' }
  ];
  enter.challenges = () => {
    $('#ch-grid').innerHTML = CH.map(t => `<button class="tile" data-g="${t.id}" style="--tile-bg:${t.bg}"><img src="${IMG(t.img)}" alt=""><b>${t.title}</b><small>${t.sub}</small></button>`).join('');
    $$('#ch-grid .tile').forEach(b => b.onclick = () => { Voice.sfx('pop'); const g = b.dataset.g; if (g === 'minute' || g === 'jar' || g === 'cards') go(g); else go('game', g); });
    say('challenges_intro');
  };
  const GAMES = {
    spot: { title: 'اكتشفي الخطأ', img: 'puzzle', f: q => q.type === 'spot' },
    pick: { title: 'اختاري الصورة', img: 'search', f: q => isPicture(q) },
    order: { title: 'رتّبي البطاقات', img: 'books', f: q => q.type === 'order' }
  };
  let game = null;
  enter.game = (mode) => {
    const G = GAMES[mode];
    game = { mode, list: shuffle(Q.filter(G.f)), i: -1, score: 0 };
    $('#game-title').innerHTML = `<img src="${IMG(G.img)}" alt="">${G.title} <small>${ar(game.list.length)} بطاقة</small>`;
    $('#game-score').textContent = ar(0);
    nextGame(true);
  };
  function nextGame(first) {
    game.i = (game.i + 1) % game.list.length;
    const q = game.list[game.i];
    const area = $('#game-area'); area.innerHTML = '';
    renderQuestion(q, area, {
      onDone: ok => { if (ok) { game.score++; $('#game-score').textContent = ar(game.score); } },
      footer: foot => { foot.innerHTML = `<button class="btn sm" data-n>البطاقة التالية ⟵</button>`; foot.querySelector('[data-n]').onclick = () => nextGame(); }
    });
    const intro = { spot: 'type_spot', pick: 'type_picture', order: 'type_order' }[game.mode];
    if (first) say(intro).then(r => { if (currentScreen === 'game' && r !== 'stopped') sayQ(q); });
    else sayQ(q);
  }

  /* ================= تحدي الدقيقة ================= */
  let minuteState = null;
  enter.minute = () => {
    clearInterval(minuteState && minuteState.timer);
    const secs = S().minuteSecs;
    $('#minute').innerHTML = `<div></div><div class="minute-setup"><div class="panel"><h3 style="justify-content:center"><img src="${IMG('stopwatch')}" alt="">جاهزات للتحدي؟</h3>
      <p class="muted">أسئلة «صح أو خطأ» سريعة، تجيب عنها المجموعة أو الفصل كلّه. كل إجابةٍ صحيحة نجمةٌ في صندوق الفصل.</p>
      <div class="seg-filter" style="justify-content:center" id="m-time">${[[30, '٣٠ ثانية'], [60, 'دقيقة'], [90, 'دقيقة ونصف'], [0, 'بدون مؤقت']].map(([v, n]) => `<button data-v="${v}" class="${v === secs ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      <button class="btn pink" id="m-go"><img src="${IMG('stopwatch')}" alt="">ابدئي التحدي</button></div><div></div>`;
    $$('#m-time button').forEach(b => b.onclick = () => { S().minuteSecs = +b.dataset.v; Store.save(); enter.minute(); });
    $('#m-go').onclick = startMinute;
  };
  function startMinute() {
    const secs = S().minuteSecs;
    const list = shuffle(Q.filter(q => q.type === 'tf'));
    minuteState = { list, i: 0, ok: 0, left: secs, total: secs, timer: null, over: false };
    $('#minute').innerHTML = `<div class="clock ${secs ? '' : 'hidden'}"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" stroke="#efe7ff" stroke-width="10" fill="#fff"/><circle id="m-arc" cx="50" cy="50" r="44" stroke="#f06aa8" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="276.5" stroke-dashoffset="0" style="transition:stroke-dashoffset 1s linear"/></svg><b id="m-left">${ar(secs)}</b></div>
      <div class="mq" id="m-q"></div>
      <div><div class="tf-row"><button class="opt tf-true" data-v="1"><span class="big">✓</span>صح</button><button class="opt tf-false" data-v="0"><span class="big">✗</span>خطأ</button></div>
      <p style="text-align:center;font-size:26px;font-weight:800;color:var(--purple-d)">إجابات صحيحة: <span id="m-ok">٠</span> • السؤال <span id="m-n">١</span> من ${ar(list.length)}</p></div>`;
    say('minute_start');
    showMinuteQ();
    $$('#minute .tf-row .opt').forEach(b => b.onclick = () => answerMinute(b));
    if (secs) minuteState.timer = setInterval(() => {
      minuteState.left--; $('#m-left').textContent = ar(Math.max(0, minuteState.left));
      $('#m-arc').style.strokeDashoffset = 276.5 * (1 - minuteState.left / minuteState.total);
      if (minuteState.left <= 0) endMinute();
    }, 1000);
  }
  function showMinuteQ() {
    const q = minuteState.list[minuteState.i];
    $('#m-q').textContent = q.text; $('#m-n').textContent = ar(minuteState.i + 1);
    $$('#minute .tf-row .opt').forEach(b => b.classList.remove('correct', 'wrong'));
  }
  function answerMinute(b) {
    const M = minuteState; if (!M || M.over || M.lock) return;
    const q = M.list[M.i], ok = (b.dataset.v === '1') === q.answer;
    M.lock = true;
    if (ok) { M.ok++; b.classList.add('correct'); Voice.sfx('ding'); burstAt(b, 8); $('#m-ok').textContent = ar(M.ok); }
    else { b.classList.add('wrong'); Voice.sfx('soft'); $$('#minute .tf-row .opt').find(x => (x.dataset.v === '1') === q.answer).classList.add('correct'); }
    setTimeout(() => {
      M.lock = false; M.i++;
      if (M.i >= M.list.length) return endMinute();
      showMinuteQ();
    }, ok ? 650 : 1300);
  }
  function endMinute() {
    const M = minuteState; if (!M || M.over) return;
    M.over = true; clearInterval(M.timer);
    if (M.ok) award(M.ok, $('#m-q'), { kind: 'minute', result: 'class' });
    const c = cls(); const cur = c.current; c.current = null; // نجوم التحدي الجماعي للفصل
    if (cur) { const st = c.students.find(s => s.id === cur); if (st) st.stars -= M.ok; c.current = cur; }
    Store.save();
    say('minute_end'); rain(24);
    $('#m-q').innerHTML = `🎉 انتهى التحدي!<br><span style="color:var(--mint-d)">${ar(M.ok)} إجابة صحيحة</span> = ${ar(M.ok)} نجمة لصندوق الفصل`;
    $('#minute .tf-row').innerHTML = `<button class="btn pink sm" id="m-again">تحدٍّ جديد</button><button class="btn gold sm" id="m-jar">صندوق النجوم</button>`;
    $('#m-again').onclick = () => enter.minute();
    $('#m-jar').onclick = () => go('jar');
  }

  /* ================= صندوق النجوم ================= */
  enter.jar = () => {
    const c = cls();
    $('#jar-big').textContent = ar(c.jar);
    const n = Math.min(c.jar, 70);
    $('#jar-stars').innerHTML = Array.from({ length: n }, (_, i) => `<img src="${IMG(i % 5 === 0 ? 'glowing-star' : 'star')}" style="animation-delay:${Math.min(i * .04, 2)}s;transform:rotate(${(i * 37) % 60 - 30}deg)" alt="">`).join('');
    $('#jar-goal').textContent = `${ar(c.jar)} من ${ar(c.goal)} نجمة`;
    $('#jar-progress').style.width = Math.min(100, c.jar / c.goal * 100) + '%';
    say(c.jar >= c.goal ? 'celebrate' : 'star_box');
    if (c.jar >= c.goal) rain(30);
  };

  /* ================= مشاهد نجمة عند أول زيارة ================= */
  const seenScenes = new Set();
  function sceneFirst(name, img, phrase) {
    if (!S().scenes || seenScenes.has(name)) return false;
    seenScenes.add(name);
    const d = document.createElement('div'); d.className = 'scene-ov'; d.dataset.scene = name;
    d.innerHTML = `<img src="assets/img/scenes/${img}.webp" alt=""><div class="cap">${esc(C.PHRASE_TEXT[phrase] || '')}</div><span class="tap">المسي للمتابعة ⟵</span>`;
    $('#layer').appendChild(d);
    let closed = false;
    const close = () => { if (closed) return; closed = true; d.classList.add('out'); setTimeout(() => d.remove(), 450); };
    d.onclick = () => { Voice.stop(); close(); };
    say(phrase).then(r => { if (r === 'done' || r === 'muted') setTimeout(close, r === 'muted' ? 2500 : 700); else if (r !== 'stopped') setTimeout(close, 3500); });
    return true;
  }

  /* ================= سور الحفظ ================= */
  let surahKey = null;
  enter.surahs = () => {
    const list = C.SURAHS;
    if (!surahKey) surahKey = list[0].key;
    $('#surah-list').innerHTML = list.map(s => `<button data-k="${s.key}" class="${s.key === surahKey ? 'on' : ''}">سورة ${esc(s.name)}<small>${ar(surahLen(s))} آية</small></button>`).join('');
    $$('#surah-list button').forEach(b => b.onclick = () => { surahKey = b.dataset.k; Voice.sfx('pop'); $$('#surah-list button').forEach(x => x.classList.toggle('on', x === b)); showSurah(); });
    showSurah();
    say('surahs_intro');
  };
  function surahLen(s) { if (s.to) return s.to - s.from + 1; let n = 0; while (QURAN.ayat[s.s + ':' + (n + 1)]) n++; return n; }
  function showSurah() {
    const s = C.SURAHS.find(x => x.key === surahKey);
    const from = s.from || 1, to = s.to || surahLen(s);
    let h = '';
    for (let i = from; i <= to; i++) h += `${QURAN.ayat[s.s + ':' + i]} <span class="n">﴿${ar(i)}﴾</span> `;
    $('#surah-view').innerHTML = `<h3>سورة ${esc(QURAN.surahNames[s.s])}${s.to ? ` <small>(الآيات ${ar(from)}–${ar(to)})</small>` : ''}</h3>
      ${from === 1 ? '<div class="basmala">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</div>' : ''}<div class="ayat">${h}</div>
      <div class="src">النص العثماني من موسوعة القرآن الكريم (quranenc.com). يُتلى من المعلمة والطالبات؛ ويُسجَّل التسميع من ⚙️ لوحة المعلمة ← التسميع.</div>`;
    $('#surah-view').scrollTop = 0;
  }

  /* ================= البطاقات المصوّرة ================= */
  let cardsFilter = 'all';
  const doneCards = new Set();
  enter.cards = () => {
    const P = window.PICTURE_CARDS || [];
    const F = [['all', 'الكل'], ['tawheed', 'التوحيد'], ['fiqh', 'الفقه والسلوك'], ['quran', 'القرآن الكريم']];
    $('#cards-filter').innerHTML = F.map(([k, n]) => `<button data-f="${k}" class="${k === cardsFilter ? 'on' : ''}">${n}</button>`).join('');
    $$('#cards-filter button').forEach(b => b.onclick = () => { cardsFilter = b.dataset.f; enter.cards(); });
    const list = P.filter(c => cardsFilter === 'all' || c.subject === cardsFilter);
    $('#cards-count').textContent = `${ar(list.length)} بطاقة`;
    $('#pc-grid').innerHTML = list.map(c => `<button data-n="${c.n}" class="${doneCards.has(c.n) ? 'done' : ''}"><img loading="lazy" src="assets/cards-ref/${c.n}.webp" alt="${esc(c.q)}"><span class="num">${ar(+c.n)}</span></button>`).join('');
    $$('#pc-grid button').forEach(b => b.onclick = () => { Voice.sfx('pop'); openCard(b.dataset.n, list); });
    if (!enter.cards._said) { enter.cards._said = true; say('cards_intro'); }
  };
  function openCard(n, list) {
    const P = window.PICTURE_CARDS, c = P.find(x => x.n === n), i = list.indexOf(c);
    closeLayer();
    const m = document.createElement('div'); m.className = 'modal pc-view';
    m.innerHTML = `<div class="sheet"><div class="sheet-head"><img src="${IMG('art/gift')}" width="56" alt=""><h2>بطاقة ${ar(+c.n)} — ${esc(c.lesson)}</h2>
      <button class="icon-btn" data-x title="إغلاق"><svg viewBox="0 0 24 24" stroke="#7c4dff" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div class="sheet-body" style="padding-top:16px"><img class="pc-img" src="assets/cards-ref/${c.n}.webp" alt="${esc(c.q)}">
      <div class="pc-ans" id="pc-ans"><button class="btn gold sm" data-r>اكشفي الإجابة</button></div>
      <div class="row" style="justify-content:space-between;margin-top:10px"><button class="btn ghost sm" data-prev ${i <= 0 ? 'disabled' : ''}>⟶ السابقة</button><button class="btn ghost sm" data-next ${i >= list.length - 1 ? 'disabled' : ''}>التالية ⟵</button></div></div></div>`;
    $('#layer').appendChild(m);
    m.querySelector('[data-x]').onclick = () => { m.remove(); enter.cards._said = true; enter.cards(); };
    m.querySelector('[data-prev]').onclick = () => openCard(list[i - 1].n, list);
    m.querySelector('[data-next]').onclick = () => openCard(list[i + 1].n, list);
    m.querySelector('[data-r]').onclick = () => {
      $('#pc-ans').innerHTML = `<span class="a">${esc(c.a)}</span><button class="btn mint sm" data-star><img src="${IMG('star')}" alt="">أحسنتِ! نجمة</button><button class="btn ghost sm" data-try>محاولة جميلة</button>`;
      Voice.sfx('ding');
      $('#pc-ans [data-star]').onclick = e => { doneCards.add(c.n); award(1, e.currentTarget, { q: 'card-' + c.n, result: 'ok' }); mood('cheer happy'); say(rnd(['correct_1', 'correct_2', 'correct_3'].filter(k => C.PHRASES[k]))); e.currentTarget.disabled = true; };
      $('#pc-ans [data-try]').onclick = e => { Store.log({ kind: 'answer', result: 'try', student: (cls() || {}).current || null, q: 'card-' + c.n }); say(rnd(['wrong_1', 'wrong_2', 'wrong_3'].filter(k => C.PHRASES[k]))); e.currentTarget.disabled = true; };
    };
  }

  /* ================= استيراد قوائم الطالبات (محليًا فقط) ================= */
  const toLatin = s => String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  function rosterClassId(label) {
    const k = toLatin(label).replace(/\s/g, '');
    if (/^c?[123]$/.test(k)) return 'c' + k.replace('c', '');
    const m = k.match(/[23]?\/?([123])$/) || k.match(/([123])$/);
    return m ? 'c' + m[1] : null;
  }
  function parseRoster(obj) {
    const src = obj && (obj.classes || obj);
    if (!src || typeof src !== 'object' || Array.isArray(src)) throw new Error('صيغة غير معروفة');
    const out = {};
    Object.keys(src).forEach(label => {
      const id = rosterClassId(label);
      if (!id || !Array.isArray(src[label])) return;
      out[id] = { label, names: src[label].map(n => String(n).replace(/\s+/g, ' ').trim()).filter(Boolean) };
    });
    if (!Object.keys(out).length) throw new Error('لم أجد فصولًا في الملف');
    return { status: obj.status || '', classes: out };
  }
  function rosterWarnings(R) {
    const all = new Map();
    Object.entries(R.classes).forEach(([id, c]) => c.names.forEach(n => { all.set(n, (all.get(n) || []).concat(id)); }));
    const per = {};
    Object.entries(R.classes).forEach(([id, c]) => {
      const w = [], flag = new Set(), seen = new Set(), first = new Map();
      c.names.forEach(n => {
        const words = n.split(' ');
        if (seen.has(n)) { w.push(`الاسم «${n}» مكرّر داخل الفصل`); flag.add(n); }
        seen.add(n);
        if (all.get(n).length > 1 && all.get(n)[0] !== id && !flag.has(n)) { w.push(`«${n}» موجود أيضًا في فصل آخر`); flag.add(n); }
        if (words.length < 2) { w.push(`«${n}» اسم مفرد — تأكدي منه من سجلّ المعلمة`); flag.add(n); }
        if (words.length > 2) { w.push(`«${n}» من ${ar(words.length)} كلمات — تأكدي من كتابته`); flag.add(n); }
        if (/[^\u0600-\u06FF\s]/.test(n)) { w.push(`«${n}» يحوي حروفًا غير عربية`); flag.add(n); }
        first.set(words[0], (first.get(words[0]) || 0) + 1);
      });
      const twins = [...first].filter(([, k]) => k > 1).map(([f]) => f);
      if (twins.length) w.push(`أسماء أولى متشابهة (${twins.join('، ')}) — تُعرض الأسماء كاملة على العجلة للتمييز`);
      if (c.names.length > 60) w.push('أكثر من ٦٠ اسمًا — سيُستورد أول ٦٠ فقط');
      per[id] = { w, flag };
    });
    return per;
  }
  function reviewRoster(R) {
    const W = rosterWarnings(R);
    const m = document.createElement('div'); m.className = 'modal'; m.id = 'roster-review';
    m.innerHTML = `<div class="sheet"><div class="sheet-head"><img src="${IMG('art/mascot')}" width="56" alt=""><h2>مراجعة قوائم الطالبات قبل الاستيراد</h2>
      <button class="icon-btn" data-x title="إغلاق"><svg viewBox="0 0 24 24" stroke="#7c4dff" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div class="sheet-body roster-review">
      ${R.status ? `<p class="notice">حالة الملف: <b>${esc(R.status)}</b></p>` : ''}
      <p class="notice info">طابقي الأسماء مع سجلّ الفصل الرسمي. لن يُضاف أي اسم أو يُكمَّل تلقائيًا، وتُحفظ القوائم على هذا الجهاز فقط (لا تُرفع إلى الإنترنت). يمكنكِ تعديل أي اسم لاحقًا من تبويب «الأسماء». استيراد فصلٍ يستبدل أسماءه الحالية، وتبقى نجوم من يتطابق اسمها.</p>
      ${Store.CLASS_IDS.map(id => { const c = R.classes[id]; if (!c) return `<div class="cls"><h5>${Store.CLASS_NAMES[id]} — غير موجود في الملف</h5></div>`;
        const w = W[id]; return `<div class="cls"><h5><label class="switch"><input type="checkbox" data-imp="${id}" checked> ${Store.CLASS_NAMES[id]}</label><small class="muted">(${esc(c.label)} في الملف) — ${ar(c.names.length)} طالبة</small></h5>
        <div class="names">${c.names.map(n => `<span class="${w.flag.has(n) ? 'flag' : ''}">${esc(n)}</span>`).join('')}</div>
        ${w.w.length ? `<ul>${w.w.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="muted" style="margin:6px 0">لا ملاحظات.</p>'}</div>`; }).join('')}
      <label class="switch"><input type="checkbox" id="rr-ok"> راجعتُ الأسماء وطابقتُها مع سجلّ الفصل</label>
      <div class="row"><button class="btn mint sm" id="rr-go" disabled>استيراد الفصول المحدّدة</button><button class="btn ghost sm" data-x2>إلغاء</button></div></div></div>`;
    $('#layer').appendChild(m);
    const close = () => m.remove();
    m.querySelector('[data-x]').onclick = close; m.querySelector('[data-x2]').onclick = close;
    $('#rr-ok').onchange = e => { $('#rr-go').disabled = !e.target.checked; };
    $('#rr-go').onclick = () => {
      const ids = $$('#roster-review [data-imp]').filter(x => x.checked).map(x => x.dataset.imp);
      if (!ids.length) return toast('اختاري فصلًا واحدًا على الأقل');
      ids.forEach(id => Store.setNames(id, R.classes[id].names));
      close(); toast(`تم استيراد ${ar(ids.length)} فصول ✓ — محفوظة على هذا الجهاز فقط`, 3600);
      if ($('#teacher')) renderTab(); refreshTop(); if (currentScreen === 'names') drawNames(); if (currentScreen === 'classes') enter.classes();
    };
  }
  function importRosterText(text) {
    let R;
    try { R = parseRoster(JSON.parse(text)); } catch (e) { return toast('تعذّرت قراءة الملف: ' + (e.message || 'صيغة غير صالحة'), 3600); }
    reviewRoster(R);
  }

  /* ================= تصدير نجوم التميز (CSV) ================= */
  function starsCSV(id) {
    const c = Store.cls(id), q = v => `"${String(v).replace(/"/g, '""')}"`;
    const head = ['الطالبة', 'نجوم التميز', 'المشاركات'].concat(C.SURAHS.map(s => 'تسميع ' + s.name));
    const lbl = { ok: 'أتقنت', rev: 'تحتاج مراجعة' };
    const rows = c.students.map(s => [s.name, s.stars, c.log.filter(l => l.student === s.id).length].concat(C.SURAHS.map(x => lbl[(s.recite || {})[x.key]] || '')));
    return '\uFEFF' + [head].concat(rows).map(r => r.map(q).join(',')).join('\r\n');
  }
  function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }

  /* ================= لوحة المعلمة ================= */
  let tab = 'names', panelClass = null;
  function openTeacher(t) {
    tab = t || tab; panelClass = Store.state.activeClass || 'c1';
    Voice.stop();
    const m = document.createElement('div'); m.className = 'modal'; m.id = 'teacher';
    m.innerHTML = `<div class="sheet"><div class="sheet-head"><img src="${IMG('crown')}" width="56" alt=""><h2>لوحة المعلمة</h2>
      <div class="row" style="margin:0">${Store.CLASS_IDS.map(id => `<button class="mini ${id === panelClass ? 'on' : ''}" data-pc="${id}">${Store.CLASS_NAMES[id]}</button>`).join('')}</div>
      <button class="icon-btn" data-x title="إغلاق"><svg viewBox="0 0 24 24" stroke="#7c4dff" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div class="tabs">${[['names', '👧 الأسماء'], ['stars', '⭐ نجوم التميز'], ['recite', '📖 التسميع'], ['voice', '🔊 الصوت'], ['settings', '⚙️ الإعدادات']].map(([k, n]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="sheet-body" id="tbody"></div></div>`;
    $('#layer').appendChild(m);
    m.querySelector('[data-x]').onclick = () => { m.remove(); refreshTop(); if (currentScreen === 'names') drawNames(); };
    m.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; m.remove(); openTeacher(tab); });
    m.querySelectorAll('[data-pc]').forEach(b => b.onclick = () => { panelClass = b.dataset.pc; m.querySelectorAll('[data-pc]').forEach(x => x.classList.toggle('on', x === b)); renderTab(); });
    renderTab();
  }
  function renderTab() {
    const B = $('#tbody'), c = Store.cls(panelClass), CN = Store.CLASS_NAMES[panelClass];
    if (tab === 'names') {
      B.innerHTML = `${c.demo ? '<p class="notice">الأسماء الحالية <b>تجريبية</b>. اكتبي أسماء طالبات الفصل (اسم في كل سطر) ثم احفظي. تبقى الأسماء على هذا الجهاز فقط ولا تُرفع إلى GitHub.</p>' : `<p class="notice ok">أسماء ${CN} محفوظة على هذا الجهاز فقط.</p>`}
        <h4>أسماء طالبات ${CN} (${ar(c.students.length)})</h4>
        <textarea id="names-ta" placeholder="اسم الطالبة في كل سطر">${c.demo ? '' : esc(c.students.map(s => s.name).join('\n'))}</textarea>
        <div class="row"><button class="btn mint sm" id="names-save">حفظ الأسماء</button><button class="btn ghost sm" id="names-demo">استخدام أسماء تجريبية</button></div>
        <h4>استيراد قوائم الفصول الثلاثة</h4>
        <p class="muted" style="line-height:1.7;margin:0 0 8px">اختاري ملف القوائم (مثل <b>student-rosters.json</b> من نسختكِ الخاصة). ستظهر نافذة مراجعة لكل فصل قبل الحفظ. الملف لا يُرفع إلى أي مكان، والنسخة المنشورة على الإنترنت لا تحوي أي أسماء.</p>
        <div class="row"><label class="btn gold sm" id="roster-pick">اختيار ملف القوائم (JSON)<input type="file" id="roster-file" accept=".json,application/json" hidden></label>
        </div>`;
      $('#names-save').onclick = () => {
        const names = $('#names-ta').value.split(/\n|،|,/);
        if (names.filter(s => s.trim()).length < 1) return toast('اكتبي اسمًا واحدًا على الأقل');
        Store.setNames(panelClass, names); toast('تم حفظ الأسماء ✓'); renderTab(); refreshTop();
      };
      $('#roster-file').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) f.text().then(importRosterText); };
      $('#names-demo').onclick = () => { Store.setNames(panelClass, C.DEMO_NAMES); Store.cls(panelClass).demo = true; Store.save(true); renderTab(); };
    } else if (tab === 'stars') {
      const parts = id => c.log.filter(l => l.student === id).length;
      B.innerHTML = `<p class="notice info">نجوم التميز للمعلمة فقط — لا تُعرض النجوم الفردية للطالبات على الشاشة.</p>
        <div class="row"><b>صندوق ${CN}: ⭐ ${ar(c.jar)}</b> • هدف الجولة: <input type="number" id="goal" value="${c.goal}" min="5" max="500" style="width:110px;height:48px;font-size:22px;border-radius:12px;border:3px solid var(--lav-2);padding:0 10px"> • جولات سابقة: ${ar(c.rounds.length)}</div>
        <table><tr><th>الطالبة</th><th>النجوم</th><th>المشاركات</th><th></th></tr>
        ${c.students.map(s => `<tr class="st"><td>${esc(s.name)}</td><td>⭐ ${ar(s.stars)}</td><td>${ar(parts(s.id))}</td>
          <td><button class="mini" data-p="${s.id}">＋</button> <button class="mini warn" data-m="${s.id}">－</button> <button class="mini" data-cur="${s.id}">اختيار</button></td></tr>`).join('')}</table>
        <h4>آخر المشاركات</h4><div class="muted" style="line-height:1.8">${c.log.slice(-12).reverse().map(l => { const st = c.students.find(s => s.id === l.student); return `${new Date(l.t).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })} — ${st ? esc(st.name) : 'الفصل'}: ${l.kind === 'pick' ? 'اختارتها العجلة' : l.kind === 'star' ? `+${ar(l.n)} نجمة` : l.result === 'try' ? 'محاولة' : 'تعلّمت الإجابة'}`; }).join('<br>') || 'لا توجد مشاركات بعد'}</div>
        <h4>نسخ احتياطي وتقرير</h4><div class="row"><button class="btn mint sm" id="csv">تنزيل تقرير ${CN} (CSV لبرنامج Excel)</button><button class="btn ghost sm" id="exp">تنزيل نسخة (JSON)</button><label class="btn ghost sm">استعادة نسخة<input type="file" id="imp" accept=".json" hidden></label>
        <button class="btn pink sm" id="reset">مسح بيانات ${CN}</button></div>`;
      $('#goal').onchange = e => { c.goal = Math.max(5, +e.target.value || 30); Store.save(true); };
      B.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const s = c.students.find(x => x.id === b.dataset.p); s.stars++; c.jar++; Store.save(true); renderTab(); updateJar(); });
      B.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const s = c.students.find(x => x.id === b.dataset.m); if (s.stars > 0) { s.stars--; c.jar = Math.max(0, c.jar - 1); } Store.save(true); renderTab(); updateJar(); });
      B.querySelectorAll('[data-cur]').forEach(b => b.onclick = () => { c.current = b.dataset.cur; Store.save(true); refreshTop(); toast('تم اختيار الطالبة'); });
      $('#csv').onclick = () => download(`najma-stars-${panelClass}-${new Date().toISOString().slice(0, 10)}.csv`, starsCSV(panelClass), 'text/csv;charset=utf-8');
      $('#exp').onclick = () => download('najma-backup-' + new Date().toISOString().slice(0, 10) + '.json', Store.exportJSON(), 'application/json');
      $('#imp').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { Store.importJSON(t); toast('تمت الاستعادة ✓'); renderTab(); refreshTop(); } catch (err) { toast('الملف غير صالح'); } }); };
      $('#reset').onclick = () => { if (confirm(`مسح أسماء ونجوم وسجل ${CN} من هذا الجهاز؟`)) { Store.resetClass(panelClass); renderTab(); refreshTop(); } };
    } else if (tab === 'recite') {
      const parts = C.SURAHS.map(s => [s.key, s.name]);
      const lbl = { '': '—', ok: 'أتقنت ⭐', rev: 'تحتاج مراجعة' };
      B.innerHTML = `<p class="notice info">سجلّ تسميعٍ يدوي لـ ${CN}: المسي الخانة لتتغيّر الحالة. يُحفظ على هذا الجهاز فقط.</p>
        <table class="recite-t"><tr><th>الطالبة</th>${parts.map(p => `<th>${p[1]}</th>`).join('')}</tr>
        ${c.students.map(s => `<tr class="st"><td>${esc(s.name)}</td>${parts.map(([k]) => { const v = (s.recite || {})[k] || ''; return `<td><button class="mini ${v === 'ok' ? 'on' : v === 'rev' ? 'warn' : ''}" data-s="${s.id}" data-k="${k}">${lbl[v]}</button></td>`; }).join('')}</tr>`).join('')}</table>`;
      B.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
        const s = c.students.find(x => x.id === b.dataset.s); s.recite = s.recite || {};
        const cyc = { '': 'ok', ok: 'rev', rev: '' }; s.recite[b.dataset.k] = cyc[s.recite[b.dataset.k] || ''];
        Store.save(true); renderTab();
      });
    } else if (tab === 'voice') {
      const vs = Voice.arabicVoices();
      const all = 'speechSynthesis' in window ? speechSynthesis.getVoices() : [];
      B.innerHTML = `<h4>مصدر صوت نجمة</h4>
        <label class="switch"><input type="radio" name="vm" value="recorded" ${S().voiceMode === 'recorded' ? 'checked' : ''}> صوت نجمة المسجَّل مسبقًا (موصى به — جودة ثابتة، ${ar(Object.keys(window.AUDIO_MANIFEST).length)} عبارة)</label><br>
        <label class="switch"><input type="radio" name="vm" value="browser" ${S().voiceMode === 'browser' ? 'checked' : ''}> صوت المتصفح (بديل)</label>
        <p class="notice info">صوت نجمة صوتٌ عربيٌّ اصطناعيٌّ مرخّص من مكتبة ElevenLabs، مع رفعٍ خفيفٍ لطبقته ليناسب شخصية الروبوت الصغيرة. لم يُستنسخ صوت أي طفلة. لا توجد موسيقى. الآيات القرآنية لا تنطقها نجمة؛ تقرؤها المعلمة والطالبات.</p>
        <div class="row"><button class="btn mint sm" id="t-rec">تجربة الصوت المسجّل</button><button class="btn ghost sm" id="t-br">تجربة صوت المتصفح</button></div>
        <h4>صوت المتصفح البديل</h4>
        ${vs.length ? '' : `<p class="notice">لا يتوفر صوت عربي في هذا المتصفح حاليًا${all.length ? '' : ' (أو لم تُحمَّل الأصوات بعد)'}. على الآيباد: الإعدادات ← تسهيلات الاستخدام ← المحتوى المنطوق ← الأصوات ← العربية، ثم نزّلي صوتًا (مثل «Laila» أو «Majed»). عند غياب الصوت تظهر كلمات نجمة نصًا في الفقاعة.</p>`}
        <div class="row"><select id="bv"><option value="">تلقائي (أفضل صوت عربي)</option>${(vs.length ? vs : all).map(v => `<option value="${esc(v.voiceURI)}" ${v.voiceURI === S().browserVoice ? 'selected' : ''}>${esc(v.name)} — ${esc(v.lang)}</option>`).join('')}</select></div>
        <div class="row">السرعة <input type="range" id="rate" min="0.6" max="1.4" step="0.05" value="${S().rate}"> طبقة الصوت <input type="range" id="pitch" min="0.8" max="2" step="0.05" value="${S().pitch}"></div>
        <h4>التحكم</h4>
        <label class="switch"><input type="checkbox" id="mute" ${S().muted ? 'checked' : ''}> كتم صوت نجمة (يبقى النص ظاهرًا)</label><br>
        <label class="switch"><input type="checkbox" id="sfx" ${S().sfx ? 'checked' : ''}> مؤثرات خفيفة جدًا (نقرة العجلة ورنين الإجابة) — بدون موسيقى</label>`;
      B.querySelectorAll('[name=vm]').forEach(r => r.onchange = () => { S().voiceMode = r.value; Store.save(true); });
      $('#t-rec').onclick = () => { const m = S().voiceMode; S().voiceMode = 'recorded'; say('voice_test').then(() => { S().voiceMode = m; }); };
      $('#t-br').onclick = async () => { const m = S().voiceMode; S().voiceMode = 'browser'; const r = await Voice.speak({ key: null, say: C.PHRASES.voice_test, text: C.PHRASE_TEXT.voice_test }); S().voiceMode = m; if (r === 'no-arabic' || r === 'unsupported') toast('لا يتوفر صوت عربي في هذا المتصفح'); };
      $('#bv').onchange = e => { S().browserVoice = e.target.value; Store.save(true); };
      $('#rate').oninput = e => { S().rate = +e.target.value; Store.save(); };
      $('#pitch').oninput = e => { S().pitch = +e.target.value; Store.save(); };
      $('#mute').onchange = e => { S().muted = e.target.checked; Store.save(true); refreshTop(); };
      $('#sfx').onchange = e => { S().sfx = e.target.checked; Store.save(true); };
    } else if (tab === 'settings') {
      B.innerHTML = `<label class="switch"><input type="checkbox" id="rm" ${S().reduceMotion ? 'checked' : ''}> تقليل الحركة (بدون نجوم متساقطة، دوران أسرع)</label><br><br>
        <label class="switch"><input type="checkbox" id="dk" ${S().dock ? 'checked' : ''}> إظهار نجمة الصغيرة في زاوية الشاشة</label><br><br>
        <label class="switch"><input type="checkbox" id="scn" ${S().scenes ? 'checked' : ''}> مشاهد نجمة المصوّرة عند أول دخول للعجلة والأظرف والحوار</label>
        <h4>الخصوصية</h4><p class="notice ok">• الأسماء والنجوم والسجلات محفوظة على هذا الجهاز فقط (التخزين المحلي للمتصفح).<br>• النسخة المنشورة على الإنترنت لا تحتوي أي أسماء حقيقية؛ تُستورد القوائم على هذا الجهاز فقط.<br>• لا تُحفظ أي تسجيلات صوتية.<br>• التطبيق يعمل دون إنترنت بعد فتحه.</p>
        <h4>المحتوى</h4><p class="notice">بنك الأسئلة (${ar(Q.length)} سؤالًا) مبنيٌّ على فهرس الفصل الدراسي الأول المتاح، ولا يغطي المنهج كاملًا. راجعي ملف docs/content-review.md لمعرفة ما طُوبق وما يحتاج مطابقة مع الكتاب.</p>`;
      $('#rm').onchange = e => { S().reduceMotion = e.target.checked; document.body.classList.toggle('reduce-motion', S().reduceMotion); Store.save(true); };
      $('#dk').onchange = e => { S().dock = e.target.checked; Store.save(true); };
      $('#scn').onchange = e => { S().scenes = e.target.checked; Store.save(true); };
    }
  }

  /* ================= وضع تصدير البطاقات PNG ================= */
  function exportMode() {
    document.body.classList.add('cards-export');
    $('#viewport').innerHTML = '<div class="export-wrap" id="ex"></div>';
    Store.load();
    Q.forEach(q => renderQuestion(q, $('#ex'), { export: true, noStars: true }));
    window.__cardsReady = true;
  }

  /* ================= التشغيل ================= */
  function init() {
    if (EXPORT) return exportMode();
    Store.load();
    document.body.classList.toggle('reduce-motion', !!S().reduceMotion);
    fit(); window.addEventListener('resize', fit);
    buildSky($('#sky0'), 70); buildSky($('#sky1'), 110); buildSky($('#sky2'), 60);
    $('#dock').innerHTML = najmaSVG('');

    $('#tap-start').onclick = () => { Voice.unlock(); go('intro'); };
    $('#btn-skip').onclick = () => { introTok++; go('classes'); };
    $('#btn-begin').onclick = () => { introTok++; Voice.sfx('pop'); go('classes'); };
    $('#class-chip').onclick = () => go('classes');
    $('#jar-chip').onclick = () => go('jar');
    $('#btn-home').onclick = () => go('hub');
    $('#btn-repeat').onclick = () => Voice.repeat();
    $('#btn-mute').onclick = () => { S().muted = !S().muted; Store.save(true); refreshTop(); if (S().muted) Voice.stop(); toast(S().muted ? 'تم كتم صوت نجمة' : 'صوت نجمة يعمل'); };
    $('#btn-teacher').onclick = () => openTeacher();
    $('#student-clear').onclick = e => { e.stopPropagation(); cls().current = null; Store.save(true); refreshTop(); };
    $('#names-spin').onclick = spinNames;
    $('#names-reset').onclick = () => { cls().picked = []; Store.save(true); drawNames(); toast('بدأت جولة جديدة ✨'); };
    $('#names-edit').onclick = () => openTeacher('names');
    $('#q-spin').onclick = spinQ;
    $('#env-shuffle').onclick = () => { newBoard(); renderEnvelopes(); Voice.sfx('pop'); };
    $('#game-next').onclick = () => nextGame();
    $('#ask-form').onsubmit = e => { e.preventDefault(); const t = $('#ask-text').value; $('#ask-text').value = ''; $('#ask-text').blur(); ask(t); };
    $('#mic-btn').onclick = startMic;
    $('#jar-party').onclick = () => party('أحسنتنّ يا نجمات!', `جمع فصل ${Store.CLASS_NAMES[Store.state.activeClass]} ${ar(cls().jar)} نجمة`);
    $('#jar-add').onclick = () => { const c = cls(); c.jar++; Store.log({ kind: 'star', n: 1, student: null }); Store.save(true); enter.jar(); updateJar(); Voice.sfx('ding'); };
    $('#jar-new-round').onclick = () => {
      const c = cls(); if (!confirm('إنهاء الجولة؟ سيُحفظ عدد نجومها في السجل ويبدأ صندوق جديد.')) return;
      c.rounds.push({ t: Date.now(), jar: c.jar }); c.jar = 0; c.students.forEach(s => s.stars = 0); c.picked = []; c.current = null;
      Store.save(true); refreshTop(); enter.jar();
    };
    let warned = false;
    window.addEventListener('najma-novoice', () => { if (!warned) { warned = true; toast('لا يتوفر صوت عربي في هذا المتصفح — تظهر كلمات نجمة نصًا. اختاري صوتًا من ⚙️ ← الصوت', 4200); } });
    if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => { };
    document.addEventListener('visibilitychange', () => { if (document.hidden) Voice.stop(); });
  }

  window.APP = { go, get screen() { return currentScreen; }, renderQuestion, matchAnswer, pickQuestion, Q };
  init();
})();
