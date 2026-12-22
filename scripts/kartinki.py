"""Карточки для ссылок (og), иконка и картинки для README. Нужен playwright.
Перед запуском: npm run build и python -m http.server 8807 -d dist"""
import base64, os, pathlib
from playwright.sync_api import sync_playwright

K = pathlib.Path(__file__).resolve().parent.parent
S = K / 'src'
SAJT = 'http://localhost:8807/'
def uri(p, mime): return f'data:{mime};base64,' + base64.b64encode(p.read_bytes()).decode()

SLOVA = {
    'ru': ('Комната открыта,<br>только пока<br>за окном дождь', 'только<br>в дождь', 'Реклама', '3 дня бесплатно в Telegram'),
    'en': ('A room open<br>only while<br>it rains outside', 'only when<br>it rains', 'Ad', '3 days free on Telegram'),
}

def og(yaz, fonts):
    h, zapiska, rek, tri = SLOVA[yaz]
    drops = ''.join(f'<i style="left:{(i*173)%1200}px;top:{(i*97)%500}px"></i>' for i in range(90))
    return f'''<meta charset=utf-8><style>{fonts}
*{{margin:0;box-sizing:border-box}}body{{width:1200px;height:630px;overflow:hidden;position:relative;background:#2c4144;font-family:Onest;color:#f2eee2}}
i{{position:absolute;width:2px;height:30px;background:#cfe0e255;rotate:14deg}}
h1{{position:absolute;left:70px;top:88px;font-size:68px;line-height:1.08;font-weight:750}}
.proem{{position:absolute;left:820px;top:50px;width:300px;height:450px;background:#ded8c6;padding:18px 18px 0}}
.v{{width:100%;height:100%;background:linear-gradient(#f0b659 74%,#8d5528 74%)}}
.d{{position:absolute;left:18px;top:18px;width:170px;height:432px;background:#8a322a;transform-origin:left;transform:perspective(900px) rotateY(-28deg);box-shadow:inset 0 0 0 5px #6b241f}}
.z{{position:absolute;left:22px;top:80px;width:126px;padding:16px 0;rotate:-3deg;background:#f4eccf;color:#2b3550;font:700 34px/1 Caveat;text-align:center}}
.vpn{{position:absolute;left:0;right:0;bottom:0;height:130px;background:#f4eccf;color:#1b2530;display:flex;align-items:center;gap:24px;padding:0 70px}}
.vpn img{{height:100px}}.vpn b{{font-size:54px;font-weight:800}}.vpn p{{margin-left:auto;text-align:right;font-size:30px;line-height:1.3}}.vpn p b{{font-size:36px}}</style>
{drops}<h1>{h}</h1><div class=proem><div class=v></div></div><div class=proem style="background:none"><div class=d><div class=z>{zapiska}</div></div></div>
<div class=vpn><img src="{uri(S/'img/skyrim-logo.png','image/png')}"><b>SkyrimVPN</b><p><b>@SkyrimVPN_bot</b><br>{rek}. {tri}</p></div>'''

fonts = ''.join(f"@font-face{{font-family:{n};src:url({uri(S/'fonts'/f,'font/woff2')});font-weight:100 900;unicode-range:{r}}}" for n, f, r in [
    ('Onest', 'onest-cyrillic-wght-normal.woff2', 'U+0400-04FF'), ('Onest', 'onest-latin-wght-normal.woff2', 'U+0000-00FF,U+2000-206F'),
    ('Caveat', 'Caveat-cyrillic.woff2', 'U+0400-04FF'), ('Caveat', 'Caveat-latin.woff2', 'U+0000-00FF,U+2000-206F')])

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None)
    s = b.new_page(viewport={'width': 1200, 'height': 630})
    for yaz in SLOVA:
        s.set_content(og(yaz, fonts)); s.evaluate('document.fonts.ready')
        s.screenshot(path=S / f'img/og-{yaz}.jpg', type='jpeg', quality=88)
    s.set_viewport_size({'width': 180, 'height': 180})
    s.set_content(f'<body style="margin:0"><img width=180 height=180 src="{uri(S/"img/ikonka.svg","image/svg+xml")}">')
    s.screenshot(path=S / 'img/ikonka-180.png')
    # Баннер для README
    s.set_viewport_size({'width': 1200, 'height': 200})
    s.set_content(f'''<meta charset=utf-8><style>{fonts}body{{margin:0;width:1200px;height:200px;background:#f4eccf;color:#1b2530;font-family:Onest;display:flex;align-items:center;gap:30px;padding:0 50px;box-sizing:border-box}}img{{height:150px}}b{{font-size:62px;font-weight:800;line-height:1.1}}p{{margin:0;font-size:32px}}span{{margin-left:auto;background:#8a322a;color:#fff;font-weight:700;font-size:40px;padding:26px 46px;border-radius:12px}}</style>
<img src="{uri(S/'img/skyrim-logo.png','image/png')}"><p><b>SkyrimVPN</b><br>Реклама. 3 дня бесплатно в Telegram</p><span>Попробовать</span>''')
    s.evaluate('document.fonts.ready'); s.screenshot(path=K / 'docs/baner.jpg', type='jpeg', quality=90)
    # Для README: снаружи в дождь и внутри с рисунком на стекле
    t = b.new_page(viewport={'width': 390, 'height': 760}, device_scale_factor=2, locale='ru-RU', timezone_id='Europe/Moscow')
    t.goto(SAJT + '?proba=dozhd'); t.wait_for_timeout(2500)
    t.screenshot(path=K / 'docs/snaruzhi.jpg', type='jpeg', quality=82)
    t.click('#glavnaya'); t.wait_for_timeout(2500)
    import math
    def cherta(tochki):
        t.mouse.move(*tochki[0]); t.mouse.down()
        for q in tochki[1:]: t.mouse.move(*q, steps=3)
        t.mouse.up()
    cherta([(195 + 100*math.cos(a/12), 270 + 100*math.sin(a/12)) for a in range(0, 77)])
    for x in (160, 230): cherta([(x, 235), (x, 255)])
    cherta([(145, 300), (170, 325), (195, 333), (220, 325), (245, 300)])
    t.wait_for_timeout(600)
    t.screenshot(path=K / 'docs/vnutri.jpg', type='jpeg', quality=82)
    t.click('#k-kart'); t.wait_for_selector('#gotovo[open]')
    data = t.evaluate("async () => { const b = await (await fetch(document.getElementById('g-img').src)).blob(); return await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); }); }")
    (K / 'docs/kartinka.jpg').write_bytes(base64.b64decode(data.split(',')[1]))
    b.close()
print('ok')
