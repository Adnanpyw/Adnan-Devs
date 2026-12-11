# Adnan Devs — Uygulama Merkezi

Tarayıcıda çalışan, kurulum gerektirmeyen günlük araçlar.
**Tüm işlemler cihazında yapılır — dosyaların sunucuya gitmez.**

🔗 **Site:** https://adnanpyw.github.io/Adnan-Devs/

## Uygulamalar (9)

| Uygulama | Ne yapar |
|---|---|
| [Sağlam Kasa](apps/kasa/) | AES-256-GCM şifreli şifre yöneticisi |
| [PDF Araçları](apps/pdf/) | Birleştir, böl, döndür, filigran, form doldur |
| [Birim & Kur](apps/birim/) | Uzunluk, ağırlık, sıcaklık + canlı döviz kuru |
| [QR Kod Stüdyosu](apps/qr/) | Link, Wi-Fi, e-posta, telefon QR'ı |
| [Parola Üretici](apps/parola/) | Kriptografik güvenli parola + entropi |
| [Görsel Dönüştürücü](apps/gorsel/) | PNG ⇄ JPEG ⇄ WebP, toplu, boyutlandırma |
| [Metin Araçları](apps/metin/) | 16 dönüşüm: büyük/küçük harf, slug, JSON |
| [Renk & Kontrast](apps/renk/) | HEX/RGB/HSL, palet, WCAG denetimi |
| [Gün & Zaman](apps/zaman/) | Gün farkı, yaş, iş günü, geri sayım |

## Özellikler

- **Sunucusuz:** hiçbir veri dışarı çıkmaz, hesap gerekmez
- **Çevrimdışı:** her uygulama PWA olarak kurulabilir
- **Ücretsiz:** reklamla desteklenir
- **Mobil uyumlu:** telefon, tablet, masaüstü

## Kurulum

Uygulama kartındaki **İndir / Kur** düğmesi, ya da uygulama sayfasındaki
**Uygulamayı İndir** düğmesi. Tarayıcı istem vermezse:

- Android Chrome: ⋮ → Uygulamayı yükle
- iPhone Safari: Paylaş → Ana Ekrana Ekle
- Masaüstü: adres çubuğundaki ⊕ simgesi

## Geliştirme

Statik site — derleme adımı yok. `index.html` açman yeterli.
Servis çalışanı ağ-öncelikli, güncellemeler anında ulaşır.

```
site-yeni/
├── index.html          ana sayfa
├── app.js              uygulama listesi + kartlar
├── ads.js              AdSense yükleyici
├── contact.js          iletişim kutusu
├── sw.js               çevrimdışı önbellek
├── manifest.webmanifest
└── apps/               9 uygulama
```

## Lisans

© Adnan Devs — Tüm hakları saklıdır.

## İletişim

bulgueradnan@gmail.com
