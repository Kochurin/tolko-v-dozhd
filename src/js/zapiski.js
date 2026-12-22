// Записки на стекле и число людей. Загружается, только когда у сайта есть сервер (API).
// Пока сервер не ответил, не показывает ничего: ни людей, ни записок.
const T = {
  ru: {
    lyudi: (n) => (n === 1 ? 'Ты тут пока без соседей' : `Сейчас в комнате: ${n}`), pole: 'Записка на стекле', primer: 'Оставь пару слов', nakleit: 'Наклеить',
    zhaloba: 'Пожаловаться', steret: 'Стереть', prinyato: 'Жалоба принята', tayut: 'Записки тают через полчаса',
    oshibki: { ssylka: 'Ссылки на стекле не держатся', kontakt: 'Контакты и телефоны не держатся', slovo: 'Такие слова стекло не принимает', dlinno: 'Слишком длинно, нужно до 80 знаков', pusto: 'Записка пустая', chasto: 'Не так часто, подожди немного', zakryto: 'Осадки кончились, записки уже не принимаются', drugoe: 'Не получилось, попробуй ещё раз' },
  },
  en: {
    lyudi: (n) => (n === 1 ? 'You have the room to yourself' : `In the room now: ${n}`), pole: 'A note on the glass', primer: 'Leave a few words', nakleit: 'Stick it',
    zhaloba: 'Report', steret: 'Wipe off', prinyato: 'Report received', tayut: 'Notes melt after half an hour',
    oshibki: { ssylka: 'Links don’t stick to the glass', kontakt: 'Contacts and phone numbers don’t stick', slovo: 'The glass won’t take those words', dlinno: 'Too long, 80 characters at most', pusto: 'The note is empty', chasto: 'Not so fast, wait a little', zakryto: 'The rain is over, notes are closed', drugoe: 'That didn’t work, try again' },
  },
};

const el = (tag, svojstva) => Object.assign(document.createElement(tag), svojstva);
const moi = () => { try { return JSON.parse(sessionStorage.getItem('tvd-moi')) || {}; } catch { return {}; } };

export function otkryt({ API, mesto, yaz, uzel }) {
  if (!mesto.slug) return null; // своё место по координатам: комнаты на сервере нет
  const L = T[yaz]; let zhiva = true; let taj; let gotovo = false;
  const id = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36);
  const lyudi = el('p', { className: 'z-lyudi' }); const list = el('ul', { className: 'z-list' }); const soobshchenie = el('p', { className: 'z-soob' });
  soobshchenie.setAttribute('role', 'status');
  const forma = el('form', { className: 'z-forma' });
  const pole = el('input', { maxLength: 80, placeholder: L.primer, autocomplete: 'off', enterKeyHint: 'send' }); pole.setAttribute('aria-label', L.pole);
  forma.append(pole, el('button', { textContent: L.nakleit }));

  const skazat = (s) => { soobshchenie.textContent = s; };
  const zaprosit = async (put, metod, telo, klyuch) => {
    const r = await fetch(API + put, { method: metod, body: telo && JSON.stringify(telo), headers: { ...(telo && { 'Content-Type': 'application/json' }), ...(klyuch && { Authorization: 'Bearer ' + klyuch }) }, signal: AbortSignal.timeout(10000) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.oshibka || 'drugoe');
    return j;
  };
  const skrytye = new Set();

  function narisovat(zapiski) {
    const svoi = moi();
    list.replaceChildren(...zapiski.filter((z) => !skrytye.has(z.id)).slice(0, 8).map((z) => {
      const li = el('li', {}); li.style.rotate = `${((z.id * 37) % 9) - 4}deg`;
      const moya = svoi[z.id];
      const b = el('button', { type: 'button', textContent: moya ? L.steret : L.zhaloba, className: 'z-dejstvie' });
      b.onclick = async () => {
        try {
          if (moya) await zaprosit(`/zapiski/${z.id}`, 'DELETE', null, moya);
          else { await zaprosit(`/zapiski/${z.id}/zhaloba`, 'POST', {}); skazat(L.prinyato); }
          skrytye.add(z.id); li.remove();
        } catch (e) { skazat(L.oshibki[e.message] || L.oshibki.drugoe); }
      };
      const d = el('details', {}); d.append(el('summary', { textContent: z.tekst }), b); li.append(d); return li;
    }));
  }

  async function obnovit() {
    clearTimeout(taj);
    if (!zhiva) return;
    if (!document.hidden) {
      try {
        const j = await zaprosit('/komnata', 'POST', { g: mesto.slug, id });
        if (!zhiva) return;
        if (!gotovo) { gotovo = true; uzel.append(lyudi, list, soobshchenie, forma); skazat(L.tayut); }
        lyudi.textContent = L.lyudi(j.lyudi);
        if (!list.querySelector('[open]')) narisovat(j.zapiski);
      } catch (e) { console.info('записки:', e.message); }
    }
    taj = setTimeout(obnovit, 30000);
  }

  forma.onsubmit = async (e) => {
    e.preventDefault();
    const tekst = pole.value.trim(); if (!tekst) return;
    try {
      const j = await zaprosit('/zapiski', 'POST', { g: mesto.slug, tekst });
      try { sessionStorage.setItem('tvd-moi', JSON.stringify({ ...moi(), [j.id]: j.klyuch })); } catch { /* без памяти стереть будет нечем */ }
      pole.value = ''; pole.blur(); skazat(L.tayut); await obnovit();
    } catch (x) { skazat(L.oshibki[x.message] || L.oshibki.drugoe); }
  };

  obnovit();
  return { zakryt() { zhiva = false; clearTimeout(taj); uzel.replaceChildren(); } };
}
