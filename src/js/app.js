import { GORODA, gorod, gorodPoPoyasu, mestoPoKoordinatam, najti } from './goroda.js';
import { razobrat, periody, izSvodki } from './pogoda.js';
import { dver, ZAPAS } from './dver.js';
import { ics } from './kalendar.js';
import { pogodaDlya, mir } from './set.js';
import { TEKST, kogda, chasyMin, strokaPerioda, minSek } from './tekst.js';
import { Scena } from './scena.js';
import { Steklo } from './steklo.js';
import { Zvuk } from './zvuk.js';
import { kartinka } from './kartinka.js';
import { API, SAJT, REKLAMA } from './nastrojki.js';

const $ = (id) => document.getElementById(id);
const B = document.body; const yaz = document.documentElement.lang; const L = TEKST[yaz];
const spokojno = matchMedia('(prefers-reduced-motion: reduce)');
const telefon = matchMedia('(pointer: coarse)');
const sejchas = () => Date.now() / 1000;
const parametry = new URLSearchParams(location.search);
const lokalno = ['localhost', '127.0.0.1'].includes(location.hostname);
const proba = lokalno && parametry.get('proba'); // проверка состояний, только на своём компьютере

const hran = {
  get(k) { try { return localStorage.getItem('tvd-' + k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('tvd-' + k, v); } catch { /* частный режим */ } },
};

// На главной иностранцу сразу английский, если язык не выбирали руками
if (yaz === 'ru' && !B.dataset.gorod && !hran.get('yaz') && !/^(ru|be|uk|kk|ky|uz|tg|hy|az|ka)/i.test(navigator.language)) {
  location.replace('./en/' + location.search + location.hash);
}
document.querySelector('.yazyk').addEventListener('click', (e) => { hran.set('yaz', '1'); e.currentTarget.search = location.search; });

// Метка канала: ?ot=habr превращает рекламную ссылку в start=dozhd_habr. Больше ни на что не влияет
const ot = /^[a-z0-9]{1,20}$/.test(parametry.get('ot') || '') ? parametry.get('ot') : '';
if (ot) document.querySelectorAll('[data-vpn]').forEach((a) => { a.href += '_' + ot; });

let mesto = null; let prognoz = null; let sost = null; let bylo = null; let zaprosN = 0; let vnutri = false; let poslednyaya = 0;

function tost(s) { const t = $('tost'); t.textContent = s; t.hidden = false; clearTimeout(tost.t); tost.t = setTimeout(() => { t.hidden = true; }, 6000); }
const ssylka = (m, metka) => `${SAJT}${yaz === 'en' ? 'en/' : ''}${m?.slug ? m.slug + '/' : ''}?ot=${metka}`;

/* ---------- погода и дверь ---------- */

function probnyj() {
  const t = Math.floor(sejchas()); const o = (ot, ch, c, mm, temp) => [t + ot, ch, c, mm, temp];
  const n = { dozhd: ['rain', 1, 6], moros: ['lightrain', 0.1, 6], liven: ['heavyrain', 7, 12], groza: ['heavyrainandthunder', 8, 19], sneg: ['snow', 0.6, -6], snegopad: ['heavysnow', 3, -4] }[proba];
  if (n) return { u: t, s: [o(-600, 3, ...n), o(10200, 6, 'cloudy', 0, 3)] };
  if (proba === 'sukho') return { u: t, s: [o(-600, 5, 'partlycloudy_day', 0, 4), o(17400, 2, 'rain', 1, 5)] };
  if (proba === 'pusto') return { u: t, s: [o(-600, 90, 'clearsky_day', 0, 24)] };
  if (proba === 'konec') return { u: t, s: [o(-3600 - ZAPAS + 40, 1, 'rain', 1, 5), o(-ZAPAS + 40, 9, 'cloudy', 0, 5)] };
  if (proba === 'smena') return { u: t, s: [o(-3570, 1, 'rain', 1, 1), o(30, 9, 'snow', 1, -1)] };
  throw new Error('проба: погоды нет');
}

async function obnovit() {
  const n = ++zaprosN; const m = mesto;
  let p = null;
  try { p = proba ? probnyj() : await pogodaDlya(m); } catch (e) { console.info('Погода не загрузилась:', e.message); }
  if (n !== zaprosN) return;
  // Сеть пропала на минуту: прошлый прогноз ещё годится
  if (p || !prognoz) prognoz = p;
  poslednyaya = sejchas();
  pokazat();
}

function pokazat() {
  if (!mesto || !poslednyaya) return;
  const t = sejchas(); const d = dver(prognoz?.s || null, t, bylo);
  if (d.sost === 'otkryto') bylo = { t, r: d.r };
  const bylaKomnata = sost?.r?.klass; sost = d;
  const klass = d.r?.klass || 'sukho';
  if (B.dataset.sost !== d.sost) B.dataset.sost = d.sost;
  B.dataset.klass = d.sost === 'otkryto' ? klass : 'sukho';
  B.dataset.komnata = klass;

  const z = { otkryto: () => L.idet(mesto, d.r), zakryvaetsya: () => L.konchilos(mesto, d.r), net: () => L.netPogody, zakryto: () => L.suho(mesto, d.tuman) }[d.sost]();
  const p = {
    otkryto: () => (d.do - t > 20 * 3600 ? L.otkrytaDolgo : L.otkrytaDo(chasyMin(d.do, mesto.tz, yaz))),
    zakryvaetsya: () => L.zakroetsya(`${Math.max(1, Math.ceil((d.zakroetsya - t) / 60))} ${yaz === 'ru' ? 'мин' : 'min'}`),
    net: () => L.netPogodyPod,
    zakryto: () => (d.dalshe ? L.blizhajshij(L.chto(d.dalshe), kogda(d.dalshe.ot, t, mesto.tz, L, d.dalshe.tochno), L.cherez(d.dalshe.ot - t)) : L.netOsadkov),
  }[d.sost]();
  slovo('zagolovok', z); slovo('podrobno', p);
  slovo('dop', d.sost === 'zakryto' ? L.tolkoKogda : d.sost === 'net' ? '' : L.zaDveryu[klass]);
  const g = $('glavnaya');
  const knopka = { otkryto: L.vojti, zakryvaetsya: L.uspet, net: L.eshcheRaz, zakryto: d.dalshe ? L.napomnit : '' }[d.sost];
  if (g.textContent !== knopka) g.textContent = knopka;
  g.hidden = !knopka;

  $('t-gorod').textContent = mesto.slug ? L.imya(mesto) : yaz === 'ru' ? 'Здесь' : 'Here';
  $('t-temp').textContent = d.temp === null || d.temp === undefined ? '' : `${String(d.temp).replace('-', '−')}°`;
  risovatOkno(klass, d);

  $('prognoz').hidden = !prognoz;
  if (prognoz) {
    const s = periody(prognoz.s, t, 6);
    $('periody').replaceChildren(...(s.length ? s.map((x) => {
      const q = strokaPerioda(x, mesto.tz, L); const li = document.createElement('li');
      li.append(Object.assign(document.createElement('b'), { textContent: q.chto }), Object.assign(document.createElement('span'), { textContent: q.kogda })); return li;
    }) : [Object.assign(document.createElement('li'), { textContent: L.periodovNet })]));
  }
  if (vnutri && komn.r) {
    if (d.sost === 'otkryto' || d.sost === 'zakryvaetsya') {
      if (klass !== bylaKomnata || d.r.vid !== komn.r.vid || d.r.sila !== komn.r.sila || d.r.groza !== komn.r.groza) obstavit();
    } else vyjti(true);
  }
}
function slovo(id, s) { const e = $(id); if (e.textContent !== s) e.textContent = s; e.hidden = !s; }

function vybrat(m, { zapomnit = false, dogadka = false } = {}) {
  mesto = m; prognoz = null; bylo = null; poslednyaya = 0; klyuchOkna = '';
  if (zapomnit && m.slug) hran.set('gorod', m.slug);
  slovo('dogadka', dogadka ? L.eto : '');
  B.dataset.sost = 'zagruzka'; $('glavnaya').hidden = true;
  slovo('zagolovok', L.zagruzka); slovo('podrobno', L.tolkoKogda); slovo('dop', '');
  obnovit();
}

/* ---------- окошко на фасаде ---------- */

const okno = new Scena($('okno')); let klyuchOkna = '';
function noch(tz, t = sejchas()) {
  const h = +new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: tz }).format(t * 1000);
  // Символ MET знает солнце, но только при ясном небе. Остальное по часам и сезону
  const simvol = sost?.r?.simvol && prognoz?.s.find((o) => o[0] <= t && t < o[0] + o[1] * 3600)?.[2];
  if (/_night$|_polartwilight$/.test(simvol)) return true;
  if (/_day$/.test(simvol)) return false;
  const m = new Date(t * 1000).getUTCMonth(); const yug = mesto.lat < 0;
  const leto = Math.cos((m - 5.7) / 6 * Math.PI) * (yug ? -1 : 1); const dl = 12 + leto * Math.min(9, Math.abs(mesto.lat) / 9);
  return h < 12.5 - dl / 2 || h >= 12.5 + dl / 2;
}
function risovatOkno(klass, d) {
  const o = { klass: d.sost === 'otkryto' ? klass : 'sukho', sila: d.r?.sila || 1, groza: !!d.r?.groza, noch: noch(mesto.tz), zerno: mesto.slug || 'mesto' };
  const c = $('okno'); const b = c.getBoundingClientRect(); const k = Math.min(2, devicePixelRatio || 1);
  const kl = JSON.stringify([o, Math.round(b.width), Math.round(b.height), k]);
  if (kl === klyuchOkna || !b.width) return;
  klyuchOkna = kl; okno.nastroit(o, b.width * k, b.height * k);
}

/* ---------- комната ---------- */

const komn = { r: null }; const vid = new Scena($('vid'), { steklo: true }); const zvuk = new Zvuk();
const steklo = new Steklo($('steklo'), { priRisunke: () => { $('podskazka').hidden = true; } });
vid.priGrome = () => zvuk.grom();
let zapiski = null; const FON = 'body > .vpn, .shapka, main, footer';

function obstavit() {
  komn.r = sost.r; const k = komn.r.klass;
  const b = $('vid').getBoundingClientRect(); const q = Math.min(telefon.matches ? 1.5 : 1.25, devicePixelRatio || 1);
  vid.nastroit({ klass: k, sila: komn.r.sila, groza: komn.r.groza && !spokojno.matches, noch: noch(mesto.tz), zerno: mesto.slug || 'mesto' }, b.width * q, b.height * q);
  steklo.zapotet(vid.fon, k, mesto.slug || 'mesto', b.width * q, b.height * q);
  $('podskazka').textContent = (telefon.matches ? L.risuj : L.risujMysh)[k]; $('podskazka').hidden = false;
  $('k-mesto').textContent = `${mesto.slug ? L.imya(mesto) + ', ' : ''}${L.chto(komn.r)}`;
  if (zvuk.vkl) zvuk.vklyuchit(komn.r);
}

function vojti() {
  if (vnutri || !(sost?.sost === 'otkryto' || sost?.sost === 'zakryvaetsya')) return;
  vnutri = true; B.classList.add('vhod');
  setTimeout(() => {
    if (!vnutri) return;
    if (!(sost.r && (sost.sost === 'otkryto' || sost.sost === 'zakryvaetsya'))) { vnutri = false; B.classList.remove('vhod'); return; }
    $('komnata').hidden = false; B.classList.add('v-komnate'); B.classList.remove('vhod');
    document.querySelectorAll(FON).forEach((e) => { e.inert = true; });
    obstavit(); knopkaZvuka(); $('k-zvuk').focus(); taktKomnaty();
    if (API) import('./zapiski.js').then((m) => { if (vnutri) zapiski = m.otkryt({ API, mesto, yaz, uzel: $('zapiski') }); });
  }, spokojno.matches ? 0 : 750);
  history.pushState({ komnata: 1 }, '');
}

function vyjti(zakrylas) {
  if (!vnutri) return;
  vnutri = false; komn.r = null; zvuk.vyklyuchit(); zapiski?.zakryt(); zapiski = null; if ($('gotovo').open) $('gotovo').close();
  $('komnata').hidden = true; B.classList.remove('v-komnate', 'vhod');
  document.querySelectorAll(FON).forEach((e) => { e.inert = false; });
  if (history.state?.komnata) history.back();
  $('drugoj').focus({ preventScroll: true }); scrollTo(0, 0);
  if (zakrylas) tost(L.vyshel);
}
addEventListener('popstate', () => { if (vnutri) vyjti(false); });

function knopkaZvuka() { $('k-zvuk').textContent = zvuk.vkl ? L.zvukVykl : L.zvukVkl; $('k-zvuk').setAttribute('aria-pressed', zvuk.vkl); }
$('k-zvuk').onclick = () => { if (zvuk.vkl) zvuk.vyklyuchit(); else zvuk.vklyuchit(komn.r); knopkaZvuka(); };
$('k-snova').onclick = () => steklo.snova();
$('k-vyjti').onclick = () => vyjti(false);

function taktKomnaty() {
  if (!vnutri || !komn.r) return;
  const z = sost.sost === 'zakryvaetsya'; $('skoro').hidden = !z;
  if (z) $('skoro').firstChild ? ($('skoro').firstChild.data = L.konchaetsya(sost.r.klass, minSek(sost.zakroetsya - sejchas()))) : $('skoro').append(L.konchaetsya(sost.r.klass, minSek(sost.zakroetsya - sejchas())));
  if (z && sejchas() >= sost.zakroetsya) pokazat();
}
// Экранной диктовке хватит одного объявления, секунды она не читает
$('skoro').setAttribute('aria-live', 'off');

let gotovaya = null;
$('k-kart').onclick = async () => {
  const t = sejchas(); const r = komn.r;
  try {
    const blob = await kartinka({ sloi: [$('vid'), $('steklo')], L, mesto, r, t, reklama: REKLAMA && !document.documentElement.classList.contains('bez-reklamy') });
    if (gotovaya) URL.revokeObjectURL(gotovaya.url);
    gotovaya = { blob, url: URL.createObjectURL(blob), tekst: L.kartinkaTekst(mesto, r) };
    $('g-img').src = gotovaya.url; $('g-skachat').href = gotovaya.url; $('gotovo').showModal();
  } catch (e) { console.error(e); }
};
$('g-podelit').onclick = async () => {
  const f = new File([gotovaya.blob], 'tolko-v-dozhd.jpg', { type: 'image/jpeg' }); const url = ssylka(mesto, 'kartinka');
  try {
    if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f], text: `${gotovaya.tekst}\n${url}` });
    else await podelitsya(gotovaya.tekst, url, L.skopirovano(mesto));
  } catch { /* передумали */ }
};

async function podelitsya(text, url, skazat) {
  if (navigator.share && telefon.matches) { try { await navigator.share({ text, url }); } catch { /* передумали */ } return; }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); tost(skazat); } catch { tost(L.neSkopirovano + url); }
}

/* ---------- кадры: 30 в секунду, на телефоне 24, в фоне ноль ---------- */

let proshlyj = 0; let kadrId = 0; let vidnoOkno = true; let slabaya = false;
navigator.getBattery?.().then((b) => { const f = () => { slabaya = !b.charging && b.level < 0.2; }; f(); b.addEventListener('levelchange', f); b.addEventListener('chargingchange', f); }).catch(() => {});
new IntersectionObserver((z) => { vidnoOkno = z[0].isIntersecting; pustit(); }).observe($('okno'));
const nuzhenKadr = () => !document.hidden && !spokojno.matches && (vnutri || (vidnoOkno && okno.o && okno.o.klass !== 'sukho'));
function pustit() { if (!kadrId && nuzhenKadr()) { proshlyj = performance.now(); kadrId = requestAnimationFrame(krug); } }
function krug(t) {
  kadrId = 0;
  if (!nuzhenKadr()) return;
  kadrId = requestAnimationFrame(krug);
  const shag = 1000 / (slabaya ? 12 : telefon.matches ? 24 : 30);
  if (t - proshlyj < shag - 3) return;
  const dt = Math.min(0.1, (t - proshlyj) / 1000); proshlyj = t;
  if (!vnutri) okno.kadr(dt);
  else if (!$('komnata').hidden) { vid.kadr(dt); steklo.kadr(dt); }
}

/* ---------- мир ---------- */

async function pokazatMir(vse = false) {
  const m = pokazatMir.m ||= await mir().catch(() => null);
  if (!m) { $('mir').replaceChildren(Object.assign(document.createElement('li'), { className: 'melko', textContent: L.mirPusto })); return; }
  const t = sejchas(); const s = [];
  for (const g of GORODA) { const r = m.g[g.slug] && izSvodki(m.g[g.slug], m.t0, t); if (r) s.push([g, r]); }
  // Показываем разные края света, а не двадцать соседей: перемешиваем одинаково в пределах часа
  const ves = (g) => { let a = Math.floor(t / 3600); for (const c of g.slug) a = Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0; return a; };
  s.sort((a, b) => ves(a[0]) - ves(b[0]));
  const skolko = vse ? s.length : 12;
  $('mir').replaceChildren(...s.slice(0, skolko).map(([g, r]) => {
    const li = document.createElement('li'); const b = document.createElement('button'); b.dataset.klass = r.klass;
    b.append(L.imya(g), Object.assign(document.createElement('span'), { textContent: L.chto(r) }));
    b.onclick = () => podelitsya(L.priglashenie(g), ssylka(g, 'drug'), L.skopirovano(g));
    li.append(b); return li;
  }));
  const e = $('mir-eshche'); e.hidden = s.length <= skolko; e.textContent = L.esche(s.length - skolko); e.onclick = () => pokazatMir(true);
}

/* ---------- выбор города ---------- */

const vybor = $('vybor');
$('drugoj').onclick = () => { $('poisk').value = ''; $('najdeno').replaceChildren(); vybor.showModal(); $('poisk').focus(); };
const vzyat = (m) => { vybor.close(); if (m.slug && B.dataset.gorod && B.dataset.gorod !== m.slug) { hran.set('gorod', m.slug); location.href = `${B.dataset.koren}${yaz === 'en' ? 'en/' : ''}${m.slug}/${location.search}`; return; } vybrat(m, { zapomnit: true }); };
$('poisk').oninput = (e) => {
  const s = najti(e.target.value, 6);
  $('najdeno').replaceChildren(...(s.length ? s.map((g) => {
    const li = document.createElement('li'); const b = Object.assign(document.createElement('button'), { textContent: L.imya(g) }); b.onclick = () => vzyat(g); li.append(b); return li;
  }) : e.target.value.trim() ? [Object.assign(document.createElement('li'), { className: 'melko', textContent: L.nichego })] : []));
};
$('poisk').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); const g = najti(e.target.value, 1)[0]; if (g) vzyat(g); } };
$('geo').onclick = () => {
  $('geo-pod').textContent = L.geoZhdem;
  const net = () => { $('geo-pod').textContent = L.geoNet; };
  if (!navigator.geolocation) return net();
  navigator.geolocation.getCurrentPosition((p) => vzyat(mestoPoKoordinatam(p.coords.latitude, p.coords.longitude, Intl.DateTimeFormat().resolvedOptions().timeZone)), net, { maximumAge: 3600_000, timeout: 15000 });
};
document.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

/* ---------- главная кнопка ---------- */

$('glavnaya').onclick = () => {
  if (sost.sost === 'net') { $('glavnaya').hidden = true; slovo('zagolovok', L.zagruzka); return obnovit(); }
  if (sost.sost !== 'zakryto') return vojti();
  const p = sost.dalshe; const url = ssylka(mesto, 'kalendar');
  const f = ics({ slug: mesto.slug, ot: p.ot, do: p.do, sejchas: sejchas(), zagolovok: L.ics(L.chto(p), mesto), opisanie: L.icsOpis(url), ssylka: url });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([f], { type: 'text/calendar;charset=utf-8' })), download: 'dozhd.ics' });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
};

/* ---------- запуск ---------- */

setInterval(() => { taktKomnaty(); }, 1000);
setInterval(() => { if (document.hidden) return; pokazat(); pustit(); if (sejchas() - poslednyaya > 1800) obnovit(); }, proba ? 1000 : 15000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  pokazat(); pustit(); if (poslednyaya && sejchas() - poslednyaya > 1800) obnovit();
});
let tajRazmer;
addEventListener('resize', () => { clearTimeout(tajRazmer); tajRazmer = setTimeout(() => {
  if (sost) risovatOkno(sost.r?.klass || 'sukho', sost);
  // Клавиатура и адресная строка телефона чуть меняют высоту: рисунок из-за этого не стираем
  if (vnutri && komn.r && Math.abs($('vid').getBoundingClientRect().width / $('vid').getBoundingClientRect().height - vid.w / vid.h) > 0.15) obstavit();
}, 200); });

const izStranicy = gorod(B.dataset.gorod); const izPamyati = gorod(hran.get('gorod'));
const poPoyasu = gorodPoPoyasu(Intl.DateTimeFormat().resolvedOptions().timeZone);
if (izStranicy) vybrat(izStranicy);
else if (izPamyati) vybrat(izPamyati);
else vybrat(poPoyasu || gorod(yaz === 'ru' ? 'moskva' : 'london'), { dogadka: !!poPoyasu });
pokazatMir();
