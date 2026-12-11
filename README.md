# Adnan Devs — Uygulama Merkezi (0 TL Statik Yayın)

Tüm uygulamalarınızı tek yerde toplayan, sunucu maliyeti olmadan yayınlanabilen merkezi web sitesi ve PWA portalı.

## Klasör Yapısı
- `index.html`, `styles.css`, `app.js`: Ana vitrin sitesi, arama/filtreleme, AdSense reklam alanları
- `privacy.html`: AdSense ve Google Play Store için zorunlu Gizlilik Politikası sayfası
- `apps/kasa/`: Bağlı çalışan **Sağlam Kasa — Şifre Yöneticisi** uygulaması

## 0 TL İnternete Yayınlama Seçenekleri
1. **Cloudflare Pages:** `adnan-devs` klasörünü doğrudan sürükle-bırak ile yükleyerek ücretsiz `*.pages.dev` adresi alabilirsiniz.
2. **GitHub Pages:** Bu klasörü bir GitHub deposuna yükleyip **Settings → Pages** üzerinden ücretsiz yayınlayabilirsiniz.
3. **Yeni Uygulama Ekleme:** `app.js` içindeki `APPS` dizisine yeni uygulamanın adını, açıklamasını, `./apps/...` adresini, varsa Google Play veya APK linkini eklemeniz yeterlidir.
