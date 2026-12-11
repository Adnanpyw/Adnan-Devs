const fs = require("fs");
const path = require("path");

const SITE = path.resolve(__dirname, "..");

/* Sol üstteki .brand-mark ile BİREBİR aynı görünüm:
   - zemin: linear-gradient(140deg, brand, brand-dark 55%, accent 130%)
     tema: brand hsl(4 78% 48%), brand-dark hsl(4 78% 38%), accent hsl(22 92% 54%)
   - köşe yarıçapı 11/38 = %29
   - beyaz "AD", kalın, harf aralığı dar, üstte cam parlaması */
const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="brand" x1="0" y1="0" x2="0.75" y2="1">
      <stop offset="0%" stop-color="#e33a25"/>
      <stop offset="55%" stop-color="#a92a18"/>
      <stop offset="100%" stop-color="#f2812f"/>
    </linearGradient>
    <linearGradient id="gloss" x1="0.2" y1="0" x2="0.6" y2="0.55">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.34"/>
      <stop offset="52%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="18.5" fill="url(#brand)"/>
  <rect width="64" height="64" rx="18.5" fill="url(#gloss)"/>
  <rect x="0.8" y="0.8" width="62.4" height="62.4" rx="17.7" fill="none"
        stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.6"/>
  <text x="32" y="32" text-anchor="middle" dominant-baseline="central"
        font-family="Inter, 'Segoe UI', Arial, Helvetica, sans-serif"
        font-size="25" font-weight="800" letter-spacing="-0.8"
        fill="#ffffff">AD</text>
</svg>
`;

fs.writeFileSync(path.join(SITE, "favicon.svg"), SVG, "utf8");
console.log("favicon.svg → brand-mark ile aynı (kırmızı-turuncu, beyaz AD)");
