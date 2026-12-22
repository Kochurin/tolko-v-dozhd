CREATE TABLE IF NOT EXISTS zapiski (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  gorod TEXT NOT NULL,
  tekst TEXT NOT NULL,
  sozdano INTEGER NOT NULL,
  do_vremeni INTEGER NOT NULL,
  avtor TEXT NOT NULL,       -- хэш ключа, которым автор стирает записку
  kto TEXT NOT NULL,         -- хэш адреса с солью дня, только для лимитов
  zhalob INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS zapiski_gorod ON zapiski (gorod, do_vremeni);
CREATE TABLE IF NOT EXISTS zhaloby (zapiska INTEGER NOT NULL, kto TEXT NOT NULL, PRIMARY KEY (zapiska, kto));
CREATE TABLE IF NOT EXISTS vnutri (gorod TEXT NOT NULL, id TEXT NOT NULL, kto TEXT NOT NULL, viden INTEGER NOT NULL, PRIMARY KEY (gorod, id));
CREATE TABLE IF NOT EXISTS limity (kto TEXT NOT NULL, chto TEXT NOT NULL, okno INTEGER NOT NULL, raz INTEGER NOT NULL, PRIMARY KEY (kto, chto, okno));
CREATE TABLE IF NOT EXISTS pogoda (gorod TEXT PRIMARY KEY, dannye TEXT NOT NULL, do_vremeni INTEGER NOT NULL);
