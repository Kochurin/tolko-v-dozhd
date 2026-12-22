// Запотевшее стекло: размытая копия вида поверх настоящего. Палец её стирает.
import { holst, sluchaj } from './scena.js';

// Размытие уменьшением: ctx.filter есть не во всех Safari
function razmyt(src, w, h) {
  let k = src;
  for (const d of [4, 12, 28]) {
    const m = holst(w / d, h / d); const x = m.getContext('2d');
    x.imageSmoothingQuality = 'high'; x.drawImage(k, 0, 0, m.width, m.height); k = m;
  }
  const g = holst(w, h); const x = g.getContext('2d');
  x.imageSmoothingQuality = 'high'; x.drawImage(k, 0, 0, w, h);
  return g;
}

function inej(x, w, h, r) {
  const m = Math.min(w, h);
  x.lineCap = 'round';
  const vetka = (px, py, ug, dl, t) => {
    if (dl < m * 0.012) return;
    const nx = px + Math.cos(ug) * dl; const ny = py + Math.sin(ug) * dl;
    x.lineWidth = t; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke();
    for (const s of [-1, 1]) vetka(px + (nx - px) * 0.55, py + (ny - py) * 0.55, ug + s * (0.8 + r() * 0.3), dl * 0.45, t * 0.7);
    vetka(nx, ny, ug + (r() - 0.5) * 0.35, dl * 0.78, t * 0.85);
  };
  for (const [cx, cy, a] of [[0, 0, Math.PI / 4], [w, 0, Math.PI * 0.75], [0, h, -Math.PI / 4], [w, h, -Math.PI * 0.75]]) {
    for (let i = 0; i < 6; i++) {
      x.strokeStyle = `rgba(255,255,255,${0.3 + r() * 0.35})`;
      vetka(cx + (r() - 0.5) * m * 0.12, cy + (r() - 0.5) * m * 0.12, a + (i - 2.5) * 0.28, m * (0.07 + r() * 0.035), m / 260);
    }
  }
}

export class Steklo {
  constructor(canvas, { priRisunke } = {}) {
    this.c = canvas; this.x = canvas.getContext('2d'); this.palcy = new Map(); this.priRisunke = priRisunke;
    const tochka = (e) => {
      const b = canvas.getBoundingClientRect();
      return [(e.clientX - b.left) * canvas.width / b.width, (e.clientY - b.top) * canvas.height / b.height];
    };
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      canvas.setPointerCapture(e.pointerId);
      const p = tochka(e); this.palcy.set(e.pointerId, p); this.cherta(p, p); this.priRisunke?.();
    });
    canvas.addEventListener('pointermove', (e) => {
      let a = this.palcy.get(e.pointerId); if (!a) return;
      const vse = e.getCoalescedEvents?.() || []; 
      for (const s of vse.length ? vse : [e]) { const b = tochka(s); this.cherta(a, b); a = b; }
      this.palcy.set(e.pointerId, a);
    });
    for (const s of ['pointerup', 'pointercancel']) canvas.addEventListener(s, (e) => {
      const p = this.palcy.get(e.pointerId);
      if (p && this.klass === 'dozhd' && this.potoki.length < 6 && Math.random() < 0.6) this.potoki.push({ x: p[0], y: p[1], ost: this.c.height * (0.06 + Math.random() * 0.16) });
      this.palcy.delete(e.pointerId);
    });
  }

  zapotet(vid, klass, zerno, w, h) {
    const c = this.c; this.klass = klass; this.potoki = []; this.zhdat = 0;
    c.width = Math.round(w); c.height = Math.round(h);
    const t = this.tuman = razmyt(vid, c.width, c.height); const x = t.getContext('2d'); const r = sluchaj(zerno + 'steklo');
    x.fillStyle = klass === 'sneg' ? 'rgba(226,235,240,.34)' : 'rgba(196,210,212,.28)'; x.fillRect(0, 0, c.width, c.height);
    const g = x.createLinearGradient(0, 0, 0, c.height); g.addColorStop(0, 'rgba(235,240,240,0)'); g.addColorStop(1, 'rgba(235,240,240,.22)');
    x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
    if (klass === 'sneg') inej(x, c.width, c.height, r);
    else for (let i = 0; i < c.width * c.height / 900; i++) {
      x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.13)' : 'rgba(20,32,38,.1)';
      const q = 0.6 + r() * 1.5; x.fillRect(r() * c.width, r() * c.height, q, q);
    }
    this.shir = Math.max(16, Math.min(c.width, c.height) * 0.05);
    this.snova();
  }

  snova() { this.x.globalCompositeOperation = 'copy'; this.x.globalAlpha = 1; this.x.drawImage(this.tuman, 0, 0); this.x.globalCompositeOperation = 'source-over'; }

  cherta(a, b, shir = this.shir) {
    const x = this.x; x.globalCompositeOperation = 'destination-out'; x.lineCap = 'round'; x.globalAlpha = 1;
    for (const [k, al] of [[1.35, 0.22], [1, 0.95]]) {
      x.strokeStyle = `rgba(0,0,0,${al})`; x.lineWidth = shir * k;
      x.beginPath(); x.moveTo(...a); x.lineTo(b[0] + 0.01, b[1]); x.stroke();
    }
    x.globalCompositeOperation = 'source-over';
  }

  // Стекло понемногу запотевает обратно, минут за пять
  kadr(dt) {
    this.potoki = this.potoki.filter((p) => {
      const d = Math.min(p.ost, dt * this.c.height * 0.05);
      this.cherta([p.x, p.y], [p.x, p.y + d], this.shir * 0.28); p.y += d; p.ost -= d; return p.ost > 0;
    });
    this.zhdat += dt;
    if (this.zhdat > 3 && !this.palcy.size) {
      this.zhdat = 0; const x = this.x;
      x.globalCompositeOperation = 'destination-over'; x.globalAlpha = 0.014; x.drawImage(this.tuman, 0, 0);
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    }
  }
}
