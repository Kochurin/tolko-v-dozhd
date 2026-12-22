// Все слова интерфейса. Без DOM: этим же файлом сборка печёт страницы городов.
const zagl = (s) => s[0].toUpperCase() + s.slice(1);

export const chasyMin = (t, tz, yaz) => new Intl.DateTimeFormat(yaz === 'ru' ? 'ru-RU' : 'en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(t * 1000);
const den = (t, tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(t * 1000);

const RU = {
  yaz: 'ru', locale: 'ru-RU',
  nazvanie: 'Только в дождь',
  imya: (g) => g.ru,
  gde: (g) => g.gde,
  idet(g, r) {
    const chto = r.groza ? (r.klass === 'sneg' ? 'идёт снег с грозой' : 'гроза') : {
      moros: 'моросит', dozhd: 'идёт дождь', liven: 'льёт ливень', sneg: 'идёт снег', snegopad: 'валит снег', mokryj: 'идёт мокрый снег',
    }[r.vid];
    return `${zagl(g.gde)} ${chto}`;
  },
  suho: (g, tuman) => `${zagl(g.gde)} ${tuman ? 'туман, но сухо' : 'сухо'}`,
  konchilos: (g, r) => `${zagl(g.gde)} ${r.klass === 'sneg' ? 'снег' : 'дождь'} кончился`,
  chto(r) {
    if (r.groza) return r.klass === 'sneg' ? 'снег с грозой' : 'гроза';
    return { moros: 'морось', dozhd: 'дождь', liven: 'ливень', sneg: 'снег', snegopad: 'снегопад', mokryj: 'мокрый снег' }[r.vid];
  },
  chtoGde(g, r) { return `${this.chto(r)} ${g.gde}`; },
  tolkoKogda: 'Комната открыта, только пока за окном дождь. Для снега есть отдельная, снежная',
  zaDveryu: { dozhd: 'Внутри тёплый свет, шум дождя и запотевшее стекло', sneg: 'Внутри снежная комната: тёплый свет, тишина и стекло в инее' },
  otkrytaDo: (v) => `Дверь открыта примерно до ${v}`,
  otkrytaDolgo: 'Дверь открыта, осадки надолго',
  zakroetsya: (v) => `Дверь закроется через ${v}, ещё можно успеть`,
  blizhajshij: (chto, kogda, cherez) => `Ближе всего ${chto}, прогноз обещает ${kogda}, ${cherez}`,
  netOsadkov: 'В прогнозе на ближайшие дни ни дождя, ни снега. Загляни завтра, прогноз меняется',
  netPogody: 'Не видно, что за окном',
  netPogodyPod: 'Прогноз не загрузился, а без него дверь не открывается. Проверь интернет и попробуй ещё раз',
  zagruzka: 'Смотрим в окно',
  vojti: 'Войти', uspet: 'Успеть войти', napomnit: 'Напомнить в календаре', eshcheRaz: 'Проверить ещё раз',
  drugoj: 'Другой город', eto: 'По часовому поясу мы решили, что ты здесь',
  segodnya: 'сегодня', zavtra: 'завтра',
  v: (d, v, tochno) => `${d} ${tochno ? 'в' : 'около'} ${v}`,
  cherez(s) {
    const m = Math.max(1, Math.round(s / 60));
    if (m < 60) return `через ${m} мин`;
    const h = Math.round(m / 60);
    if (h < 48) return `через ${h} ч`;
    const d = Math.round(h / 24);
    return `через ${d} ${d < 5 ? 'дня' : 'дней'}`;
  },
  mirPusto: 'Сводка по миру сейчас не загрузилась',
  esche: (n) => `Ещё ${n}`,
  priglashenie: (g) => `${zagl(g.gde)} сейчас открыта комната, в которую пускают только в дождь или снег. Ты же там, загляни`,
  priglashenieSvoe: (g) => `Комната, в которую пускают только в дождь или снег. ${zagl(g.gde)} сейчас открыто`,
  skopirovano: (g) => `Ссылка скопирована. Отправь её тому, кто живёт ${g.gde}`,
  neSkopirovano: 'Не получилось скопировать. Ссылка: ',
  zvukVkl: 'Включить звук', zvukVykl: 'Выключить звук',
  risuj: { dozhd: 'Стекло запотело. Рисуй пальцем', sneg: 'Стекло в инее. Рисуй пальцем' },
  risujMysh: { dozhd: 'Стекло запотело. Рисуй мышкой', sneg: 'Стекло в инее. Рисуй мышкой' },
  konchaetsya: (klass, v) => `${klass === 'sneg' ? 'Снег' : 'Дождь'} кончился. Дверь закроется через ${v}`,
  vyshel: 'Дверь закрылась. Приходи в следующий дождь',
  menyaPustili: 'Меня пустили', pogodaOt: 'Погода: MET Norway', reklamaKart: 'Реклама. 3 дня бесплатно в Telegram',
  kartinkaTekst: (g, r) => `Меня пустили: ${RU.chtoGde(g, r)}`,
  geoNet: 'Браузер не дал геопозицию. Выбери город из списка',
  geoZhdem: 'Ждём ответа браузера',
  nichego: 'Такого города в списке нет. Попробуй геопозицию или ближайший большой город',
  ics: (chto, g) => `${zagl(chto)} ${g.gde}: дверь открыта`,
  icsOpis: (ssylka) => `Комната, в которую пускают только в дождь или снег: ${ssylka}\nПрогноз мог измениться, загляни в окно. Погода: MET Norway`,
  title: (g) => `Идёт ли дождь ${g.gde} | Только в дождь`,
  desc: (g) => `Комната в интернете, которая открыта, только пока ${g.gde} идёт дождь или снег. Прогноз ближайших осадков и дверь, которая открывается сама`,
  periodovNet: 'В прогнозе пусто',
  tuda: 'до',
};

const EN = {
  yaz: 'en', locale: 'en-GB',
  nazvanie: 'Only When It Rains',
  imya: (g) => g.en,
  gde: (g) => (g.slug ? `in ${g.en}` : 'outside your window'),
  idet(g, r) {
    const chto = r.groza ? (r.klass === 'sneg' ? 'There’s thundersnow' : 'There’s a thunderstorm') : {
      moros: 'It’s drizzling', dozhd: 'It’s raining', liven: 'It’s pouring', sneg: 'It’s snowing', snegopad: 'It’s snowing hard', mokryj: 'Sleet is falling',
    }[r.vid];
    return `${chto} ${this.gde(g)}`;
  },
  suho(g, tuman) { return `It’s ${tuman ? 'foggy but dry' : 'dry'} ${this.gde(g)}`; },
  konchilos(g, r) { return `The ${r.klass === 'sneg' ? 'snow' : 'rain'} has stopped ${this.gde(g)}`; },
  chto(r) {
    if (r.groza) return r.klass === 'sneg' ? 'thundersnow' : 'thunderstorm';
    return { moros: 'drizzle', dozhd: 'rain', liven: 'downpour', sneg: 'snow', snegopad: 'heavy snow', mokryj: 'sleet' }[r.vid];
  },
  chtoGde(g, r) { return `${this.chto(r)} ${this.gde(g)}`; },
  tolkoKogda: 'This room is open only while it rains where you are. Snow gets a room of its own',
  zaDveryu: { dozhd: 'Inside: warm light, the sound of rain and a fogged-up window', sneg: 'Inside, the snow room: warm light, quiet and frost on the glass' },
  otkrytaDo: (v) => `The door is open until about ${v}`,
  otkrytaDolgo: 'The door is open, and this will last a while',
  zakroetsya: (v) => `The door closes in ${v}, you can still make it`,
  blizhajshij: (chto, kogda, cherez) => `Next up: ${chto}, forecast for ${kogda}, ${cherez}`,
  netOsadkov: 'No rain or snow in the forecast for the coming days. Look in tomorrow, forecasts change',
  netPogody: 'Can’t see outside',
  netPogodyPod: 'The forecast didn’t load, and the door won’t open without it. Check your connection and try again',
  zagruzka: 'Looking out of the window',
  vojti: 'Come in', uspet: 'Slip inside', napomnit: 'Add a calendar reminder', eshcheRaz: 'Try again',
  drugoj: 'Another city', eto: 'We guessed this from your time zone',
  segodnya: 'today', zavtra: 'tomorrow',
  v: (d, v, tochno) => `${d} ${tochno ? 'at' : 'around'} ${v}`,
  cherez(s) {
    const m = Math.max(1, Math.round(s / 60));
    if (m < 60) return `in ${m} min`;
    const h = Math.round(m / 60);
    if (h < 48) return `in ${h} h`;
    return `in ${Math.round(h / 24)} days`;
  },
  mirPusto: 'The world list didn’t load this time',
  esche: (n) => `${n} more`,
  priglashenie: (g) => `There’s a room online that only opens in rain or snow, and it’s open in ${g.en} right now. You’re there, look in`,
  priglashenieSvoe: (g) => `A room that only opens in rain or snow. It’s open ${EN.gde(g)} right now`,
  skopirovano: (g) => `Link copied. Send it to someone in ${g.en}`,
  neSkopirovano: 'Couldn’t copy. The link: ',
  zvukVkl: 'Sound on', zvukVykl: 'Sound off',
  risuj: { dozhd: 'The glass is fogged up. Draw with your finger', sneg: 'There’s frost on the glass. Draw with your finger' },
  risujMysh: { dozhd: 'The glass is fogged up. Draw on it', sneg: 'There’s frost on the glass. Draw on it' },
  konchaetsya: (klass, v) => `The ${klass === 'sneg' ? 'snow' : 'rain'} has stopped. The door closes in ${v}`,
  vyshel: 'The door has closed. See you next time it rains',
  menyaPustili: 'They let me in', pogodaOt: 'Weather: MET Norway', reklamaKart: 'Ad. 3 days free on Telegram',
  kartinkaTekst: (g, r) => `They let me in: ${EN.chtoGde(g, r)}`,
  geoNet: 'The browser didn’t share a location. Pick a city from the list',
  geoZhdem: 'Waiting for the browser',
  nichego: 'That city isn’t on the list. Try your location or the nearest big city',
  ics: (chto, g) => `${zagl(chto)} ${EN.gde(g)}: the door is open`,
  icsOpis: (ssylka) => `A room that only opens in rain or snow: ${ssylka}\nThe forecast may have changed, so check the window. Weather: MET Norway`,
  title: (g) => `Is it raining in ${g.en}? | Only When It Rains`,
  desc: (g) => `A room on the internet that is open only while it rains or snows in ${g.en}. See the next rain in the forecast and a door that opens by itself`,
  periodovNet: 'Nothing in the forecast',
  tuda: 'to',
};

export const TEKST = { ru: RU, en: EN };

export function kogda(t, sejchas, tz, L, tochno = true) {
  const d = den(t, tz);
  const imya = d === den(sejchas, tz) ? L.segodnya
    : d === den(sejchas + 86400, tz) ? L.zavtra
      : new Intl.DateTimeFormat(L.locale, { weekday: 'short', day: 'numeric', month: 'long', timeZone: tz }).format(t * 1000);
  return L.v(imya, chasyMin(t, tz, L.yaz), tochno);
}

/** Строка в списке «ближайшие осадки». Дата всегда целиком: страница может полежать в кэше. */
export function strokaPerioda(p, tz, L) {
  const d = new Intl.DateTimeFormat(L.locale, { weekday: 'short', day: 'numeric', month: 'long', timeZone: tz });
  const a = d.format(p.ot * 1000); const b = d.format(p.do * 1000);
  const h = (t) => chasyMin(t, tz, L.yaz);
  return { chto: L.chto(p), kogda: `${a}, ${h(p.ot)} ${L.tuda} ${a === b ? '' : b + ', '}${h(p.do)}` };
}

export const minSek = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
