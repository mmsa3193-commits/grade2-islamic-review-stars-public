/* الحفظ المحلي — كل البيانات على جهاز المعلمة فقط (localStorage)، لا يُرسل شيء لأي خادم */
(function () {
  'use strict';
  const KEY = 'najma-stars-v1';
  const CLASS_IDS = ['c1', 'c2', 'c3'];
  const CLASS_NAMES = { c1: 'ثاني/١', c2: 'ثاني/٢', c3: 'ثاني/٣' };
  const uid = () => Math.random().toString(36).slice(2, 9);

  function newClass() {
    return {
      demo: true,
      students: window.CONTENT.DEMO_NAMES.map(n => ({ id: uid(), name: n, stars: 0, recite: {} })),
      picked: [], current: null, jar: 0, goal: 30, rounds: [], log: [], seen: []
    };
  }
  function defaults() {
    return {
      v: 1, activeClass: null,
      settings: { voiceMode: 'recorded', browserVoice: '', rate: 1, pitch: 1.35, muted: false, sfx: true, reduceMotion: false, minuteSecs: 60, dock: true, scenes: true },
      classes: { c1: newClass(), c2: newClass(), c3: newClass() }
    };
  }
  let state;
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      state = raw ? JSON.parse(raw) : defaults();
    } catch (e) { state = defaults(); }
    const d = defaults();
    state.settings = Object.assign(d.settings, state.settings || {});
    state.classes = state.classes || {};
    CLASS_IDS.forEach(id => { state.classes[id] = Object.assign(newClass(), state.classes[id] || {}); });
    return state;
  }
  let saveTimer = null;
  function save(now) {
    clearTimeout(saveTimer);
    const write = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('save failed', e); } };
    if (now) write(); else saveTimer = setTimeout(write, 120);
  }
  const cls = id => state.classes[id || state.activeClass];

  function setNames(id, names) {
    const c = cls(id);
    const clean = names.map(s => s.trim()).filter(Boolean).slice(0, 60);
    const old = new Map(c.students.map(s => [s.name, s]));
    c.students = clean.map(n => old.get(n) || { id: uid(), name: n, stars: 0, recite: {} });
    const ids = new Set(c.students.map(s => s.id));
    c.picked = c.picked.filter(x => ids.has(x));
    if (!ids.has(c.current)) c.current = null;
    c.demo = false;
    save(true);
  }
  function log(entry) {
    const c = cls();
    c.log.push(Object.assign({ t: Date.now() }, entry));
    if (c.log.length > 800) c.log.splice(0, c.log.length - 800);
    save();
  }
  function exportJSON() { return JSON.stringify(state, null, 1); }
  function importJSON(text) {
    const obj = JSON.parse(text);
    if (!obj || !obj.classes) throw new Error('bad file');
    localStorage.setItem(KEY, JSON.stringify(obj));
    load();
  }
  function resetClass(id) { state.classes[id] = newClass(); save(true); }

  window.Store = { load, save, cls, get state() { return state; }, CLASS_IDS, CLASS_NAMES, setNames, log, exportJSON, importJSON, resetClass, uid };
})();
