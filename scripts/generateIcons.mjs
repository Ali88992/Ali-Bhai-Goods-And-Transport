// Builds the app logo/icon/splash PNGs (for @capacitor/assets) and the web favicon from one SVG design.
// Usage: node scripts/generateIcons.mjs && npx capacitor-assets generate --android --assetPath resources
import { writeFileSync, mkdirSync } from 'node:fs'
import sharp from 'sharp'

const gold = `<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".45" stop-color="#f5c451"/><stop offset="1" stop-color="#c98512"/></linearGradient>`
const bgGrad = `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#081733"/><stop offset=".55" stop-color="#0d3f4a"/><stop offset="1" stop-color="#0f766e"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".28" r=".55"><stop offset="0" stop-color="#f5c451" stop-opacity=".28"/><stop offset="1" stop-color="#f5c451" stop-opacity="0"/></radialGradient>`
const star = (cx, cy, r) => {
  const pts = []
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5; const rr = i % 2 ? r * 0.45 : r; pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`) }
  return `<polygon points="${pts.join(' ')}" fill="url(#gold)"/>`
}
// Emblem drawn in a 1024 box, content kept inside the adaptive-icon safe zone (r≈330)
const emblem = `
  <circle cx="512" cy="512" r="318" fill="none" stroke="url(#gold)" stroke-width="22"/>
  <circle cx="512" cy="512" r="288" fill="none" stroke="#f5c451" stroke-opacity=".45" stroke-width="4"/>
  ${star(452, 336, 20)}${star(512, 316, 26)}${star(572, 336, 20)}
  <rect x="318" y="408" width="262" height="160" rx="16" fill="url(#gold)"/>
  <rect x="318" y="408" width="262" height="160" rx="16" fill="none" stroke="#7a4f06" stroke-opacity=".35" stroke-width="4"/>
  <text x="449" y="516" text-anchor="middle" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-size="92" fill="#0b1a33" letter-spacing="4">AB</text>
  <path d="M590 446 h76 q16 0 25 13 l44 60 q8 11 8 24 v25 h-153 z" fill="url(#gold)"/>
  <path d="M608 466 h54 l34 48 h-88 z" fill="#0b1a33"/>
  <rect x="318" y="572" width="425" height="20" rx="8" fill="#0b1a33" stroke="url(#gold)" stroke-width="4"/>
  ${[384, 470, 664].map((cx) => `<circle cx="${cx}" cy="604" r="34" fill="#0b1a33" stroke="url(#gold)" stroke-width="8"/><circle cx="${cx}" cy="604" r="12" fill="url(#gold)"/>`).join('')}
  <path d="M356 676 Q512 708 668 676" fill="none" stroke="url(#gold)" stroke-width="10" stroke-linecap="round"/>`

const svg = (body, { size = 1024, defs = '' } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><defs>${gold}${bgGrad}${defs}</defs>${body}</svg>`

const background = `<rect width="1024" height="1024" fill="url(#bg)"/><rect width="1024" height="1024" fill="url(#glow)"/>`
const files = {
  'resources/icon-only.svg': svg(background + emblem),
  'resources/icon-foreground.svg': svg(emblem),
  'resources/icon-background.svg': svg(background),
  'public/app-logo.svg': svg(`<rect width="1024" height="1024" rx="230" fill="url(#bg)"/><rect width="1024" height="1024" rx="230" fill="url(#glow)"/>${emblem}`),
}
const splash = (dark) => svg(`
  <rect width="2732" height="2732" fill="${dark ? '#070b16' : 'url(#bg)'}"/>
  <rect width="2732" height="2732" fill="url(#glow)"/>
  <g transform="translate(966 760) scale(0.78)">${emblem}</g>
  <text x="1366" y="1700" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="120" fill="#ffffff" letter-spacing="6">TRUCK HISAB</text>
  <text x="1366" y="1800" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="54" fill="#f5c451" letter-spacing="14">ALI BHAI GOODS &amp; TRANSPORT</text>`, { size: 2732 })
files['resources/splash.svg'] = splash(false)
files['resources/splash-dark.svg'] = splash(true)

mkdirSync('resources', { recursive: true })
for (const [path, content] of Object.entries(files)) writeFileSync(path, content)
for (const name of ['icon-only', 'icon-foreground', 'icon-background', 'splash', 'splash-dark']) {
  await sharp(`resources/${name}.svg`, { density: 72 }).png().toFile(`resources/${name}.png`)
}
await sharp('public/app-logo.svg').resize(512, 512).png().toFile('public/app-logo-512.png')
await sharp('public/app-logo.svg').resize(192, 192).png().toFile('public/app-logo-192.png')
writeFileSync('public/truck-icon.svg', files['public/app-logo.svg'])
console.log('icons generated')
