// Что нельзя оставить на стекле. Фильтр грубый, поэтому есть ещё жалоба.
export const DLINA = 80;

const MAT = [
  /(^|[^а-я])(на|по|за|от|вы|до|у|о|об|про|при|раз|рас|с|из|ис)?ъ?(ху[йеяюи]|пизд|бля[дт]|бля($|[^а-я])|[её]б(а|у|н|л|ет|ись|уч)|еб(а[нтлш]|ну|уч|лан)|муд[аои][кч]|муди[лщ]|пид[оаи]р|педик|гандон|г[оа]вн|залуп|шлюх|манд[аы]($|[^а-я]))/,
  /(^|[^a-z])(fuck|shit|bitch|cunt|nigg|fag|whore|slut|dick|pussy|porn)/,
];
// Латиница вместо похожей кириллицы
const POHOZHIE = { a: 'а', b: 'в', c: 'с', e: 'е', k: 'к', m: 'м', h: 'н', o: 'о', p: 'р', t: 'т', x: 'х', y: 'у', 0: 'о', 3: 'з' };

export function chistyj(syroj) {
  return String(syroj ?? '').normalize('NFKC').replace(/[\p{Cc}\p{Cf}\p{Co}\p{Cs}]/gu, ' ').replace(/(\p{M}{2})\p{M}+/gu, '$1').replace(/\s+/g, ' ').trim();
}

/** null, если записку можно оставить, иначе код причины */
export function otkaz(tekst) {
  if (!tekst) return 'pusto';
  if ([...tekst].length > DLINA) return 'dlinno';
  const n = tekst.toLowerCase();
  if (/https?:|www\.|(^|[^a-z])t\s*\.\s*me\s*\/|[a-zа-я0-9-]{2,}\s*(\.|\(dot\)|\[\.\]|\sточка\s)\s*(ru|рф|com|net|org|io|me|su|by|kz|ua|app|top|xyz|info|shop|online|site|club|link|gg|ly|cc|tv|pro)(?![a-zа-я])/.test(n)) return 'ssylka';
  if (/@[a-z0-9_]{3,}/i.test(n) || /(\d[\s()+-]*){7,}/.test(n)) return 'kontakt';
  const bez = n.replace(/ё/g, 'е');
  const ru = bez.replace(/[abcehkmoptxy03]/g, (c) => POHOZHIE[c]);
  const slitno = (s) => s.replace(/(?<![а-яa-z])([а-яa-z])[\s.*_-]+(?=[а-яa-z](?![а-яa-z]))/g, '$1');
  if ([bez, ru, slitno(ru)].some((s) => MAT.some((r) => r.test(s)))) return 'slovo';
  return null;
}
