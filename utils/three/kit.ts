// Procedural, PBR-shaded 3D models for the storefront.
// Units ≈ centimetres. Pistol: x = barrel axis (muzzle +x), y = up, z = width (camera looks down -z).
// Everything is built from extruded profiles, so there are no model files to download.
import * as THREE from 'three'
import { buildPistol as buildRealPistol, type PistolParts } from './pistol'

type V2 = [number, number]

// ── helpers ─────────────────────────────────────────────────
function shapeFrom(pts: V2[], holes: V2[][] = []) {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))
  for (const h of holes) s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))))
  return s
}

function rounded(pts: V2[], r: number): V2[] {
  // Round every corner of a polygon with a quadratic approximation (5 points per corner).
  const out: V2[] = []
  const n = pts.length
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n]
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1])
    const ra = Math.min(r, da / 2), rb = Math.min(r, db / 2)
    const s: V2 = [p[0] + ((a[0] - p[0]) / da) * ra, p[1] + ((a[1] - p[1]) / da) * ra]
    const e: V2 = [p[0] + ((b[0] - p[0]) / db) * rb, p[1] + ((b[1] - p[1]) / db) * rb]
    for (let k = 0; k <= 4; k++) {
      const t = k / 4
      out.push([(1 - t) ** 2 * s[0] + 2 * (1 - t) * t * p[0] + t * t * e[0], (1 - t) ** 2 * s[1] + 2 * (1 - t) * t * p[1] + t * t * e[1]])
    }
  }
  return out
}

function extrude(shape: THREE.Shape, depth: number, bevel = 0.15, seg = 3) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.001, depth - bevel * 2), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: seg, curveSegments: 12,
  })
  g.translate(0, 0, -(depth - bevel * 2) / 2)
  g.computeVertexNormals()
  return g
}

/** Extrude a profile drawn in (z, y) along the x axis, from x0 to x1. */
function extrudeX(shape: THREE.Shape, x0: number, x1: number, bevel = 0.08) {
  const g = extrude(shape, x1 - x0, bevel)
  g.rotateY(Math.PI / 2)
  g.translate((x0 + x1) / 2, 0, 0)
  return g
}

function box(w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material, r = 0) {
  const g = r > 0 ? extrude(shapeFrom(rounded([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], r)), d, Math.min(r, d / 3), 2) : new THREE.BoxGeometry(w, h, d)
  const m = new THREE.Mesh(g, mat)
  m.position.set(x, y, z)
  return m
}

function cylX(r: number, len: number, x: number, y: number, z: number, mat: THREE.Material, seg = 32) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat)
  m.rotation.z = Math.PI / 2
  m.position.set(x, y, z)
  return m
}

function lathe(profile: V2[], mat: THREE.Material, seg = 64) {
  // profile is (x along axis, radius); lathe spins around y, so rotate to the x axis.
  const g = new THREE.LatheGeometry(profile.map(([x, r]) => new THREE.Vector2(r, x)), seg)
  g.rotateZ(-Math.PI / 2)
  return new THREE.Mesh(g, mat)
}

function noiseTexture(size = 256, scale = 1) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  const img = ctx.createImageData(size, size)
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 110 + Math.random() * 145
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v
    img.data[i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(scale, scale)
  return t
}

// ── materials ───────────────────────────────────────────────
export type Finish = 'black' | 'fde' | 'odg' | 'stainless' | 'tungsten'

export function materials(finish: Finish = 'black') {
  const grip = noiseTexture(256, 3)
  const fabric = noiseTexture(256, 6)
  const frameColor = { black: '#0b0c0e', fde: '#7d6649', odg: '#3f4636', stainless: '#101215', tungsten: '#3c4045' }[finish]
  const slideColor = { black: '#202328', fde: '#202328', odg: '#202328', stainless: '#c4c9ce', tungsten: '#555b62' }[finish]
  return {
    finish,
    slide: new THREE.MeshPhysicalMaterial({ color: slideColor, metalness: 0.92, roughness: finish === 'stainless' ? 0.2 : 0.3, clearcoat: 0.5, clearcoatRoughness: 0.25 }),
    frame: new THREE.MeshPhysicalMaterial({ color: frameColor, metalness: 0.08, roughness: 0.6, bumpMap: grip, bumpScale: 0.35, clearcoat: 0.08 }),
    polymer: new THREE.MeshStandardMaterial({ color: frameColor, metalness: 0.05, roughness: 0.55 }),
    anodized: new THREE.MeshPhysicalMaterial({ color: finish === 'fde' ? '#8a7354' : '#202328', metalness: 0.7, roughness: 0.38, clearcoat: 0.25 }),
    dark: new THREE.MeshStandardMaterial({ color: '#07080a', metalness: 0.3, roughness: 0.6 }),
    gold: new THREE.MeshStandardMaterial({ color: '#c49a45', metalness: 1, roughness: 0.28 }),
    steel: new THREE.MeshStandardMaterial({ color: '#a7adb3', metalness: 1, roughness: 0.22 }),
    brass: new THREE.MeshStandardMaterial({ color: '#d1a24a', metalness: 1, roughness: 0.25 }),
    copper: new THREE.MeshStandardMaterial({ color: '#b5633a', metalness: 1, roughness: 0.3 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#3e7c93', metalness: 0.2, roughness: 0.04, transparent: true, opacity: 0.42, clearcoat: 1, side: THREE.DoubleSide }),
    lens: new THREE.MeshPhysicalMaterial({ color: '#1d3e52', metalness: 0.6, roughness: 0.05, clearcoat: 1 }),
    dot: new THREE.MeshBasicMaterial({ color: '#ff3a24' }),
    tritium: new THREE.MeshBasicMaterial({ color: '#7dff6a' }),
    white: new THREE.MeshStandardMaterial({ color: '#d8d4ca', roughness: 0.5 }),
    kydex: new THREE.MeshPhysicalMaterial({ color: '#0a0b0c', metalness: 0.2, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.2, transparent: true }),
    coyote: new THREE.MeshStandardMaterial({ color: '#5a4934', metalness: 0, roughness: 0.95, bumpMap: fabric, bumpScale: 1.2, transparent: true }),
    nylon: (color = '#3d4434') => new THREE.MeshStandardMaterial({ color, metalness: 0, roughness: 0.9, bumpMap: fabric, bumpScale: 1.4 }),
    ceramic: new THREE.MeshPhysicalMaterial({ color: '#2b2f33', metalness: 0.1, roughness: 0.55, clearcoat: 0.2 }),
    rubber: new THREE.MeshStandardMaterial({ color: '#111214', roughness: 0.9 }),
  }
}
export type Mats = ReturnType<typeof materials>

// ── red dot optic (origin at base centre) ──────────────────
export function buildReddot(m: Mats, enclosed = false) {
  const g = new THREE.Group()
  const L = 3.8
  // base
  g.add(box(L, 0.5, 2.0, 0, 0.25, 0, m.anodized, 0.12))
  // emitter hump at rear
  g.add(box(1.0, 0.45, 1.5, -L / 2 + 0.6, 0.7, 0, m.anodized, 0.15))
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), m.dot)
  led.position.set(-L / 2 + 1.12, 0.72, 0)
  g.add(led)
  // hood (ring in z/y, extruded along x)
  const hoodLen = enclosed ? L : 1.2
  const x1 = L / 2, x0 = x1 - hoodLen
  const outer = rounded([[-1.0, 0.4], [1.0, 0.4], [1.0, 1.75], [-1.0, 1.75]], 0.35)
  const inner = rounded([[-0.78, 0.55], [0.78, 0.55], [0.78, 1.55], [-0.78, 1.55]], 0.25)
  g.add(new THREE.Mesh(extrudeX(shapeFrom(outer, [inner.slice().reverse()]), x0, x1, 0.06), m.anodized))
  // glass
  const glass = new THREE.Mesh(new THREE.ShapeGeometry(shapeFrom(inner)), m.glass)
  glass.rotation.y = Math.PI / 2
  glass.position.x = x1 - 0.5
  g.add(glass)
  // dot + glow
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), m.dot)
  dot.position.set(x1 - 0.48, 1.05, 0)
  dot.name = 'dot'
  g.add(dot)
  const glow = makeGlow()
  glow.position.copy(dot.position)
  glow.name = 'dotGlow'
  g.add(glow)
  // buttons
  g.add(box(0.5, 0.25, 0.12, -0.2, 0.55, 1.05, m.rubber, 0.05))
  g.add(box(0.5, 0.25, 0.12, 0.5, 0.55, 1.05, m.rubber, 0.05))
  // battery tray on top
  g.add(box(1.1, 0.06, 1.1, -L / 2 + 0.7, 0.95, 0, m.dark))
  return g
}

export function makeGlow(color = '#ff3a24', size = 0.9) {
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

// ── pistol (see pistol.ts: traced frame, lofted slide, generated textures) ──
export type { PistolParts } from './pistol'
export function buildPistol(m: Mats, opts: { optic?: boolean } = {}): PistolParts {
  return buildRealPistol(m.finish, opts)
}

// ── holsters (in pistol-local coordinates, so a holstered gun sits at identity) ──
export function buildIwbHolster(m: Mats) {
  const g = new THREE.Group()
  const prof: V2[] = [[-1.7, 4.05], [10.0, 4.05], [10.0, -0.95], [3.95, -0.95], [3.45, -4.0], [-0.9, -4.0], [-1.7, -1.9]]
  const shell = new THREE.Mesh(extrude(shapeFrom(rounded(prof, 0.6)), 3.5, 0.35, 4), m.kydex)
  g.add(shell)
  // molded ridge following the trigger guard
  g.add(box(4.3, 0.2, 0.08, 0.9, -1.0, 1.76, m.dark).rotateZ(0.0))
  // clip
  const clip = box(1.6, 7.0, 0.3, 4.6, 2.4, 1.95, new THREE.MeshPhysicalMaterial({ color: '#2a2d31', metalness: 0.8, roughness: 0.35 }), 0.3)
  clip.rotation.z = 0
  g.add(clip)
  for (const x of [1.2, 8.4]) for (const y of [3.6, -0.1]) g.add(cylX(0.22, 0.2, x, y, 1.82, m.steel).rotateZ(Math.PI / 2).rotateX(Math.PI / 2))
  return g
}

export function buildPocketHolster(m: Mats) {
  const g = new THREE.Group()
  const prof: V2[] = [[-2.8, 4.4], [10.3, 4.4], [10.3, -1.4], [5.6, -4.9], [-2.2, -4.9], [-2.8, -2.8]]
  g.add(new THREE.Mesh(extrude(shapeFrom(rounded(prof, 1.2)), 3.8, 0.55, 5), m.coyote))
  // stitched seam
  const seam: THREE.Vector3[] = rounded(prof.map(([x, y]) => [x * 0.94 + 0.3, y * 0.9] as V2), 1.0).map(([x, y]) => new THREE.Vector3(x, y, 1.92))
  seam.push(seam[0].clone())
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(seam), new THREE.LineDashedMaterial({ color: '#c9b08a', dashSize: 0.25, gapSize: 0.18 })).computeLineDistances())
  return g
}

// ── long optics ────────────────────────────────────────────
export function buildScope(m: Mats, kind: 'lpvo' | 'long') {
  const g = new THREE.Group()
  const long = kind === 'long'
  const objR = long ? 3.0 : 1.55
  const len = long ? 34 : 26
  const prof: V2[] = [
    [0, 1.5], [0.3, 1.95], [5.5, 1.95], [6.2, 1.6], [7.5, 1.5], [8.2, 1.5], [9.2, 1.7], [10.0, 1.5], [len - 9, 1.5],
    [len - 5.5, objR - 0.1], [len - 0.3, objR], [len, objR - 0.2], [len, 0],
  ]
  const body = lathe(prof, m.anodized)
  body.position.x = -len / 2
  g.add(body)
  // lenses
  const ocular = new THREE.Mesh(new THREE.CircleGeometry(1.5, 48), m.lens)
  ocular.rotation.y = -Math.PI / 2
  ocular.position.x = -len / 2 + 0.01
  g.add(ocular)
  const obj = new THREE.Mesh(new THREE.CircleGeometry(objR - 0.25, 48), m.lens)
  obj.rotation.y = Math.PI / 2
  obj.position.x = len / 2 - 0.05
  g.add(obj)
  // magnification ring knurling
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2
    const k = box(0.9, 0.12, 0.12, -len / 2 + 7.0, Math.cos(a) * 1.6, Math.sin(a) * 1.6, m.dark)
    g.add(k)
  }
  // turrets
  const turretX = -len / 2 + (long ? 15 : 12)
  const tTop = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 1.9, 40), m.anodized)
  tTop.position.set(turretX, 2.4, 0)
  g.add(tTop)
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2
    g.add(box(0.08, 1.2, 0.08, turretX + Math.cos(a) * 1.27, 2.6, Math.sin(a) * 1.27, m.dark))
  }
  const tSide = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.6, 40), m.anodized)
  tSide.rotation.x = Math.PI / 2
  tSide.position.set(turretX, 0, 2.2)
  g.add(tSide)
  const ill = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 1.2, 40), m.anodized)
  ill.rotation.x = Math.PI / 2
  ill.position.set(turretX, 0, -2.0)
  g.add(ill)
  g.add(box(3.6, 1.6, 2.4, turretX, 0.9, 0, m.anodized, 0.4))
  // throw lever
  if (!long) g.add(box(0.3, 2.6, 0.5, -len / 2 + 7.0, 2.2, 0.8, m.anodized, 0.1))
  if (long) {
    const shade = lathe([[0, objR + 0.05], [5, objR + 0.05], [5, objR - 0.1]], m.anodized)
    shade.position.x = len / 2 - 0.1
    g.add(shade)
  }
  return g
}

export function buildPrism(m: Mats) {
  const g = new THREE.Group()
  g.add(box(7.5, 4.2, 4.0, 0, 2.3, 0, m.anodized, 0.6))
  const obj = lathe([[0, 2.0], [2.6, 2.0], [3.2, 2.2], [3.2, 0]], m.anodized)
  obj.position.set(3.6, 2.6, 0)
  g.add(obj)
  const eye = lathe([[0, 0], [0, 1.9], [2.2, 1.9], [2.6, 1.6]], m.rubber)
  eye.position.set(-6.2, 2.6, 0)
  g.add(eye)
  const lens = new THREE.Mesh(new THREE.CircleGeometry(1.9, 40), m.lens)
  lens.rotation.y = Math.PI / 2
  lens.position.set(6.82, 2.6, 0)
  g.add(lens)
  const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.0, 32), m.anodized)
  tTop.position.set(0.3, 4.9, 0)
  g.add(tTop)
  const tSide = tTop.clone()
  tSide.rotation.x = Math.PI / 2
  tSide.position.set(0.3, 2.6, 2.4)
  g.add(tSide)
  g.add(box(8.0, 0.8, 3.0, 0, -0.1, 0, m.anodized, 0.2))
  return g
}

// ── rifle (AR pattern) ─────────────────────────────────────
export function buildRifle(m: Mats) {
  const g = new THREE.Group()
  // lower receiver + mag well
  g.add(new THREE.Mesh(extrude(shapeFrom(rounded([[-6, 0], [8, 0], [8.5, -1.2], [6.6, -4.2], [3.4, -4.2], [3.0, -1.6], [-4.0, -1.6], [-6.4, -1.0]], 0.3)), 2.4, 0.2), m.frame))
  // magazine (curved)
  const mag: V2[] = []
  for (let i = 0; i <= 10; i++) { const t = i / 10; mag.push([3.6 + t * 2.2 + t * t * 1.4, -4.2 - t * 13]) }
  for (let i = 10; i >= 0; i--) { const t = i / 10; mag.push([6.9 + t * 2.6 + t * t * 1.4, -4.2 - t * 12.4]) }
  g.add(new THREE.Mesh(extrude(shapeFrom(mag), 2.2, 0.15), m.polymer))
  // grip
  g.add(new THREE.Mesh(extrude(shapeFrom(rounded([[-2.2, -1.4], [0.8, -1.4], [-1.0, -10.8], [-4.4, -10.4]], 0.8)), 2.6, 0.4), m.frame))
  // trigger guard
  g.add(new THREE.Mesh(extrude(shapeFrom([[0.6, -1.5], [3.2, -1.5], [3.2, -3.3], [0.6, -3.3]], [[[0.9, -1.7], [2.9, -1.7], [2.9, -3.0], [0.9, -3.0]]]), 0.9, 0.06), m.frame))
  // upper receiver
  g.add(box(16, 3.2, 2.6, 1.2, 1.6, 0, m.anodized, 0.25))
  g.add(box(1.8, 1.0, 0.1, 3.0, 1.8, 1.32, m.dark))
  // top rail
  g.add(box(16, 0.6, 2.2, 1.2, 3.5, 0, m.anodized))
  for (let i = 0; i < 26; i++) g.add(box(0.25, 0.25, 2.25, -6.4 + i * 0.6, 3.7, 0, m.dark))
  // handguard
  g.add(box(36, 3.4, 3.2, 27.2, 1.8, 0, m.anodized, 0.6))
  for (let i = 0; i < 7; i++) g.add(box(2.4, 0.9, 0.1, 13.8 + i * 4.4, 1.6, 1.62, m.dark, 0.4))
  g.add(box(36, 0.5, 2.2, 27.2, 3.75, 0, m.anodized))
  // barrel + muzzle device
  g.add(cylX(0.48, 12, 51, 1.8, 0, m.dark))
  g.add(cylX(0.7, 5.6, 58.6, 1.8, 0, m.anodized))
  for (let i = 0; i < 3; i++) g.add(box(0.5, 0.25, 1.45, 57.6 + i * 1.2, 2.45, 0, m.dark))
  // buffer tube + stock
  g.add(cylX(0.95, 16, -14, 1.6, 0, m.anodized))
  g.add(new THREE.Mesh(extrude(shapeFrom(rounded([[-25.5, 3.6], [-14.5, 2.9], [-13.8, -0.6], [-19.0, -1.0], [-25.0, -5.6], [-27.0, -5.4], [-27.0, 3.6]], 0.6)), 3.8, 0.4), m.frame))
  g.add(box(0.8, 9.0, 3.6, -26.9, -0.9, 0, m.rubber, 0.3))
  // charging handle
  g.add(box(2.0, 0.6, 3.6, -6.2, 2.9, 0, m.anodized, 0.15))
  // LPVO on top
  const scope = buildScope(m, 'lpvo')
  scope.scale.setScalar(0.85)
  scope.position.set(4, 6.8, 0)
  g.add(scope)
  g.add(box(9, 1.8, 1.9, 4.4, 4.8, 0, m.anodized, 0.3))
  g.position.x = -15
  const wrap = new THREE.Group()
  wrap.add(g)
  return wrap
}

// ── mounts ─────────────────────────────────────────────────
export function buildMount(m: Mats) {
  const g = new THREE.Group()
  g.add(box(12, 1.0, 2.6, 0, 0, 0, m.anodized, 0.15))
  for (const x of [-3.2, 3.2]) {
    const ring = shapeFrom(rounded([[-2.6, 0.4], [2.6, 0.4], [2.6, 6.2], [-2.6, 6.2]], 2.5))
    ring.holes.push(new THREE.Path().absarc(0, 4.0, 1.55, 0, Math.PI * 2, true))
    const r = new THREE.Mesh(extrudeX(ring, x - 0.9, x + 0.9, 0.12), m.anodized)
    g.add(r)
    g.add(box(1.9, 0.12, 5.4, x, 4.0, 0, m.dark))
    for (const z of [-2.2, 2.2]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.4, 6), m.steel)
      bolt.position.set(x, 4.8, z)
      g.add(bolt)
    }
  }
  g.add(box(1.4, 0.5, 2.8, -5.5, -0.7, 0, m.steel, 0.1))
  return g
}

// ── armor ──────────────────────────────────────────────────
export function buildPlate(m: Mats) {
  // Shooter's-cut ballistic plate with a single curve.
  const prof: V2[] = [[-12.7, -16.5], [12.7, -16.5], [12.7, 9.5], [8.5, 16.5], [-8.5, 16.5], [-12.7, 9.5]]
  const geo = extrude(shapeFrom(rounded(prof, 1.4)), 2.2, 0.6, 5)
  const pos = geo.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) - (pos.getX(i) ** 2) * 0.012)
  geo.computeVertexNormals()
  const g = new THREE.Group()
  const plate = new THREE.Mesh(geo, m.ceramic)
  g.add(plate)
  // label
  const lbl = box(9, 5, 0.05, 0, -6, 1.13, new THREE.MeshStandardMaterial({ color: '#d9d3c6', roughness: 0.8 }))
  g.add(lbl)
  g.add(box(7, 0.5, 0.06, 0, -5, 1.15, m.dark))
  g.add(box(5, 0.35, 0.06, -1, -6.2, 1.15, m.dark))
  g.add(box(6, 0.35, 0.06, -0.5, -7.1, 1.15, m.dark))
  return g
}

export function buildPlateCarrier(m: Mats, color = '#46503c') {
  const g = new THREE.Group()
  const nylon = m.nylon(color)
  const front = shapeFrom(rounded([[-14, -17], [14, -17], [14, 10], [9, 17], [-9, 17], [-14, 10]], 2.2))
  g.add(new THREE.Mesh(extrude(front, 5, 1.2, 4), nylon))
  // MOLLE rows
  const web = m.nylon('#3a4232')
  for (let r = 0; r < 5; r++) {
    g.add(box(25.5, 1.1, 0.25, 0, -14 + r * 3.0, 2.6, web, 0.1))
    for (let c = 0; c < 8; c++) g.add(box(0.25, 1.15, 0.3, -11.2 + c * 3.2, -14 + r * 3.0, 2.65, m.dark))
  }
  // admin pouch + loop panel
  g.add(box(16, 7, 2.4, 0, 8.5, 2.9, nylon, 0.8))
  g.add(box(10, 4, 0.2, 0, 9.0, 4.15, m.nylon('#2e3428'), 0.3))
  // shoulder straps
  for (const x of [-9, 9]) {
    const strap = box(5.5, 14, 2.4, x, 22, -2, nylon, 0.8)
    strap.rotation.x = -0.5
    g.add(strap)
  }
  // cummerbund
  for (const s of [-1, 1]) {
    const cb = box(10, 15, 1.6, s * 18.5, -7, -5, nylon, 0.6)
    cb.rotation.y = s * 0.9
    g.add(cb)
  }
  // buckles
  g.add(box(3, 1.4, 0.8, -6, -15.5, 2.9, m.rubber, 0.3))
  g.add(box(3, 1.4, 0.8, 6, -15.5, 2.9, m.rubber, 0.3))
  return g
}

export function buildHelmet(m: Mats, color = '#3e4536') {
  const g = new THREE.Group()
  const shell = new THREE.Mesh(new THREE.SphereGeometry(12, 64, 32, 0, Math.PI * 2, 0, Math.PI * 0.52), new THREE.MeshPhysicalMaterial({ color, roughness: 0.75, metalness: 0.05, clearcoat: 0.1, bumpMap: noiseTexture(256, 4), bumpScale: 0.6 }))
  shell.scale.set(1, 0.92, 1.12)
  g.add(shell)
  // high-cut sides
  const cut = new THREE.Mesh(new THREE.BoxGeometry(6, 6, 30), new THREE.MeshBasicMaterial({ visible: false }))
  g.add(cut)
  const rim = new THREE.Mesh(new THREE.TorusGeometry(12.05, 0.35, 12, 80), m.rubber)
  rim.rotation.x = Math.PI / 2
  rim.scale.set(1, 1.12, 1)
  rim.position.y = 0.2
  g.add(rim)
  // side rails + NVG shroud
  for (const s of [-1, 1]) {
    const rail = box(8, 1.6, 1.0, 0, 4.2, s * 12.6, m.polymer, 0.3)
    rail.rotation.x = s * 0.25
    g.add(rail)
  }
  g.add(box(3.6, 2.6, 1.0, 11.4, 6.0, 0, m.polymer, 0.4).rotateZ(-0.6))
  // loop panels
  g.add(box(6, 3, 0.3, -3, 9.2, 6.2, m.nylon('#2f3529'), 0.4).rotateX(-0.75))
  return g
}

// ── gear ───────────────────────────────────────────────────
export function buildEarPro(m: Mats) {
  const g = new THREE.Group()
  const band = new THREE.Mesh(new THREE.TorusGeometry(8, 0.6, 16, 80, Math.PI), m.polymer)
  band.position.y = 1
  g.add(band)
  for (const s of [-1, 1]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.6, 3.2, 48), m.polymer)
    cup.rotation.z = Math.PI / 2
    cup.position.set(s * 8.4, -2, 0)
    g.add(cup)
    const pad = new THREE.Mesh(new THREE.TorusGeometry(3.6, 1.0, 16, 48), m.rubber)
    pad.rotation.y = Math.PI / 2
    pad.position.set(s * 6.6, -2, 0)
    g.add(pad)
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.8, 24), m.dark)
    knob.position.set(s * 8.8, 2.3, 1.2)
    g.add(knob)
  }
  g.rotation.y = 0.5
  return g
}

export function buildMagazineSolo(m: Mats) {
  const p = buildPistol(m, { optic: false })
  const mag = p.parts.magazine
  mag.removeFromParent()
  const g = new THREE.Group()
  mag.position.set(6, 5, 0)
  g.add(mag)
  return g
}

export function buildPatch(m: Mats) {
  const g = new THREE.Group()
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 0.4, 64), new THREE.MeshStandardMaterial({ color: '#232729', roughness: 0.8 }))
  disc.rotation.x = Math.PI / 2
  g.add(disc)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(5.8, 0.28, 12, 64), new THREE.MeshStandardMaterial({ color: '#b79b6e', roughness: 0.7 }))
  g.add(ring)
  const glowMat = new THREE.MeshBasicMaterial({ color: '#b9e6a0' })
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.12, 8, 64), glowMat)
  r2.position.z = 0.25
  g.add(r2)
  g.add(box(0.18, 8.4, 0.1, 0, 0, 0.25, glowMat))
  g.add(box(8.4, 0.18, 0.1, 0, 0, 0.25, glowMat))
  const d = new THREE.Mesh(new THREE.CircleGeometry(0.45, 24), m.dot)
  d.position.z = 0.32
  g.add(d)
  return g
}

/** Build a product model by key. Used by the product renderer and the hero. */
export function buildProduct(kind: string, finish: Finish = 'black'): THREE.Object3D {
  const m = materials(finish)
  switch (kind) {
    case 'pistol': return buildPistol(m).root
    case 'pistol-iron': return buildPistol(m, { optic: false }).root
    case 'rifle': return buildRifle(m)
    case 'reddot': { const g = buildReddot(m); return g }
    case 'reddot-enclosed': return buildReddot(m, true)
    case 'lpvo': return buildScope(m, 'lpvo')
    case 'longscope': return buildScope(m, 'long')
    case 'prism': return buildPrism(m)
    case 'holster': { const g = new THREE.Group(); g.add(buildIwbHolster(m)); const p = buildPistol(m); g.add(p.root); return g }
    case 'holster-pocket': { const g = new THREE.Group(); const p = buildPistol(m, { optic: false }); g.add(p.root); g.add(buildPocketHolster(m)); return g }
    case 'mount': return buildMount(m)
    case 'plate': return buildPlate(m)
    case 'carrier': return buildPlateCarrier(m, finish === 'fde' ? '#7a6448' : finish === 'black' ? '#1d2023' : '#46503c')
    case 'helmet': return buildHelmet(m, finish === 'fde' ? '#7a6448' : finish === 'black' ? '#1d2023' : '#3e4536')
    case 'earpro': return buildEarPro(m)
    case 'magazine': return buildMagazineSolo(m)
    case 'patch': return buildPatch(m)
    default: return buildPistol(m).root
  }
}
