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
        'Ana parola ile cihaz içinde AES-256-GCM şifreleme yapan, güçlü parola üreten ve şifreli JSON yedekleme sunan çevrimdışı kasa.',
      tags: ['Android / Web / Masaüstü', 'AES-256-GCM', '0 TL Sunucusuz'],
      webUrl: './apps/kasa/index.html',
      playUrl: '',
      apkUrl: ''
    },
    {
      id: 'pdf-araclari',
      name: 'PDF Birleştirici & Tarayıcı',
      status: 'soon',
      statusLabel: 'Planlanan',
      shortLabel: 'PDF',
      icon: '',
      description:
        'Belgeleri cihaz içinde birleştiren, boyut küçülten ve sunucuya dosya yüklemeden çıktı veren araç.',
      tags: ['Android / Web', 'Çevrimdışı', 'Yakında'],
      webUrl: '',
      playUrl: '',
      apkUrl: ''
    },
    {
      id: 'birim-donusturucu',
      name: 'Akıllı Birim & Kur Dönüştürücü',
      status: 'soon',
      statusLabel: 'Planlanan',
      shortLabel: 'BD',
      icon: '',
      description:
        'Uzunluk, ağırlık, yakıt maliyeti ve günlük pratik hesaplamalar için hızlı araç seti.',
      tags: ['Android / Web', 'Hafif Araç', 'Yakında'],
      webUrl: '',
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
      title.textContent = app.name;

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
  renderApps();
})();
