# Ücretsiz Alan Adı — Gerçek Durum ve Seçenekler

**Kısa yanıt:** Gerçek `.com` / `.com.tr` alan adı **bedava alınamaz**.
Ama **ücretsiz alt alan adı** alınabilir ve AdSense'in istediği şartı
çoğu zaman karşılar.

---

## Neden bedava .com yok

`.com` gibi uzantılar ICANN'a bağlı kayıt kuruluşları tarafından satılır.
Yıllık kayıt ücreti ödenir (`.com` ≈ 12 USD/yıl). "Bedava alan adı" diye
reklam veren siteler ya:

- **ücretsiz alt alan adı** verir (`site.alanadi.com` gibi), ya da
- **1 yıl bedava** verip sonraki yıl ücret alır ve çoğu zaman otomatik yeniler

Bunların hiçbiri gerçek anlamda bedava değil.

---

## Gerçekten ücretsiz seçenekler

### 1. `is-a.dev` — geliştiriciler için ücretsiz alt alan adı ⭐

- Format: **`adnanpyw.is-a.dev`** gibi
- Ücret: **0 TL**, süresiz
- Kim veriyor: açık kaynak topluluk (GitHub deposu üzerinden başvuru)
- Başvuru: `github.com/is-a-dev/register` → JSON dosyası ile PR
- GitHub Pages'e bağlanabilir (CNAME)
- ✅ **AdSense için uygun:** gerçek bir alan adı gibi davranır

**Artı:** `github.io` gibi "bedava barındırma" izlenimi vermez, profesyonel görünür.
**Eksi:** senin sahip olduğun bir alan adı değil; topluluk kurallarına bağlı.

### 2. `eu.org` — 1996'dan beri ücretsiz

- Format: **`adnanpyw.eu.org`**
- Ücret: **0 TL**, süresiz
- Başvuru: `nic.eu.org` → form doldur
- ✅ AdSense için uygun (kök alan adı gibi çalışır)
- ⚠️ Onay **haftalar–aylar** sürebilir, elle incelenir

### 3. GitHub Student Pack — öğrenciysen gerçek alan adı

- Üniversite e-postan varsa başvur: `education.github.com/pack`
- İçinde **Namecheap `.me` alan adı 1 yıl bedava** gibi teklifler var
- Sonraki yıl ücretli (~10–15 USD)
- ⚠️ Öğrenci değilsen olmaz

### 4. Cloudflare Pages + ücretsiz alt alan adı

- `proje.pages.dev` — bedava ama AdSense `pages.dev`'i de alt alan adı sayar,
  `github.io` ile aynı sorunu yaşarsın. **Önerilmez.**

---

## Ücretli ama çok ucuz (kesin çözüm)

| Uzantı | Yıllık | Nereden | Not |
|---|---|---|---|
| **`.com.tr`** | **~$1.5** (≈ 60 TL) | İsimtescil, Natro, İnetmar | Türkiye'de yaşıyorsan **en ucuz ve en sağlam** |
| `.tr` | ~$2.7 (≈ 110 TL) | Aynı firmalar | Kısa ve prestijli |
| `.com` | ~$12 (≈ 500 TL) | Namecheap, Cloudflare | Uluslararası |

> `.com.tr` için TRABİS üzerinden belge istenebilir (şahıs şirketi/şahıs
> kaydı). Bireysel alımda genelde sadece kimlik yeterli.
> Kaynak: inetmar.com/domain/domain-fiyatlari, isimkayit.com

---

## AdSense açısından önemli bulgu

Google 2024'ten sonra **alt alan adlarını ayrı ayrı onaylamıyor**:
**kök alan adı onaylanınca alt alan adları otomatik kapsanıyor.**

- `adnanpyw.github.io` → kök alan adı `github.io` (GitHub'ın, senin değil) → ❌
- `adnanpyw.is-a.dev` → kök alan adı `is-a.dev` (topluluğun) → ⚠️ aynı sorun
- `adnanpyw.com.tr` → kök alan adı **senin** → ✅ kesin çalışır

Bu yüzden **ücretsiz seçenekler AdSense'te garanti değil.** Garantisi olan tek
yol kendi kök alan adın — `.com.tr` ile yılda ~60 TL.

Kaynak: github.com/google/site-kit-wp/issues/8124 (Google ekibi notu)

---

## Önerim

1. **Hemen:** `is-a.dev` başvurusu yap (bedava, 1–3 gün). AdSense kabul ederse
   iş biter.
2. **Garanti istiyorsan:** `.com.tr` al (~60 TL/yıl). 2 yıllık 120 TL — bir
   kahve fiyatına, AdSense'in istediği şartı kesin karşılar.
3. Alan adını alınca **bana söyle**, DNS + GitHub Pages + AdSense ayarlarını
   ben yaparım.

## Not: alan adı alırsan ne değişir

- Site adresi `adnanpyw.com.tr` olur (daha kısa, güvenilir)
- AdSense doğrulaması geçer
- Arama sonuçlarında daha iyi sıralanır
- Eski `github.io` adresi de çalışmaya devam eder (yönlendirme kurarım)
