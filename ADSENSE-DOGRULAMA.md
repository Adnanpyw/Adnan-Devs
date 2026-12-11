# AdSense: "Siteniz doğrulanamadı" — Çözüm

Bu hata **sitenin bozuk olduğu anlamına gelmez**. Kodun doğru yerde olduğu
kontrol edildi:

| Kontrol | Durum |
|---|---|
| `<meta name="google-adsense-account" content="ca-pub-3056943716356730">` | ✅ 11 sayfada, `<head>` içinde |
| `adsbygoogle.js?client=ca-pub-3056943716356730` | ✅ yükleniyor |
| `ads.txt` | ✅ `google.com, pub-3056943716356730, DIRECT, f08c47fec0942fa0` |
| `robots.txt` | ✅ `Allow: /` (Google engellenmiyor) |
| Ana sayfa / gizlilik / uygulamalar | ✅ hepsi 200 |

Sorun iki şeyden biri: **site adresi** veya **Google'ın önbelleği**.

---

## En olası sebep: site adresi yanlış kayıtlı

AdSense'e eklediğin adres neydi? Kontrol et:

```
AdSense → Siteler
```

Orada yazan adres **birebir** şunlardan biri olmalı:

| AdSense'de yazan | Durum |
|---|---|
| `adnanpyw.github.io` | ✅ doğru (tercih edilen) |
| `adnanpyw.github.io/Adnan-Devs` | ⚠️ genelde reddedilir (alt dizin) |
| `adnanpyw.github.io/Adnan-Devs/index.html` | ❌ kesin reddedilir |
| `https://` ile başlayan | ❌ yanlış, sadece alan adı yazılır |

### Düzeltme

1. AdSense → **Siteler** → yanlış siteyi **Kaldır** (⋮ menüsü)
2. **Site ekle** → `adnanpyw.github.io` yaz → Kaydet
3. Bağlama kartında **Başla** → **Meta etiket** yöntemini seç
4. **Doğrula** → **İnceleme iste**

> ⚠️ Alt dizin (`/Adnan-Devs`) kabul edilmezse **tek kalıcı çözüm kendi alan adın**:
> `adnanpyw.com` gibi bir alan adı alıp GitHub Pages'e bağlamak (~150 TL/yıl).
> Bunu istersen ben kurarım — 20 dakikalık iş.

---

## İkinci sebep: Google henüz yeni kodu görmemiş

Kodu 1 dakika önce yükledik. Google'ın tarayıcısı 24 saate kadar gecikebilir.

**Yapılacak:** 2–3 saat bekle, sonra tekrar **Doğrula**'ya bas.

Kontrol etmek için: `https://adnanpyw.github.io/Adnan-Devs/` → sayfaya sağ tık →
**Sayfa kaynağını görüntüle** → `Ctrl+F` → `google-adsense-account` ara.
Görüyorsan kod yerinde, sorun Google tarafında.

---

## Üçüncü sebep: service worker eski sürümü tutuyor

Site PWA, yani tarayıcı eski sayfayı önbellekte tutabiliyor.
Google'ın botu etkilenmez ama **senin kontrolün** yanıltıcı olabilir:

1. Siteyi aç → **F12** → **Application** → **Service Workers**
2. **Unregister** → **Ctrl+Shift+R**

---

## Başka yöntem dene

Meta etiket çalışmazsa AdSense'te diğer yöntemleri seç:

| Yöntem | Ne yapılır |
|---|---|
| **AdSense kod snippet'i** | Zaten sayfalarda var — bu yöntemi seç, "Doğrula" de |
| **ads.txt snippet'i** | Zaten var — bu yöntemi seç |
| **DNS** | Sadece kendi alan adın varsa çalışır |

**Sırayla dene:** Meta etiket → Kod snippet → ads.txt. Üçü de sitede hazır,
hangisini seçersen anında doğrulanmalı.

---

## Sık yapılan hatalar

- ❌ Site adresini `https://` ile yazmak → sadece `adnanpyw.github.io`
- ❌ Sondaki `/` işareti → yazma
- ❌ Sayfa kaynağında kodu görememek → Ctrl+F5 ile yenile
- ❌ Onay gelmeden reklam görmeyi beklemek → onay 2–4 hafta sürer
- ❌ Aynı gün 10 kez "Doğrula"ya basmak → Google geçici olarak kilitler, **1 kez bas, bekle**

---

## Kontrol listesi (sırayla)

- [ ] AdSense → Siteler'de adres `adnanpyw.github.io` mu?
- [ ] `https://adnanpyw.github.io/Adnan-Devs/` tarayıcıda açılıyor mu?
- [ ] Sayfa kaynağında `google-adsense-account` görünüyor mu?
- [ ] `https://adnanpyw.github.io/Adnan-Devs/ads.txt` açılıyor mu?
- [ ] 2–3 saat geçti mi?
- [ ] Meta etiket yöntemiyle "Doğrula" denendi mi?
