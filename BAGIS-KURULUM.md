# Bağış (destek) kurulumu — para doğrudan sana gelsin

Sitede `#destek` bölümü hazır. **Para siteye uğramaz**: düğmeler senin kendi
PayPal / IBAN / kripto hesabına gider, site hiçbir ödeme almaz ve kart bilgisi görmez.

## Tek yapman gereken: 4 satır doldurmak

`assets/donate.js` dosyasını aç, en üstteki `HESAP` nesnesini doldur:

```js
var HESAP = {
  paypal: "adnanpyw",                    // paypal.me/adnanpyw  →  "adnanpyw" yaz yeter
  iban: "TR12 0006 2000 0000 0000 0000 00",
  ibanSahibi: "Adnan Yılmaz",            // dekontta görünsün diye
  usdtTrc20: "TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE",
};
```

- Boş bıraktığın yöntem çalışmaz, düğme "henüz eklenmedi" uyarısı verir.
- Doldurduğun an düğmeler gerçek hesabına bağlanır; uyarı satırı kendiliğinden kaybolur.

## Hangi yöntem ne zaman?

| Yöntem | Kim için | Komisyon | Para ne zaman eline geçer |
|---|---|---|---|
| **PayPal** (`paypal.me`) | Yurt dışı, kartla bağış | ~%3,4 + sabit ücret | Anında PayPal bakiyende; bankaya çekince 1–3 iş günü |
| **IBAN / Papara** | Türkiye içi | 0 (aynı banka) / EFT ücreti | Genelde dakikalar içinde |
| **USDT TRC20** | Yurt dışı, düşük komisyon | ~1 USDT ağ ücreti | Anında cüzdanda; borsaya gönderip TL/USD'ye çevirirsin |

**Not:** Türkiye'de kişisel bağış toplamak için ek izin gerekmez; ama düzenli ve
yüksek tutarlı gelir olursa vergi mükellefiyeti doğabilir. Ciddi tutarlar için
bir mali müşavire sor.

## Alternatifler (istersen tek tıkla eklenir)

- **Buy Me a Coffee / Ko-fi** — uluslararası, kartla, komisyon ~%5
- **Patreon** — aylık destekçi (abonelik), komisyon ~%8
- **GitHub Sponsors** — geliştirici kitlesi için, komisyon %0

Bunlardan birini seçersen `assets/donate.js` içine bir `b mcUrl` satırı ekleyip
`#destek` bölümüne aynı biçimde bir `pay-row` eklemek yeterli — istersen bunu ben yaparım.

## AdSense ile ilişkisi

Bağış bölümü reklamların altında, kendi kartında durur; AdSense politikasına aykırı
değildir (bağış istemek yasak değil, "reklama tıkla" demek yasak).
