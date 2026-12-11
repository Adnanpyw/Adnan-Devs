# Pasif Gelir — Reklamları Etkinleştirme

Site şu an **reklamsız ve temiz** çalışıyor. Sebep: Google AdSense yayıncı
kimliği olmadan reklam gösterilemez — kimlik senin AdSense hesabından gelir.
Kod tarafı tamamen hazır; yalnızca 2 satır doldurman gerekiyor.

## Adım 1 — AdSense hesabı aç (ücretsiz)

1. https://adsense.google.com → **Başla**
2. Site adresi: `adnanpyw.github.io` (alt dizin değil, alan adı)
3. Ülke, para birimi: **TRY** seç (Türk lirası ödemesi için)
4. AdSense sana bir **yayıncı kimliği** verir: `ca-pub-` ile başlayan 16 haneli sayı

> Onay genelde 1–3 hafta sürer. Site kurallara uygun: gizlilik sayfası var,
> özgün içerik (9 araç) var, telif ihlali yok. Reddedilme riski düşük.

## Adım 2 — Kimliği koda gir

`ads.js` dosyasını aç, en üstteki iki satırı doldur:

```js
var CLIENT = 'ca-pub-1234567890123456';   // ← AdSense kimliğin
var SLOTS = {
  ust:  '1234567890',   // AdSense → Reklamlar → Yeni birim → kodu al
  orta: '2345678901',
  alt:  '3456789012'
};
```

Reklam birimlerini AdSense panelinde **"Görüntülü reklam"** türünde oluştur,
her birine isim ver (Üst / Orta / Alt). Kod içindeki `data-ad-slot` numarasını kopyala.

## Adım 3 — ads.txt ekle (gelir kaybını önler)

AdSense panelinde **Sites → ads.txt** bölümünde sana şu satırı verir:

```
google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0
```

Bu satırı site kökünde `ads.txt` adlı dosyaya yaz. Yoksa bazı reklamverenler
teklif vermez ve gelirin %10–20 düşer.

## Ne kadar kazanç beklenir?

| Aylık ziyaret | Ortalama RPM (TR) | Tahmini aylık |
|---|---|---|
| 1.000 | 15–40 TL | 15–40 TL |
| 10.000 | 20–60 TL | 200–600 TL |
| 50.000 | 25–80 TL | 1.250–4.000 TL |

> Rakamlar Türkiye için tipik aralıklardır, garanti değildir. Trafiğin
> çoğu mobil olacaksa RPM daha düşük olur (10–35 TL).

## Ek pasif gelir fikirleri (reklam dışı)

- **Bağış**: sayfaya "Kahve ısmarla" bağlantısı (Buy Me a Coffee / Ko-fi)
- **Premium**: kasa için bulut yedekleme (tek seferlik ödeme)
- **Affiliate**: PDF araçları sayfasında "daha fazlası için" yazılım önerisi

## Kontrol

Kimliği girdikten sonra siteyi aç, F12 → Console'da hata olmamalı.
Reklam yuvası dolmazsa kod onu otomatik gizler — sayfa asla bozuk görünmez.
