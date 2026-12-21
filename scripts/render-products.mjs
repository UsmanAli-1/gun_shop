// Renders every product model to public/renders/<name>.png via headless Chrome.
// Usage: npm run dev (port 3000) in one terminal, then `node scripts/render-products.mjs`.
// Then convert to webp (see README) — the repo already ships the rendered images.
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const BASE = process.env.BASE || 'http://localhost:3000'
const OUT = 'public/renders'
mkdirSync(OUT, { recursive: true })

export const shots = [
  ['pistol', 'pistol', 'black', { yaw: -26, pitch: 8 }],
  ['reddot', 'reddot', 'black', { yaw: -40, pitch: 16 }], ['reddot-enclosed', 'reddot-enclosed', 'black', { yaw: -40, pitch: 16 }], ['reddot-fde', 'reddot', 'fde', { yaw: -40, pitch: 16 }],
  ['prism', 'prism', 'black', { yaw: -32, pitch: 14 }], ['prism-fde', 'prism', 'fde', { yaw: -32, pitch: 14 }],
  ['mount', 'mount', 'black', { yaw: -35, pitch: 18 }],
  ['plate', 'plate', 'black', { yaw: -24, pitch: 8 }], ['plate-2', 'plate', 'black', { yaw: 28, pitch: 6 }],
]

const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } })
for (const [name, kind, finish, o = {}] of shots) {
  const q = new URLSearchParams({ kind, finish, yaw: o.yaw ?? -28, pitch: o.pitch ?? 10, roll: o.roll ?? 0 })
  await page.goto(`${BASE}/dev/render?${q}`)
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 })
  await page.waitForTimeout(150)
  await page.locator('canvas').screenshot({ path: `${OUT}/${name}.png`, omitBackground: true })
  console.log('rendered', name)
}
await browser.close()
