// Вид из окна: небо, дома, осадки, капли на стекле. Один класс и для окошка на
// фасаде, и для комнаты. Фон рисуется один раз, в кадре двигаются только осадки.

export function sluchaj(zerno) {
  let a = 0;
  for (const c of String(zerno)) a = (Math.imul(a, 31) + c.charCodeAt(0)) | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const holst = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });

const NEBO = {
  nochSukho: ['#0f1b2c', '#33485a'], nochDozhd: ['#141d27', '#33424c'], nochSneg: ['#2a3444', '#5d6675'],
  denSukho: ['#7fa9bd', '#dbe3d6'], denDozhd: ['#74848a', '#aeb9b8'], denSneg: ['#a9b5bc', '#dde2e1'],
};
const DOMA = {
  nochSukho: ['#2c3d4e', '#1d2c3b', '#121d29'], nochDozhd: ['#2b3842', '#1e2931', '#131b22'], nochSneg: ['#4d5767', '#343d4b', '#212936'],
  denSukho: ['#a9bfc2', '#7d979c', '#566f74'], denDozhd: ['#93a1a3', '#6d7c80', '#48575b'], denSneg: ['#bac4c8', '#93a0a5', '#64737a'],
};

export function fon(w, h, { klass, noch, zerno }) {
  const c = holst(w, h); const x = c.getContext('2d'); const r = sluchaj(zerno);
  const tema = (noch ? 'noch' : 'den') + { sukho: 'Sukho', dozhd: 'Dozhd', sneg: 'Sneg' }[klass];
  const g = x.createLinearGradient(0, 0, 0, h * 0.85);
  g.addColorStop(0, NEBO[tema][0]); g.addColorStop(1, NEBO[tema][1]);
  x.fillStyle = g; x.fillRect(0, 0, w, h);

  if (klass === 'sukho' && noch) {
    x.fillStyle = '#e8e6d8';
    for (let i = 0; i < 40; i++) { x.globalAlpha = 0.2 + r() * 0.6; x.fillRect(r() * w, r() * h * 0.45, w / 500 + 0.6, w / 500 + 0.6); }
    x.globalAlpha = 1;
  }
  const e = Math.min(w * 1.3, h) / 100; // единица масштаба
  const zemlya = h * 0.9;
  DOMA[tema].forEach((cvet, sloj) => {
    let px = -r() * 12 * e;
    while (px < w) {
      const sh = (11 + r() * 15) * e * (1 + sloj * 0.35);
      const vys = (54 - sloj * 13 + r() * 20) * e;
      const y = zemlya - vys;
      x.fillStyle = cvet;
      x.fillRect(px, y, sh, h - y);
      const krysha = r();
      if (krysha < 0.3) { x.beginPath(); x.moveTo(px - e, y); x.lineTo(px + sh / 2, y - 6 * e); x.lineTo(px + sh + e, y); x.fill(); }
      else if (krysha < 0.6) x.fillRect(px + sh * 0.2, y - 3 * e, 2.4 * e, 3 * e);
      else if (krysha < 0.72) x.fillRect(px + sh * 0.6, y - 9 * e, 0.5 * e, 9 * e);
      if (klass === 'sneg') {
        x.strokeStyle = noch ? '#c3cad4' : '#f4f6f5'; x.lineWidth = 1.5 * e; x.lineCap = 'round'; x.beginPath();
        if (krysha < 0.3) { x.moveTo(px - e, y); x.lineTo(px + sh / 2, y - 6 * e); x.lineTo(px + sh + e, y); } else { x.moveTo(px, y); x.lineTo(px + sh, y); }
        x.stroke();
      }
      const ok = (1.7 + sloj * 0.5) * e; const shag = ok * 2.1;
      const vsego = Math.floor((sh - ok) / shag); const otstup = (sh - (vsego * shag - (shag - ok))) / 2;
      for (let i = 0; i < vsego; i++) {
        for (let j = 0; y + (4 + sloj) * e + j * shag * 1.25 < zemlya - 3 * e; j++) {
          const gorit = r() < (noch ? 0.34 : 0.07);
          x.fillStyle = gorit ? ['#f7cf83', '#f2b95f', '#fbe3b0'][Math.floor(r() * 3)] : noch ? 'rgba(5,10,18,.28)' : 'rgba(30,45,52,.25)';
          x.fillRect(px + otstup + i * shag, y + (4 + sloj) * e + j * shag * 1.25, ok, ok * 1.3);
        }
      }
      px += sh + (r() < 0.3 ? r() * 5 * e : 0);
    }
  });

  // Улица
  x.fillStyle = klass === 'sneg' ? (noch ? '#8d97a6' : '#e9eceb') : klass === 'dozhd' ? (noch ? '#18222a' : '#5b696c') : (noch ? '#17212b' : '#6d7c7a');
  x.fillRect(0, zemlya, w, h - zemlya);
  const n = Math.max(2, Math.round(w / (42 * e)));
  for (let i = 0; i < n; i++) {
    const lx = (i + 0.3 + r() * 0.4) * (w / n); const ly = zemlya - 27 * e;
    x.fillStyle = noch ? '#0c131a' : '#3c4a4d';
    x.fillRect(lx - 0.35 * e, ly, 0.7 * e, 27 * e); x.fillRect(lx - 0.35 * e, ly, 4.5 * e, 0.6 * e);
    if (!noch) continue;
    const sv = x.createRadialGradient(lx + 4 * e, ly + e, 0, lx + 4 * e, ly + e, 17 * e);
    sv.addColorStop(0, 'rgba(255,205,120,.95)'); sv.addColorStop(0.12, 'rgba(255,190,100,.45)'); sv.addColorStop(1, 'rgba(255,180,90,0)');
    x.fillStyle = sv; x.fillRect(lx - 14 * e, ly - 17 * e, 36 * e, 36 * e);
    // Мокрый асфальт повторяет фонарь
    const ot = x.createLinearGradient(0, zemlya, 0, h);
    ot.addColorStop(0, klass === 'dozhd' ? 'rgba(255,196,110,.6)' : 'rgba(255,210,140,.22)'); ot.addColorStop(1, 'rgba(255,196,110,0)');
    x.fillStyle = ot; x.fillRect(lx + 2.6 * e, zemlya, 3 * e, h - zemlya);
  }
  return c;
}

export class Scena {
  /** steklo: рисовать капли на стекле (для комнаты) */
  constructor(canvas, { steklo = false } = {}) {
    this.c = canvas; this.x = canvas.getContext('2d'); this.steklo = steklo;
    this.vspyshka = 0; this.doVspyshki = 9;
  }

  nastroit(o, w, h) {
    this.o = o; this.w = this.c.width = Math.max(1, Math.round(w)); this.h = this.c.height = Math.max(1, Math.round(h));
    this.fon = fon(this.w, this.h, o);
    const m = this.m = Math.sqrt(this.w * this.h) / 600; // масштаб частиц
    const n = o.klass === 'sukho' ? 0 : o.klass === 'dozhd' ? [0, 70, 170, 330][o.sila] : [0, 60, 130, 240][o.sila];
    this.chast = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), z: 0.35 + Math.random() * 0.65, f: Math.random() * 6.3 }));
    this.begut = [];
    if (this.steklo && o.klass === 'dozhd') {
      this.busy = holst(this.w, this.h); this.bx = this.busy.getContext('2d');
      for (let i = 0; i < 130 + o.sila * 90; i++) this.busina(Math.random() * this.w, Math.random() * this.h, (0.8 + Math.random() ** 3 * 4) * m);
    } else this.busy = null;
    this.kadr(0);
  }

  busina(x, y, r) {
    const b = this.bx;
    b.fillStyle = 'rgba(12,20,26,.34)'; b.beginPath(); b.ellipse(x, y, r, r * 1.15, 0, 0, 7); b.fill();
    b.fillStyle = 'rgba(232,240,240,.5)'; b.beginPath(); b.ellipse(x, y + r * 0.4, r * 0.62, r * 0.5, 0, 0, 7); b.fill();
    b.fillStyle = 'rgba(255,255,255,.75)'; b.fillRect(x - r * 0.4, y - r * 0.6, Math.max(1, r * 0.25), Math.max(1, r * 0.25));
  }

  /** dt в секундах. dt = 0 даёт неподвижный кадр для режима «меньше движения» */
  kadr(dt) {
    const { x, w, h, m, o } = this;
    x.globalAlpha = 1; x.drawImage(this.fon, 0, 0);
    if (o.klass === 'dozhd') {
      const naklon = 0.05 + o.sila * 0.04;
      for (const [ot, do_, al] of [[0, 0.7, 0.22], [0.7, 2, 0.4]]) {
        x.beginPath();
        for (const p of this.chast) {
          if (p.z < ot || p.z >= do_) continue;
          p.y += dt * (0.9 + o.sila * 0.35) * p.z * 1.6; p.x -= dt * naklon * p.z * 1.6;
          if (p.y > 1.05) { p.y = -0.08; p.x = Math.random() * 1.2; }
          const dl = (12 + o.sila * 9) * p.z * m;
          x.moveTo(p.x * w, p.y * h); x.lineTo(p.x * w + dl * naklon, p.y * h - dl);
        }
        x.strokeStyle = `rgba(222,234,238,${al})`; x.lineWidth = Math.max(0.6, (ot ? 1.3 : 0.8) * m); x.stroke();
      }
    } else if (o.klass === 'sneg') {
      x.fillStyle = '#fff';
      for (const p of this.chast) {
        p.f += dt * 0.9; p.y += dt * (0.05 + o.sila * 0.025) * (0.5 + p.z); p.x += dt * Math.sin(p.f) * 0.012 - dt * 0.004 * o.sila * o.sila;
        if (p.y > 1.02) { p.y = -0.03; p.x = Math.random() * 1.1; }
        if (p.x < -0.03) p.x = 1.02;
        x.globalAlpha = 0.35 + p.z * 0.6;
        x.beginPath(); x.arc(p.x * w, p.y * h, Math.max(0.7, p.z ** 2 * 3.6 * m), 0, 7); x.fill();
      }
      x.globalAlpha = 1;
    }
    if (o.groza && dt) this.groza(dt);
    if (this.busy) this.kapli(dt);
  }

  // Зарница: одна мягкая волна света не чаще раза в 18 секунд, без мигания
  groza(dt) {
    this.doVspyshki -= dt;
    if (this.doVspyshki < 0) { this.doVspyshki = 18 + Math.random() * 25; this.vspyshka = 1.6; this.priGrome?.(); }
    if (this.vspyshka > 0) {
      this.vspyshka -= dt;
      this.x.fillStyle = `rgba(214,222,245,${0.3 * Math.sin(Math.PI * Math.max(0, this.vspyshka) / 1.6)})`;
      this.x.fillRect(0, 0, this.w, this.h);
    }
  }

  kapli(dt) {
    const { w, h, m, o } = this;
    if (dt) {
      if (Math.random() < dt * o.sila * 5) this.busina(Math.random() * w, Math.random() * h, (0.8 + Math.random() ** 3 * 3.5) * m);
      if (this.begut.length < o.sila * 5 && Math.random() < dt * o.sila * 0.8) this.begut.push({ x: Math.random() * w, y: Math.random() * h * 0.5, r: (3 + Math.random() * 2.5) * m, v: 0, zh: 0 });
      this.begut = this.begut.filter((k) => {
        k.zh -= dt;
        if (k.zh < 0) { k.zh = 0.2 + Math.random() * 0.9; k.v = Math.random() < 0.35 ? 8 * m : (60 + Math.random() * 190) * m; }
        const y0 = k.y; k.y += k.v * dt; k.x += (Math.random() - 0.5) * k.v * dt * 0.18;
        this.bx.globalCompositeOperation = 'destination-out'; this.bx.fillStyle = '#000';
        this.bx.fillRect(k.x - k.r, y0 - k.r, k.r * 2, k.y - y0 + k.r);
        this.bx.globalCompositeOperation = 'source-over';
        if (Math.random() < dt * 6) this.busina(k.x + (Math.random() - 0.5) * k.r, y0 - k.r * 1.5, k.r * 0.28);
        return k.y < h + 20;
      });
    }
    this.x.drawImage(this.busy, 0, 0);
    for (const k of this.begut) {
      const X = this.x;
      X.fillStyle = 'rgba(12,20,26,.4)'; X.beginPath(); X.ellipse(k.x, k.y, k.r, k.r * 1.35, 0, 0, 7); X.fill();
      X.fillStyle = 'rgba(236,242,242,.6)'; X.beginPath(); X.ellipse(k.x, k.y + k.r * 0.5, k.r * 0.6, k.r * 0.55, 0, 0, 7); X.fill();
    }
  }
}
