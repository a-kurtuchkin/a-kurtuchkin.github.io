import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const scriptsDir = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.resolve(scriptsDir, '..');
const imagesDir = path.join(siteDir, 'src', 'assets', 'images');

await mkdir(imagesDir, { recursive: true });

const ogSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <pattern id="grid" width="56" height="56" patternUnits="userSpaceOnUse">
      <path d="M56 0H0V56" fill="none" stroke="#ffffff" stroke-opacity="0.055" stroke-width="1"/>
    </pattern>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#2563eb" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#2563eb" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#0b1220"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <circle cx="1020" cy="80" r="360" fill="url(#glow)"/>
  <rect x="80" y="76" width="88" height="88" rx="22" fill="#ffffff"/>
  <text x="124" y="136" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="800" fill="#0b1220">АК</text>
  <text x="196" y="116" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="700" fill="#f8fafc">Андрей Куртучкин</text>
  <text x="196" y="152" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="500" fill="#93c5fd">директолог</text>
  <text x="80" y="292" font-family="Segoe UI, Arial, sans-serif" font-size="66" font-weight="800" fill="#f8fafc">Яндекс Директ</text>
  <text x="80" y="368" font-family="Segoe UI, Arial, sans-serif" font-size="46" font-weight="600" fill="#93c5fd">с фокусом на окупаемость</text>
  <text x="80" y="420" font-family="Segoe UI, Arial, sans-serif" font-size="46" font-weight="600" fill="#f8fafc">и снижение цены заявки</text>
  <rect x="80" y="492" width="820" height="1" fill="#ffffff" fill-opacity="0.12"/>
  <text x="80" y="548" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="500" fill="#cbd5e1">11 лет опыта · 35+ проектов · сертификаты Яндекса</text>
  <text x="80" y="590" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="500" fill="#64748b">a-kurtuchkin.github.io</text>
</svg>`;

const faviconSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="16" fill="#0b1220"/>
  <text x="32" y="41" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="800" fill="#ffffff">АК</text>
</svg>`;

await writeFile(path.join(imagesDir, 'favicon.svg'), faviconSvg);
await sharp(Buffer.from(ogSvg)).jpeg({ quality: 90, mozjpeg: true }).toFile(path.join(imagesDir, 'og-image.jpg'));
await sharp(Buffer.from(faviconSvg)).resize(32, 32).png().toFile(path.join(imagesDir, 'favicon-32.png'));
await sharp(Buffer.from(faviconSvg)).resize(180, 180).png().toFile(path.join(imagesDir, 'apple-touch-icon.png'));

console.log('OG image and favicons generated.');
