// Realistic striker-fired 9mm pistol, built procedurally (no model file).
//  - Frame side profile is traced from a real pistol photo, so the silhouette (beavertail, undercut, trigger guard,
//    finger grooves, grip angle) is the real thing rather than a guess.
//  - The slide is a lofted solid with real geometry: serration grooves, an ejection port with the barrel hood in it,
//    rounded shoulders and ends. Frame and grip are bevelled extrusions with creased normals, so edges catch light.
//  - Grip stippling is a generated normal map; slide finish has a fine grain roughness map.
// Units are centimetres. x = barrel axis (muzzle +x), y = up, z = width. The camera looks down -z.
// Slide bottom is y = 1.0, slide top y = 3.15, bore axis y = 2.3.
import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type V2 = [number, number]

/** Overall length (muzzle to heel) and the offset that centres the whole gun on its pivot. */
export const PISTOL_LEN = 18.9
export const PISTOL_OFFSET = new THREE.Vector3(1.25, 1.85, 0)

// ── Glock 19 proportions ──
// The traced photo is a full-size (17) frame. A 19 has a 17.4 cm slide (vs 18.6), a 10.2 cm barrel and a grip about 1.2 cm shorter
// (128 mm overall height), so the dust cover is shortened ahead of the trigger guard and the grip is shortened below the finger grooves.
const SHORT = 1.2
function toCompact([x, y]: V2): V2 {
  if (x > 3.3 && y > -0.9) x -= SHORT
  y += SHORT * Math.min(1, Math.max(0, (-3.5 - y) / 2.0))
  return [Math.round(x * 100) / 100, Math.round(y * 100) / 100]
}

// ── traced outlines (cm) ───────────────────────────────────────
const FRAME_OUTLINE: V2[] = ([
  [9.22, 0.95], [9.24, 0.36], [9.18, -0.04], [9.1, -0.15], [9.0, -0.26], [8.72, -0.39], [8.24, -0.48], [7.16, -0.57], [3.26, -0.63], [2.88, -0.67],
  [2.5, -0.83], [2.39, -0.93], [2.31, -1.06], [2.24, -1.23], [2.21, -1.42], [2.2, -2.02], [2.24, -2.4], [2.33, -2.92], [2.43, -3.32], [2.39, -3.41],
  [2.26, -3.5], [1.64, -3.55], [-1.33, -3.62], [-1.78, -3.55], [-2.39, -3.28], [-2.54, -3.25], [-2.91, -3.26], [-3.08, -3.34], [-3.26, -3.52],
  [-3.36, -3.67], [-3.5, -4.11], [-3.74, -4.67], [-3.77, -4.87], [-3.71, -5.17], [-3.78, -5.24], [-4.08, -5.41], [-4.2, -5.54], [-4.23, -5.81],
  [-4.5, -6.54], [-4.5, -6.67], [-4.45, -6.9], [-4.51, -6.97], [-4.75, -7.09], [-4.86, -7.21], [-4.9, -7.48], [-5.07, -7.93], [-5.29, -8.27],
  [-5.37, -8.47], [-5.4, -8.7], [-5.34, -9.04], [-5.36, -9.17], [-5.49, -9.38], [-5.66, -9.51], [-5.84, -9.56], [-6.08, -9.58], [-10.01, -9.57],
  [-10.18, -9.54], [-10.33, -9.47], [-10.51, -9.32], [-10.62, -9.15], [-10.68, -9.0], [-10.71, -8.79], [-10.64, -8.09], [-10.59, -7.83],
  [-10.38, -7.24], [-9.94, -6.34], [-9.11, -5.11], [-8.65, -4.3], [-8.5, -3.93], [-8.44, -3.62], [-8.22, -3.0], [-8.01, -2.17], [-7.97, -2.11],
  [-7.8, -2.0], [-7.71, -1.82], [-7.66, -1.17], [-7.71, -0.75], [-7.81, -0.48], [-8.01, -0.18], [-8.33, 0.12], [-8.78, 0.37], [-9.33, 0.59],
  [-9.38, 0.68], [-9.38, 0.85], [-9.22, 0.9], [-9.15, 1.3], [9.15, 1.3],
] as V2[]).map(toCompact)
/** Trigger-guard opening (the trigger blade sits in it). */
const GUARD_HOLE: V2[] = [
  [1.71, -1.36], [1.56, -1.08], [1.35, -0.87], [0.86, -0.65], [-0.5, -0.72], [-1.5, -0.95], [-2.3, -1.3], [-2.42, -1.72], [-2.45, -2.24],
  [-2.2, -2.73], [-1.99, -2.95], [-1.71, -3.1], [-1.19, -3.19], [0.92, -3.13], [1.35, -2.95], [1.68, -2.55], [1.74, -2.33],
]
const TRIGGER: V2[] = [
  [-1.13, -0.7], [-1.13, -0.77], [-1.32, -1.2], [-1.41, -1.72], [-1.35, -2.0], [-1.07, -2.61], [-1.1, -2.73], [-1.25, -2.76], [-1.25, -2.92],
  [-1.44, -2.85], [-1.74, -2.55], [-1.99, -2.09], [-2.14, -1.69], [-2.11, -1.51], [-2.2, -1.42], [-2.29, -1.45], [-2.3, -0.7],
]
/** Rear half of the frame that gets the wide, rounded grip "pillow". */
const GRIP_PILLOW: V2[] = ([
  [-1.6, 0.62], [-1.6, -0.55], [-2.15, -1.1], [-2.5, -1.7], [-2.5, -2.5], [-2.3, -2.95], [-1.85, -3.2], [-1.78, -3.55], [-2.39, -3.28], [-2.54, -3.25],
  [-2.91, -3.26], [-3.08, -3.34], [-3.26, -3.52], [-3.36, -3.67], [-3.5, -4.11], [-3.74, -4.67], [-3.77, -4.87], [-3.71, -5.17], [-3.78, -5.24], [-4.08, -5.41], [-4.2, -5.54], [-4.23, -5.81],
  [-4.5, -6.54], [-4.5, -6.67], [-4.45, -6.9], [-4.51, -6.97], [-4.75, -7.09], [-4.86, -7.21], [-4.9, -7.48], [-5.07, -7.93], [-5.29, -8.27],
  [-5.37, -8.47], [-5.4, -8.7], [-5.34, -9.04], [-5.36, -9.17], [-5.49, -9.38], [-5.66, -9.51], [-5.84, -9.56], [-6.08, -9.58], [-10.01, -9.57], [-10.18, -9.54], [-10.33, -9.47], [-10.51, -9.32], [-10.62, -9.15], [-10.68, -9.0],
  [-10.71, -8.79], [-10.64, -8.09], [-10.59, -7.83], [-10.38, -7.24], [-9.94, -6.34], [-9.11, -5.11], [-8.65, -4.3], [-8.5, -3.93], [-8.44, -3.62],
  [-8.22, -3.0], [-8.01, -2.17], [-7.97, -2.11], [-7.8, -2.0], [-7.71, -1.82], [-7.66, -1.17], [-7.71, -0.75], [-7.81, -0.48], [-8.01, -0.18],
  [-8.33, 0.12], [-8.78, 0.37], [-9.33, 0.59], [-9.38, 0.62],
] as V2[]).map(toCompact)
/** Back-strap outline (top to bottom), used to lay a textured strip that hugs it. */
const BACKSTRAP: V2[] = ([
  [-8.44, -3.62], [-8.65, -4.3], [-9.11, -5.11], [-9.94, -6.34], [-10.38, -7.24], [-10.59, -7.83], [-10.64, -8.09], [-10.71, -8.79], [-10.66, -9.1],
] as V2[]).map(toCompact)
const GRIP_PANEL: V2[] = ([[-4.35, -3.3], [-7.75, -3.05], [-10.15, -8.75], [-6.0, -8.75]] as V2[]).map(toCompact)

// ── geometry helpers ───────────────────────────────────────────
function shapeFrom(pts: V2[], holes: V2[][] = []) {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))
  for (const h of holes) s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))))
  return s
}

function rounded(pts: V2[], r: number, seg = 5): V2[] {
  const out: V2[] = []
  const n = pts.length
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n]
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1])
    const ra = Math.min(r, da / 2), rb = Math.min(r, db / 2)
    const s: V2 = [p[0] + ((a[0] - p[0]) / da) * ra, p[1] + ((a[1] - p[1]) / da) * ra]
    const e: V2 = [p[0] + ((b[0] - p[0]) / db) * rb, p[1] + ((b[1] - p[1]) / db) * rb]
    for (let k = 0; k <= seg; k++) {
      const t = k / seg
      out.push([(1 - t) ** 2 * s[0] + 2 * (1 - t) * t * p[0] + t * t * e[0], (1 - t) ** 2 * s[1] + 2 * (1 - t) * t * p[1] + t * t * e[1]])
    }
  }
  return out
}

/** A ribbon that follows a 2D polyline and spans z ± halfWidth, set just off the surface; UVs are in cm so a stipple texture tiles evenly. */
function ribbon(line: V2[], halfWidth: number, offset: number, crown = 0) {
  const pos: number[] = [], nrm: number[] = [], uv: number[] = [], idx: number[] = []
  const cols = crown > 0 ? 9 : 2
  let run = 0
  line.forEach((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)]
    let tx = b[0] - a[0], ty = b[1] - a[1]
    const len = Math.hypot(tx, ty) || 1
    tx /= len; ty /= len
    let nx = ty, ny = -tx
    if (nx > 0) { nx = -nx; ny = -ny } // outward = towards the rear
    if (i > 0) run += Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1])
    for (let c = 0; c < cols; c++) {
      const z = -halfWidth + (2 * halfWidth * c) / (cols - 1)
      // a crowned strap: it bulges outward in the middle, so light rolls across it instead of flashing off a flat band
      const u = z / halfWidth
      const off = offset + crown * (1 - u * u)
      const nzs = (2 * crown * z) / (halfWidth * halfWidth)
      const nl = Math.hypot(nx, ny, nzs)
      pos.push(p[0] + nx * off, p[1] + ny * off, z)
      nrm.push(nx / nl, ny / nl, nzs / nl)
      uv.push(z, run)
    }
    if (i > 0) {
      const k = i * cols
      for (let c = 0; c < cols - 1; c++) idx.push(k - cols + c, k - cols + c + 1, k + c + 1, k - cols + c, k + c + 1, k + c)
    }
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  return g
}

/** Bevelled extrusion, centred on z = 0, silhouette exactly the given outline, creased normals. */
function ext(shape: THREE.Shape, depth: number, bevel = 0.1, seg = 4) {
  const b = Math.min(bevel, depth / 2 - 0.002)
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.002, depth - b * 2), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: seg, curveSegments: 10,
  })
  g.translate(0, 0, -(depth - b * 2) / 2)
  const out = toCreasedNormals(g, 0.62)
  // Big flat side faces must stay flat: smoothing them into the bevel makes diagonal shading streaks.
  const pos = out.attributes.position as THREE.BufferAttribute
  const nrm = out.attributes.normal as THREE.BufferAttribute
  const zTop = depth / 2, eps = 1e-3
  for (let i = 0; i < pos.count; i += 3) {
    const z0 = pos.getZ(i), z1 = pos.getZ(i + 1), z2 = pos.getZ(i + 2)
    for (const side of [1, -1]) {
      if (Math.abs(z0 - side * zTop) < eps && Math.abs(z1 - side * zTop) < eps && Math.abs(z2 - side * zTop) < eps) {
        for (let k = 0; k < 3; k++) nrm.setXYZ(i + k, 0, 0, side)
      }
    }
  }
  return out
}

function rbox(w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material, r = 0.05) {
  const rr = Math.min(r, w / 2 - 0.001, h / 2 - 0.001)
  const m = new THREE.Mesh(ext(shapeFrom(rounded([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], rr, 3)), d, Math.min(r, d / 2 - 0.002), 2), mat)
  m.position.set(x, y, z)
  return m
}

function cyl(axis: 'x' | 'y' | 'z', r: number, len: number, x: number, y: number, z: number, mat: THREE.Material, seg = 28) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat)
  if (axis === 'x') m.rotation.z = Math.PI / 2
  if (axis === 'z') m.rotation.x = Math.PI / 2
  m.position.set(x, y, z)
  return m
}

/** Extrude a profile drawn in (z, y) along x, from x0 to x1. */
function extX(shape: THREE.Shape, x0: number, x1: number, bevel = 0.06) {
  const g = ext(shape, x1 - x0, bevel, 3)
  g.rotateY(Math.PI / 2)
  g.translate((x0 + x1) / 2, 0, 0)
  return g
}

// ── textures ───────────────────────────────────────────────────
function normalFromHeight(h: Float32Array, n: number, strength: number) {
  const c = document.createElement('canvas')
  c.width = c.height = n
  const ctx = c.getContext('2d')!
  const img = ctx.createImageData(n, n)
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const l = h[y * n + ((x - 1 + n) % n)], r = h[y * n + ((x + 1) % n)]
      const u = h[((y - 1 + n) % n) * n + x], d = h[((y + 1) % n) * n + x]
      const dx = (r - l) * strength, dy = (d - u) * strength
      const len = Math.hypot(dx, dy, 1)
      const i = (y * n + x) * 4
      img.data[i] = (-dx / len * 0.5 + 0.5) * 255
      img.data[i + 1] = (dy / len * 0.5 + 0.5) * 255
      img.data[i + 2] = (1 / len * 0.5 + 0.5) * 255
      img.data[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  return t
}

// Small seeded generator so every load builds the identical surface.
function rngFrom(seed: number) { let st = seed >>> 0; return () => ((st = (st * 1664525 + 1013904223) >>> 0) / 4294967296) }

/** Tileable smooth value noise in 0..1 with roughly `cell`-pixel features. */
function noiseField(n: number, cell: number, rand: () => number) {
  const g = Math.max(2, Math.round(n / cell))
  const grid = new Float32Array(g * g)
  for (let i = 0; i < grid.length; i++) grid[i] = rand()
  const out = new Float32Array(n * n)
  const sm = (t: number) => t * t * (3 - 2 * t)
  for (let y = 0; y < n; y++) {
    const fy = (y / n) * g, y0 = Math.floor(fy), ty = sm(fy - y0), y1 = (y0 + 1) % g
    for (let x = 0; x < n; x++) {
      const fx = (x / n) * g, x0 = Math.floor(fx), tx = sm(fx - x0), x1 = (x0 + 1) % g
      const a = grid[y0 * g + x0] + (grid[y0 * g + x1] - grid[y0 * g + x0]) * tx
      const b = grid[y1 * g + x0] + (grid[y1 * g + x1] - grid[y1 * g + x0]) * tx
      out[y * n + x] = a + (b - a) * ty
    }
  }
  return out
}

/** Tileable cellular ("pebble") height field: a dome per cell, like the molded texture on a polymer frame. */
function pebbleField(n: number, cells: number, rand: () => number) {
  const jx = new Float32Array(cells * cells), jy = new Float32Array(cells * cells)
  for (let i = 0; i < jx.length; i++) { jx[i] = 0.15 + rand() * 0.7; jy[i] = 0.15 + rand() * 0.7 }
  const size = n / cells
  const out = new Float32Array(n * n)
  for (let y = 0; y < n; y++) {
    const cy = Math.floor(y / size)
    for (let x = 0; x < n; x++) {
      const cx = Math.floor(x / size)
      let d1 = 1e9, d2 = 1e9
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const gx = cx + dx, gy = cy + dy
        const idx = ((gy + cells) % cells) * cells + ((gx + cells) % cells)
        const d = Math.hypot(x - (gx + jx[idx]) * size, y - (gy + jy[idx]) * size)
        if (d < d1) { d2 = d1; d1 = d } else if (d < d2) d2 = d
      }
      // dome in the middle of each cell, a thin crease where two cells meet
      const dome = Math.max(0, 1 - d1 / (size * 0.62))
      const crease = Math.min(1, (d2 - d1) / (size * 0.18))
      out[y * n + x] = dome * dome * (3 - 2 * dome) * (0.55 + 0.45 * crease)
    }
  }
  return out
}

/** Thin random scratches (0..1), mostly along the slide, drawn as anti-aliased lines. */
function scratchField(n: number, count: number, rand: () => number, spread = 0.35) {
  const c = document.createElement('canvas')
  c.width = c.height = n
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, n, n)
  ctx.lineCap = 'round'
  for (let i = 0; i < count; i++) {
    const x = rand() * n, y = rand() * n
    const len = 14 + Math.pow(rand(), 2.2) * n * 0.22
    const ang = (rand() - 0.5) * spread + (rand() < 0.12 ? Math.PI / 2 : 0)
    ctx.strokeStyle = `rgba(255,255,255,${0.12 + rand() * 0.7})`
    ctx.lineWidth = 0.5 + rand() * 1.1
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); ctx.stroke()
  }
  const px = ctx.getImageData(0, 0, n, n).data
  const out = new Float32Array(n * n)
  for (let i = 0; i < out.length; i++) out[i] = px[i * 4] / 255
  return out
}

function grayTexture(n: number, f: (i: number) => number, srgb = false) {
  const c = document.createElement('canvas')
  c.width = c.height = n
  const ctx = c.getContext('2d')!
  const img = ctx.createImageData(n, n)
  for (let i = 0; i < n * n; i++) {
    const v = Math.max(0, Math.min(255, f(i)))
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v
    img.data[i * 4 + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** Pyramid stippling for the grip panels, on top of a molded-pebble base so the dots read as moulded plastic. */
function stippleNormal() {
  const n = 256, cell = 64
  const rand = rngFrom(11)
  const peb = pebbleField(n, 20, rand)
  const fine = noiseField(n, 3, rand)
  const h = new Float32Array(n * n)
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const row = Math.floor(y / cell)
      const off = row % 2 ? cell / 2 : 0
      const cx = Math.floor((x - off + n) / cell) * cell + off + cell / 2
      const cy = row * cell + cell / 2
      let dx = Math.abs(x - cx); dx = Math.min(dx, n - dx)
      const dy = Math.abs(y - cy)
      h[y * n + x] = Math.max(0, 1 - Math.max(dx, dy) / 22) + peb[y * n + x] * 0.16 + fine[y * n + x] * 0.05
    }
  }
  return normalFromHeight(h, n, 2.6)
}

/** Fine grain used as the micro-normal on small polymer parts and the roughness map on anodised parts. */
function grainTextures() {
  const n = 256
  const rand = rngFrom(3)
  const mid = noiseField(n, 6, rand)
  const h = new Float32Array(n * n)
  for (let i = 0; i < h.length; i++) h[i] = rand() * 0.75 + mid[i] * 0.25
  const normal = normalFromHeight(h, n, 0.9)
  const rough = grayTexture(n, (i) => 175 + h[i] * 80)
  return { normal, rough }
}

/** Molded polymer: a field of small domes with a fine grit between them. */
function polymerNormal() {
  const n = 512
  const rand = rngFrom(21)
  const peb = pebbleField(n, 15, rand)
  const fine = noiseField(n, 2, rand)
  const mid = noiseField(n, 9, rand)
  const h = new Float32Array(n * n)
  for (let i = 0; i < h.length; i++) h[i] = peb[i] * 0.62 + fine[i] * 0.2 + mid[i] * 0.18
  return normalFromHeight(h, n, 2.4)
}

/**
 * The satin nitride finish of a used pistol: micro grit, cloudy unevenness in the gloss, fine holster scratches that are
 * shinier than the surrounding coating, and faint oily smudges. One 1024 px tile covers about 8 cm of slide.
 */
function wearTextures() {
  const n = 1024
  const rand = rngFrom(7)
  const fine = noiseField(n, 1.5, rand)
  const mid = noiseField(n, 12, rand)
  const big = noiseField(n, 110, rand)
  const smudge = noiseField(n, 46, rand)
  const sc = scratchField(n, 340, rand)
  const h = new Float32Array(n * n)
  for (let i = 0; i < h.length; i++) h[i] = fine[i] * 0.6 + mid[i] * 0.1 + big[i] * 0.06 - sc[i] * 0.5
  const normal = normalFromHeight(h, n, 0.8)
  const rough = grayTexture(n, (i) => {
    const sm = Math.max(0, Math.min(1, (smudge[i] - 0.6) / 0.25))
    return 205 + (big[i] - 0.5) * 36 + (fine[i] - 0.5) * 28 + (mid[i] - 0.5) * 14 - sm * 12 - sc[i] * 120
  })
  const color = grayTexture(n, (i) => 228 + (big[i] - 0.5) * 14 + (mid[i] - 0.5) * 8 + (fine[i] - 0.5) * 10 + sc[i] * 52, true)
  for (const t of [normal, rough, color]) t.repeat.set(0.35, 0.35)
  return { normal, rough, color }
}

function textDecal(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, W: number, H: number) => void, color = '#b4b9bf', metal = 0.7) {
  const W = Math.round(w * 160), H = Math.round(h * 160)
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.textBaseline = 'middle'
  draw(ctx, W, H)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  const mat = new THREE.MeshStandardMaterial({ map: tex, color, metalness: metal, roughness: 0.45, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat)
}

function makeGlow(color = '#ff3a24', size = 0.9) {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')!
  const grd = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  grd.addColorStop(0, color)
  grd.addColorStop(0.2, color + 'aa')
  grd.addColorStop(1, color + '00')
  ctx.fillStyle = grd
  ctx.fillRect(0, 0, 64, 64)
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }))
  s.scale.set(size, size, 1)
  return s
}

// ── materials ──────────────────────────────────────────────────
export type PistolFinish = 'black' | 'fde' | 'odg' | 'stainless' | 'tungsten'

function pistolMaterials(finish: PistolFinish) {
  const grain = grainTextures()
  const wear = wearTextures()
  const poly = polymerNormal()
  poly.repeat.set(1, 1)
  const stipple = stippleNormal()
  stipple.repeat.set(1 / 0.7, 1 / 0.7)
  stipple.rotation = THREE.MathUtils.degToRad(-17)
  stipple.center.set(0, 0)
  grain.normal.repeat.set(3, 3)
  grain.rough.repeat.set(3, 3)
  const frameColor = { black: '#08090a', fde: '#7a6448', odg: '#4a5240', stainless: '#1b1c1e', tungsten: '#3d4146' }[finish]
  const slideColor = { black: '#33363a', fde: '#33363a', odg: '#33363a', stainless: '#b9bec4', tungsten: '#5b6168' }[finish]
  return {
    slide: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(slideColor).multiplyScalar(1.12), map: wear.color, metalness: 0.88, roughness: finish === 'stainless' ? 0.3 : 0.5,
      roughnessMap: wear.rough, normalMap: wear.normal, normalScale: new THREE.Vector2(0.22, 0.22),
      clearcoat: finish === 'stainless' ? 0 : 0.1, clearcoatRoughness: 0.55,
    }),
    frame: new THREE.MeshPhysicalMaterial({ color: frameColor, metalness: 0, roughness: 0.84, specularIntensity: 0.55, normalMap: poly, normalScale: new THREE.Vector2(0.55, 0.55), sheen: 0.1, sheenRoughness: 0.7, sheenColor: new THREE.Color('#17191c') }),
    grip: new THREE.MeshPhysicalMaterial({ color: frameColor, metalness: 0, roughness: 0.9, specularIntensity: 0.4, normalMap: stipple, normalScale: new THREE.Vector2(1.0, 1.0) }),
    plate: new THREE.MeshPhysicalMaterial({ color: '#16181b', metalness: 0.55, roughness: 0.6, normalMap: wear.normal, normalScale: new THREE.Vector2(0.25, 0.25) }),
    polymer: new THREE.MeshPhysicalMaterial({ color: '#141517', metalness: 0, roughness: 0.5, normalMap: poly, normalScale: new THREE.Vector2(0.4, 0.4) }),
    trigger: new THREE.MeshPhysicalMaterial({ color: '#141516', metalness: 0, roughness: 0.55 }),
    steel: new THREE.MeshStandardMaterial({ color: '#9ca2a8', metalness: 1, roughness: 0.3 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: '#4b5056', metalness: 1, roughness: 0.38 }),
    barrel: new THREE.MeshStandardMaterial({ color: '#2a2d31', metalness: 0.9, roughness: 0.4 }),
    hood: new THREE.MeshStandardMaterial({ color: '#25282c', metalness: 0.85, roughness: 0.5 }),
    extractor: new THREE.MeshStandardMaterial({ color: '#34383d', metalness: 0.9, roughness: 0.45 }),
    spring: new THREE.MeshStandardMaterial({ color: '#b8bdc2', metalness: 1, roughness: 0.22 }),
    cavity: new THREE.MeshStandardMaterial({ color: '#08090a', metalness: 0.2, roughness: 0.8 }),
    groove: new THREE.MeshStandardMaterial({ color: '#0a0b0c', metalness: 0.3, roughness: 0.7 }),
    anodized: new THREE.MeshPhysicalMaterial({ color: finish === 'fde' ? '#8a7354' : '#26292d', metalness: 0.75, roughness: 0.42, roughnessMap: grain.rough, clearcoat: 0.15 }),
    white: new THREE.MeshStandardMaterial({ color: '#e7e3d8', roughness: 0.5 }),
    tritium: new THREE.MeshBasicMaterial({ color: '#8dff72' }),
    brass: new THREE.MeshStandardMaterial({ color: '#d1a24a', metalness: 1, roughness: 0.25 }),
    copper: new THREE.MeshStandardMaterial({ color: '#b5633a', metalness: 1, roughness: 0.3 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#4f8aa0', metalness: 0.3, roughness: 0.03, transparent: true, opacity: 0.38, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }),
    dot: new THREE.MeshBasicMaterial({ color: '#ff3a24' }),
    rubber: new THREE.MeshStandardMaterial({ color: '#101113', roughness: 0.9 }),
  }
}
type PM = ReturnType<typeof pistolMaterials>

// ── slide (lofted solid with real serration grooves and an ejection port) ──
const SL = { x0: -9.3, x1: 8.1, yb: 1.0, yt: 3.15, zr: 1.27, rc: 0.3, yA: 1.16, yB: 2.84, yP: 2.2, zc: 0.05 }
const BORE_Y = 2.25
const ROD_Y = 1.47
const MUZZLE_R = 0.53
const ROD_R = 0.24
const PORT: [number, number] = [-3.5, 0.95]
const HOOD_X0 = -1.73 // rear window (extractor) ends, barrel hood face begins
// Serrations: 7 wide cuts at the rear (almost vertical), 7 narrower, more slanted ones at the front.
interface Groove { xc: number; slant: number; hw: number }
const GROOVES: Groove[] = [
  ...Array.from({ length: 7 }, (_, i) => ({ xc: -8.05 + i * 0.525, slant: 0.07, hw: 0.16 })),
  ...Array.from({ length: 7 }, (_, i) => ({ xc: 3.95 + i * 0.49, slant: 0.27, hw: 0.14 })),
]
const GROOVE_D = 0.09

interface Stn { x: number; d: number; d2?: number; inset: number; notch: boolean; wall?: 1 | -1; yP?: number }

function slideRing(st: Stn): V2[] {
  const { zr, yb, yt, rc, yA, yB, zc } = SL
  const yP = st.yP ?? SL.yP
  const half = (notch: boolean): V2[] => {
    const p: V2[] = []
    p.push([0, yb], [zr - 0.14, yb], [zr, yb + 0.14], [zr, yA], [zr - st.d, yA], [zr - (st.d2 ?? st.d), yB], [zr, yB], [zr, yt - rc])
    for (const a of [22.5, 45, 67.5]) {
      const t = THREE.MathUtils.degToRad(a)
      p.push([zr - rc + Math.cos(t) * rc, yt - rc + Math.sin(t) * rc])
    }
    p.push([zr - rc, yt], [(zr - rc) / 2, yt], [0, yt])
    if (notch) {
      const f = (k: number) => zr - (zr - zc) * k
      p[5] = [zr, yP]; p[6] = [zr, yP]; p[7] = [zr, yP]
      p[8] = [f(0.25), yP]; p[9] = [f(0.5), yP]; p[10] = [f(0.75), yP]; p[11] = [zc, yP]; p[12] = [zc, yt]; p[13] = [0, yt]
    }
    return p
  }
  const R = half(st.notch)
  const L = half(false)
  const ring: V2[] = [...R]
  for (let i = L.length - 2; i >= 1; i--) ring.push([-L[i][0], L[i][1]])
  if (st.inset > 0) {
    const ym = (yb + yt) / 2, hh = (yt - yb) / 2
    const sz = (zr - st.inset) / zr, sy = (hh - st.inset) / hh
    return ring.map(([z, y]) => [z * sz, ym + (y - ym) * sy] as V2)
  }
  return ring
}

function buildSlideGeometry() {
  const { x0, x1 } = SL
  const endInset = (r: number, d: number) => (d >= r ? 0 : r - Math.sqrt(r * r - (r - d) ** 2))
  const stn: Stn[] = []
  const rearR = 0.2, frontR = 0.16
  for (const d of [0, 0.03, 0.07, 0.12, rearR]) stn.push({ x: x0 + d, d: 0, inset: endInset(rearR, d), notch: false })
  const mids: Stn[] = []
  const prof = (x: number, xc: number, hw: number) => GROOVE_D * Math.min(1, Math.max(0, 1 - (Math.abs(x - xc) - hw * 0.8) / (hw * 0.2)))
  const depthAt = (x: number, upper: boolean) => Math.max(0, ...GROOVES.map((g) => prof(x, g.xc - (upper ? g.slant : 0), g.hw)))
  const crumbs = new Set<number>()
  for (const g of GROOVES) for (const sh of [0, g.slant]) for (const o of [-g.hw, -g.hw * 0.8, g.hw * 0.8, g.hw]) crumbs.add(Math.round((g.xc - sh + o) * 1000) / 1000)
  for (const x of crumbs) mids.push({ x, d: depthAt(x, false), d2: depthAt(x, true), inset: 0, notch: false })
  // port: vertical rear wall, flat floor, then a ramp that climbs out through the top (the angled front edge)
  const ramp: [number, number][] = [[PORT[1], SL.yP], [PORT[1] + 0.1, 2.62], [PORT[1] + 0.2, 3.05]]
  mids.push({ x: PORT[0], d: 0, inset: 0, notch: false }, { x: PORT[0], d: 0, inset: 0, notch: true, wall: 1 })
  for (const [x, yP] of ramp) mids.push({ x, d: 0, inset: 0, notch: true, yP })
  mids.push({ x: PORT[1] + 0.2, d: 0, inset: 0, notch: false, wall: -1 })
  mids.sort((a, b) => a.x - b.x)
  stn.push(...mids)
  for (const d of [frontR, 0.12, 0.07, 0.03, 0]) stn.push({ x: x1 - d, d: 0, inset: endInset(frontR, d), notch: false })

  const pos: number[] = [], uv: number[] = []
  const rings = stn.map(slideRing)
  const n = rings[0].length
  const V = (si: number, i: number) => new THREE.Vector3(stn[si].x, rings[si][i][1], rings[si][i][0])
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, want?: THREE.Vector3) => {
    const nrm = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a))
    if (nrm.lengthSq() < 1e-12) return
    if (want && nrm.dot(want) < 0) { const t = b; b = c; c = t }
    for (const p of [a, b, c]) { pos.push(p.x, p.y, p.z); uv.push(p.x * 0.35, (p.y + p.z * 0.7) * 0.35) }
  }
  for (let s = 0; s < stn.length - 1; s++) {
    const wall = stn[s + 1].wall
    const want = wall ? new THREE.Vector3(wall, 0, 0) : undefined
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      tri(V(s, i), V(s + 1, i), V(s + 1, j), want)
      tri(V(s, i), V(s + 1, j), V(s, j), want)
    }
  }
  const circle = (cz: number, cy: number, r: number) => Array.from({ length: 36 }, (_, k) => new THREE.Vector2(cz + Math.cos((k / 36) * Math.PI * 2) * r, cy + Math.sin((k / 36) * Math.PI * 2) * r))
  const cap = (si: number, dir: 1 | -1, holes: THREE.Vector2[][] = []) => {
    const pts: THREE.Vector2[] = []
    for (const [z, y] of rings[si]) {
      const last = pts[pts.length - 1]
      if (!last || Math.hypot(last.x - z, last.y - y) > 1e-6) pts.push(new THREE.Vector2(z, y))
    }
    if (pts.length > 2 && pts[0].distanceTo(pts[pts.length - 1]) < 1e-6) pts.pop()
    const faces = THREE.ShapeUtils.triangulateShape(pts, holes)
    const all = pts.concat(...holes)
    const want = new THREE.Vector3(dir, 0, 0)
    for (const f of faces) tri(new THREE.Vector3(stn[si].x, all[f[0]].y, all[f[0]].x), new THREE.Vector3(stn[si].x, all[f[1]].y, all[f[1]].x), new THREE.Vector3(stn[si].x, all[f[2]].y, all[f[2]].x), want)
  }
  cap(0, -1)
  cap(stn.length - 1, 1, [circle(0, BORE_Y, MUZZLE_R + 0.03), circle(0, ROD_Y, ROD_R + 0.03)])
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  return toCreasedNormals(g, 0.7)
}

// ── red dot optic (origin at the centre of its base) ───────────
function buildOptic(m: PM) {
  const g = new THREE.Group()
  const L = 3.9
  const base = rbox(L, 0.42, 2.3, 0, 0.21, 0, m.anodized, 0.12)
  g.add(base)
  const outer = rounded([[-1.15, 0.3], [1.15, 0.3], [1.15, 2.15], [-1.15, 2.15]], 0.42)
  const inner = rounded([[-0.84, 0.62], [0.84, 0.62], [0.84, 1.96], [-0.84, 1.96]], 0.3)
  const x0 = -1.5, x1 = 1.95
  g.add(new THREE.Mesh(extX(shapeFrom(outer, [inner]), x0, x1, 0.07), m.anodized))
  // sloped rear roof bridge so the housing reads as one cast body
  g.add(rbox(1.05, 0.35, 2.0, -1.2, 2.0, 0, m.anodized, 0.1))
  // lens
  const lens = new THREE.Mesh(new THREE.ShapeGeometry(shapeFrom(rounded([[-0.85, 0.6], [0.85, 0.6], [0.85, 1.98], [-0.85, 1.98]], 0.3))), m.glass)
  lens.rotation.y = Math.PI / 2
  lens.rotation.z = 0.1
  lens.position.x = x1 - 0.35
  g.add(lens)
  // emitter block and its LED
  g.add(rbox(0.9, 0.3, 0.7, -1.25, 0.56, 0, m.cavity, 0.06))
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), m.dot)
  led.position.set(-0.75, 0.72, 0)
  g.add(led)
  // dot + glow, sitting on the lens
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), m.dot)
  dot.position.set(x1 - 0.4, 1.3, 0)
  dot.name = 'dot'
  g.add(dot)
  const glow = makeGlow()
  glow.position.copy(dot.position)
  glow.name = 'dotGlow'
  g.add(glow)
  // adjustment screws, battery cap and buttons
  g.add(cyl('y', 0.22, 0.06, 0.3, 2.17, 0, m.darkSteel))
  g.add(cyl('z', 0.2, 0.1, -1.25, 1.2, 1.17, m.darkSteel))
  g.add(cyl('z', 0.2, 0.1, -1.25, 1.2, -1.17, m.darkSteel))
  g.add(rbox(0.5, 0.22, 0.12, -0.35, 0.8, 1.18, m.rubber, 0.04))
  g.add(rbox(0.5, 0.22, 0.12, 0.35, 0.8, 1.18, m.rubber, 0.04))
  // mounting screws
  for (const x of [-1.45, 1.45]) for (const z of [-0.78, 0.78]) g.add(cyl('y', 0.14, 0.06, x, 0.43, z, m.steel, 16))
  const mark = textDecal(1.3, 0.3, (c, W, H) => { c.font = `700 ${H * 0.7}px Archivo, Arial, sans-serif`; c.textAlign = 'center'; c.fillText('RMR', W / 2, H / 2) })
  mark.position.set(0.5, 1.9, 1.16)
  g.add(mark)
  return g
}

// ── the pistol ─────────────────────────────────────────────────
export interface PistolParts {
  root: THREE.Group
  parts: Record<'slide' | 'frame' | 'barrel' | 'spring' | 'magazine' | 'optic', THREE.Group>
  explode: Record<string, THREE.Vector3>
  anchors: Record<string, THREE.Vector3>
  /** Handles for the hero's firing effect (all in pistol-root coordinates). */
  fx: { trigger: THREE.Mesh; muzzle: THREE.Vector3; port: THREE.Vector3 }
}

export function buildPistol(finish: PistolFinish = 'black', opts: { optic?: boolean } = {}): PistolParts {
  const m = pistolMaterials(finish)
  const root = new THREE.Group()
  const parts = {
    slide: new THREE.Group(), frame: new THREE.Group(), barrel: new THREE.Group(),
    spring: new THREE.Group(), magazine: new THREE.Group(), optic: new THREE.Group(),
  }
  Object.values(parts).forEach((p) => root.add(p))
  const { x0, x1, yb, yt, zr, rc } = SL
  const both = (fn: (s: 1 | -1) => THREE.Object3D, into: THREE.Group) => { into.add(fn(1)); into.add(fn(-1)) }

  // ── SLIDE ──
  const slide = new THREE.Mesh(buildSlideGeometry(), m.slide)
  parts.slide.add(slide)
  // dark liner so the open muzzle holes look like a real slide interior, not a see-through shell
  const liner = new THREE.Mesh(slide.geometry, new THREE.MeshBasicMaterial({ color: '#040506', side: THREE.BackSide }))
  liner.scale.set(0.992, 0.982, 0.982)
  liner.position.y = ((yb + yt) / 2) * (1 - 0.982)
  parts.slide.add(liner)

  // slide cover plate and firing-pin hole on the rear face
  const plate = rbox(1.9, 1.2, 0.07, x0 - 0.015, 1.72, 0, m.plate, 0.1)
  plate.rotation.y = Math.PI / 2
  parts.slide.add(plate)
  // the slot the plate slides in, the firing-pin hole and the striker's retaining pin
  for (const dz of [-1, 1]) {
    const groove = rbox(0.02, 1.3, 0.03, x0 - 0.005, 1.72, dz * 1.0, m.cavity, 0.005)
    groove.rotation.y = Math.PI / 2
    parts.slide.add(groove)
  }
  const pin = new THREE.Mesh(new THREE.CircleGeometry(0.1, 18), m.cavity)
  pin.rotation.y = -Math.PI / 2
  pin.position.set(x0 - 0.056, 1.95, 0)
  parts.slide.add(pin)
  const pinRing = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.16, 18), m.steel)
  pinRing.rotation.y = -Math.PI / 2
  pinRing.position.set(x0 - 0.055, 1.95, 0)
  parts.slide.add(pinRing)
  const striker = rbox(0.34, 0.05, 0.02, x0 - 0.06, 1.38, 0, m.cavity, 0.01)
  striker.rotation.y = Math.PI / 2
  parts.slide.add(striker)

  // ejection port (from the reference photo): a shallow window. Rear part = extractor under a thin top bridge,
  // front part = the barrel hood's flat face with its serial number just under the slide top.
  const pX1 = PORT[1] - 0.03
  parts.slide.add(rbox(pX1 - PORT[0], 0.05, 1.0, (PORT[0] + pX1) / 2, SL.yP + 0.025, 0.58, m.cavity, 0.01))
  parts.slide.add(rbox(HOOD_X0 - PORT[0], yt - 0.3 - SL.yP, 0.9, (PORT[0] + HOOD_X0) / 2, (SL.yP + yt - 0.3) / 2, 0.52, m.cavity, 0.02))
  parts.slide.add(rbox(1.15, 0.62, 0.2, -2.75, SL.yP + 0.42, 0.95, m.extractor, 0.05))
  parts.slide.add(rbox(0.16, 0.7, 0.2, HOOD_X0 - 0.14, SL.yP + 0.42, 0.95, m.cavity, 0.03))
  const hoodTop = yt - 0.07
  parts.slide.add(rbox(pX1 - HOOD_X0, hoodTop - SL.yP, 0.9, (HOOD_X0 + pX1) / 2, (SL.yP + hoodTop) / 2, 0.55, m.hood, 0.04))
  // thin bridge of slide metal over the extractor window, flush with the slide top
  const arc: V2[] = [15, 30, 45, 60, 75, 90].map((a) => { const t = THREE.MathUtils.degToRad(a); return [-(zr - rc + Math.cos(t) * rc), yt - rc + Math.sin(t) * rc] as V2 })
  const bridge = new THREE.Mesh(extX(shapeFrom([[-SL.zc, 2.93], ...arc, [-SL.zc, yt]]), PORT[0], HOOD_X0, 0.004), m.slide)
  parts.slide.add(bridge)
  const hoodMark = textDecal(1.85, 0.3, (c, W, H) => { c.font = `600 ${H * 0.7}px Archivo, Arial, sans-serif`; c.textAlign = 'center'; c.fillText('SLR4721', W / 2, H / 2) }, '#8a9096', 0.3)
  hoodMark.position.set((HOOD_X0 + pX1) / 2 + 0.02, hoodTop - 0.24, 1.006)
  parts.slide.add(hoodMark)

  // sights
  const sightShape = (len: number, h: number) => shapeFrom([[-len / 2, 0], [len / 2, 0], [len * 0.32, h], [-len * 0.32, h]])
  const rear = new THREE.Group()
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(ext(sightShape(0.85, 0.5), 0.36, 0.04, 2), m.polymer)
    post.position.z = s * 0.37
    rear.add(post)
  }
  const rearBase = new THREE.Mesh(ext(sightShape(0.85, 0.2), 1.1, 0.03, 2), m.polymer)
  for (const s of [-1, 1]) { const o = rbox(0.03, 0.34, 0.05, 0.43, 0.3, s * 0.2, m.white, 0.01); rear.add(o) }
  rear.add(rearBase)
  rear.position.set(-8.2, yt - 0.02, 0)
  parts.slide.add(rear)
  const front = new THREE.Mesh(ext(sightShape(0.7, 0.45), 0.42, 0.05, 2), m.polymer)
  front.position.set(7.2, yt - 0.02, 0)
  parts.slide.add(front)
  const dotW = new THREE.Mesh(new THREE.CircleGeometry(0.11, 20), m.white)
  dotW.rotation.y = -Math.PI / 2
  dotW.position.set(7.2 - 0.2, yt + 0.26, 0)
  parts.slide.add(dotW)

  // optic mounting plate, set into the top of the slide
  parts.slide.add(rbox(4.3, 0.16, 2.0, -4.95, yt + 0.06, 0, m.anodized, 0.05))
  for (const x of [-6.75, -3.15]) for (const z of [-0.8, 0.8]) parts.slide.add(cyl('y', 0.12, 0.05, x, yt + 0.15, z, m.steel, 16))

  // markings (left side large, right side small), laser-etched look
  const left = textDecal(11.5, 0.7, (c, W, H) => {
    c.font = `700 ${H * 0.62}px Archivo, Arial, sans-serif`
    c.textAlign = 'left'; c.fillText('SALAAR', 0.02 * W, H / 2)
    c.font = `500 ${H * 0.55}px Archivo, Arial, sans-serif`
    c.fillText('9 Gen5', 0.3 * W, H / 2); c.fillText('USA', 0.55 * W, H / 2); c.fillText('9×19', 0.78 * W, H / 2)
  })
  left.rotation.y = Math.PI
  left.position.set(-0.4, 2.1, -zr - 0.005)
  parts.slide.add(left)
  // right side, like a real Glock: maker's mark behind the port, serial number on the slide under it
  const logo = textDecal(0.85, 0.46, (c, W, H) => {
    c.strokeStyle = '#8a9096'; c.lineWidth = H * 0.07
    c.beginPath(); c.roundRect(W * 0.04, H * 0.1, W * 0.92, H * 0.8, H * 0.2); c.stroke()
    c.font = `700 ${H * 0.5}px Archivo, Arial, sans-serif`; c.textAlign = 'center'; c.fillText('ST', W / 2, H / 2 + H * 0.03)
  }, '#8a9096', 0.3)
  logo.position.set(-4.4, 2.05, zr + 0.005)
  parts.slide.add(logo)
  const serial = textDecal(1.95, 0.3, (c, W, H) => {
    c.font = `600 ${H * 0.72}px Archivo, Arial, sans-serif`; c.textAlign = 'center'; c.fillText('SLR4721', W / 2, H / 2)
  }, '#8a9096', 0.3)
  serial.position.set(-0.2, 1.6, zr + 0.005)
  parts.slide.add(serial)

  // ── FRAME ──
  const frameBase = new THREE.Mesh(ext(shapeFrom(FRAME_OUTLINE, [GUARD_HOLE]), 2.4, 0.13, 4), m.frame)
  parts.frame.add(frameBase)
  const pillow = new THREE.Mesh(ext(shapeFrom(GRIP_PILLOW), 3.0, 0.45, 7), m.frame)
  parts.frame.add(pillow)
  // textured panels, both sides
  both((s) => {
    const panel = new THREE.Mesh(ext(shapeFrom(rounded(GRIP_PANEL, 0.45, 4)), 0.1, 0.04, 2), m.grip)
    panel.position.z = s * 1.5
    return panel
  }, parts.frame)
  // the back strap carries the same stippling as the side panels
  const strap = new THREE.Mesh(ribbon(BACKSTRAP, 0.95, 0.03, 0.09), m.grip)
  parts.frame.add(strap)
  // dust cover step with accessory rail slots
  parts.frame.add(rbox(4.9, 1.2, 2.52, 5.6, 0.38, 0, m.frame, 0.1))
  for (const x of [4.5, 5.8]) parts.frame.add(rbox(0.3, 0.46, 2.6, x, -0.38, 0, m.groove, 0.02))
  both((s) => rbox(4.4, 0.05, 0.05, 5.35, 0.52, s * 1.26, m.groove, 0.01), parts.frame)
  both((s) => rbox(3.2, 0.04, 0.04, 1.6, 0.9, s * 1.2, m.groove, 0.01), parts.frame)
  // frame rails inside the slide (visible when the slide comes off)
  both((s) => rbox(12.2, 0.2, 0.3, -1.7, 1.2, s * 0.95, m.darkSteel, 0.04), parts.frame)
  parts.frame.add(rbox(2.0, 0.45, 1.6, 2.3, 1.15, 0, m.darkSteel, 0.1))

  // trigger and trigger safety
  const trigger = new THREE.Mesh(ext(shapeFrom(TRIGGER), 0.95, 0.1, 3), m.trigger)
  trigger.name = 'trigger'
  parts.frame.add(trigger)
  const safety = new THREE.Mesh(ext(shapeFrom([[-1.3, -1.15], [-1.36, -1.7], [-1.25, -2.05], [-1.12, -1.7], [-1.12, -1.2]]), 0.3, 0.03, 2), m.polymer)
  safety.position.z = 0.0
  safety.position.x = -0.02
  parts.frame.add(safety)
  parts.frame.add(cyl('z', 0.13, 0.5, -1.0, -0.4, 0, m.steel, 16))

  // controls
  both((s) => {
    const g = new THREE.Group()
    // takedown lever
    const lever = rbox(1.25, 0.62, 0.2, 0.75, 0.22, 0, m.polymer, 0.22)
    lever.position.z = s * 1.24
    g.add(lever)
    for (let i = 0; i < 3; i++) g.add(rbox(0.05, 0.22, 0.05, 0.95 + i * 0.12, 0.22, s * 1.35, m.groove, 0.01))
    // trigger housing pin
    g.add(cyl('z', 0.17, 0.12, -1.0, 0.0, s * 1.2, m.steel, 20))
    return g
  }, parts.frame)
  // slide stop (left, -z) and the plain magazine-release tab (right, +z)
  const stop = new THREE.Group()
  stop.add(rbox(1.4, 0.5, 0.32, -3.9, 0.74, 0, m.darkSteel, 0.1))
  for (let i = 0; i < 5; i++) stop.add(rbox(0.05, 0.38, 0.05, -4.35 + i * 0.22, 0.74, 0.17, m.groove, 0.01))
  stop.add(rbox(1.5, 0.2, 0.12, -2.55, 0.62, -0.05, m.darkSteel, 0.03))
  stop.position.z = -1.52
  stop.children.forEach((c, i) => { if (i >= 1 && i <= 5) c.position.z = -0.17 })
  stop.children[6].position.z = 0.28
  parts.frame.add(stop)
  const stopR = new THREE.Group()
  stopR.add(rbox(1.4, 0.5, 0.32, -3.9, 0.74, 0, m.darkSteel, 0.1))
  for (let i = 0; i < 5; i++) stopR.add(rbox(0.05, 0.38, 0.05, -4.35 + i * 0.22, 0.74, 0.17, m.groove, 0.01))
  stopR.position.z = 1.52
  parts.frame.add(stopR)
  const catchLeft = new THREE.Group()
  catchLeft.add(rbox(0.7, 0.95, 0.3, -3.53, -2.76, 0, m.polymer, 0.06))
  for (let i = 0; i < 5; i++) catchLeft.add(rbox(0.6, 0.05, 0.05, -3.53, -2.5 - i * 0.18, -0.16, m.groove, 0.01))
  catchLeft.position.z = -1.55
  parts.frame.add(catchLeft)
  const catchRight = rbox(0.8, 0.9, 0.14, -3.53, -2.76, 1.5, m.polymer, 0.05)
  parts.frame.add(catchRight)
  const frameMark = textDecal(2.8, 0.3, (c, W, H) => { c.font = `600 ${H * 0.62}px Archivo, Arial, sans-serif`; c.textAlign = 'left'; c.fillText('SALAAR TRADERS · 9×19', 0.02 * W, H / 2) }, '#7e858c', 0.2)
  frameMark.position.set(-5.2, -0.15, 1.455)
  parts.frame.add(frameMark)
  parts.frame.add(rbox(3.5, 0.03, 2.0, -7.55, -8.375, 0, m.cavity, 0.01))
  // heel of the grip: lanyard-style relief
  parts.frame.add(rbox(3.8, 0.12, 2.9, -8.0, -8.36, 0, m.groove, 0.03))

  // ── BARREL ── (lathe-turned so the muzzle has a real, deep bore)
  const BX = x1 + 0.12
  const prof: V2[] = [[0.42, 2.3], [0.42, BX - 0.06], [0.47, BX], [0.5, BX], [0.5, BX - 0.2], [0.52, BX - 0.26], [0.52, 1.0], [0.4, 0.9], [0.4, 2.3]]
  const barrelTube = new THREE.Mesh(new THREE.LatheGeometry(prof.map(([r, x]) => new THREE.Vector2(r, x)), 48), new THREE.MeshStandardMaterial({ color: '#53585e', metalness: 1, roughness: 0.3, side: THREE.DoubleSide }))
  barrelTube.rotation.z = -Math.PI / 2
  barrelTube.position.set(0, BORE_Y, 0)
  parts.barrel.add(barrelTube)
  const boreDark = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 6.0, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#030304', side: THREE.BackSide }))
  boreDark.rotation.z = Math.PI / 2
  boreDark.position.set(5.3, BORE_Y, 0)
  parts.barrel.add(boreDark)
  const boreEnd = new THREE.Mesh(new THREE.CircleGeometry(0.4, 32), new THREE.MeshBasicMaterial({ color: '#020203' }))
  boreEnd.rotation.y = -Math.PI / 2
  boreEnd.position.set(2.35, BORE_Y, 0)
  parts.barrel.add(boreEnd)
  parts.barrel.add(rbox(3.8, 1.5, 1.25, -0.45, BORE_Y + 0.1, 0, m.barrel, 0.16))
  parts.barrel.add(rbox(1.6, 0.9, 0.9, -2.1, BORE_Y - 0.55, 0, m.darkSteel, 0.1))

  // ── RECOIL SPRING + GUIDE ROD ──
  parts.spring.add(cyl('x', 0.21, 0.3, x1 - 0.05, ROD_Y, 0, m.steel, 24))
  const pts: THREE.Vector3[] = []
  for (let i = 0; i <= 700; i++) {
    const t = i / 700
    const a = t * Math.PI * 2 * 28
    pts.push(new THREE.Vector3(-1.4 + t * 8.5, ROD_Y + Math.sin(a) * 0.3, Math.cos(a) * 0.3))
  }
  parts.spring.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 1000, 0.045, 6), m.spring))
  parts.spring.add(cyl('x', 0.11, 9.0, 3.0, ROD_Y, 0, m.steel, 14))
  parts.spring.add(cyl('x', 0.34, 0.45, -1.55, ROD_Y, 0, m.polymer, 20))

  // ── MAGAZINE (body hides inside the grip until exploded) ──
  const magBody: V2[] = [[-3.3, -0.6], [-7.0, -0.6], [-9.35, -8.35], [-5.7, -8.35]]
  parts.magazine.add(new THREE.Mesh(ext(shapeFrom(rounded(magBody, 0.12, 2)), 2.0, 0.12, 3), m.polymer))
  parts.magazine.add(new THREE.Mesh(ext(shapeFrom(rounded([[-5.95, -8.3], [-9.9, -8.3], [-9.8, -9.15], [-6.0, -9.15]], 0.14, 3)), 2.5, 0.18, 3), m.polymer))
  parts.magazine.add(rbox(3.2, 0.06, 2.3, -7.9, -9.17, 0, m.groove, 0.02))
  // witness holes, numbered columns on both faces
  both((s) => {
    const g = new THREE.Group()
    for (let i = 0; i < 6; i++) {
      const y = -1.9 - i * 1.0
      const x = -3.3 + 0.31 * (y + 0.6) - 1.2
      const h = new THREE.Mesh(new THREE.CircleGeometry(0.12, 16), m.cavity)
      h.position.set(x, y, s * 1.016)
      if (s < 0) h.rotation.y = Math.PI
      g.add(h)
    }
    return g
  }, parts.magazine)
  // feed lips and the top round
  parts.magazine.add(rbox(3.4, 0.22, 1.5, -5.1, -0.55, 0, m.darkSteel, 0.06))
  const round = new THREE.Group()
  round.add(cyl('x', 0.48, 1.9, 0, 0, 0, m.brass, 28))
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.48, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m.copper)
  tip.rotation.z = -Math.PI / 2
  tip.scale.set(1, 1.5, 1)
  tip.position.x = 0.95
  round.add(tip)
  round.position.set(-4.7, -0.15, 0)
  parts.magazine.add(round)

  // ── OPTIC ──
  if (opts.optic !== false) {
    const o = buildOptic(m)
    o.position.set(-4.95, yt + 0.14, 0)
    parts.optic.add(o)
  }

  // The magazine slides out along its own axis (the grip's rake), far enough to clear the grip completely.
  const explode = {
    slide: new THREE.Vector3(0, 4.3, 0),
    optic: new THREE.Vector3(0, 6.7, 0),
    barrel: new THREE.Vector3(0.6, 2.4, 0),
    spring: new THREE.Vector3(0.4, 0.95, 0),
    magazine: new THREE.Vector3(-2.6, -8.3, 0),
    frame: new THREE.Vector3(0, 0, 0),
  }
  const anchors = {
    slide: new THREE.Vector3(4.5, 3.15, 1.3),
    optic: new THREE.Vector3(-4.95, 5.2, 0),
    barrel: new THREE.Vector3(5.5, BORE_Y + 0.5, 0),
    spring: new THREE.Vector3(5.5, ROD_Y + 0.3, 0),
    magazine: new THREE.Vector3(-7.6, -8.8, 1.2),
    frame: new THREE.Vector3(-5.0, -5.0, 1.6),
  }
  const fx = { trigger, muzzle: new THREE.Vector3(x1 + 0.15, BORE_Y, 0), port: new THREE.Vector3((PORT[0] + PORT[1]) / 2, SL.yP + 0.5, zr) }
  return { root, parts, explode, anchors, fx }
}
