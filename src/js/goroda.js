// Города: slug|имя|где (предложный падеж с предлогом)|English|широта|долгота
// Строка с # задаёт часовой пояс. Первый город пояса предлагается по умолчанию.
// Координаты округлены до сотых: точнее центра города здесь ничего нет.
const SPISOK = `
#Europe/Moscow
moskva|Москва|в Москве|Moscow|55.75|37.62
sankt-peterburg|Санкт-Петербург|в Санкт-Петербурге|Saint Petersburg|59.94|30.31
kazan|Казань|в Казани|Kazan|55.79|49.12
nizhny-novgorod|Нижний Новгород|в Нижнем Новгороде|Nizhny Novgorod|56.33|44.00
rostov-na-donu|Ростов-на-Дону|в Ростове-на-Дону|Rostov-on-Don|47.23|39.72
krasnodar|Краснодар|в Краснодаре|Krasnodar|45.04|38.98
sochi|Сочи|в Сочи|Sochi|43.60|39.73
novorossiysk|Новороссийск|в Новороссийске|Novorossiysk|44.72|37.77
voronezh|Воронеж|в Воронеже|Voronezh|51.67|39.18
yaroslavl|Ярославль|в Ярославле|Yaroslavl|57.63|39.87
ryazan|Рязань|в Рязани|Ryazan|54.63|39.74
tula|Тула|в Туле|Tula|54.19|37.62
kaluga|Калуга|в Калуге|Kaluga|54.51|36.26
tver|Тверь|в Твери|Tver|56.86|35.90
smolensk|Смоленск|в Смоленске|Smolensk|54.78|32.05
bryansk|Брянск|в Брянске|Bryansk|53.24|34.36
oryol|Орёл|в Орле|Oryol|52.97|36.07
kursk|Курск|в Курске|Kursk|51.73|36.19
belgorod|Белгород|в Белгороде|Belgorod|50.60|36.59
lipetsk|Липецк|в Липецке|Lipetsk|52.61|39.60
tambov|Тамбов|в Тамбове|Tambov|52.72|41.45
penza|Пенза|в Пензе|Penza|53.20|45.00
saransk|Саранск|в Саранске|Saransk|54.18|45.18
cheboksary|Чебоксары|в Чебоксарах|Cheboksary|56.14|47.25
yoshkar-ola|Йошкар-Ола|в Йошкар-Оле|Yoshkar-Ola|56.63|47.89
naberezhnye-chelny|Набережные Челны|в Набережных Челнах|Naberezhnye Chelny|55.74|52.40
vladimir|Владимир|во Владимире|Vladimir|56.13|40.41
ivanovo|Иваново|в Иванове|Ivanovo|57.00|40.97
kostroma|Кострома|в Костроме|Kostroma|57.77|40.93
vologda|Вологда|в Вологде|Vologda|59.22|39.89
cherepovets|Череповец|в Череповце|Cherepovets|59.13|37.91
arkhangelsk|Архангельск|в Архангельске|Arkhangelsk|64.54|40.52
murmansk|Мурманск|в Мурманске|Murmansk|68.97|33.08
petrozavodsk|Петрозаводск|в Петрозаводске|Petrozavodsk|61.79|34.36
syktyvkar|Сыктывкар|в Сыктывкаре|Syktyvkar|61.67|50.81
pskov|Псков|в Пскове|Pskov|57.82|28.33
veliky-novgorod|Великий Новгород|в Великом Новгороде|Veliky Novgorod|58.52|31.27
stavropol|Ставрополь|в Ставрополе|Stavropol|45.04|41.97
pyatigorsk|Пятигорск|в Пятигорске|Pyatigorsk|44.05|43.06
vladikavkaz|Владикавказ|во Владикавказе|Vladikavkaz|43.02|44.68
nalchik|Нальчик|в Нальчике|Nalchik|43.48|43.61
grozny|Грозный|в Грозном|Grozny|43.32|45.69
makhachkala|Махачкала|в Махачкале|Makhachkala|42.98|47.50
#Europe/Kirov
kirov|Киров|в Кирове|Kirov|58.60|49.66
#Europe/Volgograd
volgograd|Волгоград|в Волгограде|Volgograd|48.71|44.51
#Europe/Kaliningrad
kaliningrad|Калининград|в Калининграде|Kaliningrad|54.71|20.51
#Europe/Samara
samara|Самара|в Самаре|Samara|53.20|50.15
tolyatti|Тольятти|в Тольятти|Tolyatti|53.51|49.42
izhevsk|Ижевск|в Ижевске|Izhevsk|56.85|53.20
#Europe/Saratov
saratov|Саратов|в Саратове|Saratov|51.53|46.03
#Europe/Ulyanovsk
ulyanovsk|Ульяновск|в Ульяновске|Ulyanovsk|54.32|48.40
#Europe/Astrakhan
astrakhan|Астрахань|в Астрахани|Astrakhan|46.35|48.04
#Asia/Yekaterinburg
yekaterinburg|Екатеринбург|в Екатеринбурге|Yekaterinburg|56.84|60.61
chelyabinsk|Челябинск|в Челябинске|Chelyabinsk|55.16|61.40
ufa|Уфа|в Уфе|Ufa|54.74|55.97
perm|Пермь|в Перми|Perm|58.01|56.25
tyumen|Тюмень|в Тюмени|Tyumen|57.15|65.53
orenburg|Оренбург|в Оренбурге|Orenburg|51.77|55.10
kurgan|Курган|в Кургане|Kurgan|55.44|65.34
magnitogorsk|Магнитогорск|в Магнитогорске|Magnitogorsk|53.41|58.98
surgut|Сургут|в Сургуте|Surgut|61.25|73.40
nizhnevartovsk|Нижневартовск|в Нижневартовске|Nizhnevartovsk|60.94|76.56
khanty-mansiysk|Ханты-Мансийск|в Ханты-Мансийске|Khanty-Mansiysk|61.00|69.02
novy-urengoy|Новый Уренгой|в Новом Уренгое|Novy Urengoy|66.08|76.63
salekhard|Салехард|в Салехарде|Salekhard|66.53|66.60
#Asia/Omsk
omsk|Омск|в Омске|Omsk|54.99|73.37
#Asia/Novosibirsk
novosibirsk|Новосибирск|в Новосибирске|Novosibirsk|55.03|82.92
#Asia/Barnaul
barnaul|Барнаул|в Барнауле|Barnaul|53.35|83.78
gorno-altaysk|Горно-Алтайск|в Горно-Алтайске|Gorno-Altaysk|51.96|85.96
#Asia/Tomsk
tomsk|Томск|в Томске|Tomsk|56.48|84.95
#Asia/Novokuznetsk
novokuznetsk|Новокузнецк|в Новокузнецке|Novokuznetsk|53.76|87.12
kemerovo|Кемерово|в Кемерове|Kemerovo|55.35|86.09
#Asia/Krasnoyarsk
krasnoyarsk|Красноярск|в Красноярске|Krasnoyarsk|56.01|92.87
abakan|Абакан|в Абакане|Abakan|53.72|91.43
norilsk|Норильск|в Норильске|Norilsk|69.35|88.20
#Asia/Irkutsk
irkutsk|Иркутск|в Иркутске|Irkutsk|52.29|104.30
bratsk|Братск|в Братске|Bratsk|56.15|101.63
ulan-ude|Улан-Удэ|в Улан-Удэ|Ulan-Ude|51.83|107.58
#Asia/Chita
chita|Чита|в Чите|Chita|52.03|113.50
#Asia/Yakutsk
yakutsk|Якутск|в Якутске|Yakutsk|62.03|129.73
blagoveshchensk|Благовещенск|в Благовещенске|Blagoveshchensk|50.29|127.53
#Asia/Vladivostok
vladivostok|Владивосток|во Владивостоке|Vladivostok|43.12|131.89
khabarovsk|Хабаровск|в Хабаровске|Khabarovsk|48.48|135.08
komsomolsk-na-amure|Комсомольск-на-Амуре|в Комсомольске-на-Амуре|Komsomolsk-on-Amur|50.55|137.01
#Asia/Magadan
magadan|Магадан|в Магадане|Magadan|59.57|150.80
#Asia/Sakhalin
yuzhno-sakhalinsk|Южно-Сахалинск|в Южно-Сахалинске|Yuzhno-Sakhalinsk|46.96|142.73
#Asia/Kamchatka
petropavlovsk-kamchatsky|Петропавловск-Камчатский|в Петропавловске-Камчатском|Petropavlovsk-Kamchatsky|53.02|158.65
#Europe/Minsk
minsk|Минск|в Минске|Minsk|53.90|27.57
gomel|Гомель|в Гомеле|Gomel|52.43|30.98
brest|Брест|в Бресте|Brest (Belarus)|52.10|23.70
grodno|Гродно|в Гродно|Grodno|53.68|23.83
vitebsk|Витебск|в Витебске|Vitebsk|55.19|30.20
#Europe/Kyiv
kyiv|Киев|в Киеве|Kyiv|50.45|30.52
kharkiv|Харьков|в Харькове|Kharkiv|49.99|36.23
odesa|Одесса|в Одессе|Odesa|46.48|30.73
lviv|Львов|во Львове|Lviv|49.84|24.03
dnipro|Днепр|в Днепре|Dnipro|48.46|35.04
#Europe/Chisinau
chisinau|Кишинёв|в Кишинёве|Chisinau|47.01|28.86
#Asia/Almaty
almaty|Алматы|в Алматы|Almaty|43.24|76.89
astana|Астана|в Астане|Astana|51.17|71.43
shymkent|Шымкент|в Шымкенте|Shymkent|42.32|69.60
karaganda|Караганда|в Караганде|Karaganda|49.80|73.10
#Asia/Tashkent
tashkent|Ташкент|в Ташкенте|Tashkent|41.30|69.24
samarkand|Самарканд|в Самарканде|Samarkand|39.65|66.96
#Asia/Bishkek
bishkek|Бишкек|в Бишкеке|Bishkek|42.87|74.59
#Asia/Dushanbe
dushanbe|Душанбе|в Душанбе|Dushanbe|38.56|68.77
#Asia/Tbilisi
tbilisi|Тбилиси|в Тбилиси|Tbilisi|41.72|44.79
batumi|Батуми|в Батуми|Batumi|41.65|41.64
#Asia/Yerevan
yerevan|Ереван|в Ереване|Yerevan|40.18|44.51
#Asia/Baku
baku|Баку|в Баку|Baku|40.41|49.87
#Europe/London
london|Лондон|в Лондоне|London|51.51|-0.13
manchester|Манчестер|в Манчестере|Manchester|53.48|-2.24
birmingham|Бирмингем|в Бирмингеме|Birmingham|52.48|-1.90
liverpool|Ливерпуль|в Ливерпуле|Liverpool|53.41|-2.98
leeds|Лидс|в Лидсе|Leeds|53.80|-1.55
bristol|Бристоль|в Бристоле|Bristol|51.45|-2.59
newcastle|Ньюкасл|в Ньюкасле|Newcastle|54.98|-1.61
edinburgh|Эдинбург|в Эдинбурге|Edinburgh|55.95|-3.19
glasgow|Глазго|в Глазго|Glasgow|55.86|-4.25
cardiff|Кардифф|в Кардиффе|Cardiff|51.48|-3.18
belfast|Белфаст|в Белфасте|Belfast|54.60|-5.93
#Europe/Dublin
dublin|Дублин|в Дублине|Dublin|53.35|-6.26
cork|Корк|в Корке|Cork|51.90|-8.47
galway|Голуэй|в Голуэе|Galway|53.27|-9.05
#Atlantic/Reykjavik
reykjavik|Рейкьявик|в Рейкьявике|Reykjavik|64.15|-21.94
#Atlantic/Faroe
torshavn|Торсхавн|в Торсхавне|Tórshavn|62.01|-6.77
#Europe/Oslo
oslo|Осло|в Осло|Oslo|59.91|10.75
bergen|Берген|в Бергене|Bergen|60.39|5.32
trondheim|Тронхейм|в Тронхейме|Trondheim|63.43|10.40
tromso|Тромсё|в Тромсё|Tromsø|69.65|18.96
#Europe/Stockholm
stockholm|Стокгольм|в Стокгольме|Stockholm|59.33|18.07
gothenburg|Гётеборг|в Гётеборге|Gothenburg|57.71|11.97
#Europe/Helsinki
helsinki|Хельсинки|в Хельсинки|Helsinki|60.17|24.94
oulu|Оулу|в Оулу|Oulu|65.01|25.47
#Europe/Copenhagen
copenhagen|Копенгаген|в Копенгагене|Copenhagen|55.68|12.57
#Europe/Tallinn
tallinn|Таллин|в Таллине|Tallinn|59.44|24.75
#Europe/Riga
riga|Рига|в Риге|Riga|56.95|24.11
#Europe/Vilnius
vilnius|Вильнюс|в Вильнюсе|Vilnius|54.69|25.28
#Europe/Warsaw
warsaw|Варшава|в Варшаве|Warsaw|52.23|21.01
krakow|Краков|в Кракове|Kraków|50.06|19.94
gdansk|Гданьск|в Гданьске|Gdańsk|54.35|18.65
wroclaw|Вроцлав|во Вроцлаве|Wrocław|51.11|17.03
#Europe/Berlin
berlin|Берлин|в Берлине|Berlin|52.52|13.40
hamburg|Гамбург|в Гамбурге|Hamburg|53.55|9.99
munich|Мюнхен|в Мюнхене|Munich|48.14|11.58
cologne|Кёльн|в Кёльне|Cologne|50.94|6.96
frankfurt|Франкфурт|во Франкфурте|Frankfurt|50.11|8.68
leipzig|Лейпциг|в Лейпциге|Leipzig|51.34|12.37
#Europe/Amsterdam
amsterdam|Амстердам|в Амстердаме|Amsterdam|52.37|4.90
rotterdam|Роттердам|в Роттердаме|Rotterdam|51.92|4.48
#Europe/Brussels
brussels|Брюссель|в Брюсселе|Brussels|50.85|4.35
#Europe/Paris
paris|Париж|в Париже|Paris|48.86|2.35
lyon|Лион|в Лионе|Lyon|45.76|4.84
marseille|Марсель|в Марселе|Marseille|43.30|5.37
nice|Ницца|в Ницце|Nice|43.70|7.27
brest-france|Брест (Франция)|в Бресте|Brest (France)|48.39|-4.49
#Europe/Zurich
zurich|Цюрих|в Цюрихе|Zurich|47.37|8.54
geneva|Женева|в Женеве|Geneva|46.20|6.14
#Europe/Vienna
vienna|Вена|в Вене|Vienna|48.21|16.37
#Europe/Prague
prague|Прага|в Праге|Prague|50.08|14.44
brno|Брно|в Брно|Brno|49.20|16.61
#Europe/Bratislava
bratislava|Братислава|в Братиславе|Bratislava|48.15|17.11
#Europe/Budapest
budapest|Будапешт|в Будапеште|Budapest|47.50|19.04
#Europe/Ljubljana
ljubljana|Любляна|в Любляне|Ljubljana|46.06|14.51
#Europe/Zagreb
zagreb|Загреб|в Загребе|Zagreb|45.81|15.98
#Europe/Belgrade
belgrade|Белград|в Белграде|Belgrade|44.79|20.45
novi-sad|Нови-Сад|в Нови-Саде|Novi Sad|45.25|19.84
#Europe/Podgorica
podgorica|Подгорица|в Подгорице|Podgorica|42.44|19.26
#Europe/Bucharest
bucharest|Бухарест|в Бухаресте|Bucharest|44.43|26.10
#Europe/Sofia
sofia|София|в Софии|Sofia|42.70|23.32
#Europe/Athens
athens|Афины|в Афинах|Athens|37.98|23.73
thessaloniki|Салоники|в Салониках|Thessaloniki|40.64|22.94
#Europe/Istanbul
istanbul|Стамбул|в Стамбуле|Istanbul|41.01|28.98
ankara|Анкара|в Анкаре|Ankara|39.93|32.86
antalya|Анталья|в Анталье|Antalya|36.90|30.70
#Asia/Nicosia
limassol|Лимасол|в Лимасоле|Limassol|34.68|33.04
#Europe/Rome
rome|Рим|в Риме|Rome|41.90|12.50
milan|Милан|в Милане|Milan|45.46|9.19
naples|Неаполь|в Неаполе|Naples|40.85|14.27
venice|Венеция|в Венеции|Venice|45.44|12.33
#Europe/Madrid
madrid|Мадрид|в Мадриде|Madrid|40.42|-3.70
barcelona|Барселона|в Барселоне|Barcelona|41.39|2.17
valencia|Валенсия|в Валенсии|Valencia|39.47|-0.38
bilbao|Бильбао|в Бильбао|Bilbao|43.26|-2.93
santiago-de-compostela|Сантьяго-де-Компостела|в Сантьяго-де-Компостела|Santiago de Compostela|42.88|-8.54
#Europe/Lisbon
lisbon|Лиссабон|в Лиссабоне|Lisbon|38.72|-9.14
porto|Порту|в Порту|Porto|41.15|-8.61
#Africa/Casablanca
casablanca|Касабланка|в Касабланке|Casablanca|33.57|-7.59
#Africa/Cairo
cairo|Каир|в Каире|Cairo|30.04|31.24
#Africa/Lagos
lagos|Лагос|в Лагосе|Lagos|6.52|3.38
#Africa/Nairobi
nairobi|Найроби|в Найроби|Nairobi|-1.29|36.82
#Africa/Addis_Ababa
addis-ababa|Аддис-Абеба|в Аддис-Абебе|Addis Ababa|9.03|38.74
#Africa/Kinshasa
kinshasa|Киншаса|в Киншасе|Kinshasa|-4.32|15.31
#Africa/Johannesburg
johannesburg|Йоханнесбург|в Йоханнесбурге|Johannesburg|-26.20|28.05
cape-town|Кейптаун|в Кейптауне|Cape Town|-33.92|18.42
#Indian/Antananarivo
antananarivo|Антананариву|в Антананариву|Antananarivo|-18.88|47.51
#Indian/Mauritius
port-louis|Порт-Луи|в Порт-Луи|Port Louis|-20.16|57.50
#Asia/Jerusalem
tel-aviv|Тель-Авив|в Тель-Авиве|Tel Aviv|32.08|34.78
jerusalem|Иерусалим|в Иерусалиме|Jerusalem|31.78|35.22
haifa|Хайфа|в Хайфе|Haifa|32.79|34.99
#Asia/Beirut
beirut|Бейрут|в Бейруте|Beirut|33.89|35.50
#Asia/Dubai
dubai|Дубай|в Дубае|Dubai|25.20|55.27
#Asia/Tehran
tehran|Тегеран|в Тегеране|Tehran|35.69|51.39
#Asia/Karachi
karachi|Карачи|в Карачи|Karachi|24.86|67.01
lahore|Лахор|в Лахоре|Lahore|31.55|74.34
#Asia/Kolkata
delhi|Дели|в Дели|Delhi|28.61|77.21
mumbai|Мумбаи|в Мумбаи|Mumbai|19.08|72.88
bengaluru|Бангалор|в Бангалоре|Bengaluru|12.97|77.59
chennai|Ченнаи|в Ченнаи|Chennai|13.08|80.27
kolkata|Калькутта|в Калькутте|Kolkata|22.57|88.36
goa|Панаджи (Гоа)|в Панаджи|Panaji (Goa)|15.50|73.83
#Asia/Colombo
colombo|Коломбо|в Коломбо|Colombo|6.93|79.86
#Asia/Kathmandu
kathmandu|Катманду|в Катманду|Kathmandu|27.72|85.32
#Asia/Dhaka
dhaka|Дакка|в Дакке|Dhaka|23.81|90.41
#Asia/Bangkok
bangkok|Бангкок|в Бангкоке|Bangkok|13.76|100.50
phuket|Пхукет|на Пхукете|Phuket|7.88|98.39
#Asia/Ho_Chi_Minh
ho-chi-minh|Хошимин|в Хошимине|Ho Chi Minh City|10.82|106.63
hanoi|Ханой|в Ханое|Hanoi|21.03|105.85
nha-trang|Нячанг|в Нячанге|Nha Trang|12.24|109.19
#Asia/Kuala_Lumpur
kuala-lumpur|Куала-Лумпур|в Куала-Лумпуре|Kuala Lumpur|3.14|101.69
#Asia/Singapore
singapore|Сингапур|в Сингапуре|Singapore|1.35|103.82
#Asia/Jakarta
jakarta|Джакарта|в Джакарте|Jakarta|-6.21|106.85
#Asia/Makassar
denpasar|Денпасар (Бали)|в Денпасаре|Denpasar (Bali)|-8.65|115.22
#Asia/Manila
manila|Манила|в Маниле|Manila|14.60|120.98
#Asia/Hong_Kong
hong-kong|Гонконг|в Гонконге|Hong Kong|22.32|114.17
#Asia/Shanghai
beijing|Пекин|в Пекине|Beijing|39.90|116.41
shanghai|Шанхай|в Шанхае|Shanghai|31.23|121.47
guangzhou|Гуанчжоу|в Гуанчжоу|Guangzhou|23.13|113.26
chengdu|Чэнду|в Чэнду|Chengdu|30.57|104.07
harbin|Харбин|в Харбине|Harbin|45.80|126.53
#Asia/Taipei
taipei|Тайбэй|в Тайбэе|Taipei|25.03|121.57
#Asia/Seoul
seoul|Сеул|в Сеуле|Seoul|37.57|126.98
busan|Пусан|в Пусане|Busan|35.18|129.08
#Asia/Tokyo
tokyo|Токио|в Токио|Tokyo|35.68|139.69
osaka|Осака|в Осаке|Osaka|34.69|135.50
kanazawa|Канадзава|в Канадзаве|Kanazawa|36.56|136.66
sapporo|Саппоро|в Саппоро|Sapporo|43.06|141.35
#Asia/Ulaanbaatar
ulaanbaatar|Улан-Батор|в Улан-Баторе|Ulaanbaatar|47.89|106.91
#Australia/Sydney
sydney|Сидней|в Сиднее|Sydney|-33.87|151.21
#Australia/Melbourne
melbourne|Мельбурн|в Мельбурне|Melbourne|-37.81|144.96
#Australia/Brisbane
brisbane|Брисбен|в Брисбене|Brisbane|-27.47|153.03
cairns|Кэрнс|в Кэрнсе|Cairns|-16.92|145.77
#Australia/Perth
perth|Перт|в Перте|Perth|-31.95|115.86
#Australia/Darwin
darwin|Дарвин|в Дарвине|Darwin|-12.46|130.84
#Australia/Hobart
hobart|Хобарт|в Хобарте|Hobart|-42.88|147.33
#Pacific/Auckland
auckland|Окленд|в Окленде|Auckland|-36.85|174.76
wellington|Веллингтон|в Веллингтоне|Wellington|-41.29|174.78
#Pacific/Fiji
suva|Сува|в Суве|Suva|-18.14|178.44
#Pacific/Honolulu
honolulu|Гонолулу|в Гонолулу|Honolulu|21.31|-157.86
hilo|Хило|в Хило|Hilo|19.71|-155.08
#America/Anchorage
anchorage|Анкоридж|в Анкоридже|Anchorage|61.22|-149.90
#America/Juneau
juneau|Джуно|в Джуно|Juneau|58.30|-134.42
#America/Vancouver
vancouver|Ванкувер|в Ванкувере|Vancouver|49.28|-123.12
#America/Los_Angeles
los-angeles|Лос-Анджелес|в Лос-Анджелесе|Los Angeles|34.05|-118.24
san-francisco|Сан-Франциско|в Сан-Франциско|San Francisco|37.77|-122.42
seattle|Сиэтл|в Сиэтле|Seattle|47.61|-122.33
portland|Портленд|в Портленде|Portland, OR|45.52|-122.68
san-diego|Сан-Диего|в Сан-Диего|San Diego|32.72|-117.16
#America/Denver
denver|Денвер|в Денвере|Denver|39.74|-104.99
salt-lake-city|Солт-Лейк-Сити|в Солт-Лейк-Сити|Salt Lake City|40.76|-111.89
#America/Edmonton
calgary|Калгари|в Калгари|Calgary|51.05|-114.07
edmonton|Эдмонтон|в Эдмонтоне|Edmonton|53.55|-113.49
#America/Phoenix
phoenix|Финикс|в Финиксе|Phoenix|33.45|-112.07
#America/Chicago
chicago|Чикаго|в Чикаго|Chicago|41.88|-87.63
houston|Хьюстон|в Хьюстоне|Houston|29.76|-95.37
dallas|Даллас|в Далласе|Dallas|32.78|-96.80
austin|Остин|в Остине|Austin|30.27|-97.74
new-orleans|Новый Орлеан|в Новом Орлеане|New Orleans|29.95|-90.07
minneapolis|Миннеаполис|в Миннеаполисе|Minneapolis|44.98|-93.27
#America/Winnipeg
winnipeg|Виннипег|в Виннипеге|Winnipeg|49.90|-97.14
#America/New_York
new-york|Нью-Йорк|в Нью-Йорке|New York|40.71|-74.01
boston|Бостон|в Бостоне|Boston|42.36|-71.06
philadelphia|Филадельфия|в Филадельфии|Philadelphia|39.95|-75.17
washington|Вашингтон|в Вашингтоне|Washington, DC|38.91|-77.04
atlanta|Атланта|в Атланте|Atlanta|33.75|-84.39
miami|Майами|в Майами|Miami|25.76|-80.19
buffalo|Буффало|в Буффало|Buffalo|42.89|-78.88
pittsburgh|Питтсбург|в Питтсбурге|Pittsburgh|40.44|-80.00
#America/Detroit
detroit|Детройт|в Детройте|Detroit|42.33|-83.05
#America/Toronto
toronto|Торонто|в Торонто|Toronto|43.65|-79.38
montreal|Монреаль|в Монреале|Montreal|45.50|-73.57
ottawa|Оттава|в Оттаве|Ottawa|45.42|-75.70
#America/Halifax
halifax|Галифакс|в Галифаксе|Halifax|44.65|-63.58
#America/St_Johns
st-johns|Сент-Джонс|в Сент-Джонсе|St. John’s|47.56|-52.71
#America/Mexico_City
mexico-city|Мехико|в Мехико|Mexico City|19.43|-99.13
#America/Havana
havana|Гавана|в Гаване|Havana|23.11|-82.37
#America/Bogota
bogota|Богота|в Боготе|Bogotá|4.71|-74.07
medellin|Медельин|в Медельине|Medellín|6.24|-75.58
#America/Lima
lima|Лима|в Лиме|Lima|-12.05|-77.04
#America/Guayaquil
quito|Кито|в Кито|Quito|-0.18|-78.47
#America/La_Paz
la-paz|Ла-Пас|в Ла-Пасе|La Paz|-16.50|-68.15
#America/Santiago
santiago|Сантьяго|в Сантьяго|Santiago|-33.45|-70.67
#America/Argentina/Buenos_Aires
buenos-aires|Буэнос-Айрес|в Буэнос-Айресе|Buenos Aires|-34.60|-58.38
#America/Argentina/Ushuaia
ushuaia|Ушуайя|в Ушуайе|Ushuaia|-54.80|-68.30
#America/Montevideo
montevideo|Монтевидео|в Монтевидео|Montevideo|-34.90|-56.19
#America/Sao_Paulo
sao-paulo|Сан-Паулу|в Сан-Паулу|São Paulo|-23.55|-46.63
rio-de-janeiro|Рио-де-Жанейро|в Рио-де-Жанейро|Rio de Janeiro|-22.91|-43.17
#America/Manaus
manaus|Манаус|в Манаусе|Manaus|-3.12|-60.02
`;

export const GORODA = [];
let poyas = '';
for (const s of SPISOK.trim().split('\n')) {
  if (s[0] === '#') { poyas = s.slice(1).trim(); continue; }
  const [slug, ru, gde, en, lat, lon] = s.split('|');
  GORODA.push({ slug, ru, gde, en, lat: +lat, lon: +lon, tz: poyas });
}

const PO_SLUGU = new Map(GORODA.map((g) => [g.slug, g]));
export const gorod = (slug) => PO_SLUGU.get(slug) || null;

// Старые имена поясов, которые до сих пор отдают некоторые браузеры
const SINONIMY = {
  'Europe/Kiev': 'Europe/Kyiv', 'Asia/Calcutta': 'Asia/Kolkata', 'Asia/Saigon': 'Asia/Ho_Chi_Minh',
  'Asia/Katmandu': 'Asia/Kathmandu', 'America/Buenos_Aires': 'America/Argentina/Buenos_Aires',
  'Asia/Qyzylorda': 'Asia/Almaty', 'Asia/Qostanay': 'Asia/Almaty', 'Asia/Aqtobe': 'Asia/Almaty',
  'Asia/Samarkand': 'Asia/Tashkent', 'Asia/Famagusta': 'Asia/Nicosia', 'Europe/Nicosia': 'Asia/Nicosia',
};

/** Город по часовому поясу. Догадка: пояс читается в браузере и никуда не уходит. */
export function gorodPoPoyasu(tz) {
  const imya = SINONIMY[tz] || tz;
  return GORODA.find((g) => g.tz === imya) || null;
}

const RAD = Math.PI / 180;
export function rasstoyanie(aLat, aLon, bLat, bLon) {
  const s = Math.sin((bLat - aLat) * RAD / 2) ** 2
    + Math.cos(aLat * RAD) * Math.cos(bLat * RAD) * Math.sin((bLon - aLon) * RAD / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(s)));
}

export const RYADOM_KM = 30;

/**
 * Геопозиция → город. Рядом с городом из списка берём его.
 * Иначе квадрат сетки 0,1° (около 10 км). Точные координаты дальше этой функции не идут.
 */
export function mestoPoKoordinatam(lat, lon, tz) {
  let luchshij = null; let min = Infinity;
  for (const g of GORODA) {
    const d = rasstoyanie(lat, lon, g.lat, g.lon);
    if (d < min) { min = d; luchshij = g; }
  }
  if (min <= RYADOM_KM) return luchshij;
  return {
    slug: null, ru: 'Твоё место', gde: 'за твоим окном', en: 'Your place',
    lat: Math.round(lat * 10) / 10, lon: Math.round(lon * 10) / 10, tz,
  };
}

const chist = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/[^a-zа-я0-9]+/g, ' ').trim();

/** Поиск по обоим языкам: сначала совпадения с начала названия. */
export function najti(zapros, skolko = 8) {
  const q = chist(zapros);
  if (!q) return [];
  const itog = [];
  for (const g of GORODA) {
    const imena = [chist(g.ru), chist(g.en)];
    const r = Math.min(...imena.map((n) => (n.startsWith(q) ? 0 : n.includes(' ' + q) ? 1 : n.includes(q) ? 2 : 9)));
    if (r < 9) itog.push([r, g]);
  }
  return itog.sort((a, b) => a[0] - b[0]).slice(0, skolko).map((x) => x[1]);
}
