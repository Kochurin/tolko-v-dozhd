// Правила осадков. Чистые функции: ими пользуются сайт, сборка и сервер записок.
//
// Источник: MET Norway Locationforecast 2.0. Прогноз почасовой, поэтому «сейчас идёт
// дождь» здесь значит «на этот час прогноз обещает дождь», а не показание датчика.
//
//  морось, дождь, ливень        → дождевая комната, сила 1, 2, 3
//  снег, снегопад               → снежная комната, сила 1, 2, 3
//  мокрый снег                  → теплее +0,5° дождевая, иначе снежная
//  гроза                        → сама по себе комнату не открывает, у MET она всегда
//                                 идёт вместе с осадками; внутри добавляются гром и зарницы
//  дождь в мороз (ледяной)      → дождевая: льётся всё-таки дождь
//  туман, облака, ясно          → закрыто, даже если в поле осадков стоят сотые доли мм

export const CHAS = 3600;

export function razobrat(simvol, mm = 0, temp = null) {
  const s = String(simvol || '').replace(/_(day|night|polartwilight)$/, '');
  if (!s) return null;
  const groza = s.includes('thunder');
  const slabo = s.startsWith('light');
  const silno = s.startsWith('heavy');
  let klass = 'sukho';
  let mokryj = false;
  if (s.includes('sleet')) { mokryj = true; klass = temp !== null && temp > 0.5 ? 'dozhd' : 'sneg'; }
  else if (s.includes('snow')) klass = 'sneg';
  else if (s.includes('rain')) klass = 'dozhd';
  if (klass === 'sukho') return { klass, vid: s === 'fog' ? 'tuman' : 'sukho', sila: 0, groza: false, simvol: s };

  let sila = silno ? 3 : slabo ? 1 : 2;
  // Количество уточняет силу: символ у MET грубее миллиметров
  if (klass === 'dozhd' && mm >= 4) sila = 3;
  if (klass === 'sneg' && mm >= 2) sila = 3;
  let vid;
  if (mokryj) vid = 'mokryj';
  else if (klass === 'sneg') vid = sila === 3 ? 'snegopad' : 'sneg';
  else if (sila === 3) vid = 'liven';
  else vid = slabo && mm < 0.3 ? 'moros' : 'dozhd';
  return { klass, vid, sila, groza, simvol: s };
}

/** Ответ MET → короткие отрезки [начало unix, часов, символ, мм, температура] */
export function izMet(json) {
  const ryad = json?.properties?.timeseries;
  if (!Array.isArray(ryad) || !ryad.length) throw new Error('MET: пустой прогноз');
  const otrezki = [];
  let konec = 0;
  for (const p of ryad) {
    const t = Date.parse(p.time) / 1000;
    if (!Number.isFinite(t) || t < konec) continue;
    const chas = p.data?.next_1_hours; const shest = p.data?.next_6_hours;
    const blok = chas || shest;
    if (!blok?.summary?.symbol_code) continue;
    const n = chas ? 1 : 6;
    otrezki.push([t, n, blok.summary.symbol_code, blok.details?.precipitation_amount ?? 0,
      Math.round(p.data.instant?.details?.air_temperature ?? 0)]);
    konec = t + n * CHAS;
  }
  if (!otrezki.length) throw new Error('MET: нет отрезков');
  return { u: Math.round(Date.parse(json.properties.meta?.updated_at) / 1000) || otrezki[0][0], s: otrezki };
}

export const raz = (o) => razobrat(o[2], o[3], o[4]);
export const nachalo = (o) => o[0];
export const konec = (o) => o[0] + o[1] * CHAS;

export function otrezokNa(s, t) {
  return s.find((o) => o[0] <= t && t < konec(o)) || null;
}

/** Непрерывные периоды осадков одного класса, начиная с момента t */
export function periody(s, t, skolko = 5) {
  const itog = [];
  for (const o of s) {
    if (konec(o) <= t) continue;
    const r = raz(o);
    if (!r || r.klass === 'sukho') continue;
    const p = itog.at(-1);
    if (p && p.do === o[0] && p.klass === r.klass) {
      p.do = konec(o); p.sila = Math.max(p.sila, r.sila); p.groza ||= r.groza;
    } else {
      if (itog.length === skolko) break;
      itog.push({ ot: o[0], do: konec(o), klass: r.klass, vid: r.vid, sila: r.sila, groza: r.groza, tochno: o[1] === 1 });
    }
  }
  return itog;
}

// Сводка по миру: один символ на час, чтобы список «где сейчас» весил килобайты
const BUKVA = { sukho: '.', tuman: '.', moros: 'm', dozhd: 'r', liven: 'R', sneg: 's', snegopad: 'S', mokryj: 'w' };
const VID = { m: 'moros', r: 'dozhd', R: 'liven', s: 'sneg', S: 'snegopad', w: 'mokryj', W: 'mokryj' };

export function svodka(s, t0, chasov) {
  let itog = '';
  for (let i = 0; i < chasov; i++) {
    const o = otrezokNa(s, t0 + i * CHAS);
    const r = o && raz(o);
    itog += !r ? '?' : r.vid === 'mokryj' && r.klass === 'dozhd' ? 'W' : BUKVA[r.vid];
  }
  return itog;
}

export function izSvodki(stroka, t0, t) {
  const c = stroka[Math.floor((t - t0) / CHAS)];
  if (!c || !VID[c]) return null;
  return { vid: VID[c], klass: 'sSw'.includes(c) ? 'sneg' : 'dozhd' };
}
