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
