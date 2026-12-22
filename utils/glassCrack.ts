// Procedural "shattered glass" for the hero shot: a bullet impact with radial cracks, branching cracks,
// concentric spider-web rings, pale glass facets and a crushed crater, returned as an SVG string.
// Each crack carries a delay so the damage visibly travels outward from the impact in a fraction of a second.

type Pt = { r: number; a: number }

export function crackSvg(cx: number, cy: number, vw: number, vh: number, seed = Math.floor(Math.random() * 1e9)) {
  let st = seed >>> 0
  const rnd = () => ((st = (st * 1664525 + 1013904223) >>> 0) / 4294967296)
  // The damage stays local to the impact: it reaches about a third of the screen, not the whole window.
  const R = Math.min(Math.max(Math.min(vw, vh) * 0.4, 165), 320)
  const xy = (r: number, a: number): [number, number] => [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
  const f = (n: number) => n.toFixed(1)

  // radial cracks
  const n = 9 + Math.floor(rnd() * 3)
  const rays: Pt[][] = []
  const jitter = rnd() * 6
  for (let k = 0; k < n; k++) {
    const base = ((k + (rnd() - 0.5) * 0.5) / n) * Math.PI * 2 + jitter
    let a = base
    let r = 6
    const reach = R * (0.45 + rnd() * 0.55)
    const pts: Pt[] = [{ r, a }]
    while (r < reach) {
      r += 22 + rnd() * 46 + r * 0.04
      a += (rnd() - 0.5) * 0.075
      pts.push({ r, a })
    }
    rays.push(pts)
  }
  const at = (ray: Pt[], radius: number): [number, number] | null => {
    if (radius > ray[ray.length - 1].r) return null
    let i = 1
    while (i < ray.length - 1 && ray[i].r < radius) i++
    const p0 = ray[i - 1], p1 = ray[i]
    const t = Math.min(1, Math.max(0, (radius - p0.r) / (p1.r - p0.r)))
    return xy(radius, p0.a + (p1.a - p0.a) * t)
  }

  const main: { d: string; delay: number; dur: number; w: number }[] = []
  const fine: { d: string; delay: number; dur: number; w: number }[] = []
  const facets: string[] = []

  rays.forEach((ray, k) => {
    const d = 'M' + ray.map((p) => xy(p.r, p.a).map(f).join(' ')).join(' L')
    main.push({ d, delay: rnd() * 0.02, dur: 0.16 + rnd() * 0.18, w: 1 })
    // one or two branches that split off the main crack
    const count = rnd() < 0.55 ? 1 : 0
    for (let b = 0; b < count; b++) {
      const idx = 2 + Math.floor(rnd() * Math.max(1, ray.length - 5))
      const p = ray[idx]
      if (!p) continue
      let [x, y] = xy(p.r, p.a)
      let a = p.a + (rnd() < 0.5 ? -1 : 1) * (0.35 + rnd() * 0.45)
      const segs = 2 + Math.floor(rnd() * 3)
      let path = `M${f(x)} ${f(y)}`
      for (let s = 0; s < segs; s++) {
        const len = 14 + rnd() * 24
        a += (rnd() - 0.5) * 0.3
        x += Math.cos(a) * len; y += Math.sin(a) * len
        path += ` L${f(x)} ${f(y)}`
      }
      fine.push({ d: path, delay: 0.03 + (p.r / R) * 0.22, dur: 0.12 + rnd() * 0.1, w: 0.8 })
    }
  })

  // concentric rings (the spider web), joining neighbouring radial cracks
  const rings = [28, 58, 96, 146, 210, 290].filter((r) => r < R * 0.9)
  rings.forEach((r0, j) => {
    for (let k = 0; k < n; k++) {
      const k2 = (k + 1) % n
      const ra = r0 * (0.94 + rnd() * 0.12), rb = r0 * (0.94 + rnd() * 0.12)
      const A = at(rays[k], ra), B = at(rays[k2], rb)
      if (A && B && rnd() < 0.7) {
        const mx = (A[0] + B[0]) / 2 + (rnd() - 0.5) * (6 + r0 * 0.05), my = (A[1] + B[1]) / 2 + (rnd() - 0.5) * (6 + r0 * 0.05)
        fine.push({ d: `M${f(A[0])} ${f(A[1])} L${f(mx)} ${f(my)} L${f(B[0])} ${f(B[1])}`, delay: 0.05 + j * 0.035 + rnd() * 0.05, dur: 0.14, w: 0.75 })
      }
      // pale glass panes between this ring and the next
      const r1 = rings[j + 1]
      const C = r1 ? at(rays[k2], r1) : null, D = r1 ? at(rays[k], r1) : null
      if (A && B && C && D && rnd() < 0.3) {
        facets.push(`<polygon points="${[A, B, C, D].map((p) => p.map(f).join(',')).join(' ')}" fill="rgba(255,255,255,${(0.035 + rnd() * 0.075).toFixed(3)})"/>`)
      }
    }
  })

  // the crushed crater: tiny shards around the hole
  const crater: string[] = []
  for (let k = 0; k < n; k++) {
    const k2 = (k + 1) % n
    const A = at(rays[k], 7), B = at(rays[k2], 7), C = at(rays[k2], 26 + rnd() * 14), D = at(rays[k], 26 + rnd() * 14)
    if (!A || !B || !C || !D) continue
    crater.push(`<polygon points="${[A, B, C, D].map((p) => p.map(f).join(',')).join(' ')}" fill="rgba(255,255,255,${(0.1 + rnd() * 0.3).toFixed(2)})" stroke="rgba(255,255,255,.5)" stroke-width=".5"/>`)
  }

  const path = (c: { d: string; delay: number; dur: number }, cls: string) =>
    `<path class="d ${cls}" pathLength="1" d="${c.d}" style="animation-delay:${c.delay.toFixed(3)}s;animation-duration:${c.dur.toFixed(3)}s"/>`
  const all = [...main.map((c) => ({ c, cls: 'm' })), ...fine.map((c) => ({ c, cls: 'f' }))]
  const shadow = all.map(({ c, cls }) => path(c, cls)).join('')
  const light = all.map(({ c, cls }) => path(c, cls)).join('')
  const id = 'g' + (seed % 100000)

  return `<svg class="crack" width="${vw}" height="${vh}" viewBox="0 0 ${vw} ${vh}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${R}" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".35" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${id})" class="whiten"/>
  <g class="facets">${facets.join('')}</g>
  <g class="shadow" transform="translate(1.2 1.5)" fill="none" stroke="rgba(0,0,0,.55)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${shadow}</g>
  <g class="light" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round">${light}</g>
  <g class="crater">${crater.join('')}</g>
  <ellipse cx="${cx}" cy="${cy}" rx="6.5" ry="5.5" fill="rgba(0,0,0,.75)" stroke="rgba(255,255,255,.9)" stroke-width="1.2"/>
</svg>`
}
