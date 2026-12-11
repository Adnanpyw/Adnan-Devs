/* Uygulama içi temayı sitenin kimliğine (kırmızı-turuncu) çevirir.
   :root değişkenlerini ve mavi tonlu tüm yardımcı renkleri değiştirir.
   Tekrar çalıştırılabilir: hem eski (mavi) hem yeni (tema) değerleri tanır. */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const APPS_DIR = path.join(ROOT, "apps");

/* mavi tonlu her şey → tema tonları (idempotent: yeni değerler de eşlenir) */
const PAIRS = [
  // değişkenler
  ["--bg:#0b1020", "--bg:#120a0c"],
  ["--bg:#0d1428", "--bg:#120a0c"],
  ["--surface:#131b33", "--surface:#1c1013"],
  ["--surface-2:#1a2444", "--surface-2:#26151a"],
  ["--border:#2a3763", "--border:#43242a"],
  ["--text:#eef2ff", "--text:#fdf3f1"],
  ["--muted:#9aa7cc", "--muted:#c2a3a4"],
  ["--primary:#38bdf8", "--primary:#f2812f"],
  ["--primary-2:#6366f1", "--primary-2:#e0402e"],

  // gövde / panel arka planları
  ["radial-gradient(circle at top right,#172347,var(--bg) 55%)", "radial-gradient(circle at top right,#3a1518,var(--bg) 55%)"],
  ["rgba(19,27,51,0.92)", "rgba(28,16,19,0.92)"],
  ["rgba(13,20,40,0.6)", "rgba(24,12,15,0.6)"],
  ["rgba(13,20,40,0.75)", "rgba(24,12,15,0.75)"],
  ["#0d1428", "#180c0f"],
  ["#10182f", "#1c1013"],

  // mavi yarı saydam vurgular
  ["rgba(56,189,248,0.14)", "rgba(242,129,47,0.14)"],
  ["rgba(56,189,248,0.35)", "rgba(242,129,47,0.38)"],
  ["rgba(56,189,248,0.08)", "rgba(242,129,47,0.09)"],
  ["rgba(56,189,248,0.5)", "rgba(242,129,47,0.5)"],
  ["rgba(56,189,248,.12)", "rgba(242,129,47,.14)"],
  ["rgba(56,189,248,.4)", "rgba(242,129,47,.42)"],
  ["rgba(56,189,248,.16)", "rgba(242,129,47,.18)"],
  ["rgba(56,189,248,.07)", "rgba(242,129,47,.08)"],

  // düğme yazı rengi (açık mavi üstünde koyu lacivert → koyu kırmızı-siyah)
  ["color:#04122b", "color:#1a0b0d"],
  ["color:#061021", "color:#1a0b0d"],
  ["color:#0b1020", "color:#1a0b0d"]
];

function themeText(s) {
  for (const [a, b] of PAIRS) s = s.split(a).join(b);
  // kalan mavi tonlar (farklı yazımlar)
  s = s.replace(/rgba\(\s*56\s*,\s*189\s*,\s*248\s*,/g, "rgba(242,129,47,");
  s = s.replace(/#38bdf8/gi, "#f2812f");
  s = s.replace(/#6366f1/gi, "#e0402e");
  s = s.replace(/#172347/gi, "#3a1518");
  s = s.replace(/#0b1020/gi, "#120a0c");
  return s;
}

const dirs = fs.readdirSync(APPS_DIR).filter((d) => fs.statSync(path.join(APPS_DIR, d)).isDirectory());
let changed = 0;
const touched = [];

for (const d of dirs) {
  for (const file of ["styles.css", "index.html", "manifest.webmanifest", "app.js", "sw.js"]) {
    const f = path.join(APPS_DIR, d, file);
    if (!fs.existsSync(f)) continue;
    const before = fs.readFileSync(f, "utf8");
    let after = themeText(before);
    // manifest/theme-color özel: #120a0c zaten hedef
    if (after !== before) {
      fs.writeFileSync(f, after, "utf8");
      changed++;
      touched.push(path.relative(ROOT, f));
    }
  }
}

console.log(`Değişen dosya: ${changed}`);
touched.forEach((t) => console.log(" ✓", t));
