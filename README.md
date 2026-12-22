# Только в дождь

Комната в интернете открыта, только пока у тебя за окном дождь. Кончился дождь, дверь закрылась.

**[Попробовать](https://kochurin.github.io/tolko-v-dozhd/)** · [English](https://kochurin.github.io/tolko-v-dozhd/en/)

[![Реклама: SkyrimVPN, 3 дня бесплатно в Telegram](docs/baner.jpg)](https://t.me/SkyrimVPN_bot?start=dozhd_github)

<p>
<img src="docs/snaruzhi.jpg" width="260" alt="Дверь открыта: идёт дождь">
<img src="docs/vnutri.jpg" width="260" alt="Внутри: запотевшее стекло с рисунком">
<img src="docs/kartinka.jpg" width="260" alt="Картинка «Меня пустили»">
</p>

*In English:* a room on the internet that opens only while it rains or snows where you are. Behind the door there's a fogged-up window you can draw on, rain sound made in the browser and a picture to take away. Most of the time the door is shut, and that's the point.

## Что внутри

- Почти всегда дверь закрыта. Перед ней настоящая погода города, ближайший дождь по прогнозу, напоминание в календарь и список городов, где пускают прямо сейчас
- Дождь и морось ведут в дождевую комнату, снег в снежную. После конца осадков дверь открыта ещё десять минут
- Капли и снег рисуются по силе осадков, звук собирается из шума в Web Audio и включается кнопкой
- 298 городов, для каждого своя страница. Регистрации и счётчиков посещений нет
- Записки на стекле и число людей внутри ждут сервера: код и тесты лежат в [`worker/`](worker/), на сайте они пока выключены

## Запуск

Нужен Node 22 или новее, зависимостей нет.

```powershell
npm test
```

```powershell
npm run pogoda
```

```powershell
npm run build
```

```powershell
python -m http.server 8807 -d dist
```

На своём компьютере состояния проверяются без дождя: `?proba=dozhd`, `moros`, `liven`, `groza`, `sneg`, `snegopad`, `sukho`, `pusto`, `konec`, `smena`, `net`.

`REKLAMA=0 npm run build` собирает версию без рекламы. На живом сайте то же для одного посетителя делает `?r=0` в адресе.

## Откуда погода

[MET Norway](https://api.met.no/), Locationforecast 2.0, лицензия [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). GitHub Actions раз в три часа скачивает прогноз по всем городам и кладёт рядом с сайтом. Браузер спрашивает MET напрямую, только если города нет в списке или файл устарел.

Это прогноз по часам, а не датчик за окном: короткий дождь он может пропустить.

Open-Meteo не подошёл: [бесплатный тариф](https://open-meteo.com/en/terms) только для некоммерческих проектов, а здесь реклама.

## Лицензия

Код под [MIT](LICENSE). Шрифты Onest и Caveat под SIL OFL. Название и эмблема SkyrimVPN под лицензию кода не попадают.

---

Реклама: проект сделали в **SkyrimVPN**, [3 дня бесплатно в Telegram](https://t.me/SkyrimVPN_bot?start=dozhd_github)
