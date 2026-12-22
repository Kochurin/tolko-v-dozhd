// Погода из сети. Сначала готовый файл с нашего сайта (его раз в три часа собирает
// GitHub Actions), и только если его нет или он старый, прямой запрос в MET Norway.
import { izMet, otrezokNa } from './pogoda.js';

const KOREN = new URL('../', import.meta.url);
const STAROST = 8 * 3600;
const sekundy = () => Date.now() / 1000;
const pamyat = new Map(); // ответы MET до их Expires, живут только в этой вкладке

async function json(url, opt) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 12000);
  try {
    const r = await fetch(url, { ...opt, signal: c.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return [await r.json(), r];
  } finally { clearTimeout(t); }
}

export async function izMetNapryamuyu(m) {
  const klyuch = `${m.lat},${m.lon}`;
  const est = pamyat.get(klyuch);
  if (est && est.do > sekundy()) return est.p;
  const [j, r] = await json(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${m.lat}&lon=${m.lon}`);
  const p = izMet(j);
  const exp = Date.parse(r.headers.get('expires')) / 1000 || 0;
  pamyat.set(klyuch, { p, do: Math.max(exp, sekundy() + 1800) });
  return p;
}

export async function pogodaDlya(mesto) {
  let fajl = null;
  if (mesto.slug) {
    try { [fajl] = await json(new URL(`pogoda/${mesto.slug}.json`, KOREN), { cache: 'no-cache' }); } catch { /* идём дальше */ }
    if (fajl && sekundy() - fajl.u < STAROST && otrezokNa(fajl.s, sekundy())) return fajl;
  }
  try { return await izMetNapryamuyu(mesto); } catch (e) {
    // Старый прогноз на этот час лучше, чем никакого, но не старше суток
    if (fajl && sekundy() - fajl.u < 86400 && otrezokNa(fajl.s, sekundy())) return fajl;
    throw e;
  }
}

export async function mir() {
  const [m] = await json(new URL('pogoda/mir.json', KOREN), { cache: 'no-cache' });
  if (sekundy() - m.t0 > 86400) throw new Error('сводка устарела');
  return m;
}
