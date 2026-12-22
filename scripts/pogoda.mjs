// Скачивает прогноз для всех городов из списка в pogoda-kesh/. Запускается раз в три часа.
// Правила MET: представиться, не чаще 20 запросов в секунду, не повторять раньше Expires.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { GORODA } from '../src/js/goroda.js';
import { izMet } from '../src/js/pogoda.js';

const UA = 'tolko-v-dozhd/1.0 https://github.com/Kochurin/tolko-v-dozhd';
const KESH = new URL('../pogoda-kesh/', import.meta.url);
const sejchas = Date.now() / 1000;
const pauza = (ms) => new Promise((r) => setTimeout(r, ms));
await mkdir(KESH, { recursive: true });

let vzyato = 0; let izKesha = 0; const oshibki = [];
const ochered = [...GORODA];
async function rabotnik() {
  for (let g; (g = ochered.shift());) {
    const f = new URL(g.slug + '.json', KESH);
    try {
      const est = JSON.parse(await readFile(f, 'utf8'));
      if (est.exp > sejchas && !process.argv.includes('--zanovo')) { izKesha++; continue; }
    } catch { /* в кэше нет */ }
    for (let p = 1; p <= 3; p++) {
      try {
        const r = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${g.lat}&lon=${g.lon}`, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const d = izMet(await r.json());
        // Вне Северной Европы MET просит не чаще раза в три часа
        await writeFile(f, JSON.stringify({ ...d, exp: Math.round(Math.max(Date.parse(r.headers.get('expires')) / 1000 || 0, sejchas + 2.8 * 3600)) }));
        vzyato++; break;
      } catch (e) { if (p === 3) oshibki.push(`${g.slug}: ${e.message}`); else await pauza(2000 * p); }
    }
    await pauza(500);
  }
}
await Promise.all([1, 2, 3, 4].map(rabotnik));
console.log(`Погода: скачано ${vzyato}, из кэша ${izKesha}, ошибок ${oshibki.length}`);
if (oshibki.length) console.log(oshibki.slice(0, 10).join('\n'));
if (oshibki.length > GORODA.length * 0.2) { console.error('Слишком много ошибок, старую версию сайта не заменяем'); process.exit(1); }
