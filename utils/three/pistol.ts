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
export const PISTOL_OFFSET = new THREE.Vector3(1.25, 1.66, 0)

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
  [-3.42, -3.85], [-3.8, -5.0], [-4.3, -6.3], [-4.82, -7.6], [-5.3, -8.8], [-5.62, -9.35], [-5.95, -9.6], [-6.08, -9.58], [-10.01, -9.57],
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
  [-2.91, -3.26], [-3.08, -3.34], [-3.26, -3.52], [-3.42, -3.85], [-3.8, -5.0], [-4.3, -6.3], [-4.82, -7.6], [-5.3, -8.8], [-5.62, -9.35], [-5.95, -9.6], [-6.08, -9.58], [-10.01, -9.57], [-10.18, -9.54], [-10.33, -9.47], [-10.51, -9.32], [-10.62, -9.15], [-10.68, -9.0],
  [-10.71, -8.79], [-10.64, -8.09], [-10.59, -7.83], [-10.38, -7.24], [-9.94, -6.34], [-9.11, -5.11], [-8.65, -4.3], [-8.5, -3.93], [-8.44, -3.62],
  [-8.22, -3.0], [-8.01, -2.17], [-7.97, -2.11], [-7.8, -2.0], [-7.71, -1.82], [-7.66, -1.17], [-7.71, -0.75], [-7.81, -0.48], [-8.01, -0.18],
  [-8.33, 0.12], [-8.78, 0.37], [-9.33, 0.59], [-9.38, 0.62],
] as V2[]).map(toCompact)
const GRIP_PANEL: V2[] = ([
  [-3.95, -3.3], [-3.92, -3.85], [-4.3, -5.0], [-4.8, -6.3], [-5.32, -7.6], [-5.8, -8.95], [-10.26, -8.95], [-10.2, -8.1], [-9.95, -7.24], [-9.5, -6.34],
  [-8.65, -5.1], [-8.2, -4.3], [-8.0, -3.6], [-7.55, -2.4], [-6.9, -2.05], [-5.6, -2.3], [-4.6, -2.8],
] as V2[]).map(toCompact)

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

/** Staggered square-pyramid stippling, the dot pattern on modern polymer grips. */
function stippleNormal() {
  const n = 128, cell = 32
  const h = new Float32Array(n * n)
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const row = Math.floor(y / cell)
      const off = row % 2 ? cell / 2 : 0
      const cx = Math.floor((x - off + n) / cell) * cell + off + cell / 2
      const cy = row * cell + cell / 2
      let dx = Math.abs(x - cx); dx = Math.min(dx, n - dx)
      const dy = Math.abs(y - cy)
      h[y * n + x] = Math.max(0, 1 - Math.max(dx, dy) / 11)
    }
  }
  return normalFromHeight(h, n, 3.4)
}

/** Fine random grain, used as a micro-normal on polymer and as a roughness map on the slide. */
function grainTextures() {
  const n = 256
  const h = new Float32Array(n * n)
  for (let i = 0; i < h.length; i++) h[i] = Math.random()
  const normal = normalFromHeight(h, n, 0.9)
  const c = document.createElement('canvas')
  c.width = c.height = n
  const ctx = c.getContext('2d')!
  const img = ctx.createImageData(n, n)
  for (let i = 0; i < h.length; i++) {
    const v = 175 + h[i] * 80
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v
    img.data[i * 4 + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  const rough = new THREE.CanvasTexture(c)
  rough.wrapS = rough.wrapT = THREE.RepeatWrapping
  return { normal, rough }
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
      color: slideColor, metalness: 0.88, roughness: finish === 'stainless' ? 0.28 : 0.46, roughnessMap: grain.rough, normalMap: grain.normal, normalScale: new THREE.Vector2(0.12, 0.12),
      clearcoat: finish === 'stainless' ? 0 : 0.12, clearcoatRoughness: 0.5,
    }),
    frame: new THREE.MeshPhysicalMaterial({ color: frameColor, metalness: 0, roughness: 0.82, normalMap: grain.normal, normalScale: new THREE.Vector2(0.28, 0.28) }),
    grip: new THREE.MeshPhysicalMaterial({ color: frameColor, metalness: 0, roughness: 0.78, normalMap: stipple, normalScale: new THREE.Vector2(1.5, 1.5) }),
    polymer: new THREE.MeshPhysicalMaterial({ color: '#141517', metalness: 0, roughness: 0.5, normalMap: grain.normal, normalScale: new THREE.Vector2(0.2, 0.2) }),
    trigger: new THREE.MeshPhysicalMaterial({ color: '#141516', metalness: 0, roughness: 0.55 }),
    steel: new THREE.MeshStandardMaterial({ color: '#9ca2a8', metalness: 1, roughness: 0.3 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: '#4b5056', metalness: 1, roughness: 0.38 }),
    barrel: new THREE.MeshStandardMaterial({ color: '#5f656b', metalness: 1, roughness: 0.3 }),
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
const SL = { x0: -9.3, x1: 8.1, yb: 1.0, yt: 3.15, zr: 1.27, rc: 0.3, yA: 1.4, yB: 2.85, yP: 1.75, zc: 0.05 }
const BORE_Y = 2.25
const ROD_Y = 1.47
const MUZZLE_R = 0.53
const ROD_R = 0.24
const PORT: [number, number] = [-2.8, 1.25]
const SLANT = 0.65 // Gen5 serrations lean back at the top
const REAR_GROOVES = Array.from({ length: 6 }, (_, i) => -8.6 + i * 0.36)
const FRONT_GROOVES = Array.from({ length: 6 }, (_, i) => 6.25 + i * 0.28)
const GROOVE_HW = 0.09
const GROOVE_D = 0.085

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
  const centres = [...REAR_GROOVES, ...FRONT_GROOVES]
  const prof = (x: number, xc: number) => GROOVE_D * Math.min(1, Math.max(0, 1 - (Math.abs(x - xc) - GROOVE_HW * 0.35) / (GROOVE_HW * 0.65)))
  const depthAt = (x: number, shift: number) => Math.max(0, ...centres.map((xc) => prof(x, xc - shift)))
  const crumbs = new Set<number>()
  for (const xc of centres) for (const sh of [0, SLANT]) for (const o of [-GROOVE_HW, -GROOVE_HW * 0.35, GROOVE_HW * 0.35, GROOVE_HW]) crumbs.add(Math.round((xc - sh + o) * 1000) / 1000)
  for (const x of crumbs) mids.push({ x, d: depthAt(x, 0), d2: depthAt(x, SLANT), inset: 0, notch: false })
  // port: vertical rear wall, flat floor, then a ramp that climbs out through the top (the angled front edge)
  const ramp: [number, number][] = [[PORT[1], 1.75], [PORT[1] + 0.25, 2.15], [PORT[1] + 0.5, 2.6], [PORT[1] + 0.7, 3.05]]
  mids.push({ x: PORT[0], d: 0, inset: 0, notch: false }, { x: PORT[0], d: 0, inset: 0, notch: true, wall: 1 })
  for (const [x, yP] of ramp) mids.push({ x, d: 0, inset: 0, notch: true, yP })
  mids.push({ x: PORT[1] + 0.7, d: 0, inset: 0, notch: false, wall: -1 })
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

// ── red dot optic: Trijicon RMR Type 2 proportions (origin at the centre of its base) ──
/** Rounded-rectangle ring in (z, y), CCW from the bottom centre. */
function rrRing(hw: number, y0: number, y1: number, r0: number): V2[] {
  const r = Math.max(0.05, Math.min(r0, hw - 0.01, (y1 - y0) / 2 - 0.01))
  const half: V2[] = [[0, y0]]
  for (let k = 0; k <= 4; k++) { const a = -Math.PI / 2 + (k / 4) * (Math.PI / 2); half.push([hw - r + Math.cos(a) * r, y0 + r + Math.sin(a) * r]) }
  for (let k = 0; k <= 4; k++) { const a = (k / 4) * (Math.PI / 2); half.push([hw - r + Math.cos(a) * r, y1 - r + Math.sin(a) * r]) }
  half.push([0, y1])
  const ring: V2[] = [...half]
  for (let i = half.length - 2; i >= 1; i--) ring.push([-half[i][0], half[i][1]])
  return ring
}

/** Hollow, open-ended housing whose roof climbs towards the window. */
function housingGeometry(xs: number[], tops: number[], hwO: number[], hwI: number[]) {
  const outer = xs.map((_, i) => rrRing(hwO[i], 0.3, tops[i], 0.62))
  const inner = xs.map((_, i) => rrRing(hwI[i], 0.8, tops[i] - 0.5, 0.4))
  const pos: number[] = [], uv: number[] = []
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, want?: THREE.Vector3) => {
    const nrm = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a))
    if (nrm.lengthSq() < 1e-12) return
    if (want && nrm.dot(want) < 0) { const t = b; b = c; c = t }
    for (const p of [a, b, c]) { pos.push(p.x, p.y, p.z); uv.push(p.x * 0.3, (p.y + p.z) * 0.3) }
  }
  const V = (rings: V2[][], s: number, i: number) => new THREE.Vector3(xs[s], rings[s][i][1], rings[s][i][0])
  for (let s = 0; s < xs.length - 1; s++) {
    for (let i = 0; i < outer[0].length; i++) {
      const j = (i + 1) % outer[0].length
      tri(V(outer, s, i), V(outer, s + 1, i), V(outer, s + 1, j))
      tri(V(outer, s, i), V(outer, s + 1, j), V(outer, s, j))
      // inside of the tube faces the other way
      tri(V(inner, s, i), V(inner, s + 1, j), V(inner, s + 1, i))
      tri(V(inner, s, i), V(inner, s, j), V(inner, s + 1, j))
    }
  }
  const cap = (si: number, dir: 1 | -1) => {
    const c = outer[si].map(([z, y]) => new THREE.Vector2(z, y))
    const h = inner[si].map(([z, y]) => new THREE.Vector2(z, y))
    const faces = THREE.ShapeUtils.triangulateShape(c, [h])
    const all = c.concat(h)
    for (const f of faces) tri(new THREE.Vector3(xs[si], all[f[0]].y, all[f[0]].x), new THREE.Vector3(xs[si], all[f[1]].y, all[f[1]].x), new THREE.Vector3(xs[si], all[f[2]].y, all[f[2]].x), new THREE.Vector3(dir, 0, 0))
  }
  cap(0, -1)
  cap(xs.length - 1, 1)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  return toCreasedNormals(g, 0.7)
}

/** Lens tint: the green-to-amber sweep you see on a real coated reflex window. */
function lensTexture() {
  const c = document.createElement('canvas')
  c.width = 256; c.height = 160
  const x = c.getContext('2d')!
  const rr = (px: number, py: number, w: number, h: number, r: number) => { x.beginPath(); x.roundRect(px, py, w, h, r) }
  rr(4, 4, 248, 152, 46)
  x.clip()
  const g = x.createLinearGradient(0, 0, 256, 160)
  g.addColorStop(0, 'rgba(70,190,120,0.62)')
  g.addColorStop(0.5, 'rgba(120,170,100,0.5)')
  g.addColorStop(1, 'rgba(235,140,45,0.62)')
  x.fillStyle = g
  x.fillRect(0, 0, 256, 160)
  const h = x.createLinearGradient(0, 0, 0, 160)
  h.addColorStop(0, 'rgba(255,255,255,0.28)')
  h.addColorStop(0.35, 'rgba(255,255,255,0)')
  x.fillStyle = h
  x.fillRect(0, 0, 256, 160)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function buildOptic(m: PM) {
  const g = new THREE.Group()
  const L = 4.57
  const x1 = 2.0
  g.add(rbox(L, 0.42, 2.79, 0, 0.21, 0, m.anodized, 0.14))
  // one cast body: narrow low emitter block at the back, widening and rising to the window
  g.add(new THREE.Mesh(
    housingGeometry([-2.28, -1.9, -1.0, 0.2, 1.3, 2.0, 2.28], [1.62, 1.66, 1.8, 2.08, 2.36, 2.52, 2.52], [0.95, 1.02, 1.12, 1.25, 1.34, 1.4, 1.4], [0.6, 0.66, 0.76, 0.88, 0.96, 1.0, 1.0]),
    m.anodized))
  // window frame: a slightly proud, bevelled bezel around the lens
  const lipO = rounded([[-1.44, 0.26], [1.44, 0.26], [1.44, 2.6], [-1.44, 2.6]], 0.62)
  const lipI = rounded([[-1.0, 0.8], [1.0, 0.8], [1.0, 2.02], [-1.0, 2.02]], 0.4)
  g.add(new THREE.Mesh(extX(shapeFrom(lipO, [lipI]), x1 - 0.32, x1 + 0.04, 0.05), m.anodized))
  // coated lens
  const lens = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 1.26), new THREE.MeshBasicMaterial({ map: lensTexture(), transparent: true, depthWrite: false, side: THREE.DoubleSide }))
  lens.rotation.y = Math.PI / 2
  lens.rotation.z = 0.12
  lens.position.set(x1 - 0.4, 1.41, 0)
  g.add(lens)
  // emitter window at the back of the viewing channel
  g.add(rbox(0.8, 0.22, 0.5, -1.55, 0.97, 0, m.cavity, 0.05))
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), m.dot)
  led.position.set(-1.15, 1.04, 0)
  g.add(led)
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), m.dot)
  dot.position.set(x1 - 0.45, 1.42, 0)
  dot.name = 'dot'
  g.add(dot)
  const glow = makeGlow()
  glow.position.copy(dot.position)
  glow.name = 'dotGlow'
  g.add(glow)
  // roof: adjustment cap and slot, side buttons, screw ring
  g.add(cyl('y', 0.25, 0.07, 0.55, 2.28, 0, m.darkSteel))
  g.add(rbox(0.5, 0.04, 0.05, 0.55, 2.32, 0, m.groove, 0.01))
  for (const s of [1, -1]) {
    g.add(cyl('z', 0.2, 0.09, -1.3, 1.0, s * 1.0, m.darkSteel))
    g.add(rbox(0.5, 0.24, 0.1, -0.35, 0.78, s * 1.22, m.rubber, 0.05))
    g.add(rbox(0.5, 0.24, 0.1, 0.4, 0.78, s * 1.28, m.rubber, 0.05))
  }
  for (const x of [-1.75, 1.75]) for (const z of [-0.95, 0.95]) g.add(cyl('y', 0.15, 0.06, x, 0.43, z, m.steel, 16))
  const mark = textDecal(1.5, 0.34, (c, W, H) => { c.font = `700 ${H * 0.7}px Archivo, Arial, sans-serif`; c.textAlign = 'center'; c.fillText('EMBER', W / 2, H / 2) })
  mark.position.set(0.4, 1.5, 1.3)
  g.add(mark)
  const markL = textDecal(1.5, 0.34, (c, W, H) => { c.font = `700 ${H * 0.7}px Archivo, Arial, sans-serif`; c.textAlign = 'center'; c.fillText('EMBER', W / 2, H / 2) })
  markL.rotation.y = Math.PI
  markL.position.set(0.4, 1.5, -1.3)
  g.add(markL)
  return g
}

// ── the pistol ─────────────────────────────────────────────────
export interface PistolParts {
  root: THREE.Group
  parts: Record<'slide' | 'frame' | 'barrel' | 'spring' | 'magazine' | 'optic', THREE.Group>
  explode: Record<string, THREE.Vector3>
  anchors: Record<string, THREE.Vector3>
}

export function buildPistol(finish: PistolFinish = 'black', opts: { optic?: boolean } = {}): PistolParts {
  const m = pistolMaterials(finish)
  const root = new THREE.Group()
  const parts = {
    slide: new THREE.Group(), frame: new THREE.Group(), barrel: new THREE.Group(),
    spring: new THREE.Group(), magazine: new THREE.Group(), optic: new THREE.Group(),
  }
  Object.values(parts).forEach((p) => root.add(p))
  const { x0, x1, yb, yt, zr } = SL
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
  const plate = rbox(1.5, 0.75, 0.08, x0 - 0.02, 1.55, 0, m.darkSteel, 0.05)
  plate.rotation.y = Math.PI / 2
  parts.slide.add(plate)
  const pin = new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), m.cavity)
  pin.rotation.y = -Math.PI / 2
  pin.position.set(x0 - 0.075, 2.25, 0)
  parts.slide.add(pin)

  // ejection port: barrel hood seated in the cut, dark pocket behind it, extractor claw
  parts.slide.add(rbox(2.5, 0.9, 0.9, 0.05, SL.yP + 0.4, 0.57, m.barrel, 0.05))
  parts.slide.add(rbox(1.25, 0.04, 0.95, -1.95, SL.yP + 0.03, 0.64, m.cavity, 0.01))
  parts.slide.add(rbox(0.4, 0.62, 0.22, -2.4, SL.yP + 0.34, 1.0, m.steel, 0.05))
  const hoodMark = textDecal(1.2, 0.3, (c, W, H) => { c.font = `600 ${H * 0.55}px Archivo, Arial, sans-serif`; c.textAlign = 'center'; c.fillText('9×19', W / 2, H / 2) }, '#d6dadd', 1)
  hoodMark.position.set(0.1, SL.yP + 0.42, 1.026)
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
  parts.slide.add(rbox(4.8, 0.16, 2.2, -5.1, yt + 0.06, 0, m.anodized, 0.05))
  for (const x of [-7.2, -3.0]) for (const z of [-0.85, 0.85]) parts.slide.add(cyl('y', 0.12, 0.05, x, yt + 0.15, z, m.steel, 16))

  // markings (left side large, right side small), laser-etched look
  const left = textDecal(11.5, 0.7, (c, W, H) => {
    c.font = `700 ${H * 0.62}px Archivo, Arial, sans-serif`
    c.textAlign = 'left'; c.fillText('IRONVALE', 0.02 * W, H / 2)
    c.font = `500 ${H * 0.55}px Archivo, Arial, sans-serif`
    c.fillText('9 Gen5', 0.3 * W, H / 2); c.fillText('USA', 0.55 * W, H / 2); c.fillText('9×19', 0.78 * W, H / 2)
  })
  left.rotation.y = Math.PI
  left.position.set(-0.4, 2.1, -zr - 0.005)
  parts.slide.add(left)
  const right = textDecal(3.4, 0.5, (c, W, H) => {
    c.font = `500 ${H * 0.6}px Archivo, Arial, sans-serif`
    c.textAlign = 'left'; c.fillText('IRONVALE', 0.02 * W, H / 2)
    c.fillText('IV·4721', 0.64 * W, H / 2)
  }, '#9ea4aa')
  right.position.set(3.75, 1.95, zr + 0.005)
  parts.slide.add(right)

  // ── FRAME ──
  const frameBase = new THREE.Mesh(ext(shapeFrom(FRAME_OUTLINE, [GUARD_HOLE]), 2.4, 0.13, 4), m.frame)
  parts.frame.add(frameBase)
  const pillow = new THREE.Mesh(ext(shapeFrom(GRIP_PILLOW), 3.0, 0.45, 7), m.frame)
  parts.frame.add(pillow)
  // textured panels, both sides
  both((s) => {
    const panel = new THREE.Mesh(ext(shapeFrom(rounded(GRIP_PANEL, 0.3, 4)), 0.1, 0.05, 2), m.grip)
    panel.position.z = s * 1.5
    return panel
  }, parts.frame)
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
  const frameMark = textDecal(2.8, 0.3, (c, W, H) => { c.font = `600 ${H * 0.62}px Archivo, Arial, sans-serif`; c.textAlign = 'left'; c.fillText('VALE 9 · 9×19 · IRONVALE', 0.02 * W, H / 2) }, '#7e858c', 0.2)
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
    o.position.set(-5.1, yt + 0.14, 0)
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
    optic: new THREE.Vector3(-5.1, 5.6, 0),
    barrel: new THREE.Vector3(5.5, BORE_Y + 0.5, 0),
    spring: new THREE.Vector3(5.5, ROD_Y + 0.3, 0),
    magazine: new THREE.Vector3(-7.6, -8.8, 1.2),
    frame: new THREE.Vector3(-5.0, -5.0, 1.6),
  }
  return { root, parts, explode, anchors }
}
