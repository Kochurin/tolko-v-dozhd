// Файл .ics с напоминанием. Время в UTC, строки по 75 байт, как просит RFC 5545.
const vremya = (t) => new Date(t * 1000).toISOString().replace(/[-:]|\.\d{3}/g, '');
const ekran = (s) => String(s).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');

function slozhit(stroka) {
  const k = new TextEncoder();
  const chasti = []; let tek = ''; let dlina = 0;
  for (const c of stroka) {
    const n = k.encode(c).length;
    if (dlina + n > 74) { chasti.push(tek); tek = ' '; dlina = 1; }
    tek += c; dlina += n;
  }
  chasti.push(tek);
  return chasti.join('\r\n');
}

export function ics({ slug, ot, do: do_, zagolovok, opisanie, ssylka, sejchas }) {
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//tolko-v-dozhd//RU', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${slug || 'mesto'}-${ot}@tolko-v-dozhd`,
    `DTSTAMP:${vremya(sejchas)}`, `DTSTART:${vremya(ot)}`, `DTEND:${vremya(do_)}`,
    `SUMMARY:${ekran(zagolovok)}`, `DESCRIPTION:${ekran(opisanie)}`, `URL:${ssylka}`,
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0M', `DESCRIPTION:${ekran(zagolovok)}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].map(slozhit).join('\r\n');
}
