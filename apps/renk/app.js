(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);

  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.add('hidden'), 1800);
  }

  const hexToRgb = (hex) => {
    const h = hex.replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  };
  const rgbToHex = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0));
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
  }

  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) [r, g, b] = [c, x, 0];
    else if (h < 120) [r, g, b] = [x, c, 0];
    else if (h < 180) [r, g, b] = [0, c, x];
    else if (h < 240) [r, g, b] = [0, x, c];
    else if (h < 300) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];
    return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
  }

  function luminance(hex) {
    const [r, g, b] = hexToRgb(hex).map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrast(a, b) {
    const l1 = luminance(a), l2 = luminance(b);
    const hi = Math.max(l1, l2), lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  }

  function nameOf(h, s, l) {
    if (s < 10) return l > 90 ? 'Neredeyse beyaz' : l < 12 ? 'Neredeyse siyah' : 'Gri';
    if (h < 15 || h >= 345) return 'Kırmızı';
    if (h < 40) return l > 55 ? 'Turuncu' : 'Kiremit';
    if (h < 65) return l > 60 ? 'Sarı' : 'Hardal';
    if (h < 160) return 'Yeşil';
    if (h < 200) return 'Turkuaz';
    if (h < 250) return 'Mavi';
    if (h < 290) return 'Mor';
    if (h < 345) return 'Pembe';
    return 'Renk';
  }

  function update() {
    const hex = $('picker').value;
    const [r, g, b] = hexToRgb(hex);
    const [h, s, l] = rgbToHsl(r, g, b);
    $('swatch').style.background = hex;
    $('hexOut').textContent = hex.toUpperCase();
    $('rgbOut').textContent = `rgb(${r}, ${g}, ${b})`;
    $('hslOut').textContent = `hsl(${h}, ${s}%, ${l}%)`;
    $('colorName').textContent = nameOf(h, s, l);

    const variants = [
      ['Ana', h, Math.max(s, 40), Math.min(Math.max(l, 35), 65)],
      ['Açık', h, Math.max(s - 10, 25), Math.min(l + 22, 92)],
      ['Koyu', h, Math.max(s, 35), Math.max(l - 25, 12)],
      ['Tamamlayıcı', h + 180, s, l],
      ['Analojik', h + 30, s, l],
      ['Üçlü', h + 120, s, l]
    ];
    $('palette').innerHTML = variants.map(([label, hh, ss, ll]) => {
      const c = hslToHex(hh, ss, ll);
      return `<button class="palette-item" data-hex="${c}" type="button" style="background:${c}">
        <span class="p-label">${label}</span><span class="p-code">${c}</span></button>`;
    }).join('');
    document.querySelectorAll('.palette-item').forEach((el) => {
      el.addEventListener('click', () => {
        $('picker').value = el.dataset.hex.toLowerCase();
        update();
        toast(el.dataset.hex + ' seçildi.');
      });
    });

    updateContrast();
  }

  function updateContrast() {
    const fg = $('fg').value, bg = $('bg').value;
    const ratio = contrast(fg, bg);
    const prev = $('preview');
    prev.style.background = bg;
    prev.style.color = fg;
    const rows = [
      ['Normal metin (AA)', 4.5],
      ['Büyük metin (AA)', 3],
      ['Normal metin (AAA)', 7],
      ['Büyük metin (AAA)', 4.5]
    ];
    $('contrastResult').innerHTML = `
      <div class="ratio-line">Kontrast oranı: <strong>${ratio.toFixed(2)}:1</strong></div>
      <div class="badge-row">${rows.map(([label, need]) => {
        const ok = ratio >= need;
        return `<span class="badge ${ok ? 'ok' : 'bad'}">${ok ? '✓' : '✗'} ${label} (${need}:1)</span>`;
      }).join('')}</div>`;
  }

  $('picker').addEventListener('input', update);
  $('fg').addEventListener('input', updateContrast);
  $('bg').addEventListener('input', updateContrast);
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText($(btn.dataset.copy).textContent);
        toast('Kopyalandı.');
      } catch { toast('Kopyalanamadı.'); }
    });
  });

  update();
})();
