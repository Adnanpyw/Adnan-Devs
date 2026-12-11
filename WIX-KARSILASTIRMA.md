# Wix ile Alan Adı — Olur mu?

**Kısa yanıt:** Hayır, mevcut siteyi Wix'e taşımak **doğru hamle değil**.
Üstelik para da kazandırmaz — aksine daha pahalıya gelir.

---

## 1. Wix'te alan adı bedava değil

| Durum | Ücret |
|---|---|
| Wix ücretsiz plan | Özel alan adı **yok**, sadece `hesap.wixsite.com/site` |
| Özel alan adı | **Ücretli plan şart** (Light plan ≈ $17/ay, yıllık ödemeyle) |
| Plandaki "1 yıl bedava alan adı" | Planda **yazılıdır ama** yalnızca **Wix'ten alınan yeni** alan adı için geçerli |

Kaynak: wix.com/blog/does-wix-offer-free-domains · wix.com/plans

Yani "Wix'te bedava alan adı alayım" fikri çalışmıyor:
alan adı için önce **aylık plan** ödemen gerekiyor (~$17/ay ≈ 600 TL/ay).

**Karşılaştırma:**

| Yol | Yıllık maliyet |
|---|---|
| **GitHub Pages + `.com.tr`** | **~60 TL** ← şu anki yol |
| Wix Light plan (alan adı dahil) | ~7.200 TL |
| Wix + ayrı alan adı | ~7.260 TL |

Aradaki fark **120 kat**. AdSense'ten kazanacağın ilk yıl muhtemelen
600–1.500 TL olacak — Wix masrafını **karşılamaz**.

---

## 2. Teknik olarak siteyi Wix'e taşıyamam

Bu daha önemli. Wix kapalı bir platform:

| Ne gerekiyor | Wix'te durum |
|---|---|
| Kendi HTML/CSS/JS dosyalarını yüklemek | ❌ Dosya yükleme yok |
| Sayfaya ham HTML gömmek | ⚠️ Sadece `HtmlComponent` içinde, iframe gibi, sınırlı |
| `manifest.webmanifest` (PWA kurulumu) | ❌ Desteklenmez |
| `sw.js` (service worker, çevrimdışı) | ❌ Desteklenmez |
| `ads.txt` / `robots.txt` / `sitemap.xml` | ⚠️ Kısıtlı, doğrudan erişim yok |
| `document.getElementById` gibi DOM erişimi | ❌ Yasak (`$w` API zorunlu) |
| localStorage tabanlı kasa | ⚠️ iframe içinde kısıtlı |

Kaynak: dev.wix.com/docs/.../where-do-i-put-my-code · community.wix.com/velo

**Sonuç:** 9 uygulamanın tamamı yeniden yazılmalı — kasa, PDF, dönüştürücü,
QR... hepsi Velo API'sine göre. **Aylar sürer** ve çoğu özellik (çevrimdışı
kurulum, dosya işleme) zaten desteklenmez.

---

## 3. AdSense açısından da kötü

- Wix'in kendi reklam sistemi var; AdSense ile **çakışabilir**
- Wix ücretsiz planda **Wix reklamları** gösterir — senin reklamların değil
- AdSense onayı için `ads.txt` yönetimi Wix'te zor

---

## Peki ne yapmalı?

### A) En mantıklı: alan adını Wix'ten **bağımsız** al

Wix'ten alan adı almak zorunda değilsin. İstediğin yerden al, GitHub Pages'e bağla:

1. `.com.tr` al (~60 TL/yıl): isimtescil.com, natro.com, inetmar.com
2. Bana söyle → DNS kayıtlarını + GitHub Pages ayarını + AdSense'i ben yaparım
3. Site `adnanpyw.com.tr` olur, **Wix'e hiç ihtiyaç kalmaz**

### B) Yine de Wix'te site istiyorsan

- Wix'te **vitrin/tanıtım sayfası** yap, uygulamalar GitHub'da kalsın
- Ama o zaman AdSense için yine kendi alan adın gerekir → aynı noktaya dönüyor

### C) Hiç para harcamadan dene

- `is-a.dev` ücretsiz başvurusu (1–3 gün, 0 TL) — AdSense kabul ederse biter
- Reddederse `.com.tr` ile devam

---

## Özet tablo

| Seçenek | Maliyet | Site çalışır mı | AdSense | Emeğim |
|---|---|---|---|---|
| **`.com.tr` + GitHub Pages** | 60 TL/yıl | ✅ Aynen | ✅ | 20 dakika |
| `is-a.dev` + GitHub Pages | 0 TL | ✅ Aynen | ⚠️ Belirsiz | 1–3 gün bekleme |
| **Wix'e taşıma** | 7.200 TL/yıl | ❌ Yeniden yazım | ⚠️ Riskli | Aylar |
| Wix'te vitrin + uygulamalar GitHub'da | 7.200 TL/yıl | ⚠️ Karma | ⚠️ | Haftalar |

**Önerim: A veya C.** Wix'e para vermek, aynı işi 120 kat pahalıya ve
çalışmayan bir şekilde yapmak olur.
