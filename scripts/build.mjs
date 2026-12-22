// Сборка в dist/. REKLAMA=0 убирает рекламу, API=https://… включает записки.
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { GORODA } from '../src/js/goroda.js';
import { periody, svodka } from '../src/js/pogoda.js';
import { createHash } from 'node:crypto';
import { stranica, put } from './stranica.mjs';

const K = new URL('../', import.meta.url); const D = new URL('dist/', K);
const reklama = process.env.REKLAMA !== '0'; const api = process.env.API || '';
const sajt = process.env.SAJT || 'https://kochurin.github.io/tolko-v-dozhd/';
if (api && !/^https?:\/\/[\w.:-]+$/.test(api)) throw new Error('API: нужен адрес без пути');

await mkdir(D, { recursive: true });
for (const f of await readdir(D)) await rm(new URL(f, D), { recursive: true, force: true });
for (const p of ['js', 'css', 'fonts', 'img']) await cp(new URL(`src/${p}`, K), new URL(p, D), { recursive: true });
await writeFile(new URL('js/nastrojki.js', D), `export const REKLAMA = ${reklama};\nexport const API = ${JSON.stringify(api)};\nexport const SAJT = ${JSON.stringify(sajt)};\n`);

// Версия в адресах скриптов и стилей: вместе с новой страницей приходят и новые файлы
const h = createHash('sha256'); const js = (await readdir(new URL('js/', D))).sort();
for (const f of [...js.map((x) => 'js/' + x), 'css/stil.css']) h.update(await readFile(new URL(f, D)));
const v = h.digest('hex').slice(0, 8);
for (const f of js) {
  const u = new URL('js/' + f, D); const s = await readFile(u, 'utf8');
  await writeFile(u, s.replace(/((?:from |import\()')(\.\/[\w-]+\.js)'/g, `$1$2?v=${v}'`));
}

const t = Math.floor(Date.now() / 3600_000) * 3600; const mir = { t0: t, g: {} }; const poPogode = {};
await mkdir(new URL('pogoda/', D));
for (const g of GORODA) {
  try {
    const { u, s } = JSON.parse(await readFile(new URL(`pogoda-kesh/${g.slug}.json`, K), 'utf8'));
    await writeFile(new URL(`pogoda/${g.slug}.json`, D), JSON.stringify({ u, s }));
    mir.g[g.slug] = svodka(s, t, 24); poPogode[g.slug] = periody(s, t, 6);
  } catch { /* сайт спросит MET сам */ }
}
await writeFile(new URL('pogoda/mir.json', D), JSON.stringify(mir));

const adresa = [];
for (const yaz of ['ru', 'en']) for (const g of [null, ...GORODA]) {
  const p = put(yaz, g); adresa.push(p);
  await mkdir(new URL(p || '.', D), { recursive: true });
  await writeFile(new URL(p + 'index.html', D), stranica({ yaz, mesto: g, periodyGoroda: g && poPogode[g.slug], reklama, sajt, v }));
}
await writeFile(new URL('sitemap.xml', D), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${adresa.map((a) => `<url><loc>${sajt}${a}</loc></url>`).join('\n')}\n</urlset>\n`);
await writeFile(new URL('.nojekyll', D), '');
await writeFile(new URL('404.html', D), stranica({ yaz: 'ru', mesto: null, reklama, sajt, v }).replaceAll('"./', `"${sajt}`).replace('<meta charset', '<meta name="robots" content="noindex">\n<meta charset'));
console.log(`Собрано: ${adresa.length} страниц, погода для ${Object.keys(mir.g).length} из ${GORODA.length}, реклама ${reklama ? 'есть' : 'выключена'}, записки ${api || 'выключены'}`);
