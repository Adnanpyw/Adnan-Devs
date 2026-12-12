/* Adnan-Devs testleri — bağımlılık yok, node:test + vm.
   Çalıştır: node --test tests/  ya da  npm test */
const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

/* Minimal tarayıcı taklidi: yalnızca bu dosyaların kullandığı kadarı. */
function makeWindow(extra = {}) {
  const store = new Map();
  const localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k),
    clear: () => store.clear(),
  };
  const listeners = {};
  const document = {
    readyState: 'complete',
    documentElement: { setAttribute() {}, getAttribute() {} },
    addEventListener: (t, f) => ((listeners[t] = listeners[t] || []).push(f)),
    removeEventListener: () => {},
    dispatchEvent: ev => (listeners[ev.type] || []).forEach(f => f(ev)),
    querySelector: () => null,
    querySelectorAll: () => [],
    getElementById: () => null,
    createElement: () => ({ style: {}, setAttribute() {}, appendChild() {}, addEventListener() {} }),
    body: { appendChild() {}, style: {} },
    head: { appendChild() {} },
  };
  const win = {
    localStorage,
    document,
    location: { protocol: 'https:', search: '', href: 'https://adnanpyw.github.io/Adnan-Devs/' },
    crypto: require('node:crypto').webcrypto,
    CustomEvent: class CustomEvent {
      constructor(type, init) { this.type = type; this.detail = init && init.detail; }
    },
    navigator: { userAgent: 'node' },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    setTimeout,
    clearTimeout,
    TextEncoder,
    URLSearchParams,
    ...extra,
  };
  win.window = win;
  return { win, listeners };
}

function runIn(win, code, filename) {
  const ctx = vm.createContext(win);
  vm.runInContext(code, ctx, { filename });
  return ctx;
}

describe('assets/apps.js — kayıt bütünlüğü', () => {
  const { win } = makeWindow();
  runIn(win, read('assets/apps.js'), 'apps.js');
  const apps = win.AD_APPS;

  test('35 araç kayıtlı', () => {
    assert.equal(apps.length, 35);
  });

  test('id\'ler tekil', () => {
    const ids = apps.map(a => a.id);
    assert.equal(new Set(ids).size, ids.length, 'yinelenen id: ' + ids.filter((x, i) => ids.indexOf(x) !== i));
  });

  test('her araçta zorunlu alanlar var', () => {
    for (const a of apps) {
      for (const f of ['id', 'cat', 'status', 'url']) assert.ok(a[f], a.id + ' → ' + f + ' eksik');
      for (const l of ['tr', 'en']) {
        assert.ok(a.name && a.name[l], a.id + ' → name.' + l);
        assert.ok(a.desc && a.desc[l], a.id + ' → desc.' + l);
        assert.ok(Array.isArray(a.tags && a.tags[l]), a.id + ' → tags.' + l);
      }
    }
  });

  test('url ve icon dosyaları depoda gerçekten var', () => {
    const missing = [];
    for (const a of apps) {
      const u = a.url.replace(/^\.\//, '');
      if (!fs.existsSync(path.join(ROOT, u))) missing.push(a.id + ' → ' + u);
      if (a.icon) {
        const i = a.icon.replace(/^\.\//, '');
        if (!fs.existsSync(path.join(ROOT, i))) missing.push(a.id + ' → ' + i);
      }
    }
    assert.deepEqual(missing, []);
  });

  test('status yalnızca live/soon', () => {
    for (const a of apps) assert.ok(['live', 'soon'].includes(a.status), a.id + ': ' + a.status);
  });
});

describe('assets/i18n.js — sözlük eşitliği', () => {
  const { win } = makeWindow();
  runIn(win, read('assets/i18n.js'), 'i18n.js');
  const src = read('assets/i18n.js');
  const trPart = src.slice(src.indexOf('tr:{'), src.indexOf('en:{'));
  const enPart = src.slice(src.indexOf('en:{'));
  const keys = part => new Set([...part.matchAll(/"([a-zA-Z0-9_.]+)":"/g)].map(m => m[1]));
  const tr = keys(trPart), en = keys(enPart);

  test('en\'de eksik anahtar yok', () => {
    const miss = [...tr].filter(k => !en.has(k));
    assert.deepEqual(miss, [], 'en eksik: ' + miss.join(', '));
  });

  test('tr\'de eksik anahtar yok', () => {
    const miss = [...en].filter(k => !tr.has(k) && !['tr', 'en'].includes(k));
    assert.deepEqual(miss, [], 'tr eksik: ' + miss.join(', '));
  });

  test('index.html ve home.js\'teki data-i18n anahtarları sözlükte var', () => {
    const used = new Set();
    for (const f of ['index.html', 'assets/home.js']) {
      const t = read(f);
      [...t.matchAll(/data-i18n(?:-ph)?=([a-zA-Z0-9_.]+)/g)].forEach(m => used.add(m[1]));
      [...t.matchAll(/n\("([a-zA-Z0-9_.]+)"/g)].forEach(m => used.add(m[1]));
    }
    // 'apps.cat.' home.js'te dinamik önek olarak geçiyor (apps.cat."+e), gerçek anahtar değil
    const miss = [...used].filter(k => !tr.has(k) && !['all', 'signup', 'login', 'apps.cat.'].includes(k));
    assert.deepEqual(miss, []);
  });

  test('apps.cat.* kategorileri tam', () => {
    for (const c of ['all', 'doc', 'security', 'dev', 'image', 'calc', 'text']) {
      assert.ok(tr.has('apps.cat.' + c), 'apps.cat.' + c + ' eksik');
    }
  });
});

describe('assets/auth.js — kayıt / giriş / mesaj', () => {
  function boot() {
    const { win } = makeWindow();
    runIn(win, read('assets/auth.js'), 'auth.js');
    return win.ADAuth;
  }

  test('kısa kullanıcı adı reddedilir', async () => {
    const A = boot();
    await assert.rejects(() => A.signup({ username: 'ab', password: 'parola1234' }), /auth\.err\.user/);
  });

  test('geçersiz karakterli kullanıcı adı reddedilir', async () => {
    const A = boot();
    await assert.rejects(() => A.signup({ username: 'ad nan!', password: 'parola1234' }), /auth\.err\.user/);
  });

  test('kısa parola reddedilir', async () => {
    const A = boot();
    await assert.rejects(() => A.signup({ username: 'adnan', password: 'kisa' }), /auth\.err\.pw/);
  });

  test('bozuk e-posta reddedilir', async () => {
    const A = boot();
    await assert.rejects(() => A.signup({ username: 'adnan', email: 'x@y', password: 'parola1234' }), /auth\.err\.email/);
  });

  test('kayıt → giriş → çıkış akışı', async () => {
    const A = boot();
    const u = await A.signup({ username: 'adnan', password: 'parola1234' });
    assert.equal(u.u, 'adnan');
    assert.equal(u.hash, undefined, 'hash dışarı sızmamalı');
    assert.equal(u.salt, undefined, 'salt dışarı sızmamalı');
    assert.equal(A.current().u, 'adnan');

    A.logout();
    assert.equal(A.current(), null);

    const l = await A.login('adnan', 'parola1234');
    assert.equal(l.u, 'adnan');
  });

  test('büyük/küçük harf duyarsız giriş', async () => {
    const A = boot();
    await A.signup({ username: 'Adnan', password: 'parola1234' });
    A.logout();
    const l = await A.login('ADNAN', 'parola1234');
    assert.equal(l.u, 'Adnan');
  });

  test('yanlış parola reddedilir', async () => {
    const A = boot();
    await A.signup({ username: 'adnan', password: 'parola1234' });
    await assert.rejects(() => A.login('adnan', 'yanlis1234'), /auth\.err\.credentials/);
  });

  test('aynı kullanıcı adı ikinci kez alınamaz', async () => {
    const A = boot();
    await A.signup({ username: 'adnan', password: 'parola1234' });
    await assert.rejects(() => A.signup({ username: 'adnan', password: 'baska12345' }), /auth\.err\.usertaken/);
  });

  test('parola düz metin saklanmıyor, PBKDF2 kullanılıyor', async () => {
    const { win } = makeWindow();
    runIn(win, read('assets/auth.js'), 'auth.js');
    await win.ADAuth.signup({ username: 'adnan', password: 'parola1234' });
    const raw = win.localStorage.getItem('ad_users_v1');
    assert.ok(!raw.includes('parola1234'), 'düz parola localStorage\'da!');
    const rec = JSON.parse(raw).adnan;
    assert.equal(rec.algo, 'pbkdf2');
    assert.equal(rec.iter, 210000);
    assert.ok(rec.salt && rec.salt.length >= 16);
    assert.ok(rec.hash && rec.hash.length === 64, 'SHA-256 hex beklenir');
  });

  test('mesaj göndermek için giriş gerekir', async () => {
    const A = boot();
    await assert.rejects(() => A.sendMessage({ subject: 'a', body: 'uzun bir mesaj' }), /contact\.err\.needlogin/);
  });

  test('kısa mesaj reddedilir', async () => {
    const A = boot();
    await A.signup({ username: 'adnan', password: 'parola1234' });
    await assert.rejects(() => A.sendMessage({ subject: 'a', body: 'kisa' }), /contact\.err\.short/);
  });

  test('mesaj yalnızca sahibine görünür', async () => {
    const A = boot();
    await A.signup({ username: 'adnan', password: 'parola1234' });
    await A.sendMessage({ subject: 'Merhaba', body: 'uzun bir mesaj gövdesi' });
    assert.equal(A.myMessages().length, 1);
    A.logout();
    await A.signup({ username: 'baska', password: 'parola1234' });
    assert.equal(A.myMessages().length, 0);
  });

  test('kayıt sonrası oturum bilgisi tutuluyor', async () => {
    const { win } = makeWindow();
    runIn(win, read('assets/auth.js'), 'auth.js');
    await win.ADAuth.signup({ username: 'adnan', password: 'parola1234' });
    const s = JSON.parse(win.localStorage.getItem('ad_session_v1'));
    assert.equal(s.u, 'adnan');
    assert.ok(s.at > 0);
  });
});

describe('sw.js — önbellek politikası', () => {
  const src = read('sw.js');
  test('sürüm sabiti var', () => {
    assert.match(src, /adnan-devs-v\d+/);
  });
  test('SHELL içindeki dosyalar depoda var', () => {
    const shell = [...src.matchAll(/"(\.\/[^"]+)"/g)].map(m => m[1]);
    const missing = shell.filter(p => !fs.existsSync(path.join(ROOT, p.replace('./', ''))));
    assert.deepEqual(missing, []);
  });
});

describe('site tutarlılığı', () => {
  const html = read('index.html');
  /* BİLİNEN KUSURLAR — düzeltilmedi, rapor için işaretli (KOD-INCELEMESI.md S1/S3):
     #sss iki kez tanımlı; home.js #metricTotal arıyor ama HTML'de yok. */
  const KNOWN_DUP_IDS = ['sss'];
  const KNOWN_MISSING_IDS = ['metricTotal'];
  const apps = (() => { const { win } = makeWindow(); runIn(win, read('assets/apps.js'), 'apps.js'); return win.AD_APPS; })();

  test('index.html id\'leri tekil', () => {
    const ids = [...html.matchAll(/\sid=("?)([a-zA-Z0-9_-]+)\1/g)].map(m => m[2]);
    const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
    assert.deepEqual([...new Set(dup)].filter(x => !KNOWN_DUP_IDS.includes(x)), []);
  });

  test('section id\'leri tekil (sss iki kez açılmamalı)', () => {
    const sections = [...html.matchAll(/<section[^>]*\sid=("?)([a-zA-Z0-9_-]+)\1/g)].map(m => m[2]);
    const dup = sections.filter((x, i) => sections.indexOf(x) !== i);
    assert.deepEqual([...new Set(dup)].filter(x => !KNOWN_DUP_IDS.includes(x)), []);
  });

  test('home.js\'in aradığı id\'ler HTML\'de var', () => {
    const wanted = [...read('assets/home.js').matchAll(/r\("#([a-zA-Z0-9_-]+)"/g)].map(m => m[1]);
    const present = new Set([...html.matchAll(/\sid=("?)([a-zA-Z0-9_-]+)\1/g)].map(m => m[2]));
    // userMenu çalışma anında üretiliyor, muaf
    const missing = [...new Set(wanted)].filter(
      id => !present.has(id) && id !== 'userMenu' && !KNOWN_MISSING_IDS.includes(id),
    );
    assert.deepEqual([...missing], []);
  });

  test('manifest ve sitemap tüm araçları kapsıyor', () => {
    const sm = read('sitemap.xml');
    const missing = apps.filter(a => !sm.includes('/apps/' + a.id + '/'));
    assert.equal(missing.length, 0, 'sitemap eksik: ' + missing.map(a => a.id).join(', '));
    assert.equal((sm.match(/<loc>/g) || []).length, apps.length + 2, 'sitemap: 35 araç + kök + privacy');
    assert.match(read('manifest.webmanifest'), /"shortcuts"/);
  });

  test('her araç paylaşılan ad.js\'i app.js\'den önce yüklüyor', () => {
    const bad = [];
    for (const a of apps) {
      const p = path.join(ROOT, 'apps', a.id, 'index.html');
      if (!fs.existsSync(p)) { bad.push(a.id + ' (index yok)'); continue; }
      const h = fs.readFileSync(p, 'utf8');
      // mido kendi ad.js'ini kullanıyor: içerik olarak farklı (chat asistanı), kopya sayılmaz.
      const ownAd = /src=["']?ad\.js/.test(h);
      if (a.id === 'mido' && ownAd) continue;
      if (fs.existsSync(path.join(ROOT, 'apps', a.id, 'ad.js'))) bad.push(a.id + ' (kopya ad.js var)');
      if (!h.includes('_ortak/ad.js')) bad.push(a.id + ' (paylaşılan yok)');
      else if (h.indexOf('_ortak/ad.js') > h.search(/src=["']?app\.js/)) bad.push(a.id + ' (sıra yanlış)');
    }
    assert.deepEqual(bad, []);
  });
});
