(() => {
  const STORAGE_KEY = 'kasa_encrypted_vault_v1';
  const PBKDF2_ITERATIONS = 200000;

  let activeKey = null;
  let activeSalt = null;
  let vaultEntries = [];
  let deferredInstallPrompt = null;

  const $ = (id) => document.getElementById(id);

  const authSection = $('authSection');
  const vaultSection = $('vaultSection');
  const authTitle = $('authTitle');
  const authSubtitle = $('authSubtitle');
  const confirmField = $('confirmField');
  const masterPasswordInput = $('masterPassword');
  const masterConfirmInput = $('masterPasswordConfirm');
  const authSubmitBtn = $('authSubmitBtn');
  const authError = $('authError');
  const lockBtn = $('lockBtn');
  const installBtn = $('installBtn');

  const searchInput = $('searchInput');
  const categoryFilter = $('categoryFilter');
  const entriesList = $('entriesList');
  const emptyState = $('emptyState');

  const generatorPanel = $('generatorPanel');
  const generatedOutput = $('generatedOutput');
  const strengthBadge = $('strengthBadge');
  const genLength = $('genLength');
  const lenValue = $('lenValue');

  const entryFormPanel = $('entryFormPanel');
  const entryFormTitle = $('entryFormTitle');
  const entryForm = $('entryForm');

  function showToast(message) {
    const toast = $('toast');
    toast.textContent = message;
    toast.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.add('hidden'), 2600);
  }

  function toBase64(bytes) {
    let binary = '';
    const arr = new Uint8Array(bytes);
    for (let i = 0; i < arr.length; i += 1) {
      binary += String.fromCharCode(arr[i]);
    }
    return btoa(binary);
  }

  function fromBase64(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  function assertCryptoAvailable() {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error(
        'Tarayıcı şifreleme APIsi yalnızca https veya localhost üzerinde çalışır.'
      );
    }
  }

  async function deriveAesKey(password, saltBytes) {
    assertCryptoAvailable();
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      enc.encode(password),
      'PBKDF2',
      false,
      ['deriveKey']
    );
    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: saltBytes,
        iterations: PBKDF2_ITERATIONS,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function encryptVault(key, saltBytes, dataObj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encoded = new TextEncoder().encode(JSON.stringify(dataObj));
    const cipherBuffer = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      encoded
    );
    return {
      version: 1,
      iterations: PBKDF2_ITERATIONS,
      salt: toBase64(saltBytes),
      iv: toBase64(iv),
      ciphertext: toBase64(cipherBuffer)
    };
  }

  async function decryptVault(payload, password) {
    const saltBytes = fromBase64(payload.salt);
    const ivBytes = fromBase64(payload.iv);
    const cipherBytes = fromBase64(payload.ciphertext);
    const key = await deriveAesKey(password, saltBytes);
    const plainBuffer = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: ivBytes },
      key,
      cipherBytes
    );
    const parsed = JSON.parse(new TextDecoder().decode(plainBuffer));
    return { key, saltBytes, entries: Array.isArray(parsed.entries) ? parsed.entries : [] };
  }

  async function persistVault() {
    const encrypted = await encryptVault(activeKey, activeSalt, {
      entries: vaultEntries,
      updatedAt: new Date().toISOString()
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(encrypted));
  }

  function hasExistingVault() {
    return Boolean(localStorage.getItem(STORAGE_KEY));
  }

  function refreshAuthMode() {
    const exists = hasExistingVault();
    authError.classList.add('hidden');
    if (exists) {
      authTitle.textContent = 'Şifre Kasasını Aç';
      authSubtitle.textContent = 'Kayıtlı yerel kasanı açmak için ana parolanı gir.';
      confirmField.classList.add('hidden');
      masterConfirmInput.required = false;
      authSubmitBtn.textContent = 'Kilidi Aç';
    } else {
      authTitle.textContent = 'Yeni Şifre Kasası Oluştur';
      authSubtitle.textContent = 'Ana parolanı unutma; sunucu olmadığı için sıfırlanamaz.';
      confirmField.classList.remove('hidden');
      masterConfirmInput.required = true;
      authSubmitBtn.textContent = 'Kasayı Oluştur ve Aç';
    }
  }

  function enterVaultView() {
    authSection.classList.add('hidden');
    vaultSection.classList.remove('hidden');
    lockBtn.classList.remove('hidden');
    masterPasswordInput.value = '';
    masterConfirmInput.value = '';
    renderEntries();
    updateGeneratedPassword();
  }

  function lockVault() {
    activeKey = null;
    activeSalt = null;
    vaultEntries = [];
    vaultSection.classList.add('hidden');
    lockBtn.classList.add('hidden');
    entryFormPanel.classList.add('hidden');
    generatorPanel.classList.add('hidden');
    authSection.classList.remove('hidden');
    refreshAuthMode();
    showToast('Kasa kilitlendi.');
  }

  function generatePassword() {
    const length = Number(genLength.value);
    const pools = [];
    if ($('optUpper').checked) pools.push('ABCDEFGHJKLMNPQRSTUVWXYZ');
    if ($('optLower').checked) pools.push('abcdefghijkmnopqrstuvwxyz');
    if ($('optDigits').checked) pools.push('23456789');
    if ($('optSymbols').checked) pools.push('!@#$%^&*_-+=?');

    const safePools = pools.length > 0 ? pools : ['abcdefghijkmnopqrstuvwxyz23456789'];
    const allChars = safePools.join('');
    const randomValues = new Uint32Array(length);
    crypto.getRandomValues(randomValues);

    const chars = [];
    for (let i = 0; i < safePools.length && i < length; i += 1) {
      const pool = safePools[i];
      chars.push(pool[randomValues[i] % pool.length]);
    }
    for (let i = chars.length; i < length; i += 1) {
      chars.push(allChars[randomValues[i] % allChars.length]);
    }

    // Fisher-Yates karıştırma
    const shuffleRand = new Uint32Array(chars.length);
    crypto.getRandomValues(shuffleRand);
    for (let i = chars.length - 1; i > 0; i -= 1) {
      const j = shuffleRand[i] % (i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join('');
  }

  function evaluateStrength(pwd) {
    let score = 0;
    if (pwd.length >= 12) score += 1;
    if (pwd.length >= 16) score += 1;
    if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
    if (/\d/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
    if (score >= 4) return 'Çok Güçlü';
    if (score >= 3) return 'Güçlü';
    return 'Orta';
  }

  function updateGeneratedPassword() {
    const pwd = generatePassword();
    generatedOutput.textContent = pwd;
    strengthBadge.textContent = evaluateStrength(pwd);
    lenValue.textContent = genLength.value;
    return pwd;
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} panoya kopyalandı.`);
    } catch {
      showToast('Pano izni verilemedi.');
    }
  }

  function renderEntries() {
    const query = searchInput.value.trim().toLowerCase();
    const cat = categoryFilter.value;
    const filtered = vaultEntries.filter((item) => {
      const matchesCat = cat === 'Tümü' || item.category === cat;
      const matchesText =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.username.toLowerCase().includes(query) ||
        (item.note || '').toLowerCase().includes(query);
      return matchesCat && matchesText;
    });

    entriesList.innerHTML = '';
    emptyState.classList.toggle('hidden', filtered.length > 0);

    filtered.forEach((item) => {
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
      });
      secretRow.append(secretText, toggleSecretBtn);

      const noteMeta = document.createElement('div');
      noteMeta.className = 'entry-meta';
      if (item.note) {
        noteMeta.textContent = item.note;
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
      deleteBtn.addEventListener('click', async () => {
        vaultEntries = vaultEntries.filter((x) => x.id !== item.id);
        await persistVault();
        renderEntries();
        showToast('Kayıt silindi.');
      });

      actions.append(copyUserBtn, copyPwdBtn, editBtn, deleteBtn);
      card.append(head, userMeta, secretRow);
      if (item.note) card.append(noteMeta);
      card.append(actions);
      entriesList.append(card);
    });
  }

  function openNewForm() {
    entryFormTitle.textContent = 'Yeni Hesap Ekle';
    $('entryId').value = '';
    entryForm.reset();
    entryFormPanel.classList.remove('hidden');
  }

  function openEditForm(item) {
    entryFormTitle.textContent = 'Hesabı Düzenle';
    $('entryId').value = item.id;
    $('entryTitle').value = item.title;
    $('entryCategory').value = item.category;
    $('entryUsername').value = item.username;
    $('entryPassword').value = item.password;
    $('entryNote').value = item.note || '';
    entryFormPanel.classList.remove('hidden');
  }

  $('authForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    authError.classList.add('hidden');
    const pwd = masterPasswordInput.value;

    try {
      if (hasExistingVault()) {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
        const unlocked = await decryptVault(stored, pwd);
        activeKey = unlocked.key;
        activeSalt = unlocked.saltBytes;
        vaultEntries = unlocked.entries;
        enterVaultView();
      } else {
        if (pwd !== masterConfirmInput.value) {
          throw new Error('Girilen ana parolalar eşleşmiyor.');
        }
        const salt = crypto.getRandomValues(new Uint8Array(16));
        activeKey = await deriveAesKey(pwd, salt);
        activeSalt = salt;
        vaultEntries = [];
        await persistVault();
        enterVaultView();
        showToast('Yeni şifre kasan oluşturuldu.');
      }
    } catch (err) {
      authError.textContent =
        err.name === 'OperationError'
          ? 'Ana parola hatalı veya kasa verisi bozuk.'
          : err.message;
      authError.classList.remove('hidden');
    }
  });

  entryForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const id = $('entryId').value || crypto.randomUUID();
    const record = {
      id,
      title: $('entryTitle').value.trim(),
      category: $('entryCategory').value,
      username: $('entryUsername').value.trim(),
      password: $('entryPassword').value,
      note: $('entryNote').value.trim(),
      updatedAt: new Date().toISOString()
    };

    const existingIdx = vaultEntries.findIndex((x) => x.id === id);
    if (existingIdx >= 0) {
      vaultEntries[existingIdx] = record;
    } else {
      vaultEntries.unshift(record);
    }

    await persistVault();
    entryFormPanel.classList.add('hidden');
    entryForm.reset();
    renderEntries();
    showToast('Hesap şifrelenerek kaydedildi.');
  });

  $('openAddModalBtn').addEventListener('click', openNewForm);
  $('cancelEntryBtn').addEventListener('click', () => entryFormPanel.classList.add('hidden'));
  $('toggleGenBtn').addEventListener('click', () => {
    generatorPanel.classList.toggle('hidden');
    updateGeneratedPassword();
  });
  $('regenBtn').addEventListener('click', updateGeneratedPassword);
  $('copyGenBtn').addEventListener('click', () => copyText(generatedOutput.textContent, 'Üretilen parola'));
  $('fillGeneratedBtn').addEventListener('click', () => {
    $('entryPassword').value = generatePassword();
  });

  ['genLength', 'optUpper', 'optLower', 'optDigits', 'optSymbols'].forEach((id) => {
    $(id).addEventListener('input', updateGeneratedPassword);
  });

  searchInput.addEventListener('input', renderEntries);
  categoryFilter.addEventListener('change', renderEntries);
  lockBtn.addEventListener('click', lockVault);

  $('exportBackupBtn').addEventListener('click', () => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const blob = new Blob([raw], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `saglam-kasa-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Şifreli yedek dosyası indirildi.');
  });

  $('restoreBackupInput').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed.salt || !parsed.iv || !parsed.ciphertext) {
        throw new Error('Geçerli bir Kasa yedek dosyası değil.');
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      refreshAuthMode();
      showToast('Şifreli yedek yüklendi. Ana parolanla açabilirsin.');
    } catch (err) {
      authError.textContent = err.message;
      authError.classList.remove('hidden');
    } finally {
      event.target.value = '';
    }
  });

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    installBtn.classList.remove('hidden');
  });

  installBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installBtn.classList.add('hidden');
  });

  if (new URLSearchParams(window.location.search).get('platform') === 'android') {
    const webAdSlot = document.querySelector('.ad-slot');
    if (webAdSlot) webAdSlot.classList.add('hidden');
  }

  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  refreshAuthMode();
})();
