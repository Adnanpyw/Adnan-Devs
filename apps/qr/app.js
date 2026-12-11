(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  let kind = 'text';
  let lastPayload = '';

  // Türkçe karakterler için UTF-8 bayt dönüştürücü
  if (typeof qrcode === 'function' && qrcode.stringToBytesFuncs) {
    qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'] || function (s) {
      const out = [];
      const enc = new TextEncoder().encode(s);
      for (let i = 0; i < enc.length; i++) out.push(enc[i]);
      return out;
    };
  }

  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.add('hidden'), 2200);
  }

  function esc(s) {
    return String(s).replace(/([\\;,":])/g, '\\$1');
  }

  function buildPayload() {
    if (kind === 'text') {
      return ($('qrText').value || '').trim();
    }
    if (kind === 'wifi') {
      const ssid = ($('wifiSsid').value || '').trim();
      const pass = $('wifiPass').value || '';
      const type = $('wifiType').value;
      if (!ssid) return '';
      const parts = [`T:${type}`, `S:${esc(ssid)}`];
      if (type !== 'nopass') parts.push(`P:${esc(pass)}`);
      if ($('wifiHidden').checked) parts.push('H:true');
      return `WIFI:${parts.join(';')};;`;
    }
    if (kind === 'email') {
      const to = ($('mailTo').value || '').trim();
      if (!to) return '';
      const subject = ($('mailSubject').value || '').trim();
      const body = ($('mailBody').value || '').trim();
      const q = [];
      if (subject) q.push(`subject=${encodeURIComponent(subject)}`);
      if (body) q.push(`body=${encodeURIComponent(body)}`);
      return `mailto:${to}${q.length ? '?' + q.join('&') : ''}`;
    }
    const tel = ($('telNumber').value || '').trim();
    return tel ? `tel:${tel.replace(/\s/g, '')}` : '';
  }

  function render() {
    const payload = buildPayload();
    if (!payload) {
      $('qrNote').textContent = 'Önce içerik gir.';
      $('qrNote').className = 'status-line bad';
      return;
    }
    const size = Number($('qrSize').value);
    const margin = Number($('qrMargin').value);
    const dark = $('qrColor').value;
    const ecc = $('qrEcc').value;

    try {
      // Kütüphane seviye adını metin olarak bekler ('L','M','Q','H')
      // Önce otomatik boyut (0), sığmazsa sırayla büyüt
      let qr = null;
      const levels = [0, 10, 20, 30, 40];
      for (const tn of levels) {
        try {
          const q = qrcode(tn, ecc);
          q.addData(payload);
          q.make();
          qr = q;
          break;
        } catch { /* bu boyutta sığmadı */ }
      }
      if (!qr) throw new Error('sigmadi');
      const count = qr.getModuleCount();
      const total = size + margin * 2;
      const canvas = $('qrCanvas');
      canvas.width = total;
      canvas.height = total;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, total, total);
      ctx.fillStyle = dark;
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (qr.isDark(r, c)) {
            const x = margin + (c * size) / count;
            const y = margin + (r * size) / count;
            const w = size / count + 0.5;
            ctx.fillRect(x, y, w, w);
          }
        }
      }
      lastPayload = payload;
      $('resultCard').classList.remove('hidden');
      $('qrNote').textContent = `Hazır · ${payload.length} karakter · ${count}×${count} modül`;
      $('qrNote').className = 'status-line ok';
    } catch (e) {
      $('qrNote').textContent = 'Bu içerik QR koda sığmadı. Daha kısa metin dene veya hata düzeltmeyi düşür.';
      $('qrNote').className = 'status-line bad';
    }
  }

  document.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      kind = tab.dataset.kind;
      document.querySelectorAll('.tab').forEach((t) => {
        t.classList.toggle('active', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });
      $('formText').classList.toggle('hidden', kind !== 'text');
      $('formWifi').classList.toggle('hidden', kind !== 'wifi');
      $('formEmail').classList.toggle('hidden', kind !== 'email');
      $('formTel').classList.toggle('hidden', kind !== 'tel');
      render();
    });
  });

  ['qrSize', 'qrMargin', 'qrColor', 'qrEcc'].forEach((id) => $(id).addEventListener('input', render));
  $('generateBtn').addEventListener('click', render);

  $('downloadBtn').addEventListener('click', () => {
    const a = document.createElement('a');
    a.download = `qr-${Date.now()}.png`;
    a.href = $('qrCanvas').toDataURL('image/png');
    a.click();
    toast('PNG indirildi.');
  });

  $('copyQrBtn').addEventListener('click', async () => {
    try {
      const blob = await new Promise((res) => $('qrCanvas').toBlob(res, 'image/png'));
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      toast('QR kodu panoya kopyalandı.');
    } catch {
      toast('Panoya kopyalanamadı; PNG indir.');
    }
  });

  $('printBtn').addEventListener('click', () => {
    const win = window.open('', '_blank');
    if (!win) { toast('Yazdırma penceresi engellendi.'); return; }
    win.document.write(`<title>QR Kod</title><img src="${$('qrCanvas').toDataURL('image/png')}" style="width:60mm;display:block;margin:20mm auto">`);
    win.document.close();
    win.focus();
    win.print();
  });

  $('qrText').value = 'https://adnanpyw.github.io/Adnan-Devs/';
  render();
})();
