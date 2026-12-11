# -*- coding: utf-8 -*-
"""TÜM araçlar için tema renkli (kırmızı/turuncu) özgün SVG simgeler üretir.
Çıktı: site-yeni/apps/<id>/icon.svg  (+ favicon.svg)
Sonra png.cjs ile PNG seti çizilir.
"""
import os, math

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "apps"))

# --- Tema renkleri (design.css ile aynı: --brand-h 4 / 24) ---
BG1 = "#1b0d10"      # koyu kırmızı-siyah zemin
BG2 = "#2a1013"
BRAND = "#e0402e"    # kırmızı
BRAND_D = "#a82a1c"
WARM = "#f2812f"     # turuncu vurgu
W = "#ffffff"
MUTED = "#ffd9cf"

def svg(inner, extra_defs=""):
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
        '<defs>'
        f'<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">'
        f'<stop offset="0%" stop-color="{BG1}"/><stop offset="100%" stop-color="{BG2}"/>'
        '</linearGradient>'
        f'<linearGradient id="br" x1="0" y1="0" x2="1" y2="1">'
        f'<stop offset="0%" stop-color="{WARM}"/><stop offset="100%" stop-color="{BRAND}"/>'
        '</linearGradient>'
        f'{extra_defs}'
        '</defs>'
        '<rect width="64" height="64" rx="15" fill="url(#bg)"/>'
        '<rect x=".6" y=".6" width="62.8" height="62.8" rx="14.4" fill="none" stroke="#ffffff" stroke-opacity=".07"/>'
        + inner + '</svg>'
    )

ICONS = {}

# ---------- İLK 9 (harf yerine çizim) ----------

# PDF: belge + katlanmış köşe + iç çizgiler
ICONS["pdf"] = svg(
    f'<path d="M19 12h17l11 11v27a4 4 0 0 1-4 4H19a4 4 0 0 1-4-4V16a4 4 0 0 1 4-4z" fill="url(#br)"/>'
    f'<path d="M36 12l11 11H36z" fill="{WARM}" opacity=".85"/>'
    f'<g fill="{BG1}" opacity=".82"><rect x="22" y="30" width="18" height="3" rx="1.5"/>'
    f'<rect x="22" y="37" width="18" height="3" rx="1.5"/><rect x="22" y="44" width="11" height="3" rx="1.5"/></g>'
)

# Görsel dönüştürücü: çerçeve + güneş + tepe
ICONS["gorsel"] = svg(
    f'<rect x="11" y="15" width="42" height="34" rx="6" fill="url(#br)"/>'
    f'<circle cx="23" cy="26" r="4" fill="{W}"/>'
    f'<path d="M14 45l11-13 8 9 6-6 9 10z" fill="{BG1}" opacity=".8"/>'
    f'<path d="M45 21l3.6 3.6-3.6 3.6-3.6-3.6z" fill="{W}" opacity=".9"/>'
)

# Kasa: asma kilit + anahtar deliği
ICONS["kasa"] = svg(
    f'<path d="M22 29v-6a10 10 0 0 1 20 0v6" fill="none" stroke="url(#br)" stroke-width="5" stroke-linecap="round"/>'
    f'<rect x="15" y="29" width="34" height="24" rx="6" fill="url(#br)"/>'
    f'<circle cx="32" cy="39" r="4" fill="{BG1}"/><rect x="30.5" y="41" width="3" height="7" rx="1.5" fill="{BG1}"/>'
)

# Parola: anahtar
ICONS["parola"] = svg(
    f'<circle cx="24" cy="26" r="9" fill="none" stroke="url(#br)" stroke-width="5"/>'
    f'<path d="M30 32l14 14M39 41l4-4M44 46l4-4" fill="none" stroke="url(#br)" stroke-width="5" stroke-linecap="round"/>'
    f'<circle cx="24" cy="26" r="2.4" fill="{WARM}"/>'
)

# QR: üç köşe karesi + veri noktaları
ICONS["qr"] = svg(
    f'<g fill="url(#br)"><rect x="11" y="11" width="17" height="17" rx="3"/>'
    f'<rect x="36" y="11" width="17" height="17" rx="3"/><rect x="11" y="36" width="17" height="17" rx="3"/></g>'
    f'<g fill="{BG1}"><rect x="16" y="16" width="7" height="7" rx="1"/><rect x="41" y="16" width="7" height="7" rx="1"/>'
    f'<rect x="16" y="41" width="7" height="7" rx="1"/></g>'
    f'<g fill="{WARM}"><rect x="33" y="33" width="5" height="5" rx="1"/><rect x="42" y="33" width="5" height="5" rx="1"/>'
    f'<rect x="37" y="39" width="5" height="5" rx="1"/><rect x="33" y="46" width="5" height="5" rx="1"/>'
    f'<rect x="45" y="45" width="5" height="5" rx="1"/></g>'
)

# Renk: palet + damla
ICONS["renk"] = svg(
    f'<path d="M32 10c8 9 13 14 13 21a13 13 0 0 1-26 0c0-7 5-12 13-21z" fill="url(#br)"/>'
    f'<circle cx="32" cy="33" r="5" fill="{W}" opacity=".85"/>'
    f'<circle cx="18" cy="49" r="3.4" fill="{WARM}" opacity=".8"/><circle cx="46" cy="49" r="3.4" fill="{BRAND}" opacity=".8"/>'
)

# Metin: Aa + imleç
ICONS["metin"] = svg(
    f'<path d="M12 46L23 18h5l11 28h-6l-2.4-7H20.4L18 46z" fill="url(#br)"/>'
    f'<path d="M22 34h7l-3.5-10z" fill="{BG1}"/>'
    f'<path d="M43 24c4 0 7 3 7 7v15h-5v-3c-1.6 2.4-4 3.4-6.6 3.4-3.6 0-6-2-6-5.2 0-3.6 3-5.6 7.6-5.6H45c0-1.6-1-2.6-2.6-2.6-1.4 0-2.4.6-3 1.8l-4-2C36.6 26 39 24 43 24zm2 11.6h-2.6c-1.8 0-2.8.6-2.8 1.8 0 1 .8 1.6 2 1.6 1.8 0 3.4-1.2 3.4-3z" fill="{WARM}"/>'
)

# Birim: çift yönlü oklar
ICONS["birim"] = svg(
    f'<path d="M13 24h30l-5-5 4-4 12 12-12 12-4-4 5-5H13z" fill="url(#br)"/>'
    f'<path d="M51 40H21l5 5-4 4-12-12 12-12 4 4-5 5h30z" fill="{WARM}" opacity=".85"/>'
)

# Zaman: saat + tik
ICONS["zaman"] = svg(
    f'<circle cx="32" cy="33" r="19" fill="none" stroke="url(#br)" stroke-width="5"/>'
    f'<path d="M32 21v12l9 6" fill="none" stroke="{W}" stroke-width="4" stroke-linecap="round"/>'
    f'<path d="M20 12h24" stroke="{WARM}" stroke-width="4" stroke-linecap="round"/>'
    f'<circle cx="32" cy="33" r="3" fill="{WARM}"/>'
)

# ---------- DİĞER 22 (eski simgelerin tema renkli yeniden çizimi) ----------

ICONS["imza"] = svg(
    f'<path d="M11 45c6-2 8-10 12-10s4 10 8 10 6-10 10-10 5 6 11 6" fill="none" stroke="url(#br)" stroke-width="3.6" stroke-linecap="round"/>'
    f'<path d="M40 13l9 9-19 19-10 2 2-10z" fill="{W}" opacity=".92"/>'
)

ICONS["ocr"] = svg(
    f'<path d="M14 22V16h8M50 22v-6h-8M14 42v6h8M50 42v6h-8" fill="none" stroke="url(#br)" stroke-width="3.6" stroke-linecap="round"/>'
    f'<g fill="{W}" opacity=".92"><rect x="22" y="24" width="20" height="3" rx="1.5"/><rect x="22" y="31" width="14" height="3" rx="1.5"/>'
    f'<rect x="22" y="38" width="18" height="3" rx="1.5"/></g>'
)

ICONS["zip"] = svg(
    f'<rect x="18" y="9" width="28" height="46" rx="6" fill="url(#br)"/>'
    f'<g fill="{BG1}" opacity=".9"><rect x="29.5" y="19" width="5" height="4" rx="1"/><rect x="29.5" y="25" width="5" height="4" rx="1"/>'
    f'<rect x="29.5" y="31" width="5" height="4" rx="1"/><rect x="29.5" y="37" width="5" height="4" rx="1"/></g>'
    f'<rect x="26" y="44" width="12" height="8" rx="2.5" fill="{W}"/>'
)

ICONS["sozlesme"] = svg(
    f'<path d="M18 9h20l10 10v36a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V13a4 4 0 0 1 4-4z" fill="url(#br)"/>'
    f'<path d="M38 9l10 10H38z" fill="{WARM}" opacity=".8"/>'
    f'<g fill="{W}" opacity=".92"><rect x="21" y="27" width="22" height="3" rx="1.5"/><rect x="21" y="34" width="16" height="3" rx="1.5"/></g>'
    f'<path d="M22 47c3-1 4-5 6-5s2 5 4 5 3-5 5-5 2 3 5 3" fill="none" stroke="{W}" stroke-width="2.4" stroke-linecap="round"/>'
)

ICONS["2fa"] = svg(
    f'<rect x="14" y="8" width="36" height="48" rx="7" fill="url(#br)"/>'
    f'<g fill="{BG1}"><rect x="21" y="16" width="6" height="6" rx="1"/><rect x="37" y="16" width="6" height="6" rx="1"/>'
    f'<rect x="21" y="26" width="6" height="6" rx="1"/><rect x="37" y="26" width="6" height="6" rx="1"/>'
    f'<rect x="29" y="21" width="6" height="6" rx="1"/><rect x="29" y="31" width="6" height="6" rx="1"/></g>'
    f'<path d="M24 43l6 6 11-11" fill="none" stroke="{W}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
)

ICONS["guvenlik"] = svg(
    f'<path d="M32 8l18 7v15c0 12-8 20-18 26-10-6-18-14-18-26V15z" fill="url(#br)"/>'
    f'<path d="M23 32l7 7 12-13" fill="none" stroke="{W}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>'
)

ICONS["hash"] = svg(
    f'<g stroke="url(#br)" stroke-width="5" stroke-linecap="round">'
    f'<path d="M25 11L20 53M44 11L39 53"/><path d="M12 24h42M10 40h42"/></g>'
    f'<circle cx="32" cy="32" r="2.4" fill="{WARM}"/>'
)

ICONS["jwt"] = svg(
    f'<rect x="9" y="22" width="18" height="20" rx="5" fill="url(#br)"/>'
    f'<rect x="30" y="26" width="12" height="12" rx="3" fill="{WARM}"/>'
    f'<rect x="45" y="22" width="10" height="20" rx="5" fill="url(#br)"/>'
    f'<g fill="{W}"><rect x="15" y="29" width="6" height="2.6" rx="1.3"/><rect x="15" y="34" width="4" height="2.6" rx="1.3"/></g>'
)

ICONS["regex"] = svg(
    f'<circle cx="22" cy="22" r="5" fill="url(#br)"/><circle cx="43" cy="22" r="5" fill="url(#br)"/>'
    f'<circle cx="32" cy="41" r="5" fill="{WARM}"/>'
    f'<g stroke="url(#br)" stroke-width="3.4" stroke-linecap="round" opacity=".85">'
    f'<path d="M22 27v9M22 36l14 3M43 27v9M43 36l-14 3"/></g>'
)

ICONS["json"] = svg(
    f'<path d="M24 12c-6 0-8 3-8 8v6c0 4-2 6-6 6 4 0 6 2 6 6v6c0 5 2 8 8 8" fill="none" stroke="url(#br)" stroke-width="4.6" stroke-linecap="round"/>'
    f'<path d="M40 12c6 0 8 3 8 8v6c0 4 2 6 6 6-4 0-6 2-6 6v6c0 5-2 8-8 8" fill="none" stroke="url(#br)" stroke-width="4.6" stroke-linecap="round"/>'
    f'<circle cx="32" cy="26" r="3" fill="{WARM}"/><circle cx="32" cy="39" r="3" fill="{WARM}"/>'
)

ICONS["base64"] = svg(
    f'<path d="M22 16l-11 16 11 16" fill="none" stroke="url(#br)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
    f'<path d="M42 16l11 16-11 16" fill="none" stroke="url(#br)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
    f'<path d="M37 22l-10 20" stroke="{WARM}" stroke-width="5" stroke-linecap="round"/>'
)

ICONS["favicon"] = svg(
    f'<rect x="12" y="12" width="40" height="40" rx="9" fill="none" stroke="url(#br)" stroke-width="4"/>'
    f'<circle cx="32" cy="28" r="6" fill="{WARM}"/>'
    f'<path d="M20 46c2-6 6-9 12-9s10 3 12 9" fill="none" stroke="{W}" stroke-width="4" stroke-linecap="round"/>'
)

ICONS["ekran"] = svg(
    f'<rect x="9" y="14" width="46" height="30" rx="5" fill="url(#br)"/>'
    f'<path d="M25 50h14" stroke="{WARM}" stroke-width="4.4" stroke-linecap="round"/>'
    f'<path d="M32 44v6" stroke="{WARM}" stroke-width="4.4" stroke-linecap="round"/>'
    f'<path d="M18 34l8-8 6 6 6-8 8 10" fill="none" stroke="{BG1}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>'
)

ICONS["arkaplan"] = svg(
    f'<rect x="9" y="12" width="46" height="40" rx="6" fill="none" stroke="url(#br)" stroke-width="3.6" stroke-dasharray="7 5"/>'
    f'<path d="M18 46l9-12 7 8 6-6 8 10z" fill="{WARM}"/>'
    f'<g fill="{MUTED}" opacity=".55"><rect x="14" y="16" width="6" height="6"/><rect x="26" y="16" width="6" height="6"/>'
    f'<rect x="38" y="16" width="6" height="6"/><rect x="14" y="28" width="6" height="6"/></g>'
)

ICONS["kucult"] = svg(
    f'<path d="M13 26V15h11M51 26V15H40M13 38v11h11M51 38v11H40" fill="none" stroke="url(#br)" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>'
    f'<path d="M27 27l-7-7M37 27l7-7M27 37l-7 7M37 37l7 7" stroke="{WARM}" stroke-width="3.6" stroke-linecap="round"/>'
)

ICONS["kredi"] = svg(
    f'<rect x="8" y="16" width="48" height="32" rx="6" fill="url(#br)"/>'
    f'<rect x="8" y="24" width="48" height="6" fill="{BG1}" opacity=".55"/>'
    f'<rect x="14" y="38" width="14" height="4" rx="2" fill="{W}"/>'
    f'<path d="M40 41l4-9 4 9" fill="none" stroke="{W}" stroke-width="2.8" stroke-linecap="round"/>'
)

ICONS["yuzde"] = svg(
    f'<circle cx="21" cy="21" r="7" fill="none" stroke="url(#br)" stroke-width="4.4"/>'
    f'<circle cx="43" cy="43" r="7" fill="none" stroke="url(#br)" stroke-width="4.4"/>'
    f'<path d="M44 16L20 48" stroke="{WARM}" stroke-width="4.6" stroke-linecap="round"/>'
)

ICONS["bmi"] = svg(
    f'<circle cx="32" cy="15" r="6" fill="url(#br)"/>'
    f'<path d="M32 22v16M32 28l-11 6M32 28l11 6M32 38l-8 14M32 38l8 14" stroke="url(#br)" stroke-width="4.6" stroke-linecap="round"/>'
    f'<circle cx="32" cy="30" r="2.6" fill="{WARM}"/>'
)

ICONS["vade"] = svg(
    f'<circle cx="32" cy="32" r="20" fill="none" stroke="url(#br)" stroke-width="4.6"/>'
    f'<path d="M32 32V18M32 32l11 7" stroke="{W}" stroke-width="4" stroke-linecap="round"/>'
    f'<circle cx="32" cy="32" r="3" fill="{WARM}"/>'
)

ICONS["karakter"] = svg(
    f'<rect x="9" y="12" width="20" height="18" rx="4" fill="url(#br)"/>'
    f'<rect x="35" y="12" width="20" height="18" rx="4" fill="{WARM}" opacity=".85"/>'
    f'<rect x="9" y="36" width="20" height="18" rx="4" fill="{WARM}" opacity=".85"/>'
    f'<rect x="35" y="36" width="20" height="18" rx="4" fill="url(#br)"/>'
    f'<g fill="{W}"><circle cx="19" cy="21" r="2"/><circle cx="45" cy="45" r="2"/>'
    f'<path d="M15 27c2-2 6-2 8 0M41 27c2-2 6-2 8 0M15 51c2-2 6-2 8 0M41 51c2-2 6-2 8 0"/></g>'
)

ICONS["lorem"] = svg(
    f'<g fill="url(#br)"><rect x="11" y="15" width="42" height="4.6" rx="2.3"/><rect x="11" y="25" width="34" height="4.6" rx="2.3"/>'
    f'<rect x="11" y="35" width="42" height="4.6" rx="2.3"/></g>'
    f'<rect x="11" y="45" width="22" height="4.6" rx="2.3" fill="{WARM}"/>'
)

ICONS["ceviri"] = svg(
    f'<path d="M12 16h20M22 12v4c0 8-5 13-10 16M15 26c2 5 6 8 11 10" fill="none" stroke="url(#br)" stroke-width="3.6" stroke-linecap="round"/>'
    f'<path d="M30 50l9-24h4l9 24h-5l-2-6h-8l-2 6z" fill="{WARM}"/>'
    f'<path d="M35 40h7l-3.5-9z" fill="{BG1}"/>'
)

def main():
    n = 0
    for name, content in ICONS.items():
        d = os.path.join(ROOT, name)
        if not os.path.isdir(d):
            print("atlandı (klasör yok):", name)
            continue
        with open(os.path.join(d, "icon.svg"), "w", encoding="utf-8") as f:
            f.write(content)
        n += 1
    print(f"{n} SVG simge yazıldı")
    return ICONS

if __name__ == "__main__":
    main()
