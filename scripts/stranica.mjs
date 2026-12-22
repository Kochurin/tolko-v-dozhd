// HTML одной страницы. Город известен → страница города, нет → главная.
import { TEKST, strokaPerioda } from '../src/js/tekst.js';
import { GORODA } from '../src/js/goroda.js';

export const ekran = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const S = {
  ru: {
    title: 'Только в дождь | Комната, открытая, пока за окном дождь',
    desc: 'Комната в интернете открыта, только пока у тебя за окном дождь или снег. Кончился дождь, дверь закрылась. Без регистрации',
    drugoj: 'English', naZapiske: 'только<br>в дождь',
    h1: 'Комната открыта, только пока у тебя за окном дождь',
    mir: 'Сейчас пускают', mirPod: 'Знаешь кого-то оттуда? Нажми на город и отправь ссылку: у них дверь открыта',
    periody: 'Ближайшие осадки', mestnoe: 'Время местное, прогноз обновляется каждые три часа',
    pravila: 'Правила двери',
    faq: [
      ['Когда пускают', 'Морось, дождь, ливень и гроза открывают дождевую комнату. Снег и снегопад открывают снежную. Мокрый снег в плюс ведёт в дождевую, в мороз в снежную. Туман не считается'],
      ['Когда закрывают', 'Через десять минут после конца осадков. Сразу за порог никого не выставим'],
      ['За окном дождь, а дверь закрыта', 'Мы смотрим не в твоё окно, а в почасовой прогноз MET Norway. Он ошибается, особенно с короткими дождями'],
      ['Можно ли выбрать чужой город', 'Можно, дверь верит на слово. Но интереснее дождаться своего дождя'],
      ['Что вы обо мне знаете', 'Ничего. Выбранный город хранится в твоём браузере. Геопозиция округляется до города прямо на устройстве и нигде не сохраняется. Если твоего города нет в списке, округлённые примерно до 10 км координаты уходят в MET Norway за прогнозом. Счётчиков посещений здесь нет'],
    ],
    istochnik: 'Погода: <a href="https://www.met.no/en">данные MET Norway</a>, лицензия <a href="https://creativecommons.org/licenses/by/4.0/deed.ru">CC BY 4.0</a>, прогноз упрощён',
    kod: 'Код на GitHub', rek: ['Реклама', '3 дня бесплатно в Telegram', 'Попробовать'],
    gdeTy: 'Где ты сейчас', poisk: 'Город', poiskPrimer: 'Например, Казань', geo: 'Определить по геопозиции', zakryt: 'Закрыть',
    geoPod: 'Координаты округлим до города, сохранять не будем', goroda: 'Все города',
    kartinka: 'Картинка', zapotet: 'Запотеть снова', vyjti: 'Выйти', komnata: 'Комната', tvoyaKartinka: 'Твоя картинка', podelit: 'Поделиться', skachat: 'Скачать', altKart: 'Картинка с видом из комнаты, городом и временем',
    netjs: 'Дверь открывает JavaScript, а он выключен',
  },
  en: {
    title: 'Only When It Rains | A room that opens when it rains outside',
    desc: 'A room on the internet that is open only while it rains or snows where you are. When the rain stops, the door closes. No sign-up',
    drugoj: 'Русский', naZapiske: 'only when<br>it rains',
    h1: 'A room that’s open only while it rains where you are',
    mir: 'Open right now', mirPod: 'Know someone there? Tap a city and send them the link: their door is open',
    periody: 'Next rain or snow', mestnoe: 'Local time, the forecast updates every three hours',
    pravila: 'House rules',
    faq: [
      ['When it opens', 'Drizzle, rain, downpours and thunderstorms open the rain room. Snow opens the snow room. Sleet leads to the rain room above freezing and to the snow room below. Fog doesn’t count'],
      ['When it closes', 'Ten minutes after the rain ends. Nobody gets thrown out mid-sentence'],
      ['It’s raining but the door is shut', 'We can’t see your window, only the hourly MET Norway forecast. It gets things wrong, short showers most of all'],
      ['Can I pick someone else’s city', 'You can, the door takes your word for it. Waiting for your own rain is more fun'],
      ['What do you know about me', 'Nothing. Your city is kept in your browser. Your location is rounded to a city on your device and never stored. If your town isn’t on the list, coordinates rounded to about 10 km go to MET Norway to fetch the forecast. There are no visit counters'],
    ],
    istochnik: 'Weather: <a href="https://www.met.no/en">data from MET Norway</a>, licensed <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, forecast simplified',
    kod: 'Code on GitHub', rek: ['Ad', '3 days free on Telegram', 'Try it'],
    gdeTy: 'Where are you now', poisk: 'City', poiskPrimer: 'For example, Bergen', geo: 'Use my location', zakryt: 'Close',
    geoPod: 'We round it to a city and don’t keep it', goroda: 'All cities',
    kartinka: 'Picture', zapotet: 'Fog it up again', vyjti: 'Leave', komnata: 'Room', tvoyaKartinka: 'Your picture', podelit: 'Share', skachat: 'Download', altKart: 'A picture of the view from the room with the city and time',
    netjs: 'JavaScript opens the door, and it’s switched off',
  },
};

export const put = (yaz, g) => (yaz === 'en' ? 'en/' : '') + (g ? g.slug + '/' : '');

export function stranica({ yaz, mesto, periodyGoroda, reklama, sajt, v }) {
  const s = S[yaz]; const L = TEKST[yaz]; const drugoj = yaz === 'ru' ? 'en' : 'ru';
  const moj = put(yaz, mesto); const koren = '../'.repeat(moj.split('/').length - 1) || './';
  const title = mesto ? L.title(mesto) : s.title; const desc = mesto ? L.desc(mesto) : s.desc;
  const stroki = mesto && periodyGoroda ? periodyGoroda.map((p) => { const q = strokaPerioda(p, mesto.tz, L); return `<li><b>${ekran(q.chto)}</b><span>${ekran(q.kogda)}</span></li>`; }).join('') : '';
  const vpn = !reklama ? '' : `<aside class="vpn" aria-label="${s.rek[0]}"><img src="${koren}img/skyrim-logo.png" width="160" height="260" alt=""><p><b>SkyrimVPN</b><small>${s.rek[0]}</small><br>${s.rek[1]}</p><a data-vpn href="https://t.me/SkyrimVPN_bot?start=dozhd" rel="sponsored noopener" target="_blank">${s.rek[2]}</a></aside>`;
  return `<!doctype html>
<html lang="${yaz}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${ekran(title)}</title>
<meta name="description" content="${ekran(desc)}">
<link rel="canonical" href="${sajt}${moj}">
<link rel="alternate" hreflang="${yaz}" href="${sajt}${moj}">
<link rel="alternate" hreflang="${drugoj}" href="${sajt}${put(drugoj, mesto)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${ekran(title)}">
<meta property="og:description" content="${ekran(desc)}">
<meta property="og:url" content="${sajt}${moj}">
<meta property="og:image" content="${sajt}img/og-${yaz}.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#2c4144">
<script>try{if(/[?&]r=0(&|$)/.test(location.search))sessionStorage.bezReklamy=1;if(sessionStorage.bezReklamy)document.documentElement.classList.add("bez-reklamy")}catch(e){}</script>
<link rel="icon" href="${koren}img/ikonka.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${koren}img/ikonka-180.png">
<link rel="preload" href="${koren}fonts/onest-${yaz === 'ru' ? 'cyrillic' : 'latin'}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${koren}css/stil.css?v=${v}">
<script type="module" src="${koren}js/app.js?v=${v}"></script>
</head>
<body data-sost="zagruzka" data-koren="${koren}"${mesto ? ` data-gorod="${mesto.slug}"` : ''}>
${vpn}
<header class="shapka">
  <a class="imya" href="${koren}${put(yaz)}">${L.nazvanie}</a>
  <a class="yazyk" lang="${drugoj}" hreflang="${drugoj}" href="${koren}${put(drugoj, mesto)}">${s.drugoj}</a>
</header>
<main>
<div class="ulica">
  <div class="fasad" aria-hidden="true"><div class="dom">
    <div class="tablichka"><span id="t-gorod"></span><b id="t-temp"></b></div>
    <div class="okno"><canvas id="okno"></canvas><i></i></div>
    <div class="fonar"></div>
    <div class="proem"><div class="vnutri"><i></i></div><div class="stvorka"><div class="zapiska">${s.naZapiske}</div><i class="ruchka"></i></div></div>
    <div class="polosa"></div>
  </div><div class="trotuar"></div></div>
  <section class="slova">
    <div aria-live="polite">
      <h1 id="zagolovok">${ekran(mesto ? L.title(mesto).split(' | ')[0] : s.h1)}</h1>
      <p id="podrobno">${ekran(L.tolkoKogda)}</p>
      <p id="dop" hidden></p>
    </div>
    <div class="knopki">
      <button class="glavnaya" id="glavnaya" hidden></button>
      <button class="vtoraya" id="drugoj">${L.drugoj}</button>
    </div>
    <p class="melko" id="dogadka" hidden></p>
    <noscript><p>${s.netjs}</p></noscript>
  </section>
</div>
<div class="niz">
  <section class="mir">
    <h2>${s.mir}</h2>
    <p>${s.mirPod}</p>
    <ul id="mir"></ul>
    <button class="vtoraya" id="mir-eshche" hidden></button>
  </section>
  <section class="prognoz" id="prognoz"${stroki || (mesto && periodyGoroda) ? '' : ' hidden'}>
    <h2>${s.periody}</h2>
    <ul id="periody">${stroki || `<li>${L.periodovNet}</li>`}</ul>
    <p class="melko">${s.mestnoe}</p>
  </section>
  <section class="pravila">
    <h2>${s.pravila}</h2>
    ${s.faq.map(([a, b]) => `<details><summary>${a}</summary><p>${b}</p></details>`).join('\n    ')}
    <details><summary>${s.goroda}</summary><p class="spisok">${GORODA.map((g) => `<a href="${koren}${put(yaz, g)}">${ekran(L.imya(g))}</a>`).join(' ')}</p></details>
  </section>
</div>
</main>
<footer>
  ${vpn}
  <p>${s.istochnik}</p>
  <p><a href="https://github.com/Kochurin/tolko-v-dozhd">${s.kod}</a></p>
</footer>

<dialog id="vybor" aria-labelledby="v-zag">
  <form method="dialog" class="v-shapka"><h2 id="v-zag">${s.gdeTy}</h2><button class="krest" aria-label="${s.zakryt}">×</button></form>
  <label for="poisk">${s.poisk}</label>
  <input id="poisk" type="search" autocomplete="off" placeholder="${s.poiskPrimer}">
  <ul id="najdeno"></ul>
  <button class="vtoraya" id="geo">${s.geo}</button>
  <p class="melko" id="geo-pod" aria-live="polite">${s.geoPod}</p>
</dialog>

<section id="komnata" role="dialog" aria-modal="true" aria-label="${s.komnata}" hidden>
  <div class="rama"><canvas id="vid"></canvas><canvas id="steklo" aria-hidden="true"></canvas><div id="zapiski"></div><p id="podskazka"></p></div>
  <p id="skoro" role="status" hidden></p>
  <div class="podokonnik">
    <p id="k-mesto"></p>
    <div class="k-knopki">
      <button id="k-zvuk" aria-pressed="false"></button>
      <button id="k-kart">${s.kartinka}</button>
      <button id="k-snova">${s.zapotet}</button>
      <button id="k-vyjti">${s.vyjti}</button>
    </div>
  </div>
  ${vpn}
</section>

<dialog id="gotovo" aria-labelledby="g-zag">
  <form method="dialog" class="v-shapka"><h2 id="g-zag">${s.tvoyaKartinka}</h2><button class="krest" aria-label="${s.zakryt}">×</button></form>
  <img id="g-img" alt="${s.altKart}">
  <div class="knopki"><button class="glavnaya" id="g-podelit">${s.podelit}</button><a class="vtoraya" id="g-skachat" download="tolko-v-dozhd.jpg">${s.skachat}</a></div>
</dialog>
<p id="tost" role="status" hidden></p>
</body>
</html>
`;
}
