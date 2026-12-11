/* ============================================================
   Sözleşme Oluşturucu — Adnan Devs
   Hazır şablonlarla sözleşme metni üretir, yazdırır/PDF alır.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  document.getElementById("app").innerHTML =
    '<section class="card">' +
      '<div class="panel-header"><h3>Şablon seç</h3><span class="muted tiny">Bilgiler cihazında kalır</span></div>' +
      '<div class="opt-grid">' +
        '<label class="field"><span>Sözleşme türü</span><select id="tpl">' +
          '<option value="hizmet">Hizmet Sözleşmesi</option>' +
          '<option value="kira">Kira Sözleşmesi</option>' +
          '<option value="gizlilik">Gizlilik (NDA)</option>' +
          '<option value="freelance">Serbest Çalışma Sözleşmesi</option>' +
          '<option value="satis">Satış Sözleşmesi</option>' +
          '<option value="ortaklik">Ortaklık Sözleşmesi</option>' +
          '<option value="is">İş (Hizmet Akdi)</option>' +
          '<option value="borc">Borç / Ödünç Sözleşmesi</option>' +
        '</select></label>' +
        '<label class="field"><span>Düzenleme tarihi</span><input type="date" id="date" /></label>' +
        '<label class="field"><span>Şehir</span><input type="text" id="city" placeholder="ör. İstanbul" /></label>' +
      '</div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Taraflar ve bilgiler</h3><span class="muted tiny">Boş bıraktığın alanlar alt çizgi olarak basılır</span></div>' +
      '<div id="fields" class="opt-grid"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Ek maddeler</h3><span class="muted tiny">Her satır ayrı bir madde olur</span></div>' +
      '<label class="field"><textarea id="extra" rows="4" placeholder="Örnek: Ödeme her ayın 5\'inde yapılır."></textarea></label>' +
      '<div class="action-row" style="margin-top:12px">' +
        '<button id="makeBtn" class="btn btn-primary" type="button">Sözleşmeyi oluştur</button>' +
        '<button id="copyBtn" class="btn btn-secondary" type="button">Metni kopyala</button>' +
        '<button id="dlBtn" class="btn btn-secondary" type="button">.txt indir</button>' +
        '<button id="printBtn" class="btn btn-ghost" type="button">Yazdır / PDF</button>' +
      '</div>' +
      '<div id="note" class="status-line"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Önizleme</h3><span id="meta" class="muted tiny"></span></div>' +
      '<div id="doc" class="contract-doc"><span class="muted">Henüz oluşturulmadı.</span></div>' +
    '</section>';

  var TEMPLATES = {
    hizmet: {
      title: "HİZMET SÖZLEŞMESİ",
      fields: [
        ["A. Taraf (Hizmet Veren)", "ad", "Ad Soyad / Ünvan"],
        ["", "adres", "Adres"],
        ["", "vergi", "TCKN / Vergi No"],
        ["B. Taraf (Müşteri)", "ad2", "Ad Soyad / Ünvan"],
        ["", "adres2", "Adres"],
        ["", "vergi2", "TCKN / Vergi No"],
        ["Hizmet konusu", "konu", "ör. Web sitesi geliştirme"],
        ["Bedel (TL)", "bedel", "ör. 25.000"],
        ["Süre", "sure", "ör. 30 gün"],
      ],
      clauses: [
        "Hizmet Veren, yukarıda belirtilen konuda hizmeti özenle ve mesleki standartlara uygun olarak yerine getirmeyi kabul eder.",
        "Müşteri, taraflarca kararlaştırılan bedeli sözleşmede belirtilen şekilde ödemeyi kabul eder.",
        "Taraflar, sözleşme kapsamında öğrendikleri ticari bilgileri gizli tutmayı ve üçüncü kişilerle paylaşmamayı taahhüt eder.",
        "Hizmet Veren, hizmeti kendi araçlarıyla ve bağımsız olarak yürütür; taraflar arasında işçi-işveren ilişkisi kurulmaz.",
        "Sözleşmede yer almayan hususlarda Türk Borçlar Kanunu ve ilgili mevzuat hükümleri uygulanır.",
        "Taraflar, doğabilecek uyuşmazlıklarda belirtilen şehir mahkemeleri ve icra dairelerinin yetkili olduğunu kabul eder.",
      ],
    },
    kira: {
      title: "KİRA SÖZLEŞMESİ",
      fields: [
        ["Kiraya Veren", "ad", "Ad Soyad"],
        ["", "adres", "Adres"],
        ["Kiracı", "ad2", "Ad Soyad"],
        ["", "adres2", "Adres"],
        ["Kiralanan taşınmaz", "konu", "ör. Kadıköy 3+1 daire, 12/A"],
        ["Aylık kira (TL)", "bedel", "ör. 18.000"],
        ["Kira süresi", "sure", "ör. 1 yıl"],
        ["Depozito (TL)", "depozito", "ör. 36.000"],
      ],
      clauses: [
        "Kiracı, kiralanan taşınmazı belirtilen süre boyunca kira bedelini ödeyerek kullanmayı kabul eder.",
        "Kira bedeli her ayın belirtilen gününde kiraya verenin bildirdiği hesaba ödenir.",
        "Kiracı, taşınmazı özenle kullanmak, komşuluk hukukuna uymak ve yapısal olmayan bakımları yapmakla yükümlüdür.",
        "Depozito, sözleşme sonunda taşınmazın hasarsız teslimi hâlinde kiracıya iade edilir.",
        "Kiracı, taşınmazı kiraya verenin yazılı izni olmadan üçüncü kişilere devredemez veya alt kiraya veremez.",
        "Sözleşmede yer almayan hususlarda Türk Borçlar Kanunu hükümleri uygulanır.",
        "Taraflar, uyuşmazlıklarda belirtilen şehir mahkemelerinin yetkili olduğunu kabul eder.",
      ],
    },
    gizlilik: {
      title: "GİZLİLİK SÖZLEŞMESİ (NDA)",
      fields: [
        ["Bilgiyi Paylaşan", "ad", "Ad Soyad / Ünvan"],
        ["", "adres", "Adres"],
        ["Bilgiyi Alan", "ad2", "Ad Soyad / Ünvan"],
        ["", "adres2", "Adres"],
        ["Gizlilik konusu", "konu", "ör. Yazılım projesi, ürün planı"],
        ["Gizlilik süresi", "sure", "ör. 3 yıl"],
      ],
      clauses: [
        "Bilgiyi Alan, paylaşılan gizli bilgileri yalnızca belirtilen amaç için kullanır.",
        "Gizli bilgiler üçüncü kişilerle paylaşılmaz, çoğaltılmaz ve kopyalanmaz.",
        "Gizlilik yükümlülüğü, sözleşme süresi boyunca ve bitiminden sonra belirtilen süre kadar devam eder.",
        "Sözleşmenin ihlali hâlinde doğacak zararlar, zarar veren tarafça tazmin edilir.",
        "Yükümlülüğün sona ermesi hâlinde gizli bilgiler ve tüm kopyaları iade edilir veya imha edilir.",
        "Taraflar, uyuşmazlıklarda belirtilen şehir mahkemelerinin yetkili olduğunu kabul eder.",
      ],
    },
    freelance: {
      title: "SERBEST ÇALIŞMA SÖZLEŞMESİ",
      fields: [
        ["Serbest Çalışan", "ad", "Ad Soyad"],
        ["", "adres", "Adres"],
        ["Müşteri", "ad2", "Ad Soyad / Ünvan"],
        ["", "adres2", "Adres"],
        ["Proje konusu", "konu", "ör. Mobil uygulama tasarımı"],
        ["Bedel (TL)", "bedel", "ör. 40.000"],
        ["Ödeme planı", "odeme", "ör. %40 başta, %60 teslimde"],
        ["Teslim süresi", "sure", "ör. 45 gün"],
        ["Revizyon hakkı", "revizyon", "ör. 2 tur"],
      ],
      clauses: [
        "Serbest Çalışan, projeyi belirtilen kapsamda ve sürede teslim etmeyi kabul eder.",
        "Müşteri, ödeme planına uygun ödemeyi yapmayı kabul eder; gecikme hâlinde iş durdurulabilir.",
        "Belirtilen revizyon hakkı dışındaki kapsam değişiklikleri ayrıca bedellendirilir.",
        "Teslim edilen işin telif hakları, bedelin tamamı ödendikten sonra müşteriye geçer.",
        "Serbest Çalışan, proje süresince öğrendiği ticari bilgileri gizli tutar.",
        "Taraflar, uyuşmazlıklarda belirtilen şehir mahkemelerinin yetkili olduğunu kabul eder.",
      ],
    },
    satis: {
      title: "SATIŞ SÖZLEŞMESİ",
      fields: [
        ["Satıcı", "ad", "Ad Soyad / Ünvan"],
        ["", "adres", "Adres"],
        ["Alıcı", "ad2", "Ad Soyad / Ünvan"],
        ["", "adres2", "Adres"],
        ["Satışa konu mal", "konu", "ör. 2020 model araç, 34ABC123"],
        ["Bedel (TL)", "bedel", "ör. 450.000"],
        ["Teslim yeri", "teslim", "ör. İstanbul"],
        ["Ödeme şekli", "odeme", "ör. Havale, peşin"],
      ],
      clauses: [
        "Satıcı, satışa konu malı belirtilen bedel karşılığında Alıcı'ya devretmeyi kabul eder.",
        "Mal, sözleşmede belirtilen yerde ve durumda teslim edilir; teslimden sonraki hasarlardan Alıcı sorumludur.",
        "Malın ayıplı çıkması hâlinde Türk Ticaret Kanunu ve Türk Borçlar Kanunu hükümleri uygulanır.",
        "Alıcı, malı teslim almadan önce inceleme hakkına sahiptir.",
        "Taraflar, uyuşmazlıklarda belirtilen şehir mahkemelerinin yetkili olduğunu kabul eder.",
      ],
    },
    ortaklik: {
      title: "ORTAKLIK SÖZLEŞMESİ",
      fields: [
        ["Ortak 1", "ad", "Ad Soyad"],
        ["", "adres", "Adres"],
        ["Ortak 2", "ad2", "Ad Soyad"],
        ["", "adres2", "Adres"],
        ["Ortaklık konusu", "konu", "ör. E-ticaret işletmesi"],
        ["Sermaye", "bedel", "ör. 200.000 TL (eşit)"],
        ["Kâr paylaşımı", "pay", "ör. %50 / %50"],
        ["Süre", "sure", "ör. belirsiz"],
      ],
      clauses: [
        "Taraflar, belirtilen konuda ortaklık kurmayı ve sermayeyi kararlaştırılan oranda koymayı kabul eder.",
        "Kâr ve zarar, belirtilen oranda paylaşılır.",
        "Ortaklığın yönetimi taraflarca birlikte yürütülür; önemli kararlar için oybirliği aranır.",
        "Ortaklardan biri ayrılmak isterse, payını diğer ortağa öncelikli olarak devretmeyi teklif eder.",
        "Ortaklar, ortaklığa ait ticari bilgileri gizli tutar.",
        "Taraflar, uyuşmazlıklarda belirtilen şehir mahkemelerinin yetkili olduğunu kabul eder.",
      ],
    },
    is: {
      title: "İŞ SÖZLEŞMESİ (HİZMET AKDİ)",
      fields: [
        ["İşveren", "ad", "Ünvan"],
        ["", "adres", "Adres"],
        ["İşçi", "ad2", "Ad Soyad"],
        ["", "adres2", "Adres"],
        ["Görev / pozisyon", "konu", "ör. Yazılım geliştirici"],
        ["Ücret (TL/ay net)", "bedel", "ör. 45.000"],
        ["Çalışma süresi", "sure", "ör. belirsiz süreli"],
        ["Deneme süresi", "deneme", "ör. 2 ay"],
      ],
      clauses: [
        "İşçi, belirtilen görevde işverene bağlı olarak çalışmayı kabul eder.",
        "Ücret her ayın sonunda banka kanalıyla ödenir.",
        "Çalışma yeri, süresi ve ara dinlenmeleri 4857 sayılı İş Kanunu'na uygun olarak düzenlenir.",
        "Deneme süresi içinde taraflar bildirim süresi olmaksızın sözleşmeyi feshedebilir.",
        "İşçi, işyerine ait ticari sırları ve kişisel verileri gizli tutmakla yükümlüdür.",
        "Sözleşmede yer almayan hususlarda 4857 sayılı İş Kanunu hükümleri uygulanır.",
        "Taraflar, uyuşmazlıklarda iş mahkemelerinin yetkili olduğunu kabul eder.",
      ],
    },
    borc: {
      title: "BORÇ / ÖDÜNÇ SÖZLEŞMESİ",
      fields: [
        ["Borç Veren", "ad", "Ad Soyad"],
        ["", "adres", "Adres"],
        ["Borç Alan", "ad2", "Ad Soyad"],
        ["", "adres2", "Adres"],
        ["Borç miktarı (TL)", "bedel", "ör. 50.000"],
        ["Faiz", "faiz", "ör. yok / %2 aylık"],
        ["Geri ödeme planı", "odeme", "ör. 10 ayda eşit taksit"],
        ["Vade tarihi", "sure", "ör. 31.12.2026"],
      ],
      clauses: [
        "Borç Alan, belirtilen miktarı Borç Veren'den ödünç almıştır.",
        "Borç, belirtilen plana ve vade tarihine uygun olarak geri ödenir.",
        "Gecikme hâlinde yasal gecikme faizi uygulanır.",
        "Borç Alan, borcunu erken ödeme hakkına sahiptir.",
        "Taraflar, uyuşmazlıklarda belirtilen şehir icra daireleri ve mahkemelerinin yetkili olduğunu kabul eder.",
      ],
    },
  };

  function renderFields() {
    var t = TEMPLATES[$("tpl").value];
    $("fields").innerHTML = t.fields.map(function (f) {
      var isHeader = f[0].indexOf(".") === 0 || /Taraf|Kiraya|Kiracı|Satıcı|Alıcı|Ortak|İşveren|İşçi|Borç|Bilgiyi|Serbest|Müşteri/i.test(f[0]) && f[0].length > 3;
      return (f[0] ? '<div class="field-group-title">' + AD.esc(f[0]) + '</div>' : "") +
        '<label class="field"><span>' + AD.esc(f[2]) + '</span><input type="text" data-k="' + f[1] + '" placeholder="' + AD.esc(f[2]) + '" /></label>';
    }).join("");
  }

  function val(k) {
    var el = document.querySelector('[data-k="' + k + '"]');
    var v = el ? el.value.trim() : "";
    return v || "________________";
  }

  function build() {
    var key = $("tpl").value;
    var t = TEMPLATES[key];
    var lines = [];
    var dateStr = $("date").value ? new Date($("date").value).toLocaleDateString("tr-TR") : "________________";
    var city = $("city").value.trim() || "________________";

    lines.push(t.title);
    lines.push("");
    lines.push("Düzenleme Yeri ve Tarihi: " + city + ", " + dateStr);
    lines.push("");
    lines.push("1. TARAFLAR");
    t.fields.forEach(function (f) {
      if (f[1] === "ad" || f[1] === "ad2") {
        lines.push("   " + (f[0] || "Taraf") + ": " + val(f[1]));
      } else if (f[1] === "adres" || f[1] === "adres2" || f[1] === "vergi" || f[1] === "vergi2") {
        var label = f[1].indexOf("adres") === 0 ? "Adres" : "TCKN / Vergi No";
        lines.push("   " + label + ": " + val(f[1]));
      }
    });
    lines.push("");
    lines.push("2. KONU VE BEDEL");
    t.fields.forEach(function (f) {
      if (["ad", "ad2", "adres", "adres2", "vergi", "vergi2"].indexOf(f[1]) === -1) {
        lines.push("   " + f[2] + ": " + val(f[1]));
      }
    });
    lines.push("");
    lines.push("3. HÜKÜMLER");
    t.clauses.forEach(function (c, i) {
      lines.push("   3." + (i + 1) + ". " + c);
    });

    var extras = $("extra").value.split("\n").map(function (l) { return l.trim(); }).filter(Boolean);
    if (extras.length) {
      lines.push("");
      lines.push("4. EK MADDELER");
      extras.forEach(function (e, i) { lines.push("   4." + (i + 1) + ". " + e); });
    }

    var n = extras.length ? 5 : 4;
    lines.push("");
    lines.push(n + ". YÜRÜRLÜK");
    lines.push("   " + n + ".1. Bu sözleşme " + dateStr + " tarihinde iki nüsha olarak düzenlenmiş ve taraflarca okunarak imzalanmıştır.");
    lines.push("");
    lines.push("");
    lines.push("BİRİNCİ TARAF                              İKİNCİ TARAF");
    lines.push("");
    lines.push("Ad Soyad: " + val("ad"));
    lines.push("");
    lines.push("İmza: ______________________        İmza: ______________________");

    return { text: lines.join("\n"), title: t.title };
  }

  function render() {
    var out = build();
    var html = out.text.split("\n").map(function (l) {
      if (!l.trim()) return '<div class="sp"></div>';
      if (/^[0-9]+\. /.test(l) || /^[A-ZÇĞİÖŞÜ ]{8,}$/.test(l.trim()) || /^[0-9]+\. [A-ZÇĞİÖŞÜ ]+$/.test(l)) {
        return '<h4>' + AD.esc(l.trim()) + '</h4>';
      }
      if (/^(BİRİNCİ|Ad Soyad|İmza)/.test(l.trim())) return '<div class="sig">' + AD.esc(l) + '</div>';
      return '<p>' + AD.esc(l) + '</p>';
    }).join("");
    $("doc").innerHTML = html;
    $("meta").textContent = out.title + " · " + out.text.length + " karakter";
    return out;
  }

  $("tpl").addEventListener("change", renderFields);
  $("makeBtn").addEventListener("click", function () {
    var out = render();
    $("note").textContent = "✓ Sözleşme oluşturuldu. Kontrol edip yazdırabilirsin.";
    $("note").className = "status-line ok";
    AD.toast("Sözleşme hazır.", "ok");
  });
  $("copyBtn").addEventListener("click", function () {
    var out = build();
    AD.copy(out.text, "Sözleşme metni kopyalandı.");
  });
  $("dlBtn").addEventListener("click", function () {
    var out = build();
    AD.download(new Blob([out.text], { type: "text/plain;charset=utf-8" }),
      out.title.toLowerCase().replace(/[^a-zçğıöşü0-9]+/g, "-") + ".txt", "text/plain");
  });
  $("printBtn").addEventListener("click", function () {
    var out = build();
    var w = window.open("", "_blank");
    if (!w) { AD.toast("Açılır pencere engellendi.", "bad"); return; }
    w.document.write('<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>' + AD.esc(out.title) +
      '</title><style>body{font:14px/1.7 Georgia,serif;max-width:760px;margin:40px auto;padding:0 24px;white-space:pre-wrap;color:#111}</style></head><body>' +
      AD.esc(out.text) + '</body></html>');
    w.document.close();
    setTimeout(function () { w.print(); }, 350);
  });

  $("date").value = new Date().toISOString().slice(0, 10);
  renderFields();
})();
