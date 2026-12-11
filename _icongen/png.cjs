/* SVG simgeleri PNG setine çevirir (Chrome ile, ağ bağlantısı gerekmez) */
const puppeteer = require("puppeteer-core");
const fs = require("fs");
const path = require("path");

const APPS = ["imza","ocr","zip","sozlesme","2fa","guvenlik","hash","jwt","regex","json",
  "base64","favicon","ekran","arkaplan","kucult","kredi","yuzde","bmi","vade","karakter","lorem","ceviri"];
const ROOT = path.resolve(__dirname, "../apps");
const SIZES = [
  { name: "icon-192.png", size: 192, maskable: false },
  { name: "icon-512.png", size: 512, maskable: false },
  { name: "icon-192-maskable.png", size: 192, maskable: true },
  { name: "icon-512-maskable.png", size: 512, maskable: true },
  { name: "apple-touch-icon.png", size: 180, maskable: false },
];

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
      // maskable: %78 güvenli alan içinde ortala
      const inner = s.maskable ? Math.round(s.size * 0.72) : s.size;
      const pad = Math.round((s.size - inner) / 2);
      const html = `<!doctype html><html><body style="margin:0;background:transparent">
        <div style="width:${s.size}px;height:${s.size}px;display:flex;align-items:center;justify-content:center;background:${s.maskable ? "#0b1020" : "transparent"}">
          <img src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}" style="width:${inner}px;height:${inner}px;display:block" />
        </div></body></html>`;
      await page.setViewport({ width: s.size, height: s.size, deviceScaleFactor: 1 });
      await page.setContent(html, { waitUntil: "load" });
      await new Promise((r) => setTimeout(r, 60));
      await page.screenshot({ path: path.join(dir, s.name), omitBackground: true, clip: { x: 0, y: 0, width: s.size, height: s.size } });
      done++;
    }
    console.log(`✓ ${app}`);
  }

  await browser.close();
  console.log(`\n${done} PNG üretildi (${APPS.length} uygulama)`);
})();
