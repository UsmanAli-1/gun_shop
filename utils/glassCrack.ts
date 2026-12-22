// Procedural "shattered glass" for the hero shot, returned as an SVG string. Like real glass hit by a bullet, the damage is
// densest where the bullet went through: a crushed crater, many short radial cracks, tight concentric rings. Only a few
// long cracks run further out, and the rings thin out quickly with distance. Each crack carries a delay so the damage
// visibly travels outward from the impact in a fraction of a second.

type Pt = { r: number; a: number }

export function crackSvg(cx: number, cy: number, vw: number, vh: number, seed = Math.floor(Math.random() * 1e9)) {
  let st = seed >>> 0
  const rnd = () => ((st = (st * 1664525 + 1013904223) >>> 0) / 4294967296)
  const R = Math.min(Math.max(Math.min(vw, vh) * 0.3, 140), 260)
  const xy = (r: number, a: number): [number, number] => [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
  const f = (n: number) => n.toFixed(1)

  // radial cracks: lots of short ones, a handful that travel
  const n = 19 + Math.floor(rnd() * 5)
  const longOnes = new Set<number>()
  while (longOnes.size < 6) longOnes.add(Math.floor(rnd() * n))
  const rays: Pt[][] = []
  const jitter = rnd() * 6
  for (let k = 0; k < n; k++) {
    const base = ((k + (rnd() - 0.5) * 0.55) / n) * Math.PI * 2 + jitter
    let a = base
    let r = 5
    const reach = longOnes.has(k) ? R * (0.72 + rnd() * 0.28) : R * (0.16 + rnd() * 0.34)
    const pts: Pt[] = [{ r, a }]
    while (r < reach) {
      r += 9 + rnd() * 20 + r * 0.05
      a += (rnd() - 0.5) * 0.1
      pts.push({ r: Math.min(r, reach), a })
    }
    rays.push(pts)
  }
  const at = (ray: Pt[], radius: number): [number, number] | null => {
    if (radius > ray[ray.length - 1].r + 0.01) return null
    let i = 1
    while (i < ray.length - 1 && ray[i].r < radius) i++
    const p0 = ray[i - 1], p1 = ray[i]
    const t = Math.min(1, Math.max(0, (radius - p0.r) / Math.max(0.001, p1.r - p0.r)))
    return xy(radius, p0.a + (p1.a - p0.a) * t)
  }

  type Crack = { d: string; delay: number; dur: number }
  const main: Crack[] = []
  const fine: Crack[] = []
  const facets: string[] = []

  rays.forEach((ray, k) => {
    const d = 'M' + ray.map((p) => xy(p.r, p.a).map(f).join(' ')).join(' L')
    main.push({ d, delay: (ray[ray.length - 1].r / R) * 0.06, dur: 0.1 + (ray[ray.length - 1].r / R) * 0.22 })
    // short side cracks that split off the main ones, mostly close to the hole
    if (ray.length > 2 && rnd() < 0.7) {
      const idx = 1 + Math.floor(rnd() * Math.min(ray.length - 2, 4))
      const p = ray[idx]
      let [x, y] = xy(p.r, p.a)
      let a = p.a + (rnd() < 0.5 ? -1 : 1) * (0.4 + rnd() * 0.5)
      let path = `M${f(x)} ${f(y)}`
      const segs = 2 + Math.floor(rnd() * 2)
      for (let s = 0; s < segs; s++) {
        const len = 8 + rnd() * 14
        a += (rnd() - 0.5) * 0.35
        x += Math.cos(a) * len; y += Math.sin(a) * len
        path += ` L${f(x)} ${f(y)}`
      }
      fine.push({ d: path, delay: 0.02 + (p.r / R) * 0.15, dur: 0.1 })
    }
  })

  // concentric rings: tight and complete near the hole, broken and rare further out
  const rings = [11, 20, 31, 44, 59, 77, 98, 124, 156, 196, 240].filter((r) => r < R)
  rings.forEach((r0, j) => {
    const keep = Math.max(0.12, 0.95 - (r0 / R) * 0.85)
    for (let k = 0; k < n; k++) {
      const k2 = (k + 1) % n
      const A = at(rays[k], r0 * (0.95 + rnd() * 0.1)), B = at(rays[k2], r0 * (0.95 + rnd() * 0.1))
      if (A && B && rnd() < keep) {
        const mx = (A[0] + B[0]) / 2 + (rnd() - 0.5) * (3 + r0 * 0.05), my = (A[1] + B[1]) / 2 + (rnd() - 0.5) * (3 + r0 * 0.05)
        fine.push({ d: `M${f(A[0])} ${f(A[1])} L${f(mx)} ${f(my)} L${f(B[0])} ${f(B[1])}`, delay: 0.03 + (r0 / R) * 0.2 + rnd() * 0.03, dur: 0.1 })
      }
      const r1 = rings[j + 1]
      const C = r1 ? at(rays[k2], r1) : null, D = r1 ? at(rays[k], r1) : null
      if (A && B && C && D && r0 < R * 0.6 && rnd() < 0.3) {
        facets.push(`<polygon points="${[A, B, C, D].map((q) => q.map(f).join(',')).join(' ')}" fill="rgba(255,255,255,${(0.05 + rnd() * 0.1).toFixed(3)})"/>`)
      }
    }
  })

  // the crushed crater: small bright shards packed around the hole
  const crater: string[] = []
  for (let k = 0; k < n; k++) {
    const k2 = (k + 1) % n
    const A = at(rays[k], 6), B = at(rays[k2], 6), C = at(rays[k2], 15 + rnd() * 14), D = at(rays[k], 15 + rnd() * 14)
    if (!A || !B || !C || !D) continue
    crater.push(`<polygon points="${[A, B, C, D].map((q) => q.map(f).join(',')).join(' ')}" fill="rgba(255,255,255,${(0.14 + rnd() * 0.36).toFixed(2)})" stroke="rgba(255,255,255,.55)" stroke-width=".5"/>`)
  }
  for (let i = 0; i < 14; i++) {
    const a = rnd() * Math.PI * 2, r = 10 + rnd() * 34, s = 2.5 + rnd() * 6
    const [x, y] = xy(r, a)
    const pts = [0, 1, 2].map((q) => { const aa = rnd() * Math.PI * 2; return `${f(x + Math.cos(aa) * s)},${f(y + Math.sin(aa) * s)}` }).join(' ')
    crater.push(`<polygon points="${pts}" fill="rgba(255,255,255,${(0.35 + rnd() * 0.4).toFixed(2)})" stroke="rgba(0,0,0,.35)" stroke-width=".4"/>`)
  }

  const path = (c: Crack, cls: string) => `<path class="d ${cls}" pathLength="1" d="${c.d}" style="animation-delay:${c.delay.toFixed(3)}s;animation-duration:${c.dur.toFixed(3)}s"/>`
  const all = [...main.map((c) => path(c, 'm')), ...fine.map((c) => path(c, 'f'))].join('')
  const id = 'g' + (seed % 100000)

  return `<svg class="crack" width="${vw}" height="${vh}" viewBox="0 0 ${vw} ${vh}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${R}" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".3" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${id})" class="whiten"/>
  <g class="facets">${facets.join('')}</g>
  <g class="shadow" transform="translate(1 1.3)" fill="none" stroke="rgba(0,0,0,.55)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${all}</g>
  <g class="light" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round">${all}</g>
  <g class="crater">${crater.join('')}</g>
  <ellipse cx="${cx}" cy="${cy}" rx="5.5" ry="4.8" fill="rgba(0,0,0,.8)" stroke="rgba(255,255,255,.9)" stroke-width="1.1"/>
</svg>`
}
