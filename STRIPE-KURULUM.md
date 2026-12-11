# Stripe ile bağış — kurulum durumu

> **DURUM: TEST MODUNDA.** Siteye Stripe Buy Button gömüldü
> (`buy_btn_1UlWOo8U1X1OaWt1rbSSlxcN`, `pk_test_...`). Şu an gerçek kartla para
> **gelmez**; Stripe düğmede "Sandbox" yazar. Gerçek bağış almak için en alttaki
> "Canlıya geçiş" bölümünü uygula.

## Canlıya geçiş (gerçek para) — en kısa yol

1. Stripe Dashboard'da sağ üstteki **Test mode** anahtarını **kapat**.
2. **Payment Links → + New → "Customers choose what to pay"** ile canlı modda bağlantı oluştur
   (TRY, minimum 10).
3. Aynı sayfada **Buy button** seçeneğiyle gömme kodunu al.
4. Bana iki değeri gönder: `buy-button-id` (`buy_btn_...`) ve `publishable-key` (`pk_live_...`).
   Ben `index.html` içindeki iki değeri değiştirip yüklerim.

> Canlı anahtar çalışsın diye Stripe hesabı **aktive** olmalı
> (Dashboard → *Activate account*: kimlik + IBAN).

---

# Stripe ile bağış — 3 dakikalık kurulum (para doğrudan sana)

Site hiçbir ödeme almaz. Stripe hesabın parayı toplar, **senin banka hesabına** yatırır.
Kart bilgisi ne siteye ne bana uğrar.

## 1. Stripe'ta "Payment Link" oluştur (en önemli adım)

1. https://dashboard.stripe.com/payment-links → **+ New** (veya **+ Create payment link**)
2. **Type** bölümünde **"Customers choose what to pay"** seç → bu tam olarak "bağış" modudur.
   - Name: `Adnan Devs'e destek`
   - Currency: `TRY` (istersen `USD` de ekleyebilirsin, Stripe iki para birimini de gösterir)
   - Minimum tutar: örn. `10`
   - İstersen hazır tutarlar: 50 / 100 / 250 ₺
3. **Create link** → çıkan `https://buy.stripe.com/xxxxxxxx` bağlantısını kopyala.

> Stripe test modundaysan bağlantı `https://buy.stripe.com/test_...` olur; o linkle
> gerçek para gelmez. Sağ üstteki **Test mode** anahtarını kapat, sonra linki al.

## 2. Bağlantıyı siteye yaz

`assets/donate.js` dosyasında:

```js
var HESAP = {
  stripe: "https://buy.stripe.com/xxxxxxxx",   // ← buraya yapıştır
  paypal: "",
  iban: "",
  ibanSahibi: "",
  usdtTrc20: "",
};
```

Kaydet, GitHub'a yükle. "Stripe → Bağış yap" düğmesi o an gerçek ödeme sayfana gider.

> Alternatif: bu bağlantıyı bana mesaj olarak yaz, ben dosyaya koyup yüklerim.

## 3. Para nasıl eline geçer?

- Stripe ödemeyi anında **Stripe bakiyene** alır.
- İlk ödemede Stripe kimlik + banka hesabı doğrulaması ister (Dashboard → Settings → Business).
- Sonrası otomatik: **Settings → Payouts** → günlük/haftalık olarak IBAN'ına yatar (Türkiye'de genelde 2–7 gün içinde).
- Komisyon: kart başına yaklaşık **%2,9 + 0,25 €** (Türkiye kartlarında ~%2,9 + 0,25 TL). Apple Pay / Google Pay aynı ücret.

## 4. Makbuz

Stripe, ödeme yapan kişiye otomatik makbuz e-postası gönderir
(Dashboard → Settings → **Customer emails** → *Successful payments* açık olsun).

## Bir şey ters giderse

- Bağlantı test modundan kaldıysa ödeme alınmaz → Test mode'u kapat, linki yenile.
- "Bu hesap ödeme kabul edemiyor" diyorsa Stripe'ta işletme bilgileri eksiktir
  (Dashboard → **Activate account**).
- Stripe Türkiye'de kişi olarak kullanılabilir; düzenli gelir olursa vergi için mali müşavir.

---

## Canlıya geçiş (gerçek para)

1. Stripe Dashboard'da sağ üstteki **Test mode** anahtarını **kapat**.
2. **Payment Links → + New → Customers choose what to pay** ile **canlı** modda
   yeni bir bağlantı oluştur (para birimi TRY, minimum 10).
3. Canlı modda **Buy Button** oluştur (Payment Links → oluşturduğun link → ⋯ → *Buy button* / *Copy code*).
4. Çıkan iki değeri bana gönder:
   - `buy-button-id` (`buy_btn_...`)
   - `publishable-key` (`pk_live_...`)
   Ben `index.html` içindeki iki değeri değiştirip yüklerim.

> Not: Canlı anahtarla birlikte Stripe **hesabını aktive** etmiş olmalı
> (Dashboard → *Activate account*: kimlik + IBAN). Aktive değilse ödeme sayfası açılmaz.
