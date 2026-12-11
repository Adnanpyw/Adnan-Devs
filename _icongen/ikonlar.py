# -*- coding: utf-8 -*-
"""22 yeni araç için ayrı SVG simge üretir; sonra PNG setini çizer."""
import os, math, json

APP = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "apps")
APP = os.path.normpath(APP)

BG = "#0b1020"
ACC = "#38bdf8"
ACC2 = "#6366f1"
W = "#ffffff"

def head(inner, bg=BG):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
            f'<rect width="64" height="64" rx="14" fill="{bg}"/>' + inner + '</svg>')

ICONS = {}

# ---- imza: kalem + dalgalı çizgi
ICONS["imza"] = head(
    f'<path d="M12 44c6-2 8-10 12-10s4 10 8 10 6-10 10-10 5 6 10 6" fill="none" stroke="{ACC}" stroke-width="3.4" stroke-linecap="round"/>'
    f'<path d="M40 14l8 8-18 18-9 2 2-9z" fill="{W}" opacity=".92"/>'
)
# ---- ocr: tarama çerçevesi + metin satırları
ICONS["ocr"] = head(
    f'<path d="M14 22V16h8M50 22v-6h-8M14 42v6h8M50 42v6h-8" fill="none" stroke="{ACC}" stroke-width="3.2" stroke-linecap="round"/>'
    f'<g fill="{W}" opacity=".92"><rect x="22" y="24" width="20" height="3" rx="1.5"/><rect x="22" y="31" width="14" height="3" rx="1.5"/>'
    f'<rect x="22" y="38" width="18" height="3" rx="1.5"/></g>'
)
# ---- zip: fermuar
ICONS["zip"] = head(
    f'<rect x="18" y="10" width="28" height="44" rx="5" fill="{W}" opacity=".92"/>'
    f'<rect x="18" y="10" width="28" height="7" rx="3.5" fill="{ACC2}"/>'
    f'<g fill="{BG}"><rect x="29.5" y="20" width="5" height="4"/><rect x="29.5" y="26" width="5" height="4"/>'
    f'<rect x="29.5" y="32" width="5" height="4"/><rect x="29.5" y="38" width="5" height="4"/></g>'
    f'<rect x="27" y="44" width="10" height="7" rx="2" fill="{ACC}"/>'
)
# ---- sozlesme: belge + imza çizgisi
ICONS["sozlesme"] = head(
    f'<path d="M18 10h20l10 10v34a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4z" fill="{W}" opacity=".94"/>'
    f'<path d="M38 10l10 10h-10z" fill="{ACC2}"/>'
    f'<g fill="{BG}" opacity=".75"><rect x="21" y="25" width="20" height="2.6" rx="1.3"/><rect x="21" y="31" width="14" height="2.6" rx="1.3"/></g>'
    f'<path d="M21 43c3-4 5 2 8-2s4 3 7 0" fill="none" stroke="{ACC}" stroke-width="2.6" stroke-linecap="round"/>'
)
# ---- 2fa: kalkan + 2 halka
ICONS["2fa"] = head(
    f'<path d="M32 9l16 6v14c0 11-7 18-16 22-9-4-16-11-16-22V15z" fill="{W}" opacity=".94"/>'
    f'<circle cx="27" cy="29" r="6" fill="none" stroke="{ACC}" stroke-width="3"/>'
    f'<circle cx="39" cy="35" r="6" fill="none" stroke="{ACC2}" stroke-width="3"/>'
)
# ---- guvenlik: kalkan + onay
ICONS["guvenlik"] = head(
    f'<path d="M32 9l17 6v15c0 11-8 18-17 22-9-4-17-11-17-22V15z" fill="{ACC}"/>'
    f'<path d="M23 31l6 6 12-13" fill="none" stroke="{BG}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>'
)
# ---- hash: #
ICONS["hash"] = head(
    f'<g stroke="{ACC}" stroke-width="5" stroke-linecap="round">'
    f'<path d="M25 12L20 52M44 12L39 52M14 25h38M12 40h38"/></g>',
    ACC2
)
# ---- jwt: anahtar + nokta
ICONS["jwt"] = head(
    f'<circle cx="23" cy="26" r="9" fill="none" stroke="{ACC}" stroke-width="4"/>'
    f'<path d="M29 32l18 18M40 43l-5 5M46 49l-5 5" fill="none" stroke="{W}" stroke-width="4" stroke-linecap="round"/>'
)
# ---- regex: .*
ICONS["regex"] = head(
    f'<circle cx="18" cy="45" r="4.6" fill="{ACC}"/>'
    f'<path d="M32 14v20M23 19l18 10M41 19L23 29" stroke="{W}" stroke-width="4.2" stroke-linecap="round"/>'
    f'<circle cx="47" cy="24" r="4.2" fill="{ACC2}"/>'
)
# ---- json: süslü parantez
ICONS["json"] = head(
    f'<path d="M27 12c-7 0-9 3-9 9s-2 9-6 11c4 2 6 5 6 11s2 9 9 9" fill="none" stroke="{ACC}" stroke-width="4" stroke-linecap="round"/>'
    f'<path d="M37 12c7 0 9 3 9 9s2 9 6 11c-4 2-6 5-6 11s-2 9-9 9" fill="none" stroke="{ACC2}" stroke-width="4" stroke-linecap="round"/>'
    f'<g fill="{W}"><circle cx="32" cy="22" r="3"/><circle cx="32" cy="32" r="3"/><circle cx="32" cy="42" r="3"/></g>'
)
# ---- base64: 64 + kod
ICONS["base64"] = head(
    f'<text x="32" y="41" font-family="Arial,Helvetica,sans-serif" font-size="24" font-weight="700" fill="{W}" text-anchor="middle">64</text>'
    f'<rect x="12" y="47" width="40" height="4" rx="2" fill="{ACC}"/>'
)
# ---- favicon: yıldız/sekme
ICONS["favicon"] = head(
    f'<rect x="13" y="15" width="38" height="34" rx="5" fill="{W}" opacity=".94"/>'
    f'<rect x="13" y="15" width="38" height="9" rx="4.5" fill="{ACC2}"/>'
    f'<path d="M32 29l3.4 7 7.6 1-5.5 5.3 1.3 7.5-6.8-3.6-6.8 3.6 1.3-7.5L21 37l7.6-1z" fill="{ACC}"/>'
)
# ---- ekran: çerçeve + imleç
ICONS["ekran"] = head(
    f'<rect x="10" y="14" width="44" height="30" rx="4" fill="none" stroke="{ACC}" stroke-width="3.6"/>'
    f'<path d="M26 22l16 10-8 1.6L30 42z" fill="{W}"/>'
    f'<rect x="24" y="48" width="16" height="3.6" rx="1.8" fill="{ACC2}"/>'
)
# ---- arkaplan: şeffaflık daması + figür
ICONS["arkaplan"] = head(
    f'<g fill="{W}" opacity=".28"><rect x="12" y="12" width="10" height="10"/><rect x="32" y="12" width="10" height="10"/>'
    f'<rect x="22" y="22" width="10" height="10"/><rect x="42" y="22" width="10" height="10"/>'
    f'<rect x="12" y="32" width="10" height="10"/><rect x="32" y="32" width="10" height="10"/>'
    f'<rect x="22" y="42" width="10" height="10"/><rect x="42" y="42" width="10" height="10"/></g>'
    f'<circle cx="32" cy="26" r="8" fill="{ACC}"/>'
    f'<path d="M18 50c0-8 6-13 14-13s14 5 14 13z" fill="{ACC2}"/>'
)
# ---- kucult: köşe okları
ICONS["kucult"] = head(
    f'<path d="M14 24V14h10M50 24V14H40M14 40v10h10M50 40v10H40" fill="none" stroke="{ACC}" stroke-width="3.6" stroke-linecap="round"/>'
    f'<rect x="24" y="24" width="16" height="16" rx="3" fill="{W}" opacity=".92"/>'
)
# ---- kredi: yükselen grafik + ₺
ICONS["kredi"] = head(
    f'<path d="M12 46l12-12 8 7 16-19" fill="none" stroke="{ACC}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
    f'<path d="M40 22h9v9" fill="none" stroke="{ACC}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
    f'<path d="M32 12v22M26 20h12" stroke="{ACC2}" stroke-width="3" stroke-linecap="round"/>'
)
# ---- yuzde
ICONS["yuzde"] = head(
    f'<circle cx="21" cy="21" r="7.5" fill="none" stroke="{ACC}" stroke-width="4"/>'
    f'<circle cx="43" cy="43" r="7.5" fill="none" stroke="{ACC}" stroke-width="4"/>'
    f'<path d="M45 17L19 47" stroke="{W}" stroke-width="4.4" stroke-linecap="round"/>'
)
# ---- bmi: kişi + ölçek
ICONS["bmi"] = head(
    f'<circle cx="26" cy="17" r="6" fill="{W}"/>'
    f'<path d="M26 25c-7 0-11 5-11 12v14h22V37c0-7-4-12-11-12z" fill="{ACC}"/>'
    f'<g stroke="{ACC2}" stroke-width="3" stroke-linecap="round"><path d="M46 18v26M42 24h8M42 32h8M42 40h8"/></g>'
)
# ---- vade: saat + para
ICONS["vade"] = head(
    f'<circle cx="32" cy="30" r="15" fill="none" stroke="{ACC}" stroke-width="3.8"/>'
    f'<path d="M32 21v10l7 4" fill="none" stroke="{W}" stroke-width="3.6" stroke-linecap="round"/>'
    f'<rect x="14" y="46" width="20" height="8" rx="3" fill="{ACC2}"/>'
)
# ---- karakter: Aa
ICONS["karakter"] = head(
    f'<text x="20" y="42" font-family="Georgia,serif" font-size="30" font-weight="700" fill="{ACC}" text-anchor="middle">A</text>'
    f'<text x="44" y="42" font-family="Georgia,serif" font-size="26" font-weight="700" fill="{W}" text-anchor="middle">a</text>'
)
# ---- lorem: metin satırları
ICONS["lorem"] = head(
    f'<g fill="{W}" opacity=".94"><rect x="14" y="16" width="36" height="4" rx="2"/></g>'
    f'<g fill="{ACC}"><rect x="14" y="26" width="30" height="4" rx="2"/><rect x="14" y="36" width="36" height="4" rx="2"/></g>'
    f'<g fill="{W}" opacity=".55"><rect x="14" y="46" width="22" height="4" rx="2"/></g>'
)
# ---- ceviri: iki yönlü oklar + harf
ICONS["ceviri"] = head(
    f'<path d="M12 22h30M32 14l10 8-10 8" fill="none" stroke="{ACC}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>'
    f'<path d="M52 42H22M32 34l-10 8 10 8" fill="none" stroke="{W}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>'
)

def write_svgs():
    n = 0
    for app, svg in ICONS.items():
        d = os.path.join(APP, app)
        if not os.path.isdir(d):
            print("atlandı (yok):", app)
            continue
        with open(os.path.join(d, "icon.svg"), "w", encoding="utf-8") as f:
            f.write(svg)
        n += 1
    print(f"{n} SVG yazıldı")

if __name__ == "__main__":
    write_svgs()
