// Картинка «Меня пустили»: вид из комнаты вместе с рисунком на стекле
import { holst } from './scena.js';

function pokryt(x, src, dx, dy, dw, dh) {
  const k = Math.max(dw / src.width, dh / src.height); const w = dw / k; const h = dh / k;
  x.drawImage(src, (src.width - w) / 2, (src.height - h) / 2, w, h, dx, dy, dw, dh);
}

function vpisat(x, tekst, shir, razmer, ves) {
  do { x.font = `${ves} ${razmer}px Onest, sans-serif`; razmer -= 2; } while (x.measureText(tekst).width > shir && razmer > 20);
}

const zagruzit = (url) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url; });

export async function kartinka({ sloi, L, mesto, r, t, reklama }) {
  const [logo] = await Promise.all([reklama ? zagruzit(new URL('../img/skyrim-logo.png', import.meta.url).href) : null, document.fonts.load('800 60px Onest', 'Жa')]);
  const W = 1080; const H = 1350; const c = holst(W, H); const x = c.getContext('2d');
  const dop = reklama ? 0 : 140; // без рекламы окно выше
  x.fillStyle = '#3a251c'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#5b3a29'; x.fillRect(40, 40, W - 80, 790 + dop);
  x.fillStyle = '#25160f'; x.fillRect(64, 64, W - 128, 742 + dop);
  for (const s of sloi) pokryt(x, s, 72, 72, W - 144, 726 + dop);
  x.translate(0, dop);
  x.fillStyle = '#74492f'; x.fillRect(0, 830, W, 32); x.fillStyle = '#2a1912'; x.fillRect(0, 862, W, 10);
  // Эмалевая табличка
  x.fillStyle = '#f4f1e6'; x.beginPath(); x.roundRect(40, 900, W - 80, 232, 18); x.fill();
  x.fillStyle = '#1d3f7a'; x.beginPath(); x.roundRect(48, 908, W - 96, 216, 12); x.fill();
  x.fillStyle = '#f4f1e6'; x.textAlign = 'center';
  x.font = '500 42px Onest, sans-serif'; x.fillText(L.menyaPustili, W / 2, 966);
  const s = L.chtoGde(mesto, r); vpisat(x, s, W - 170, 84, 800); x.fillText(s, W / 2, 1046);
  x.font = '500 36px Onest, sans-serif';
  x.fillText(new Intl.DateTimeFormat(L.locale, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: mesto.tz }).format(t * 1000), W / 2, 1102);
  x.fillStyle = '#ecd6bc'; x.font = '500 28px Onest, sans-serif'; x.textAlign = 'left';
  x.fillText('kochurin.github.io/tolko-v-dozhd', 44, 1176);
  x.textAlign = 'right'; x.font = '400 24px Onest, sans-serif'; x.fillText(L.pogodaOt, W - 44, 1176);
  if (reklama) {
    x.fillStyle = '#f4eccf'; x.fillRect(0, 1206, W, 144);
    if (logo) x.drawImage(logo, 48, 1218, 120 * logo.width / logo.height, 120);
    x.fillStyle = '#1b2530'; x.textAlign = 'left';
    x.font = '800 58px Onest, sans-serif'; x.fillText('SkyrimVPN', 144, 1298);
    x.textAlign = 'right';
    x.font = '700 42px Onest, sans-serif'; x.fillText('@SkyrimVPN_bot', W - 44, 1284);
    x.font = '500 27px Onest, sans-serif'; x.fillText(L.reklamaKart, W - 44, 1324);
  }
  return new Promise((ok, net) => c.toBlob((b) => (b ? ok(b) : net(new Error('toBlob'))), 'image/jpeg', 0.9));
}
