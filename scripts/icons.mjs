// Lager ikonene i public/ fra én tegning. Kjør med: node scripts/icons.mjs (krever Playwright)
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)('playwright')
const out = new URL('../public/', import.meta.url)

const defs = `
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#23695a"/><stop offset="1" stop-color="#0c2a23"/></linearGradient>
  <linearGradient id="cover" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ee5a3d"/><stop offset="1" stop-color="#b32a1b"/></linearGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffe5a0"/><stop offset=".5" stop-color="#f0bf57"/><stop offset="1" stop-color="#c98a26"/></linearGradient>
</defs>`

const book = `
<g transform="rotate(-6 256 256)">
  <rect x="122" y="100" width="292" height="338" rx="26" fill="#061a15" opacity=".45"/>
  <path d="M330 390h38v82l-19-17-19 17z" fill="url(#gold)"/>
  <rect x="108" y="78" width="292" height="346" rx="26" fill="#7f1b10"/>
  <path d="M130 366h258v44H130a22 22 0 0 1 0-44z" fill="#fff6e0"/>
  <path d="M130 377h258M126 388h262M130 399h258" stroke="#dcc79c" stroke-width="3"/>
  <path d="M134 74h240a26 26 0 0 1 26 26v266H134a26 26 0 0 0-26 26V100a26 26 0 0 1 26-26z" fill="url(#cover)"/>
  <path d="M134 74h18v292h-18a26 26 0 0 0-26 26V100a26 26 0 0 1 26-26z" fill="#8f2114"/>
  <rect x="170" y="94" width="212" height="252" rx="14" fill="none" stroke="url(#gold)" stroke-width="6"/>
  <g transform="translate(276 214)">
    <path d="M-50 62v-46a40 40 0 0 1-6-79 60 60 0 0 1 112 0 40 40 0 0 1-6 79v46z" fill="#fff8e8"/>
    <path d="M-22 22v-26M0 22v-34M22 22v-26" stroke="#dcc79c" stroke-width="7" stroke-linecap="round"/>
    <rect x="-52" y="44" width="104" height="26" rx="8" fill="url(#gold)"/>
  </g>
  <path d="M276 300l9 10-9 10-9-10z" fill="url(#gold)"/>
  <rect x="208" y="307" width="46" height="6" rx="3" fill="url(#gold)"/>
  <rect x="298" y="307" width="46" height="6" rx="3" fill="url(#gold)"/>
</g>`

const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${defs}${inner}</svg>`
const full = '<rect width="512" height="512" fill="url(#bg)"/>'
const scaled = (s) => `<g transform="translate(256 256) scale(${s}) translate(-256 -262)">${book}</g>`

writeFileSync(new URL('favicon.svg', out), svg(scaled(1.15)))

const rounded = svg(`<rect width="512" height="512" rx="112" fill="url(#bg)"/>${scaled(1.12)}`)
const jobs = [
  ['icon-192.png', 192, rounded],
  ['icon-512.png', 512, rounded],
  ['icon-maskable-512.png', 512, svg(full + scaled(0.92))],
  ['apple-touch-icon.png', 180, svg(full + scaled(1.12))],
]
const browser = await chromium.launch()
for (const [name, size, source] of jobs) {
  const page = await browser.newPage({ viewport: { width: size, height: size } })
  await page.setContent(`<style>body{margin:0}svg{display:block}</style>${source}`)
  await page.screenshot({ path: new URL(name, out).pathname, omitBackground: true })
  await page.close()
}
await browser.close()
