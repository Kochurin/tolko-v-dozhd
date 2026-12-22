// Звук целиком из шума Web Audio, без записей. Включается только кнопкой.
export class Zvuk {
  constructor() { this.vkl = false; }

  shum(rozovyj) {
    const n = this.a.sampleRate * 4; const b = this.a.createBuffer(2, n, this.a.sampleRate);
    for (let k = 0; k < 2; k++) {
      const d = b.getChannelData(k); let b0 = 0; let b1 = 0; let b2 = 0; let br = 0;
      for (let i = 0; i < n; i++) {
        const w = Math.random() * 2 - 1;
        if (rozovyj) { b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0527; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.12; }
        else { br = (br + 0.02 * w) / 1.02; d[i] = br * 3; }
      }
      // Сшиваем концы, чтобы петля не щёлкала
      const s = Math.floor(this.a.sampleRate * 0.05);
      for (let i = 0; i < s; i++) d[n - s + i] = d[n - s + i] * (1 - i / s) + d[i] * (i / s);
    }
    return b;
  }

  petlya(buf, filtry, gromkost) {
    const s = this.a.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = 0.05;
    let u = s;
    for (const [type, frequency, Q] of filtry) {
      const f = this.a.createBiquadFilter(); f.type = type; f.frequency.value = frequency; f.Q.value = Q || 0.5; u.connect(f); u = f;
    }
    const g = this.a.createGain(); g.gain.value = gromkost; u.connect(g).connect(this.obshchij); s.start();
    this.uzly.push(s); return g;
  }

  vklyuchit({ klass, sila, groza }) {
    this.vyklyuchit(true);
    this.a ||= new (window.AudioContext || window.webkitAudioContext)();
    this.a.resume();
    this.roz ||= this.shum(true); this.kor ||= this.shum(false);
    this.obshchij = this.a.createGain(); this.obshchij.gain.value = 0; this.obshchij.connect(this.a.destination);
    this.obshchij.gain.linearRampToValueAtTime(0.8, this.a.currentTime + 1.5);
    this.uzly = []; this.vkl = true; this.groza = groza;
    if (klass === 'dozhd') {
      this.petlya(this.roz, [['highpass', 500], ['lowpass', [0, 3200, 5200, 8000][sila]]], [0, 0.16, 0.32, 0.55][sila]);
      this.petlya(this.kor, [['lowpass', 260]], [0, 0.05, 0.14, 0.32][sila]);
      this.stuk([0, 5, 12, 24][sila]);
    } else {
      // Снег глушит улицу: остаётся ветер за стеклом и редкий треск дров
      const v = this.petlya(this.roz, [['bandpass', 420, 1.2]], 0.07 * sila);
      const lfo = this.a.createOscillator(); const g = this.a.createGain(); lfo.frequency.value = 0.07; g.gain.value = 0.045 * sila;
      lfo.connect(g).connect(v.gain); lfo.start(); this.uzly.push(lfo);
      this.petlya(this.kor, [['lowpass', 160]], 0.1);
      this.stuk(1.6, true);
    }
  }

  // Отдельные капли по карнизу, для снега треск
  stuk(vSekundu, tresk) {
    const raz = () => {
      if (!this.vkl) return;
      const t = this.a.currentTime; const s = this.a.createBufferSource(); s.buffer = this.roz;
      const f = this.a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = tresk ? 1800 + Math.random() * 2500 : 900 + Math.random() * 3600; f.Q.value = tresk ? 2 : 9;
      const g = this.a.createGain(); const sila = (tresk ? 0.35 : 0.5) * Math.random() ** 2;
      g.gain.setValueAtTime(sila, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (tresk ? 0.025 : 0.05));
      s.connect(f).connect(g).connect(this.obshchij); s.start(t, Math.random() * 3, 0.08);
      this.taj = setTimeout(raz, -Math.log(1 - Math.random()) * 1000 / vSekundu);
    };
    raz();
  }

  grom() {
    if (!this.vkl || !this.groza) return;
    const t = this.a.currentTime + 1.5 + Math.random() * 3; const s = this.a.createBufferSource(); s.buffer = this.kor; s.loop = true;
    const f = this.a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(240, t); f.frequency.exponentialRampToValueAtTime(60, t + 5);
    const g = this.a.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.9, t + 0.5); g.gain.linearRampToValueAtTime(0.4, t + 1.4); g.gain.linearRampToValueAtTime(0.6, t + 2); g.gain.linearRampToValueAtTime(0, t + 6);
    s.connect(f).connect(g).connect(this.obshchij); s.start(t); s.stop(t + 6.2);
  }

  vyklyuchit(srazu) {
    if (!this.vkl) return;
    this.vkl = false; clearTimeout(this.taj);
    const { obshchij, uzly, a } = this; const d = srazu ? 0.05 : 0.8;
    obshchij.gain.cancelScheduledValues(a.currentTime); obshchij.gain.setValueAtTime(obshchij.gain.value, a.currentTime); obshchij.gain.linearRampToValueAtTime(0, a.currentTime + d);
    setTimeout(() => { uzly.forEach((u) => u.stop()); obshchij.disconnect(); if (!this.vkl) a.suspend(); }, d * 1000 + 60);
  }
}
