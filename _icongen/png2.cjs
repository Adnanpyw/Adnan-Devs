/* Tüm araçların SVG simgelerini PNG setine çevirir + site logosunu tema renginde üretir */
const puppeteer = require("puppeteer-core");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "../apps");
const SITE = path.resolve(__dirname, "..");
const APPS = [
  "pdf", "gorsel", "kasa", "parola", "qr", "renk", "metin", "birim", "zaman",
  "imza", "ocr", "zip", "sozlesme", "2fa", "guvenlik", "hash", "jwt", "regex", "json",
  "base64", "favicon", "ekran", "arkaplan", "kucult", "kredi", "yuzde", "bmi", "vade",
  "karakter", "lorem", "ceviri"
];
const SIZES = [
  { name: "icon-192.png", size: 192, maskable: false },
  { name: "icon-512.png", size: 512, maskable: false },
  { name: "icon-192-maskable.png", size: 192, maskable: true },
  { name: "icon-512-maskable.png", size: 512, maskable: true },
  { name: "apple-touch-icon.png", size: 180, maskable: false },
];

async function shot(page, svg, outPath, size, maskable) {
  const inner = maskable ? Math.round(size * 0.72) : size;
  const html = `<!doctype html><html><body style="margin:0;background:transparent">
    <div style="width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;background:${maskable ? "#1b0d10" : "transparent"}">
      <img src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}" style="width:${inner}px;height:${inner}px;display:block" />
    </div></body></html>`;
  await page.setViewport({ width: size, height: size, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: "load" });
  await new Promise((r) => setTimeout(r, 50));
  await page.screenshot({ path: outPath, omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
}

(async () => {
  const browser = await puppeteer.launch({
    executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: "new",
    args: ["--no-sandbox"],
  });
  const page = await browser.newPage();
  let done = 0;

  for (const app of APPS) {
    const dir = path.join(ROOT, app);
    const svgPath = path.join(dir, "icon.svg");
    if (!fs.existsSync(svgPath)) { console.log("atlandı:", app); continue; }
    const svg = fs.readFileSync(svgPath, "utf8");
    for (const s of SIZES) {
      await shot(page, svg, path.join(dir, s.name), s.size, s.maskable);
      done++;
    }
    console.log(`✓ ${app}`);
  }

  /* ---- SİTE LOGOSU (tema renginde AD monogramı) ---- */
  const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1b0d10"/><stop offset="100%" stop-color="#2a1013"/>
    </linearGradient>
    <linearGradient id="br" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f2812f"/><stop offset="100%" stop-color="#e0402e"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="15" fill="url(#bg)"/>
  <rect x=".6" y=".6" width="62.8" height="62.8" rx="14.4" fill="none" stroke="#fff" stroke-opacity=".08"/>
  <path d="M11 47L22 17h5l11 30h-6.6l-2.2-6.4H19.8L17.6 47z" fill="url(#br)"/>
  <path d="M21.6 35.2h6.8L25 24.4z" fill="#1b0d10"/>
  <path d="M40 17h9c8 0 13 6 13 15s-5 15-13 15h-9zm6 6v18h3c4.6 0 7.2-3.4 7.2-9S53.6 23 49 23z" fill="url(#br)"/>
</svg>`;
  fs.writeFileSync(path.join(SITE, "favicon.svg"), logoSvg, "utf8");

  const siteIcons = [
    { name: "icon-192.png", size: 192, maskable: false },
    { name: "icon-512.png", size: 512, maskable: false },
    { name: "icon-192-maskable.png", size: 192, maskable: true },
    { name: "icon-512-maskable.png", size: 512, maskable: true },
    { name: "apple-touch-icon.png", size: 180, maskable: false },
  ];
  for (const s of siteIcons) {
    await shot(page, logoSvg, path.join(SITE, s.name), s.size, s.maskable);
  }
  console.log("✓ site logosu");

  await browser.close();
  console.log(`\n${done} araç PNG + 5 site logosu üretildi`);
})();
