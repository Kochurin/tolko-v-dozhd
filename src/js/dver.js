// Состояние двери. Без сети и без DOM.
import { otrezokNa, raz, periody, konec } from './pogoda.js';

/** Сколько секунд дверь ещё приоткрыта после конца осадков */
export const ZAPAS = 10 * 60;

/**
 * @param s отрезки прогноза или null, если погоды нет
 * @param t сейчас, unix-секунды
 * @param bylo последний раз, когда дверь была открыта в этой вкладке: {t, r}
 * sost: net | zakryto | otkryto | zakryvaetsya
 */
export function dver(s, t, bylo = null) {
  const o = s && otrezokNa(s, t);
  const sejchas = o && raz(o);
  if (sejchas && sejchas.klass !== 'sukho') {
    // Дождь может перейти в снег: дверь остаётся открытой, меняется комната
    let do_ = konec(o);
    for (const x of s) if (x[0] === do_ && raz(x)?.klass !== 'sukho') do_ = konec(x);
    return { sost: 'otkryto', r: sejchas, temp: o[4], do: do_, dalshe: null };
  }

  // Осадки только что кончились: либо видно по прогнозу, либо прогноз обновился при нас
  let posled = bylo;
  if (s) {
    for (const x of s) {
      const r = raz(x);
      if (r && r.klass !== 'sukho' && konec(x) <= t && (!posled || konec(x) > posled.t)) posled = { t: konec(x), r };
    }
  }
  const dalshe = s ? periody(s, t, 1)[0] || null : null;
  const obshee = { temp: o ? o[4] : null, dalshe, tuman: sejchas?.vid === 'tuman' };
  if (posled && t - posled.t < ZAPAS) {
    return { sost: 'zakryvaetsya', r: posled.r, zakroetsya: posled.t + ZAPAS, ...obshee };
  }
  return { sost: sejchas ? 'zakryto' : 'net', r: sejchas || null, ...obshee };
}
