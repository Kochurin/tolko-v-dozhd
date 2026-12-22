import test from 'node:test';
import assert from 'node:assert/strict';
import { razobrat, izMet, periody, svodka, izSvodki, CHAS } from '../src/js/pogoda.js';
import { dver, ZAPAS } from '../src/js/dver.js';
import { GORODA, gorod, gorodPoPoyasu, mestoPoKoordinatam, najti } from '../src/js/goroda.js';
import { ics } from '../src/js/kalendar.js';

const T = 1_800_000_000 - (1_800_000_000 % CHAS);
const chasy = (...simvoly) => simvoly.map((x, i) => {
  const [c, mm = 0.5, temp = 5] = [].concat(x);
  return [T + i * CHAS, 1, c, mm, temp];
});

test('виды осадков и комнаты', () => {
  const t = [
    ['lightrain', 0.1, 8, 'dozhd', 'moros', 1, false],
    ['lightrain', 0.5, 8, 'dozhd', 'dozhd', 1, false],
    ['rainshowers_day', 1, 8, 'dozhd', 'dozhd', 2, false],
    ['heavyrain', 3, 8, 'dozhd', 'liven', 3, false],
    ['rain', 6, 8, 'dozhd', 'liven', 3, false],
    ['rain', 1, -3, 'dozhd', 'dozhd', 2, false],
    ['lightsnow', 0.1, -5, 'sneg', 'sneg', 1, false],
    ['snowshowers_polartwilight', 0.6, -5, 'sneg', 'sneg', 2, false],
    ['heavysnow', 1, -5, 'sneg', 'snegopad', 3, false],
    ['sleet', 1, 2, 'dozhd', 'mokryj', 2, false],
    ['lightsleet', 1, 0, 'sneg', 'mokryj', 1, false],
    ['rainandthunder', 2, 18, 'dozhd', 'dozhd', 2, true],
    ['heavyrainshowersandthunder_night', 9, 18, 'dozhd', 'liven', 3, true],
    // Опечатки в самих кодах MET
    ['lightssnowshowersandthunder_day', 0.3, -1, 'sneg', 'sneg', 1, true],
    ['lightssleetshowersandthunder_day', 0.3, 3, 'dozhd', 'mokryj', 1, true],
  ];
  for (const [c, mm, temp, klass, vid, sila, groza] of t) {
    const r = razobrat(c, mm, temp);
    assert.deepEqual([r.klass, r.vid, r.sila, r.groza], [klass, vid, sila, groza], c);
  }
});

test('сухо остаётся сухим', () => {
  for (const c of ['clearsky_day', 'fair_night', 'partlycloudy_polartwilight', 'cloudy']) assert.equal(razobrat(c, 0.05).klass, 'sukho');
  assert.equal(razobrat('fog').vid, 'tuman');
  assert.equal(razobrat(undefined), null);
});

test('разбор ответа MET: часы, затем шестичасовки без нахлёста', () => {
  const p = (h, est1) => ({
    time: new Date((T + h * CHAS) * 1000).toISOString(),
    data: {
      instant: { details: { air_temperature: 1.6 } },
      ...(est1 && { next_1_hours: { summary: { symbol_code: 'rain' }, details: { precipitation_amount: 1 } } }),
      next_6_hours: { summary: { symbol_code: 'snow' }, details: { precipitation_amount: 3 } },
    },
  });
  const r = izMet({ properties: { meta: { updated_at: new Date(T * 1000).toISOString() }, timeseries: [p(0, 1), p(1, 1), p(2), p(5), p(8)] } });
  assert.deepEqual(r.s.map((o) => [(o[0] - T) / CHAS, o[1]]), [[0, 1], [1, 1], [2, 6], [8, 6]]);
  assert.equal(r.s[0][4], 2);
  assert.throws(() => izMet({}));
});

test('дверь: сухо и ближайший дождь', () => {
  const d = dver(chasy('cloudy', 'cloudy', 'lightrain', 'rain', 'cloudy'), T + 60);
  assert.equal(d.sost, 'zakryto');
  assert.equal(d.dalshe.ot, T + 2 * CHAS);
  assert.equal(d.dalshe.do, T + 4 * CHAS);
});

test('дверь: дождь переходит в снег, комната меняется, дверь не закрывается', () => {
  const s = chasy('rain', ['snow', 1, -1], 'cloudy');
  const a = dver(s, T + 10); const b = dver(s, T + CHAS);
  assert.equal(a.sost, 'otkryto'); assert.equal(a.r.klass, 'dozhd'); assert.equal(a.do, T + 2 * CHAS);
  assert.equal(b.sost, 'otkryto'); assert.equal(b.r.klass, 'sneg');
});

test('дверь: запас после конца и закрытие ровно по его истечении', () => {
  const s = chasy('rain', 'cloudy', 'cloudy');
  const kon = T + CHAS;
  assert.equal(dver(s, kon - 1).sost, 'otkryto');
  const d = dver(s, kon);
  assert.equal(d.sost, 'zakryvaetsya'); assert.equal(d.zakroetsya, kon + ZAPAS); assert.equal(d.r.klass, 'dozhd');
  assert.equal(dver(s, kon + ZAPAS - 1).sost, 'zakryvaetsya');
  assert.equal(dver(s, kon + ZAPAS).sost, 'zakryto');
});

test('дверь: прогноз обновился и дождь исчез, запас всё равно есть', () => {
  const bylo = { t: T + 100, r: razobrat('rain', 1, 5) };
  const s = chasy('cloudy', 'cloudy');
  assert.equal(dver(s, T + 110, bylo).sost, 'zakryvaetsya');
  assert.equal(dver(s, T + 100 + ZAPAS, bylo).sost, 'zakryto');
});

test('дверь: без погоды закрыто, но того, кто внутри, сразу не выгоняем', () => {
  assert.equal(dver(null, T).sost, 'net');
  assert.equal(dver(chasy('rain'), T + 5 * CHAS).sost, 'net');
  assert.equal(dver(null, T + 5, { t: T, r: razobrat('snow', 1, -2) }).sost, 'zakryvaetsya');
});

test('периоды осадков склеиваются по классу', () => {
  const p = periody(chasy('rain', 'heavyrainandthunder', 'cloudy', ['snow', 1, -2]), T);
  assert.equal(p.length, 2);
  assert.deepEqual([p[0].sila, p[0].groza, p[1].klass], [3, true, 'sneg']);
});

test('сводка мира сжимается и читается обратно', () => {
  const s = chasy('cloudy', ['lightrain', 0.1], ['sleet', 1, 3], ['sleet', 1, -1], 'heavysnow');
  const z = svodka(s, T, 6);
  assert.equal(z, '.mWwS?');
  assert.equal(izSvodki(z, T, T), null);
  assert.deepEqual(izSvodki(z, T, T + 2 * CHAS), { vid: 'mokryj', klass: 'dozhd' });
  assert.deepEqual(izSvodki(z, T, T + 3 * CHAS), { vid: 'mokryj', klass: 'sneg' });
  assert.equal(izSvodki(z, T, T + 99 * CHAS), null);
});

test('список городов цел', () => {
  assert.ok(GORODA.length > 200);
  assert.equal(new Set(GORODA.map((g) => g.slug)).size, GORODA.length);
  for (const g of GORODA) {
    assert.match(g.slug, /^[a-z-]+$/);
    assert.match(g.gde, /^(в|во|на) /);
    assert.ok(Math.abs(g.lat) < 72 && Math.abs(g.lon) <= 180, g.slug);
    // Долгота должна примерно сходиться с поясом: ловит перепутанный знак и опечатки
    const mes = new Intl.DateTimeFormat('en', { timeZone: g.tz, timeZoneName: 'longOffset' })
      .formatToParts(new Date('2026-12-22T00:00Z')).find((p) => p.type === 'timeZoneName').value;
    const m = /GMT(?:([+-])(\d+):(\d+))?/.exec(mes);
    const sdvig = m[1] ? (m[1] === '-' ? -1 : 1) * (+m[2] + m[3] / 60) : 0;
    let r = Math.abs(g.lon / 15 - sdvig); r = Math.min(r, 24 - r);
    assert.ok(r < 2.6, `${g.slug}: ${r}`);
  }
});

test('геопозиция округляется до города', () => {
  assert.equal(mestoPoKoordinatam(55.812345, 49.05).slug, 'kazan');
  const m = mestoPoKoordinatam(57.123456, 70.987654, 'Asia/Yekaterinburg');
  assert.deepEqual([m.slug, m.lat, m.lon], [null, 57.1, 71]);
  assert.equal(gorodPoPoyasu('Europe/Kiev').slug, 'kyiv');
  assert.equal(gorodPoPoyasu('Mars/Base'), null);
  assert.equal(gorod('nope'), null);
});

test('поиск города на двух языках', () => {
  assert.equal(najti('каз')[0].slug, 'kazan');
  assert.equal(najti('ORЕL')[0], undefined);
  assert.equal(najti('орёл')[0].slug, 'oryol');
  assert.equal(najti('орел')[0].slug, 'oryol');
  assert.equal(najti('tromso')[0].slug, 'tromso');
  assert.equal(najti('york')[0].slug, 'new-york');
  assert.deepEqual(najti('  '), []);
});

test('файл календаря', () => {
  const f = ics({ slug: 'kazan', ot: T, do: T + CHAS, sejchas: T - 5, zagolovok: 'Дождь; в Казани, дверь открыта', opisanie: 'а\nб '.repeat(40), ssylka: 'https://e.x/' });
  assert.ok(f.includes('SUMMARY:Дождь\\; в Казани\\, дверь открыта'));
  assert.match(f, /DTSTART:\d{8}T\d{6}Z\r\n/);
  for (const s of f.split('\r\n')) assert.ok(Buffer.byteLength(s) <= 75);
  assert.ok(!/[^\r]\n/.test(f));
});
