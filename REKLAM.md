# Reklamdan Para Kazanma — Adım Adım

Site hazır, reklam kodu hazır. Eksik olan tek şey: **senin AdSense hesabın**.
Google, reklamı senin adına göstermek için senin kimliğini ister.

---

## 1. AdSense hesabı aç (ücretsiz, 5 dakika)

1. **https://adsense.google.com** → **Başla / Sign up**
2. Google hesabınla giriş yap (Gmail yeterli)
3. Ülke: **Türkiye**, para birimi: **Türk Lirası (TRY)**
   - ⚠️ Para birimini sonradan değiştirmek çok zor. TRY seç.
4. Site adresi kısmına **`adnanpyw.github.io`** yaz
   - ⚠️ `github.io/Adnan-Devs` değil, sadece `adnanpyw.github.io`
   - Google alan adı ister, alt dizin kabul etmez
5. İletişim bilgilerini gir → ad, adres, telefon
6. **"Siteyi ekle"** → bitti

## 2. Yayıncı kimliğini al

AdSense panelinde:

```
Hesap → Ayarlar → Hesap bilgileri → Yayıncı kimliği
```

`ca-pub-` ile başlayan **16 haneli** numara. Örnek: `ca-pub-1234567890123456`

Bu numarayı bana söyle — `ads.js` ve `ads.txt` dosyalarına ben girerim.

## 3. Doğrulama bekle (1–3 hafta)

AdSense siteni inceleyecek. Bu sürede:

- Site yayında kalmalı, içerik değişmemeli
- `ads.txt` dosyası eklenmiş olmalı (hazır, kimlik girilince dolar)
- Gizlilik sayfası şart (hazır: `privacy.html`)

**Onay maili gelince** reklamlar otomatik görünmeye başlar — kod zaten yerleştirilmiş
durumda, hiçbir şey yapmana gerek yok.

## 4. Ödeme bilgilerini gir (para çekmek için)

AdSense panelinde:

```
Ödemeler → Ödeme ayarları → Yönetici profili ekle
```

| Alan | Ne yazacaksın |
|---|---|
| Hesap türü | **Bireysel** |
| Ad soyad | Nüfus cüzdanındaki ad (banka hesabıyla aynı olmalı) |
| Adres | Kayıtlı adresin (banka ile aynı) |
| Vergi bilgisi | T.C. kimlik numaran |

Sonra **Ödemeler → Ödeme yöntemleri → Ekle → Banka hesabı**:

- IBAN: **TR** ile başlayan 26 hane
- Hesap sahibi adı: **senin adın** (başkasının hesabı olmaz)
- Banka adı

## 5. Parayı nasıl çekersin

1. **Eşik: 100 USD** (yaklaşık 4.300 TL) — bu tutara ulaşmadan ödeme yapılmaz
2. Her ayın **21–26'sı** arası ödeme yapılır
3. Para **doğrudan banka hesabına TL** olarak yatar
4. İlk ödemede Google **PIN kodlu mektup** gönderir (adresine postayla, 4–6 hafta)
   - Mektuptaki 6 haneli kodu AdSense'e gir → adresin doğrulanır → ödeme açılır
5. Vergi: Türkiye'de bu gelir için yıllık gelir vergisi beyannamesi verilir
   (yıllık 330.000 TL'ye kadar istisna var — çoğu kişi vergi ödemez)

---

## Siteye konan reklam yerleri

| Yer | Konum |
|---|---|
| `ust` | Ana başlığın hemen altı |
| `orta` | Uygulama kartlarından sonra |
| `alt` | S.S.S. bölümünden sonra |

Reklam dolmazsa kutu otomatik gizlenir — sayfa asla boş çerçeveyle görünmez.
Ayrıca AdSense **otomatik reklamlar** açık: Google kendi de uygun gördüğü yerlere
reklam koyar (kimlik girildikten sonra).

---

## Ne kadar kazanırım?

| Aylık ziyaret | Türkiye RPM | Aylık tahmini |
|---|---|---|
| 1.000 | 15–40 TL | 15–40 TL |
| 5.000 | 20–50 TL | 100–250 TL |
| 20.000 | 25–70 TL | 500–1.400 TL |
| 100.000 | 30–90 TL | 3.000–9.000 TL |

> Bunlar Türkiye için tipik aralıklar, garanti değil. Trafik mobil ağırlıklıysa
> alt sınıra yakın olur. 100 USD eşiği ≈ 4.300 TL olduğu için ilk ödeme
> aylık ~5.000 ziyaret civarında gelmeye başlar.

---

## Alternatif: AdSense beklemeden para kazanmak

1. **Buy Me a Coffee / Ko-fi** — "Kahve ısmarla" düğmesi, komisyon %5
2. **GitHub Sponsors** — geliştirici desteği
3. **Gumroad** — "Kasa Pro" gibi tek seferlik ücretli sürüm

Hangisini istersen kurabilirim.
