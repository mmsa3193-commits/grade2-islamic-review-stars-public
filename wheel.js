/* عجلة ملونة على Canvas تدور ثم تتباطأ تدريجيًا وتتوقف على قطاع محدد */
(function () {
  'use strict';
  const PALETTE = ['#8b5cf6', '#3fd6ad', '#f06aa8', '#ffc83d', '#a78bfa', '#5eead4', '#ff8fc4', '#ffd86b'];
  const TEXT_ON = { '#ffc83d': '#5a3a00', '#ffd86b': '#5a3a00', '#5eead4': '#0b4a3a', '#3fd6ad': '#0b4a3a' };

  class Wheel {
    constructor(canvas, onTick) {
      this.c = canvas; this.g = canvas.getContext('2d'); this.items = []; this.angle = 0; this.spinning = false; this.onTick = onTick;
    }
    setItems(items) { this.items = items; this.draw(); }
    draw() {
      const g = this.g, W = this.c.width, R = W / 2, n = Math.max(this.items.length, 1), seg = Math.PI * 2 / n;
      g.clearRect(0, 0, W, W);
      g.save(); g.translate(R, R);
      // الإطار الذهبي
      const rim = g.createRadialGradient(0, 0, R * .86, 0, 0, R);
      rim.addColorStop(0, '#ffe58a'); rim.addColorStop(.5, '#ffc83d'); rim.addColorStop(1, '#e9a21f');
      g.beginPath(); g.arc(0, 0, R - 4, 0, Math.PI * 2); g.fillStyle = rim; g.fill();
      g.rotate(this.angle);
      const inner = R * .89;
      this.items.forEach((it, i) => {
        const a0 = -Math.PI / 2 + i * seg, a1 = a0 + seg;
        const col = it.color || PALETTE[i % PALETTE.length];
        g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, inner, a0, a1); g.closePath();
        const grd = g.createRadialGradient(0, 0, inner * .15, 0, 0, inner);
        grd.addColorStop(0, '#ffffff'); grd.addColorStop(.22, col); grd.addColorStop(1, shade(col, -14));
        g.fillStyle = it.dim ? '#e9e3f5' : grd; g.fill();
        g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.9)'; g.stroke();
        // النص
        g.save(); g.rotate(a0 + seg / 2);
        g.textAlign = 'right'; g.textBaseline = 'middle';
        const fs = Math.max(30, Math.min(64, (seg * inner * .55), 900 / Math.max(6, (it.label || '').length + 2)));
        g.font = `800 ${fs}px Baloo, Tahoma, sans-serif`;
        g.fillStyle = it.dim ? '#b3a6d1' : (TEXT_ON[col] || '#ffffff');
        if (!it.dim) { g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowBlur = 6; }
        g.direction = 'rtl';
        const label = (it.dim ? '✓ ' : '') + (it.label || '');
        g.fillText(label, inner - 34, 0, inner * .66);
        g.restore();
      });
      // مصابيح الإطار
      const bulbs = 28;
      for (let i = 0; i < bulbs; i++) {
        const a = i / bulbs * Math.PI * 2;
        g.beginPath(); g.arc(Math.cos(a) * (R * .945), Math.sin(a) * (R * .945), 9, 0, Math.PI * 2);
        g.fillStyle = i % 2 ? '#fffbe6' : '#fff3b0'; g.shadowColor = '#fff6c8'; g.shadowBlur = 14; g.fill(); g.shadowBlur = 0;
      }
      g.restore();
    }
    /* تدوير حتى يقف القطاع index تحت المؤشر العلوي */
    spin(index, { duration = 5600 } = {}) {
      if (this.spinning || !this.items.length) return Promise.resolve(null);
      this.spinning = true;
      const n = this.items.length, seg = Math.PI * 2 / n;
      const jitter = (Math.random() - .5) * seg * .6;
      const center = index * seg + seg / 2 + jitter;
      const start = this.angle;
      const base = -center - start;
      const norm = ((base % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const turns = duration < 1500 ? 1 : 6 + Math.floor(Math.random() * 2);
      const total = norm + turns * Math.PI * 2;
      const t0 = performance.now();
      let lastSeg = Math.floor((((-start) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / seg);
      return new Promise(resolve => {
        const step = now => {
          const p = Math.min(1, (now - t0) / duration);
          const e = 1 - Math.pow(1 - p, 4); // تباطؤ تدريجي ناعم
          this.angle = start + total * e;
          const cur = Math.floor((((-this.angle) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / seg);
          if (cur !== lastSeg) { lastSeg = cur; this.onTick && this.onTick(); }
          this.draw();
          if (p < 1) requestAnimationFrame(step);
          else { this.angle = this.angle % (Math.PI * 2); this.spinning = false; resolve(index); }
        };
        requestAnimationFrame(step);
      });
    }
  }
  function shade(hex, pct) {
    const n = parseInt(hex.slice(1), 16);
    const f = v => Math.max(0, Math.min(255, Math.round(v + 255 * pct / 100)));
    return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join('');
  }
  window.Wheel = Wheel;
  window.WHEEL_PALETTE = PALETTE;
})();
