// Записки на стекле и число людей внутри. Дверь проверяет сам сервер по прогнозу:
// нет осадков в городе, значит ни писать, ни читать нельзя.
import { gorod } from '../../src/js/goroda.js';
import { izMet } from '../../src/js/pogoda.js';
import { dver } from '../../src/js/dver.js';
import { chistyj, otkaz } from './filtr.js';

const ZHIVET = 30 * 60; // записка тает через полчаса
const PRISUTSTVIE = 90;
const SKRYT_POSLE = 3; // жалоб от разных адресов
const LIMITY = { zapiska: [[60, 2], [3600, 12], [86400, 40]], zhaloba: [[3600, 10]], vhod: [[60, 90]] };
const UA = 'tolko-v-dozhd/1.0 https://github.com/Kochurin/tolko-v-dozhd';

const hesh = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('');

async function pogoda(env, g, t) {
  const est = await env.DB.prepare('SELECT dannye, do_vremeni FROM pogoda WHERE gorod = ?').bind(g.slug).first();
  if (est && est.do_vremeni > t) return JSON.parse(est.dannye);
  try {
    const r = await (env.fetch || fetch)(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${g.lat}&lon=${g.lon}`, { headers: { 'User-Agent': UA } });
    if (!r.ok) throw new Error('MET ' + r.status);
    const p = izMet(await r.json());
    const do_ = Math.max(Date.parse(r.headers.get('expires')) / 1000 || 0, t + 1800);
    await env.DB.prepare('INSERT OR REPLACE INTO pogoda VALUES (?, ?, ?)').bind(g.slug, JSON.stringify(p), Math.round(do_)).run();
    return p;
  } catch (e) {
    console.log('погода', g.slug, e.message);
    return est && t - est.do_vremeni < 6 * 3600 ? JSON.parse(est.dannye) : null;
  }
}

async function limit(env, kto, chto, t) {
  for (const [dlina, mozhno] of LIMITY[chto]) {
    const okno = t - (t % dlina);
    const r = await env.DB.prepare('INSERT INTO limity VALUES (?, ?, ?, 1) ON CONFLICT DO UPDATE SET raz = raz + 1 RETURNING raz').bind(kto, chto + dlina, okno).first();
    if (r.raz > mozhno) return false;
  }
  return true;
}

export async function obrabotat(zapros, env, t = Math.floor(Date.now() / 1000)) {
  const url = new URL(zapros.url);
  const origin = zapros.headers.get('origin');
  const razreshennye = (env.SAJTY || 'https://kochurin.github.io').split(',');
  const cors = origin && razreshennye.includes(origin) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {};
  const otvet = (kod, telo) => new Response(JSON.stringify(telo), { status: kod, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...cors } });

  if (zapros.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'GET, POST, DELETE', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Max-Age': '86400' } });
  // Писать можно только с нашего сайта. Это не защита от скриптов, от них лимиты
  if (zapros.method !== 'GET' && origin && !cors.Vary) return otvet(403, { oshibka: 'chuzhoj' });
  if (!env.SOL) return otvet(500, { oshibka: 'nastrojka' });

  // Адрес не храним: только хэш с солью, которая меняется каждый день
  const kto = await hesh(`${env.SOL}|${Math.floor(t / 86400)}|${zapros.headers.get('cf-connecting-ip') || ''}`);
  let telo = {};
  if (zapros.method === 'POST') {
    const s = await zapros.text();
    if (s.length > 1000) return otvet(413, { oshibka: 'dlinno' });
    try { telo = JSON.parse(s); } catch { return otvet(400, { oshibka: 'format' }); }
    if (!telo || typeof telo !== 'object') return otvet(400, { oshibka: 'format' });
  }

  const put = url.pathname;
  const odna = /^\/zapiski\/(\d{1,12})(\/zhaloba)?$/.exec(put);
  if (odna && odna[2] && zapros.method === 'POST') {
    if (!await limit(env, kto, 'zhaloba', t)) return otvet(429, { oshibka: 'chasto' });
    const id = +odna[1];
    if (!await env.DB.prepare('SELECT id FROM zapiski WHERE id = ?').bind(id).first()) return otvet(404, { oshibka: 'net' });
    const novaya = await env.DB.prepare('INSERT OR IGNORE INTO zhaloby VALUES (?, ?)').bind(id, kto).run();
    if (novaya.meta.changes) await env.DB.prepare('UPDATE zapiski SET zhalob = zhalob + 1 WHERE id = ?').bind(id).run();
    return otvet(200, { ok: true });
  }
  if (odna && !odna[2] && zapros.method === 'DELETE') {
    const klyuch = (zapros.headers.get('authorization') || '').replace(/^Bearer /, '');
    if (!klyuch) return otvet(401, { oshibka: 'klyuch' });
    const r = env.ADMIN && klyuch === env.ADMIN
      ? await env.DB.prepare('DELETE FROM zapiski WHERE id = ?').bind(+odna[1]).run()
      : await env.DB.prepare('DELETE FROM zapiski WHERE id = ? AND avtor = ?').bind(+odna[1], await hesh(klyuch)).run();
    return r.meta.changes ? otvet(200, { ok: true }) : otvet(404, { oshibka: 'net' });
  }

  if (!((put === '/komnata' && zapros.method === 'POST') || (put === '/zapiski' && zapros.method === 'POST'))) return otvet(404, { oshibka: 'net' });
  const g = gorod(String(telo.g || ''));
  if (!g) return otvet(400, { oshibka: 'gorod' });
  if (!await limit(env, kto, put === '/komnata' ? 'vhod' : 'zapiska', t)) return otvet(429, { oshibka: 'chasto' });
  const p = await pogoda(env, g, t);
  if (!p) return otvet(503, { oshibka: 'pogoda' });
  const sost = dver(p.s, t).sost;
  if (sost !== 'otkryto' && sost !== 'zakryvaetsya') return otvet(403, { oshibka: 'zakryto' });

  if (put === '/zapiski') {
    const tekst = chistyj(telo.tekst);
    const prichina = otkaz(tekst);
    if (prichina) return otvet(422, { oshibka: prichina });
    const klyuch = crypto.randomUUID();
    const r = await env.DB.prepare('INSERT INTO zapiski (gorod, tekst, sozdano, do_vremeni, avtor, kto) VALUES (?, ?, ?, ?, ?, ?) RETURNING id').bind(g.slug, tekst, t, t + ZHIVET, await hesh(klyuch), kto).first();
    return otvet(201, { id: r.id, klyuch, tekst, do: t + ZHIVET });
  }

  const id = String(telo.id || '');
  if (!/^[\w-]{8,40}$/.test(id)) return otvet(400, { oshibka: 'id' });
  await env.DB.prepare('INSERT INTO vnutri VALUES (?, ?, ?, ?) ON CONFLICT DO UPDATE SET viden = excluded.viden').bind(g.slug, id, kto, t).run();
  // Считаем адреса, а не вкладки: вкладками счётчик не накрутить
  const lyudi = await env.DB.prepare('SELECT COUNT(DISTINCT kto) AS n FROM vnutri WHERE gorod = ? AND viden > ?').bind(g.slug, t - PRISUTSTVIE).first();
  const z = await env.DB.prepare('SELECT id, tekst, do_vremeni AS "do" FROM zapiski WHERE gorod = ? AND do_vremeni > ? AND zhalob < ? ORDER BY id DESC LIMIT 20').bind(g.slug, t, SKRYT_POSLE).all();
  return otvet(200, { lyudi: lyudi.n, zapiski: z.results });
}

export async function uborka(env, t = Math.floor(Date.now() / 1000)) {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM zapiski WHERE do_vremeni <= ?').bind(t),
    env.DB.prepare('DELETE FROM zhaloby WHERE zapiska NOT IN (SELECT id FROM zapiski)'),
    env.DB.prepare('DELETE FROM vnutri WHERE viden <= ?').bind(t - PRISUTSTVIE),
    env.DB.prepare('DELETE FROM limity WHERE okno < ?').bind(t - 2 * 86400),
  ]);
}

export default {
  fetch: (zapros, env) => obrabotat(zapros, env),
  scheduled: (sobytie, env, ctx) => ctx.waitUntil(uborka(env)),
};
