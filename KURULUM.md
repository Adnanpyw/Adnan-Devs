# Adnan Devs — Kurulum ve Yayın Notları

## Reklamları (pasif gelir) etkinleştirme

1. https://adsense.google.com adresinden başvur, siteni ekle:
   `https://adnanpyw.github.io/Adnan-Devs/`
2. Onay geldikten sonra `ads.js` dosyasını aç ve şu satırı düzenle:

   ```js
   var CLIENT = 'ca-pub-XXXXXXXXXXXXXXXX'; // ← kendi yayıncı kimliğin
   ```

3. AdSense panelinden 3 reklam birimi oluştur ve `SLOTS` içindeki numaraları değiştir:

   ```js
   var SLOTS = { ust: '...', orta: '...', alt: '...' };
   ```

4. Commit'le. Reklamlar otomatik görünür; kimlik yer tutucu kaldığı sürece
   hiçbir reklam isteği atılmaz ve boş kutu görünmez.

> Not: AdSense onayı için sitenin birkaç haftalık trafiği ve gizlilik sayfası
> gerekir. Gizlilik sayfası hazır: `privacy.html`

## Uygulamaları cihaza kurma (çevrimdışı)

- Uygulama sayfasında **Uygulamayı İndir** düğmesi
- Masaüstü Chrome/Edge: adres çubuğundaki ⊕ simgesi
- Android Chrome: ⋮ → Uygulamayı yükle
- iPhone Safari: Paylaş → Ana Ekrana Ekle

## Kaynak kodu

Dağıtımdaki JS dosyaları tek satıra indirilmiştir (okunabilirlik düşük).
Yeni özellik eklerken kaynak dosyayı düzenleyip aynı şekilde sıkıştırın.
