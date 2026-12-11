(() => {
  // Yeni bir uygulama eklemek için bu listeye bir nesne eklemeniz yeterlidir.
  const APPS = [
    {
      id: 'kasa',
      name: 'Sağlam Kasa — Şifre Yöneticisi',
      status: 'live',
      statusLabel: 'Yayında',
      shortLabel: 'SK',
      icon: './apps/kasa/icon.svg',
      description:
        'Ana parola ile cihaz içinde AES-256-GCM şifreleme yapan, güçlü parola üreten, güvenlik denetimi yapan ve şifreli JSON yedekleme sunan çevrimdışı kasa.',
      tags: ['Şifreleme', 'Parola Üretici', 'Çevrimdışı'],
      webUrl: './apps/kasa/index.html',
      playUrl: '',
      apkUrl: ''
    },
    {
      id: 'pdf-araclari',
      name: 'PDF Araçları — Birleştir & Ayır',
      status: 'live',
      statusLabel: 'Yayında',
      shortLabel: 'PDF',
      icon: './apps/pdf/icon.svg',
      description:
        'Birden fazla PDF’i tek dosyada birleştir, sayfa aralığı seçerek ayır, sayfaları döndür veya filigran ekle. Dosya sunucuya yüklenmez.',
      tags: ['Birleştir', 'Ayır', 'Filigran'],
      webUrl: './apps/pdf/index.html',
      playUrl: '',
      apkUrl: ''
    },
    {
      id: 'birim-donusturucu',
      name: 'Akıllı Birim & Kur Dönüştürücü',
      status: 'live',
      statusLabel: 'Yayında',
      shortLabel: 'BD',
      icon: './apps/birim/icon.svg',
      description:
        'Uzunluk, ağırlık, sıcaklık, alan, hacim, hız ve veri dönüşümü; döviz çevirici ve yol–yakıt maliyeti hesabı tek ekranda.',
      tags: ['9 Kategori', 'Döviz', 'Yakıt Maliyeti'],
      webUrl: './apps/birim/index.html',
      playUrl: '',
      apkUrl: ''
    },
    {
      id: 'qr-kod',
      name: 'QR Kod Stüdyosu',
      status: 'live',
      statusLabel: 'Yayında',
      shortLabel: 'QR',
      icon: './apps/qr/icon.svg',
      description:
        'Link, metin, Wi-Fi, e-posta ve telefon için QR kod üret; PNG indir veya yazdır. Kod cihazında oluşur, hiçbir sunucuya gitmez.',
      tags: ['Wi-Fi QR', 'PNG İndir', 'Çevrimdışı'],
      webUrl: './apps/qr/index.html',
      playUrl: '',
      apkUrl: ''
    },
    {
      id: 'parola-uretici',
      name: 'Güçlü Parola Üretici',
      status: 'live',
      statusLabel: 'Yayında',
      shortLabel: 'PÜ',
      icon: './apps/parola/icon.svg',
      description:
        'Kriptografik rastgelelikle güçlü parola ve hatırlanabilir cümle-parola üret. Entropi ölçümü, pano temizleme ve tek tıkla kopyalama.',
      tags: ['Rastgele', 'Cümle-parola', 'Entropi'],
      webUrl: './apps/parola/index.html',
      playUrl: '',
      apkUrl: ''
    },
    {
      id: 'gorsel-sikistirici',
      name: 'Görsel Dönüştürücü ve Sıkıştırıcı',
      status: 'live',
      statusLabel: 'Yayında',
      shortLabel: 'GS',
      icon: './apps/gorsel/icon.svg',
      description:
        'PNG’yi JPEG’e, JPEG’i PNG’ye, hepsini WebP’ye çevir. Birden fazla fotoğrafı tek seferde dönüştür, boyutlandır, ZIP olarak indir.',
      tags: ['PNG ⇄ JPEG', 'Toplu Dönüştürme', 'WebP'],
      webUrl: './apps/gorsel/index.html',
      playUrl: '',
      apkUrl: ''
    },
    {
      id: 'metin-araclari',
      name: 'Metin Araçları',
      status: 'live',
      statusLabel: 'Yayında',
      shortLabel: 'MA',
      icon: './apps/metin/icon.svg',
      description:
        'Büyük/küçük harf, Türkçe karakter sadeleştirme, URL slug, JSON biçimlendirme, Base64 ve kelime sayacı tek ekranda.',
      tags: ['Slug', 'JSON', 'Base64'],
      webUrl: './apps/metin/index.html',
      playUrl: '',
      apkUrl: ''
    },
    {
      id: 'renk-kontrast',
      name: 'Renk & Kontrast Aracı',
      status: 'live',
      statusLabel: 'Yayında',
      shortLabel: 'RK',
      icon: './apps/renk/icon.svg',
      description:
        'Renk seç, HEX/RGB/HSL kodlarını kopyala, uyumlu palet üret ve WCAG kontrast oranını ölç. Tasarımcılar için hızlı denetim.',
      tags: ['Palet', 'WCAG', 'HEX/RGB/HSL'],
      webUrl: './apps/renk/index.html',
      playUrl: '',
      apkUrl: ''
    },
    {
      id: 'zaman-hesaplayici',
      name: 'Gün & Zaman Hesaplayıcı',
      status: 'live',
      statusLabel: 'Yayında',
      shortLabel: 'ZH',
      icon: './apps/zaman/icon.svg',
      description:
        'İki tarih arası gün farkı, yaş hesabı, resmî tatiller hariç iş günü sayısı ve canlı geri sayım. Türkiye tatilleri dahil.',
      tags: ['Gün Farkı', 'İş Günü', 'Geri Sayım'],
      webUrl: './apps/zaman/index.html',
      playUrl: '',
      apkUrl: ''
    }
  ];

  const grid = document.getElementById('appsGrid');
  const searchInput = document.getElementById('appSearch');
  const platformFilter = document.getElementById('platformFilter');
  const yearEl = document.getElementById('yearNow');

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  function renderHeroStats() {
    const box = document.getElementById('heroStats');
    if (!box) return;
    const live = APPS.filter((a) => a.status === 'live').length;
    const tags = new Set(APPS.flatMap((a) => a.tags)).size;
    box.innerHTML = `
      <span class="hero-stat"><strong>${live}</strong> yayında uygulama</span>
      <span class="hero-stat"><strong>${tags}</strong> araç &amp; özellik</span>
      <span class="hero-stat"><strong>0</strong> kayıt / e-posta gerekmez</span>`;
  }

  function renderApps() {
    if (!grid) return;
    const query = (searchInput?.value || '').trim().toLowerCase();
    const filter = platformFilter?.value || 'all';

    const items = APPS.filter((app) => {
      const matchesStatus = filter === 'all' || app.status === filter;
      const matchesQuery =
        !query ||
        app.name.toLowerCase().includes(query) ||
        app.description.toLowerCase().includes(query) ||
        app.tags.some((t) => t.toLowerCase().includes(query));
      return matchesStatus && matchesQuery;
    });

    grid.innerHTML = '';

    if (!items.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-note';
      empty.textContent = 'Aramana uyan uygulama yok. Farklı bir kelime dene.';
      grid.appendChild(empty);
      return;
    }

    items.forEach((app) => {
      const card = document.createElement('article');
      card.className = 'app-card';

      const top = document.createElement('div');
      top.className = 'app-card-top';

      const iconBox = document.createElement('div');
      iconBox.className = 'app-icon-box';
      if (app.icon) {
        const img = document.createElement('img');
        img.src = app.icon;
        img.alt = `${app.name} simgesi`;
        iconBox.appendChild(img);
      } else {
        iconBox.textContent = app.shortLabel;
      }

      const pill = document.createElement('span');
      pill.className = `status-pill ${app.status === 'live' ? 'status-live' : 'status-soon'}`;
      pill.textContent = app.statusLabel;
      top.append(iconBox, pill);

      const title = document.createElement('h3');
      if (app.webUrl) {
        const link = document.createElement('a');
        link.href = app.webUrl;
        link.textContent = app.name;
        title.appendChild(link);
      } else {
        title.textContent = app.name;
      }

      const desc = document.createElement('p');
      desc.textContent = app.description;

      const tags = document.createElement('div');
      tags.className = 'tag-list';
      app.tags.forEach((t) => {
        const chip = document.createElement('span');
        chip.className = 'tag-chip';
        chip.textContent = t;
        tags.appendChild(chip);
      });

      const actions = document.createElement('div');
      actions.className = 'card-actions';

      if (app.webUrl) {
        const openBtn = document.createElement('a');
        openBtn.className = 'btn btn-primary';
        openBtn.href = app.webUrl;
        openBtn.textContent = "Web'de Aç / Kur";
        actions.appendChild(openBtn);
      }

      if (app.playUrl) {
        const playBtn = document.createElement('a');
        playBtn.className = 'btn btn-secondary';
        playBtn.href = app.playUrl;
        playBtn.target = '_blank';
        playBtn.rel = 'noopener noreferrer';
        playBtn.textContent = 'Google Play';
        actions.appendChild(playBtn);
      }

      if (app.apkUrl) {
        const apkBtn = document.createElement('a');
        apkBtn.className = 'btn btn-secondary';
        apkBtn.href = app.apkUrl;
        apkBtn.download = '';
        apkBtn.textContent = 'APK İndir';
        actions.appendChild(apkBtn);
      }

      if (!app.webUrl && !app.playUrl && !app.apkUrl) {
        const soonBtn = document.createElement('span');
        soonBtn.className = 'btn btn-disabled';
        soonBtn.textContent = 'Geliştirme Sırasında';
        actions.appendChild(soonBtn);
      }

      card.append(top, title, desc, tags, actions);
      grid.appendChild(card);
    });
  }

  searchInput?.addEventListener('input', renderApps);
  platformFilter?.addEventListener('change', renderApps);
  renderHeroStats();
  renderApps();
})();
