(() => {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Sabitler                                                            */
  /* ------------------------------------------------------------------ */
  const STORAGE_KEY = 'kasa_encrypted_vault_v1'; // eski sürümle aynı anahtar (veri kaybı olmasın)
  const PREFS_KEY = 'kasa_prefs_v1';
  const SETTINGS_KEY = 'kasa_settings_v1';
  const PBKDF2_ITERATIONS = 310000; // OWASP 2023+ önerisi (SHA-256)
  const MIN_ITERATIONS = 100000;
  const VAULT_VERSION = 2;
  const CATEGORIES = ['Sosyal', 'Banka', 'İş', 'Diğer'];

  const DEFAULT_SETTINGS = {
    autoLockMinutes: 5,
    lockOnHide: 1,
    clipClearSeconds: 30,
    defaultLength: 16
  };

  /* ------------------------------------------------------------------ */
  /* Durum                                                               */
  /* ------------------------------------------------------------------ */
  let activeKey = null;
  let activeSalt = null;
  let vaultEntries = [];
  let deferredInstallPrompt = null;
  let autoLockTimer = null;
  let clipClearTimer = null;
  let settings = { ...DEFAULT_SETTINGS };

  const $ = (id) => document.getElementById(id);

  /* ------------------------------------------------------------------ */
  /* Yardımcılar                                                         */
  /* ------------------------------------------------------------------ */
  function showToast(message) {
    const toast = $('toast');
    toast.textContent = message;
    toast.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.add('hidden'), 2800);
  }

  function toBase64(bytes) {
    let binary = '';
    const arr = new Uint8Array(bytes);
    for (let i = 0; i < arr.length; i += 1) binary += String.fromCharCode(arr[i]);
    return btoa(binary);
  }

  function fromBase64(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  function assertCryptoAvailable() {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error('Tarayıcı şifreleme API’si yalnızca https veya localhost üzerinde çalışır.');
    }
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function uid() {
    if (window.crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    const b = crypto.getRandomValues(new Uint8Array(16));
    return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  }

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? { ...fallback, ...JSON.parse(raw) } : { ...fallback };
    } catch {
      return { ...fallback };
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      showToast('Ayarlar kaydedilemedi (depolama dolu olabilir).');
      return false;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Kripto                                                              */
  /* ------------------------------------------------------------------ */
  async function deriveAesKey(password, saltBytes, iterations) {
    assertCryptoAvailable();
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      'raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']
    );
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: saltBytes, iterations, hash: 'SHA-256' },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function encryptVault(key, saltBytes, iterations, dataObj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encoded = new TextEncoder().encode(JSON.stringify(dataObj));
    const cipherBuffer = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
    return {
      app: 'saglam-kasa',
      version: VAULT_VERSION,
      kdf: 'PBKDF2-SHA256',
      iterations,
      salt: toBase64(saltBytes),
      iv: toBase64(iv),
      ciphertext: toBase64(cipherBuffer)
    };
  }

  async function decryptVault(payload, password) {
    if (!payload || !payload.salt || !payload.iv || !payload.ciphertext) {
      throw new Error('Geçerli bir Sağlam Kasa verisi değil.');
    }
    const iterations = Number(payload.iterations) || 200000;
    if (iterations < MIN_ITERATIONS) {
      throw new Error('Şifreleme turu sayısı güvenli sınırın altında; dosya reddedildi.');
    }
    const saltBytes = fromBase64(payload.salt);
    const ivBytes = fromBase64(payload.iv);
    const cipherBytes = fromBase64(payload.ciphertext);
    const key = await deriveAesKey(password, saltBytes, iterations);
    const plainBuffer = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ivBytes }, key, cipherBytes);
    const parsed = JSON.parse(new TextDecoder().decode(plainBuffer));
    const entries = Array.isArray(parsed.entries) ? parsed.entries.filter(normalizeEntry) : [];
    return { key, saltBytes, iterations, entries };
  }

  function normalizeEntry(item) {
    if (!item || typeof item !== 'object' || !item.title) return false;
    item.id = item.id || uid();
    item.category = CATEGORIES.includes(item.category) ? item.category : 'Diğer';
    item.username = item.username || '';
    item.password = item.password || '';
    item.note = item.note || '';
    return true;
  }

  function vaultPayload() {
    return {
      entries: vaultEntries,
      updatedAt: new Date().toISOString()
    };
  }

  async function persistVault() {
    if (!activeKey) return;
    const encrypted = await encryptVault(activeKey, activeSalt, PBKDF2_ITERATIONS, vaultPayload());
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(encrypted));
    } catch {
      throw new Error('Kasa diske yazılamadı. Yedek indirip tarayıcı depolamasını temizle.');
    }
    localStorage.setItem(PREFS_KEY, JSON.stringify({
      lastSavedAt: new Date().toISOString(),
      count: vaultEntries.length
    }));
  }

  function hasExistingVault() {
    return Boolean(localStorage.getItem(STORAGE_KEY));
  }

  /* ------------------------------------------------------------------ */
  /* Parola üretimi ve gücü                                              */
  /* ------------------------------------------------------------------ */
  function randInt(max) {
    // Modulo yanlılığı olmadan 0..max-1 aralığında tam sayı
    const limit = Math.floor(0x100000000 / max) * max;
    const buf = new Uint32Array(1);
    let v;
    do {
      crypto.getRandomValues(buf);
      v = buf[0];
    } while (v >= limit);
    return v % max;
  }

  function generatePassword(opts) {
    const o = opts || {};
    const length = Math.max(4, Math.min(64, Number(o.length) || Number($('genLength').value) || 16));
    const noAmbiguous = o.noAmbiguous !== undefined
      ? o.noAmbiguous
      : $('optNoAmbiguous').checked;

    let upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let lower = 'abcdefghijklmnopqrstuvwxyz';
    let digits = '0123456789';
    let symbols = '!@#$%^&*_-+=?';
    if (noAmbiguous) {
      upper = upper.replace(/[IO]/g, '');
      lower = lower.replace(/l/g, '');
      digits = digits.replace(/[01]/g, '');
      symbols = symbols.replace(/[|`'"]/g, '');
    }

    const pools = [];
    if (o.upper ?? $('optUpper').checked) pools.push(upper);
    if (o.lower ?? $('optLower').checked) pools.push(lower);
    if (o.digits ?? $('optDigits').checked) pools.push(digits);
    if (o.symbols ?? $('optSymbols').checked) pools.push(symbols);
    if (pools.length === 0) pools.push(lower, digits);

    const all = pools.join('');
    const chars = [];
    for (let i = 0; i < pools.length && i < length; i += 1) {
      chars.push(pools[i][randInt(pools[i].length)]);
    }
    while (chars.length < length) chars.push(all[randInt(all.length)]);

    for (let i = chars.length - 1; i > 0; i -= 1) {
      const j = randInt(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join('');
  }

  // Kaba kuvvet tahmini: entropi (bit)
  function passwordStrength(pwd) {
    if (!pwd) return { label: 'Boş', bits: 0, tone: 'weak', pct: 0 };
    let pool = 0;
    if (/[a-z]/.test(pwd)) pool += 26;
    if (/[A-Z]/.test(pwd)) pool += 26;
    if (/\d/.test(pwd)) pool += 10;
    if (/[^A-Za-z0-9]/.test(pwd)) pool += 33;
    pool = pool || 1;

    const uniqueRatio = new Set(pwd).size / pwd.length;
    const repeatPenalty = uniqueRatio < 0.5 ? 0.7 : 1;
    const bits = Math.round(pwd.length * Math.log2(pool) * repeatPenalty);

    let label = 'Zayıf';
    let tone = 'weak';
    if (bits >= 100) { label = 'Çok Güçlü'; tone = 'great'; }
    else if (bits >= 75) { label = 'Güçlü'; tone = 'good'; }
    else if (bits >= 50) { label = 'Orta'; tone = 'ok'; }
    return { label, bits, tone, pct: Math.min(100, Math.round((bits / 120) * 100)) };
  }

  function crackTimeText(bits) {
    // 1e10 deneme/saniye (çevrimdışı GPU saldırısı) varsayımı
    const combos = Math.pow(2, bits);
    const seconds = combos / 2 / 1e10;
    if (seconds < 60) return 'saniyeler';
    if (seconds < 3600) return `${Math.round(seconds / 60)} dakika`;
    if (seconds < 86400) return `${Math.round(seconds / 3600)} saat`;
    if (seconds < 31557600) return `${Math.round(seconds / 86400)} gün`;
    const years = seconds / 31557600;
    if (years < 1000) return `${Math.round(years)} yıl`;
    if (years < 1e6) return `${Math.round(years / 1000)} bin yıl`;
    if (years < 1e9) return `${Math.round(years / 1e6)} milyon yıl`;
    return 'milyarlarca yıl';
  }

  function updateGeneratedPassword() {
    const pwd = generatePassword();
    $('generatedOutput').textContent = pwd;
    const s = passwordStrength(pwd);
    const badge = $('strengthBadge');
    badge.textContent = s.label;
    badge.className = `strength-badge tone-${s.tone}`;
    $('lenValue').textContent = $('genLength').value;
    return pwd;
  }

  async function copyText(text, label) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        showToast('Pano izni verilemedi.');
        return;
      }
    }
    const clearAfter = Number(settings.clipClearSeconds) || 0;
    if (clearAfter > 0) {
      clearTimeout(clipClearTimer);
      clipClearTimer = setTimeout(async () => {
        try {
          const current = await navigator.clipboard.readText();
          if (current === text) await navigator.clipboard.writeText('');
        } catch { /* okuma izni yoksa sessizce geç */ }
      }, clearAfter * 1000);
      showToast(`${label} kopyalandı. ${clearAfter} sn sonra panodan silinecek.`);
    } else {
      showToast(`${label} panoya kopyalandı.`);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Görünüm geçişleri                                                   */
  /* ------------------------------------------------------------------ */
  function refreshAuthMode() {
    const exists = hasExistingVault();
    $('authError').classList.add('hidden');
    $('wipeVaultBtn').classList.toggle('hidden', !exists);
    if (exists) {
      $('authTitle').textContent = 'Şifre Kasasını Aç';
      $('authSubtitle').textContent = 'Kayıtlı yerel kasanı açmak için ana parolanı gir.';
      $('confirmField').classList.add('hidden');
      $('masterPasswordConfirm').required = false;
      $('masterPassword').autocomplete = 'current-password';
      $('authSubmitBtn').textContent = 'Kilidi Aç';
    } else {
      $('authTitle').textContent = 'Yeni Şifre Kasası Oluştur';
      $('authSubtitle').textContent = 'Ana parolanı unutma; sunucu olmadığı için sıfırlanamaz.';
      $('confirmField').classList.remove('hidden');
      $('masterPasswordConfirm').required = true;
      $('masterPassword').autocomplete = 'new-password';
      $('authSubmitBtn').textContent = 'Kasayı Oluştur ve Aç';
    }
  }

  function enterVaultView() {
    $('authSection').classList.add('hidden');
    $('vaultSection').classList.remove('hidden');
    $('lockBtn').classList.remove('hidden');
    $('masterPassword').value = '';
    $('masterPasswordConfirm').value = '';
    $('entryFormPanel').classList.add('hidden');
    $('generatorPanel').classList.add('hidden');
    $('healthPanel').classList.add('hidden');
    $('settingsPanel').classList.add('hidden');
    $('genLength').value = String(settings.defaultLength || 16);
    renderEntries();
    updateGeneratedPassword();
    resetAutoLock();
  }

  function lockVault(silent) {
    activeKey = null;
    activeSalt = null;
    vaultEntries = [];
    clearTimeout(autoLockTimer);
    $('vaultSection').classList.add('hidden');
    $('lockBtn').classList.add('hidden');
    $('entryForm').reset();
    $('entryPassHint').textContent = '';
    $('authSection').classList.remove('hidden');
    $('authError').classList.add('hidden');
    refreshAuthMode();
    if (!silent) showToast('Kasa kilitlendi.');
  }

  /* ------------------------------------------------------------------ */
  /* Otomatik kilit                                                      */
  /* ------------------------------------------------------------------ */
  function resetAutoLock() {
    clearTimeout(autoLockTimer);
    const minutes = Number(settings.autoLockMinutes) || 0;
    if (!activeKey || minutes <= 0) return;
    autoLockTimer = setTimeout(() => {
      if (activeKey) {
        lockVault(true);
        showToast('Hareketsizlik nedeniyle kasa kilitlendi.');
      }
    }, minutes * 60000);
  }

  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach((evt) => {
    document.addEventListener(evt, () => { if (activeKey) resetAutoLock(); }, { passive: true });
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && activeKey && Number(settings.lockOnHide) === 1) {
      lockVault(true);
      showToast('Sekme gizlendi, kasa kilitlendi.');
    }
  });

  window.addEventListener('pagehide', () => {
    if (activeKey && Number(settings.lockOnHide) === 1) lockVault(true);
  });

  /* ------------------------------------------------------------------ */
  /* Liste çizimi                                                        */
  /* ------------------------------------------------------------------ */
  function filteredEntries() {
    const query = $('searchInput').value.trim().toLowerCase();
    const cat = $('categoryFilter').value;
    return vaultEntries.filter((item) => {
      const matchesCat = cat === 'Tümü' || item.category === cat;
      const hay = `${item.title} ${item.username} ${item.note}`.toLowerCase();
      return matchesCat && (!query || hay.includes(query));
    });
  }

  function reusedPasswordIds() {
    const map = new Map();
    vaultEntries.forEach((e) => {
      if (!e.password) return;
      map.set(e.password, (map.get(e.password) || 0) + 1);
    });
    const ids = new Set();
    vaultEntries.forEach((e) => {
      if (e.password && map.get(e.password) > 1) ids.add(e.id);
    });
    return ids;
  }

  function renderStats() {
    const total = vaultEntries.length;
    const weak = vaultEntries.filter((e) => passwordStrength(e.password).bits < 60).length;
    const reused = reusedPasswordIds().size;
    const catCount = CATEGORIES
      .map((c) => `${c}: ${vaultEntries.filter((e) => e.category === c).length}`)
      .join(' · ');
    $('statsRow').innerHTML = `
      <span class="stat-chip">Toplam: <strong>${total}</strong></span>
      <span class="stat-chip ${weak ? 'warn' : ''}">Zayıf parola: <strong>${weak}</strong></span>
      <span class="stat-chip ${reused ? 'warn' : ''}">Tekrar kullanılan: <strong>${reused}</strong></span>
      <span class="stat-chip muted-chip">${escapeHtml(catCount)}</span>`;
  }

  function renderEntries() {
    const list = filteredEntries();
    const container = $('entriesList');
    container.innerHTML = '';

    const hasAny = vaultEntries.length > 0;
    $('emptyState').classList.toggle('hidden', hasAny);
    $('noResultState').classList.toggle('hidden', !(hasAny && list.length === 0));

    const reused = reusedPasswordIds();

    list.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'card entry-card';

      const head = document.createElement('div');
      head.className = 'entry-head';
      const title = document.createElement('h4');
      title.className = 'entry-title';
      title.textContent = item.title;
      const catBadge = document.createElement('span');
      catBadge.className = 'entry-cat';
      catBadge.textContent = item.category;
      head.append(title, catBadge);

      const userMeta = document.createElement('div');
      userMeta.className = 'entry-meta';
      userMeta.textContent = `Kullanıcı: ${item.username}`;

      const secretRow = document.createElement('div');
      secretRow.className = 'secret-row';
      const secretText = document.createElement('span');
      secretText.textContent = '••••••••••••';
      let revealed = false;
      const toggleSecretBtn = document.createElement('button');
      toggleSecretBtn.className = 'btn btn-ghost';
      toggleSecretBtn.type = 'button';
      toggleSecretBtn.textContent = 'Göster';
      toggleSecretBtn.addEventListener('click', () => {
        revealed = !revealed;
        secretText.textContent = revealed ? item.password : '••••••••••••';
        toggleSecretBtn.textContent = revealed ? 'Gizle' : 'Göster';
        clearTimeout(toggleSecretBtn._hide);
        if (revealed) {
          toggleSecretBtn._hide = setTimeout(() => {
            if (revealed) {
              revealed = false;
              secretText.textContent = '••••••••••••';
              toggleSecretBtn.textContent = 'Göster';
            }
          }, 20000);
        }
      });
      secretRow.append(secretText, toggleSecretBtn);

      const flags = document.createElement('div');
      flags.className = 'entry-flags';
      const st = passwordStrength(item.password);
      if (st.bits < 60) flags.innerHTML += `<span class="flag warn">Zayıf parola (${st.bits} bit)</span>`;
      if (reused.has(item.id)) flags.innerHTML += '<span class="flag warn">Başka hesapta da kullanılıyor</span>';
      if (item.updatedAt) {
        const d = new Date(item.updatedAt);
        if (!Number.isNaN(d.getTime())) {
          const days = Math.floor((Date.now() - d.getTime()) / 86400000);
          if (days > 365) flags.innerHTML += `<span class="flag warn">${days} gündür güncellenmedi</span>`;
        }
      }

      const actions = document.createElement('div');
      actions.className = 'entry-actions';

      const copyUserBtn = document.createElement('button');
      copyUserBtn.className = 'btn btn-secondary';
      copyUserBtn.type = 'button';
      copyUserBtn.textContent = 'Kullanıcıyı Kopyala';
      copyUserBtn.addEventListener('click', () => copyText(item.username, 'Kullanıcı adı'));

      const copyPwdBtn = document.createElement('button');
      copyPwdBtn.className = 'btn btn-primary';
      copyPwdBtn.type = 'button';
      copyPwdBtn.textContent = 'Şifreyi Kopyala';
      copyPwdBtn.addEventListener('click', () => copyText(item.password, 'Şifre'));

      const editBtn = document.createElement('button');
      editBtn.className = 'btn btn-ghost';
      editBtn.type = 'button';
      editBtn.textContent = 'Düzenle';
      editBtn.addEventListener('click', () => openEditForm(item));

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn btn-danger';
      deleteBtn.type = 'button';
      deleteBtn.textContent = 'Sil';
      deleteBtn.addEventListener('click', () => deleteEntry(item));

      actions.append(copyUserBtn, copyPwdBtn, editBtn, deleteBtn);
      card.append(head, userMeta, secretRow);
      if (item.note) {
        const noteMeta = document.createElement('div');
        noteMeta.className = 'entry-meta note';
        noteMeta.textContent = item.note;
        card.append(noteMeta);
      }
      if (flags.innerHTML) card.append(flags);
      card.append(actions);
      container.append(card);
    });

    renderStats();
    if (!$('healthPanel').classList.contains('hidden')) renderHealth();
  }

  async function deleteEntry(item) {
    const ok = window.confirm(`"${item.title}" kaydı kalıcı olarak silinsin mi?`);
    if (!ok) return;
    vaultEntries = vaultEntries.filter((x) => x.id !== item.id);
    await persistVault();
    renderEntries();
    showToast('Kayıt silindi.');
  }

  /* ------------------------------------------------------------------ */
  /* Kayıt formu                                                         */
  /* ------------------------------------------------------------------ */
  function openNewForm() {
    $('entryFormTitle').textContent = 'Yeni Hesap Ekle';
    $('entryId').value = '';
    $('entryForm').reset();
    $('entryPassword').type = 'text';
    $('entryPassHint').textContent = '';
    $('entryFormPanel').classList.remove('hidden');
    $('entryTitle').focus();
  }

  function openEditForm(item) {
    $('entryFormTitle').textContent = 'Hesabı Düzenle';
    $('entryId').value = item.id;
    $('entryTitle').value = item.title;
    $('entryCategory').value = item.category;
    $('entryUsername').value = item.username;
    $('entryPassword').value = item.password;
    $('entryNote').value = item.note || '';
    $('entryPassHint').textContent = '';
    $('entryFormPanel').classList.remove('hidden');
    updateEntryPassHint();
    $('entryTitle').focus();
  }

  function updateEntryPassHint() {
    const pwd = $('entryPassword').value;
    const hint = $('entryPassHint');
    if (!pwd) { hint.textContent = ''; return; }
    const s = passwordStrength(pwd);
    hint.innerHTML = `Tahmini güç: <strong class="tone-${s.tone}">${s.label}</strong> · ~${s.bits} bit · kaba kuvvetle ~${crackTimeText(s.bits)}`;
  }

  /* ------------------------------------------------------------------ */
  /* Güvenlik denetimi                                                   */
  /* ------------------------------------------------------------------ */
  function renderHealth() {
    const reused = reusedPasswordIds();
    const weak = vaultEntries.filter((e) => passwordStrength(e.password).bits < 60);
    const old = vaultEntries.filter((e) => {
      const d = new Date(e.updatedAt || 0);
      return d.getTime() && Date.now() - d.getTime() > 365 * 86400000;
    });
    const parts = [];
    parts.push('<p class="muted">Bu denetim yalnızca cihazında, şifresi çözülmüş listede çalışır; sonuç hiçbir yere gönderilmez.</p>');
    parts.push(`<ul class="health-list">
      <li><strong>${vaultEntries.length}</strong> kayıt incelendi.</li>
      <li>Zayıf parola (60 bit altı): <strong class="${weak.length ? 'tone-weak' : 'tone-great'}">${weak.length}</strong></li>
      <li>Aynı parolayı birden fazla hesapta kullanan kayıt: <strong class="${reused.size ? 'tone-weak' : 'tone-great'}">${reused.size}</strong></li>
      <li>1 yıldan uzun süredir güncellenmeyen kayıt: <strong class="${old.length ? 'tone-ok' : 'tone-great'}">${old.length}</strong></li>
    </ul>`);

    if (weak.length || reused.size) {
      parts.push('<h4>Öncelikli öneriler</h4><ul class="health-list">');
      const seen = new Set();
      weak.forEach((e) => {
        if (seen.has(e.id)) return;
        seen.add(e.id);
        parts.push(`<li>“${escapeHtml(e.title)}” için daha uzun bir parola üret (en az 16 karakter).</li>`);
      });
      const reusedTitles = vaultEntries.filter((e) => reused.has(e.id)).map((e) => escapeHtml(e.title));
      if (reusedTitles.length) {
        parts.push(`<li>Bu hesaplar aynı parolayı paylaşıyor: ${reusedTitles.join(', ')}. Her biri için ayrı parola üret.</li>`);
      }
      parts.push('</ul>');
    } else if (vaultEntries.length) {
      parts.push('<p class="tone-great">Harika: zayıf veya tekrar kullanılan parola bulunmadı.</p>');
    }
    $('healthBody').innerHTML = parts.join('');
  }

  /* ------------------------------------------------------------------ */
  /* Ayarlar                                                             */
  /* ------------------------------------------------------------------ */
  function loadSettings() {
    settings = loadJson(SETTINGS_KEY, DEFAULT_SETTINGS);
    $('autoLockSelect').value = String(settings.autoLockMinutes);
    $('hideLockSelect').value = String(settings.lockOnHide);
    $('clipClearSelect').value = String(settings.clipClearSeconds);
    $('defaultLenSelect').value = String(settings.defaultLength);
  }

  function saveSettings() {
    settings = {
      autoLockMinutes: Number($('autoLockSelect').value),
      lockOnHide: Number($('hideLockSelect').value),
      clipClearSeconds: Number($('clipClearSelect').value),
      defaultLength: Number($('defaultLenSelect').value)
    };
    if (saveJson(SETTINGS_KEY, settings)) showToast('Ayarlar kaydedildi.');
    resetAutoLock();
  }

  /* ------------------------------------------------------------------ */
  /* Yedekleme                                                           */
  /* ------------------------------------------------------------------ */
  async function exportBackup() {
    try {
      await persistVault(); // en güncel hâli yaz
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const blob = new Blob([raw], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `saglam-kasa-yedek-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Şifreli yedek indirildi. Dosyayı güvenli bir yerde sakla.');
    } catch (err) {
      showToast(err.message || 'Yedek indirilemedi.');
    }
  }

  async function importBackup(file) {
    const text = await file.text();
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error('Dosya geçerli bir JSON değil.');
    }
    if (!parsed.salt || !parsed.iv || !parsed.ciphertext) {
      throw new Error('Bu dosya bir Sağlam Kasa yedeği değil.');
    }
    if (hasExistingVault()) {
      const ok = window.confirm(
        'Bu cihazda zaten bir kasa var. Yedeği yüklemek mevcut kasayı değiştirecek.\n' +
        'Önce mevcut yedeğini indirdiğinden emin misin?'
      );
      if (!ok) return;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    refreshAuthMode();
    showToast('Şifreli yedek yüklendi. Ana parolanla açabilirsin.');
  }

  /* ------------------------------------------------------------------ */
  /* Olaylar                                                             */
  /* ------------------------------------------------------------------ */
  $('authForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const errBox = $('authError');
    errBox.classList.add('hidden');
    const pwd = $('masterPassword').value;

    if (pwd.length < 6) {
      errBox.textContent = 'Ana parola en az 6 karakter olmalı.';
      errBox.classList.remove('hidden');
      return;
    }

    const btn = $('authSubmitBtn');
    btn.disabled = true;
    const oldLabel = btn.textContent;
    btn.textContent = hasExistingVault() ? 'Açılıyor…' : 'Oluşturuluyor…';

    try {
      if (hasExistingVault()) {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
        const unlocked = await decryptVault(stored, pwd);
        activeKey = unlocked.key;
        activeSalt = unlocked.saltBytes;
        vaultEntries = unlocked.entries;
        if (unlocked.iterations < PBKDF2_ITERATIONS) {
          // Eski (daha az turlu) kasayı yeni tur sayısıyla yeniden şifrele
          activeSalt = crypto.getRandomValues(new Uint8Array(16));
          activeKey = await deriveAesKey(pwd, activeSalt, PBKDF2_ITERATIONS);
          await persistVault();
          showToast('Kasa açıldı; şifreleme güçlendirildi.');
        } else {
          showToast('Kasa açıldı.');
        }
        enterVaultView();
      } else {
        if (pwd !== $('masterPasswordConfirm').value) {
          throw new Error('Girilen ana parolalar eşleşmiyor.');
        }
        const salt = crypto.getRandomValues(new Uint8Array(16));
        activeKey = await deriveAesKey(pwd, salt, PBKDF2_ITERATIONS);
        activeSalt = salt;
        vaultEntries = [];
        await persistVault();
        enterVaultView();
        showToast('Yeni şifre kasan oluşturuldu.');
      }
    } catch (err) {
      errBox.textContent = err.name === 'OperationError'
        ? 'Ana parola hatalı veya kasa verisi bozuk.'
        : (err.message || 'Kasa açılamadı.');
      errBox.classList.remove('hidden');
    } finally {
      btn.disabled = false;
      btn.textContent = oldLabel;
    }
  });

  // Caps Lock uyarısı
  ['masterPassword', 'masterPasswordConfirm', 'curPass', 'newPass', 'newPassConfirm'].forEach((id) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('keyup', (e) => {
      const on = typeof e.getModifierState === 'function' && e.getModifierState('CapsLock');
      if (id.startsWith('master')) $('capsWarn').classList.toggle('hidden', !on);
    });
  });

  // Parola göster/gizle
  document.querySelectorAll('[data-peek]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = $(btn.dataset.peek);
      input.type = input.type === 'password' ? 'text' : 'password';
      btn.setAttribute('aria-pressed', input.type === 'text');
    });
  });
  $('peekEntryPass').addEventListener('click', () => {
    const input = $('entryPassword');
    input.type = input.type === 'password' ? 'text' : 'password';
  });

  $('entryForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const id = $('entryId').value || uid();
    const record = {
      id,
      title: $('entryTitle').value.trim(),
      category: $('entryCategory').value,
      username: $('entryUsername').value.trim(),
      password: $('entryPassword').value,
      note: $('entryNote').value.trim(),
      updatedAt: new Date().toISOString()
    };
    if (!record.title || !record.username || !record.password) {
      showToast('Başlık, kullanıcı adı ve şifre zorunlu.');
      return;
    }

    const idx = vaultEntries.findIndex((x) => x.id === id);
    if (idx >= 0) vaultEntries[idx] = record;
    else vaultEntries.unshift(record);

    try {
      await persistVault();
    } catch (err) {
      showToast(err.message);
      return;
    }
    $('entryFormPanel').classList.add('hidden');
    $('entryForm').reset();
    $('entryPassHint').textContent = '';
    renderEntries();
    showToast(idx >= 0 ? 'Kayıt güncellendi.' : 'Hesap şifrelenerek kaydedildi.');
  });

  $('openAddModalBtn').addEventListener('click', openNewForm);
  $('cancelEntryBtn').addEventListener('click', () => $('entryFormPanel').classList.add('hidden'));
  $('cancelEntryBtn2').addEventListener('click', () => $('entryFormPanel').classList.add('hidden'));
  $('entryPassword').addEventListener('input', updateEntryPassHint);

  $('toggleGenBtn').addEventListener('click', () => {
    $('generatorPanel').classList.toggle('hidden');
    if (!$('generatorPanel').classList.contains('hidden')) updateGeneratedPassword();
  });
  $('regenBtn').addEventListener('click', updateGeneratedPassword);
  $('copyGenBtn').addEventListener('click', () => copyText($('generatedOutput').textContent, 'Üretilen parola'));
  $('fillGeneratedBtn').addEventListener('click', () => {
    const pwd = generatePassword({ length: Number(settings.defaultLength) || Number($('genLength').value) });
    $('entryPassword').value = pwd;
    $('entryPassword').type = 'text';
    updateEntryPassHint();
  });

  ['genLength', 'optUpper', 'optLower', 'optDigits', 'optSymbols', 'optNoAmbiguous'].forEach((id) => {
    $(id).addEventListener('input', updateGeneratedPassword);
    $(id).addEventListener('change', updateGeneratedPassword);
  });

  $('toggleHealthBtn').addEventListener('click', () => {
    $('healthPanel').classList.toggle('hidden');
    if (!$('healthPanel').classList.contains('hidden')) renderHealth();
  });
  $('closeHealthBtn').addEventListener('click', () => $('healthPanel').classList.add('hidden'));

  $('openSettingsBtn').addEventListener('click', () => {
    $('settingsPanel').classList.toggle('hidden');
    $('settingsMsg').classList.add('hidden');
  });
  $('closeSettingsBtn').addEventListener('click', () => $('settingsPanel').classList.add('hidden'));
  ['autoLockSelect', 'hideLockSelect', 'clipClearSelect', 'defaultLenSelect'].forEach((id) => {
    $(id).addEventListener('change', saveSettings);
  });

  $('changePassForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const msg = $('settingsMsg');
    msg.classList.add('hidden');
    const cur = $('curPass').value;
    const next = $('newPass').value;
    const next2 = $('newPassConfirm').value;

    try {
      if (next.length < 6) throw new Error('Yeni ana parola en az 6 karakter olmalı.');
      if (next !== next2) throw new Error('Yeni ana parolalar eşleşmiyor.');
      if (next === cur) throw new Error('Yeni ana parola eskisiyle aynı olamaz.');

      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
      await decryptVault(stored, cur); // mevcut ana parolayı doğrula

      const salt = crypto.getRandomValues(new Uint8Array(16));
      activeKey = await deriveAesKey(next, salt, PBKDF2_ITERATIONS);
      activeSalt = salt;
      await persistVault();
      $('changePassForm').reset();
      showToast('Ana parola güncellendi, kasa yeniden şifrelendi.');
    } catch (err) {
      msg.textContent = err.name === 'OperationError'
        ? 'Mevcut ana parola hatalı.'
        : (err.message || 'Ana parola değiştirilemedi.');
      msg.classList.remove('hidden');
    }
  });

  $('searchInput').addEventListener('input', renderEntries);
  $('categoryFilter').addEventListener('change', renderEntries);
  $('lockBtn').addEventListener('click', () => lockVault(false));

  $('exportBackupBtn').addEventListener('click', exportBackup);

  $('restoreBackupInput').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      await importBackup(file);
    } catch (err) {
      $('authError').textContent = err.message;
      $('authError').classList.remove('hidden');
      showToast(err.message);
    } finally {
      event.target.value = '';
    }
  });

  $('wipeVaultBtn').addEventListener('click', () => {
    const ok = window.confirm(
      'Bu cihazdaki şifreli kasa silinecek. Ana parolan olmadan geri getirilemez.\n' +
      'Şifreli yedeğin yoksa devam etme. Silinsin mi?'
    );
    if (!ok) return;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(PREFS_KEY);
    lockVault(true);
    refreshAuthMode();
    showToast('Bu cihazdaki kasa silindi.');
  });

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    $('installBtn').classList.remove('hidden');
  });

  $('installBtn').addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    $('installBtn').classList.add('hidden');
  });

  if (new URLSearchParams(window.location.search).get('platform') === 'android') {
    const webAdSlot = document.querySelector('.ad-slot');
    if (webAdSlot) webAdSlot.classList.add('hidden');
  }

  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  /* ------------------------------------------------------------------ */
  /* Başlat                                                              */
  /* ------------------------------------------------------------------ */
  loadSettings();
  refreshAuthMode();
})();
