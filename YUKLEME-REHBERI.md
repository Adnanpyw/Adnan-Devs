# Adnan Devs sitesi — v3 yükleme rehberi

Site: https://adnanpyw.github.io/Adnan-Devs/index.html
Depo: `Adnanpyw/Adnan-Devs` (dallar: `main`)

Bu klasördeki her şey deponun **köküne** yapıştırılır. Klasör yapısı depoyla birebir aynı:

```
index.html        ← ana sayfa (yenilendi)
styles.css        ← site stilleri (yenilendi)
app.js            ← uygulama kartları (3 uygulama)
sw.js             ← site service worker (çevrimdışı)
privacy.html      ← gizlilik metni (güncellendi)
apps/kasa/        ← Sağlam Kasa v2 (6 dosya)
apps/pdf/         ← PDF Araçları (YENİ: 7 dosya)
apps/birim/       ← Akıllı Dönüştürücü (YENİ: 5 dosya)
```

## Neler değişti

1. **"0 TL Sunucusuz Mimari" kaldırıldı.** Yerine "Android • Web • Masaüstü • Reklamla desteklenir" geldi; metinlerdeki "sıfır sunucu / sunucusuz" ifadeleri de temizlendi.
2. **PDF Araçları eklendi** (`apps/pdf/`): birleştir (sürükle-bırak, sıralama), ayır (aralık seçimi, ZIP çıktısı), döndür, filigran. Dosyalar sunucuya gitmez.
3. **Sağlam Kasa v2** siteye taşındı: 310.000 tur PBKDF2, ana parola değiştirme, otomatik kilit, pano temizleme, güvenlik denetimi, onaylı silme.
4. **Akıllı Dönüştürücü eklendi** (`apps/birim/`): 7 birim kategorisi + döviz (düzenlenebilir kurlar) + yakıt maliyeti.
5. **Ana sayfa yenilendi:** hero istatistikleri, üç uygulama kartı, hover animasyonları, S.S.S. bölümü, boş arama durumu, mobil iyileştirmeler.
6. **Site service worker'ı** eklendi: site çevrimdışı açılır, güncellemeler anında gelir (eski "kendini silen" SW kaldırıldı).

## Yükleme adımları

**A) GitHub web arayüzüyle (en kolay)**
1. https://github.com/Adnanpyw/Adnan-Devs → **Add file → Upload files**
2. Bu klasördeki `index.html`, `styles.css`, `app.js`, `sw.js`, `privacy.html` dosyalarını sürükle (aynı isimli dosyaların üzerine yazar).
3. Sonra `apps/pdf` ve `apps/birim` klasörlerini sürükle (klasör sürüklerken içindeki dosyalar korunur).
4. `apps/kasa` içindeki 6 dosyayı da yükle (üzerine yaz).
5. **Commit changes** → 1-2 dakika içinde https://adnanpyw.github.io/Adnan-Devs/ adresinde görünür.

**B) Komut satırıyla**
```bash
git clone https://github.com/Adnanpyw/Adnan-Devs.git
# bu klasörün içeriğini depo köküne kopyala (apps/ dahil)
cd Adnan-Devs
git add -A
git commit -m "Site v3: PDF araçları, dönüştürücü, kasa v2, tasarım yenilendi"
git push
```

## Yayına aldıktan sonra

- Tarayıcıda **Ctrl+F5** ile eski service worker önbelleğini temizle.
- GitHub Pages ayarı: Settings → Pages → Branch: `main` / root.
- Reklam alanları hâlâ yer tutucu; AdSense kodu eklenince canlı reklam görünür.

## Test durumu (bu klasörde yapıldı)

- Ana sayfa: 3 kart, arama, filtre, hero istatistikleri, "0 TL" yok ✔
- PDF: birleştirme (5 sayfa), sıralama, ayırma (2 sayfa), geçersiz aralık uyarısı, 90° döndürme, filigran ✔
- Kasa: oluşturma, kayıt ekleme, güç uyarısı, "iOS" ifadesi yok ✔
- Dönüştürücü: km→mil, °C→°F (−40 dahil), kg→lb, döviz, kur kaydı, yakıt maliyeti ✔
