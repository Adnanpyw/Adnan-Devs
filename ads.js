/*!
 * Adnan Devs — reklam yükleyici
 * Google AdSense otomatik reklamları. Reklamlar sayfa açılışında ve
 * kaydırma sırasında otomatik yerleşir; boş yuvalar gizlenir.
 */
(function () {
  'use strict';
  var CLIENT = 'ca-pub-XXXXXXXXXXXXXXXX'; // ← kendi yayıncı kimliğinizi yazın
  var SLOTS = {
    ust: '1111111111',
    orta: '2222222222',
    alt: '3333333333'
  };

  var boxes = Array.prototype.slice.call(document.querySelectorAll('.ad-slot'));

  function hideAll() {
    boxes.forEach(function (b) { b.style.display = 'none'; });
  }

  // Kimlik girilmediyse hiçbir istek atma, yuvaları gizle
  if (!CLIENT || CLIENT.indexOf('XXXX') !== -1) {
    hideAll();
    return;
  }

  // Google onay yönetimi (EEA/UK için kişiselleştirilmiş reklam izni)
  window.adsbygoogle = window.adsbygoogle || [];

  var s = document.createElement('script');
  s.async = true;
  s.crossOrigin = 'anonymous';
  s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + CLIENT;
  s.onerror = hideAll;
  document.head.appendChild(s);

  boxes.forEach(function (box) {
    var key = box.getAttribute('data-ad-slot');
    var ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    ins.setAttribute('data-ad-client', CLIENT);
    ins.setAttribute('data-ad-slot', SLOTS[key] || '1111111111');
    ins.setAttribute('data-ad-format', 'auto');
    ins.setAttribute('data-full-width-responsive', 'true');
    box.appendChild(ins);
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) { /* engelleyici */ }
  });

  // Reklam engelleyici varsa boş kutuları gizle
  setTimeout(function () {
    boxes.forEach(function (box) {
      var ins = box.querySelector('ins.adsbygoogle');
      if (!ins || ins.getAttribute('data-ad-status') === 'unfilled' || ins.offsetHeight === 0) {
        box.style.display = 'none';
      } else {
        box.setAttribute('data-filled', '1');
      }
    });
  }, 2500);
})();
