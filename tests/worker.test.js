import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { obrabotat, uborka } from '../worker/src/index.js';
import { chistyj, otkaz } from '../worker/src/filtr.js';

function d1() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../worker/schema.sql', import.meta.url), 'utf8'));
  const prepare = (sql) => {
    let a = [];
    const q = {
      bind: (...x) => { a = x; return q; },
      first: async () => db.prepare(sql).get(...a) ?? null,
      all: async () => ({ results: db.prepare(sql).all(...a) }),
      run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...a).changes) } }),
    };
    return q;
  };
  return { prepare, batch: (x) => Promise.all(x.map((q) => q.run())) };
}

const T = 1_800_000_000 - (1_800_000_000 % 3600);
function sreda(simvol = 'rain') {
  const p = (h, s) => ({ time: new Date((T + h * 3600) * 1000).toISOString(), data: { instant: { details: { air_temperature: 5 } }, next_1_hours: { summary: { symbol_code: s }, details: { precipitation_amount: 1 } } } });
  const env = { DB: d1(), SOL: 'proba', ADMIN: 'hozyain', zaprosov: 0 };
  env.fetch = async () => { env.zaprosov++; return new Response(JSON.stringify({ properties: { meta: {}, timeseries: [p(0, simvol), p(1, 'cloudy'), p(2, 'cloudy')] } })); };
  return env;
}
async function z(env, metod, put, telo, t = T + 10, ip = '1.1.1.1', zagolovki = {}) {
  const r = await obrabotat(new Request('http://x' + put, { method: metod, body: telo && JSON.stringify(telo), headers: { 'cf-connecting-ip': ip, ...zagolovki } }), env, t);
  return [r.status, await r.json().catch(() => null), r];
}
const pisat = (env, tekst, t, ip) => z(env, 'POST', '/zapiski', { g: 'kazan', tekst }, t, ip);
const vojti = (env, t, ip, id = 'vkladka-0001') => z(env, 'POST', '/komnata', { g: 'kazan', id }, t, ip);

test('в сухом городе закрыто, в дождь открыто, прогноз кэшируется', async () => {
  assert.equal((await vojti(sreda('cloudy')))[0], 403);
  assert.equal((await pisat(sreda('clearsky_day'), 'привет'))[0], 403);
  const env = sreda('lightsnow');
  assert.equal((await vojti(env))[0], 200);
  await vojti(env, T + 20);
  assert.equal(env.zaprosov, 1);
});

test('дождь кончился: десять минут запаса, потом закрыто', async () => {
  const env = sreda();
  assert.equal((await vojti(env, T + 3600 + 599))[0], 200);
  assert.equal((await vojti(env, T + 3600 + 600))[0], 403);
});

test('записка: видна другим, тает через полчаса', async () => {
  const env = sreda();
  const [kod, z1] = await pisat(env, '  тут   тепло ');
  assert.equal(kod, 201); assert.equal(z1.tekst, 'тут тепло');
  const [, k] = await vojti(env, T + 60, '2.2.2.2');
  assert.deepEqual(k.zapiski.map((x) => x.tekst), ['тут тепло']);
  assert.ok(!JSON.stringify(k).includes(z1.klyuch));
  assert.equal((await vojti(env, T + 10 + 1800))[1].zapiski.length, 0);
  await uborka(env, T + 10 + 1800);
  assert.equal((await z(env, 'DELETE', `/zapiski/${z1.id}`, null, T, '1.1.1.1', { authorization: 'Bearer hozyain' }))[0], 404);
});

test('счётчик людей: по адресам и только свежие', async () => {
  const env = sreda();
  await vojti(env, T, '1.1.1.1', 'vkladka-aaaa');
  await vojti(env, T, '1.1.1.1', 'vkladka-bbbb');
  assert.equal((await vojti(env, T + 5, '2.2.2.2', 'vkladka-cccc'))[1].lyudi, 2);
  assert.equal((await vojti(env, T + 200, '2.2.2.2', 'vkladka-cccc'))[1].lyudi, 1);
});

test('лимит записок', async () => {
  const env = sreda();
  assert.equal((await pisat(env, 'раз'))[0], 201);
  assert.equal((await pisat(env, 'два'))[0], 201);
  assert.equal((await pisat(env, 'три'))[0], 429);
  assert.equal((await pisat(env, 'три', T + 10, '9.9.9.9'))[0], 201);
});

test('жалобы: один адрес считается раз, три скрывают', async () => {
  const env = sreda();
  const [, a] = await pisat(env, 'что-то плохое');
  for (const ip of ['2', '2', '2', '3']) await z(env, 'POST', `/zapiski/${a.id}/zhaloba`, {}, T + 20, ip);
  assert.equal((await vojti(env, T + 30))[1].zapiski.length, 1);
  await z(env, 'POST', `/zapiski/${a.id}/zhaloba`, {}, T + 40, '4');
  assert.equal((await vojti(env, T + 50))[1].zapiski.length, 0);
});

test('удаление: чужой ключ не подходит, свой и хозяйский подходят', async () => {
  const env = sreda();
  const [, a] = await pisat(env, 'одна'); const [, b] = await pisat(env, 'другая');
  const del = (id, k) => z(env, 'DELETE', `/zapiski/${id}`, null, T + 20, '1', k ? { authorization: 'Bearer ' + k } : {});
  assert.equal((await del(a.id))[0], 401);
  assert.equal((await del(a.id, b.klyuch))[0], 404);
  assert.equal((await del(a.id, a.klyuch))[0], 200);
  assert.equal((await del(b.id, 'hozyain'))[0], 200);
});

test('чужой сайт и кривые запросы', async () => {
  const env = sreda();
  assert.equal((await z(env, 'POST', '/zapiski', { g: 'kazan', tekst: 'x' }, T, '1', { origin: 'https://evil.example' }))[0], 403);
  const [, , r] = await z(env, 'POST', '/komnata', { g: 'kazan', id: 'vkladka-0001' }, T, '1', { origin: 'https://kochurin.github.io' });
  assert.equal(r.headers.get('access-control-allow-origin'), 'https://kochurin.github.io');
  assert.equal((await z(env, 'POST', '/komnata', { g: 'nigde', id: 'vkladka-0001' }))[0], 400);
  assert.equal((await z(env, 'POST', '/komnata', null))[0], 400);
  assert.equal((await z(env, 'POST', '/zapiski', { g: 'kazan', tekst: 'а'.repeat(2000) }))[0], 413);
  assert.equal((await z(env, 'GET', '/'))[0], 404);
  delete env.SOL;
  assert.equal((await vojti(env))[0], 500);
});

test('фильтр: что нельзя', () => {
  const nelzya = { pusto: ['', '  \u200b '], dlinno: ['а'.repeat(81)], ssylka: ['заходи на site.ru', 'https://x', 'мой.рф тут', 't . me/abc', 'vasya точка com'],
    kontakt: ['пиши @vasya_1', 'звони 8 900 123-45-67'], slovo: ['ну и хуйня', 'п и з д а', 'бля', 'ёбаный дождь', 'сука, пиздец', 'xуй', 'fuck this', 'мудак'] };
  for (const [kod, spisok] of Object.entries(nelzya)) for (const s of spisok) assert.equal(otkaz(chistyj(s)), kod, s);
});

test('фильтр: обычные слова проходят', () => {
  for (const s of ['тебя тоже дождь застал?', 'небо серое, а хорошо', 'не употребляю зонт', 'колебался и зашёл', 'застрахуйте меня от понедельника', 'в Казани льёт с 7 утра', 'рубля не жалко', 'команда дождя', 'Hello from Bergen. It never stops', 'скоро ребята придут']) {
    assert.equal(otkaz(chistyj(s)), null, s);
  }
});
