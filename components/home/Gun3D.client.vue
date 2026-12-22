<script setup lang="ts">
/**
 * Scroll-docked 3D pistol.
 *
 * One fixed WebGL canvas sits over the page. Any element with `data-dock` is a place the pistol can sit.
 * Each frame we find the two docks either side of the viewport's centre line and blend between their
 * screen rects and pose attributes. Because the docks are normal elements in the flow, the pistol
 * travels with the page and "lands" wherever a dock is — in a holster, a pocket, or on a product card.
 *
 * Dock attributes (all optional):
 *   data-rx / data-ry / data-rz  rotation in degrees
 *   data-fit / data-fit-m        pistol length as a fraction of the dock's width (desktop / phones)
 *   data-explode                 0 → assembled, 1 → exploded view
 *   data-dot                     0 → 1 red-dot glow
 *   data-idle                    0 → 1 gentle hover motion
 *   data-holster                 "iwb" | "pocket" — draws that holster at this dock
 *   data-group                   docks sharing a group keep the pistol fully opaque while it moves between them
 *   data-oy / data-oy-m          nudge the pistol down (+) or up (−) by this many vh (desktop / phones)
 */
import type * as THREE_NS from 'three'
import { crackSvg } from '~/utils/glassCrack'
import { playShot, playGlass, sfxOn, setSfx, warmAudio } from '~/utils/sfx'

const emit = defineEmits<{ ready: []; fail: [] }>()
const canvas = ref<HTMLCanvasElement>()
const visible = ref(false)
const rootEl = ref<HTMLElement>()
const glassEl = ref<HTMLElement>()
const flashEl = ref<HTMLElement>()
const hintEl = ref<HTMLElement>()
const coachEl = ref<HTMLElement>()
const sound = ref(true)
const touchy = ref(false)
function toggleSound() { sound.value = !sound.value; setSfx(sound.value) }
let audioWarm = () => {}

const labels = [
  { key: 'optic', t: 'Red dot optic', d: 'RMR footprint, 3 MOA' },
  { key: 'slide', t: 'nDLC slide', d: 'Front and rear serrations' },
  { key: 'barrel', t: 'Marksman barrel', d: 'Hammer-forged, 4.02 in' },
  { key: 'spring', t: 'Recoil spring', d: 'Captured on guide rod' },
  { key: 'frame', t: 'Polymer frame', d: 'Stippled grip, 22° angle' },
  { key: 'magazine', t: '15-round magazine', d: 'Steel-reinforced, witness holes' },
]
const labelEls = ref<HTMLElement[]>([])
const pinEls = ref<HTMLElement[]>([])
const lineEls = ref<SVGPolylineElement[]>([])

let raf = 0
let dispose = () => {}

type Pose = { x: number; y: number; w: number; rx: number; ry: number; rz: number; fit: number; explode: number; dot: number; idle: number; oy: number }
const num = (el: HTMLElement, k: string, d = 0) => (el.dataset[k] !== undefined ? Number(el.dataset[k]) : d)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => t * t * (3 - 2 * t)

let unmounted = false
onMounted(() => {
  sound.value = sfxOn()
  touchy.value = window.matchMedia('(hover: none)').matches
  init().catch((e) => {
    // Never take the page down: fall back to the static renders in each dock.
    console.warn('[Gun3D] 3D view disabled:', e)
    dispose()
    emit('fail')
  })
})

async function init() {
  let THREE: typeof THREE_NS
  try {
    THREE = await import('three')
    const test = document.createElement('canvas')
    if (!(test.getContext('webgl2') || test.getContext('webgl'))) throw new Error('no webgl')
  } catch {
    emit('fail')
    return
  }
  const { createStudio } = await import('~/utils/three/studio')
  const kit = await import('~/utils/three/kit')

  const el = canvas.value
  // The page may have navigated away (or hot-reloaded) while three.js was loading.
  if (!el || unmounted) return
  const { renderer, scene } = createStudio(el, { dpr: 1.6, exposure: 1.1 })
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 500)
  camera.position.set(0, 0, 60)
  const VIS_H = 2 * 60 * Math.tan(THREE.MathUtils.degToRad(15))
  const { PISTOL_LEN: GUN_LEN, PISTOL_OFFSET } = await import('~/utils/three/pistol')

  const mats = kit.materials('black')
  const pistol = kit.buildPistol(mats)
  const rig = new THREE.Group()
  const inner = new THREE.Group()
  inner.position.copy(PISTOL_OFFSET)
  inner.add(pistol.root)
  rig.add(inner)
  scene.add(rig)

  const dotGlow = pistol.root.getObjectByName('dotGlow') as THREE_NS.Sprite

  // ── firing effect assets (muzzle flash, light, smoke, casing, bullet) ──
  const fx = pistol.fx
  const star = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256
    const x = c.getContext('2d')!
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128)
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.16, 'rgba(255,238,175,.95)'); g.addColorStop(0.5, 'rgba(255,150,40,.4)'); g.addColorStop(1, 'rgba(255,90,0,0)')
    x.fillStyle = g; x.fillRect(0, 0, 256, 256)
    x.translate(128, 128)
    for (let k = 0; k < 9; k++) {
      x.save(); x.rotate((k / 9) * Math.PI * 2 + 0.3)
      const L = 74 + (k % 3) * 26
      const lg = x.createLinearGradient(0, 0, L, 0); lg.addColorStop(0, 'rgba(255,242,205,.95)'); lg.addColorStop(1, 'rgba(255,150,40,0)')
      x.fillStyle = lg; x.beginPath(); x.moveTo(0, -5); x.lineTo(L, 0); x.lineTo(0, 5); x.fill(); x.restore()
    }
    return new THREE.CanvasTexture(c)
  })()
  const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: star, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true, opacity: 0 }))
  flash.position.copy(fx.muzzle)
  flash.renderOrder = 10
  flash.visible = false
  pistol.root.add(flash)
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.85, 5.5, 18, 1, true).rotateZ(-Math.PI / 2).translate(2.9, 0, 0),
    new THREE.MeshBasicMaterial({ color: '#ffb23d', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, side: THREE.DoubleSide }),
  )
  flame.position.copy(fx.muzzle)
  flame.renderOrder = 9
  flame.visible = false
  pistol.root.add(flame)
  const muzzleLight = new THREE.PointLight('#ffb35c', 0, 70, 2)
  muzzleLight.position.copy(fx.muzzle).add(new THREE.Vector3(1.4, 0.6, 1.2))
  pistol.root.add(muzzleLight)

  const puffTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128
    const x = c.getContext('2d')!
    for (let k = 0; k < 7; k++) {
      const cx = 64 + (Math.random() - 0.5) * 34, cy = 64 + (Math.random() - 0.5) * 34, r = 26 + Math.random() * 22
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, r)
      g.addColorStop(0, 'rgba(205,205,205,.42)'); g.addColorStop(1, 'rgba(205,205,205,0)')
      x.fillStyle = g; x.fillRect(0, 0, 128, 128)
    }
    return new THREE.CanvasTexture(c)
  })()
  type Puff = { s: THREE_NS.Sprite; v: THREE_NS.Vector3; born: number; life: number; s0: number; s1: number; a: number; spin: number }
  const puffs: Puff[] = []
  type Casing = { m: THREE_NS.Mesh; v: THREE_NS.Vector3; w: THREE_NS.Vector3; born: number }
  const casings: Casing[] = []
  const brassMat = new THREE.MeshStandardMaterial({ color: '#d4a64a', metalness: 1, roughness: 0.26 })
  const caseGeo = new THREE.LatheGeometry([[0, 0], [0.5, 0], [0.52, 0.12], [0.5, 0.2], [0.5, 1.45], [0.43, 1.72], [0.4, 1.9], [0.3, 1.9], [0.3, 0.4], [0, 0.4]].map(([a, b]) => new THREE.Vector2(a, b)), 18)
  const bullet = new THREE.Group()
  bullet.add(new THREE.Mesh(
    new THREE.LatheGeometry([[0, 0], [0.44, 0], [0.46, 0.2], [0.46, 1.0], [0.4, 1.35], [0.26, 1.7], [0.1, 1.95], [0, 2.02]].map(([a, b]) => new THREE.Vector2(a, b)), 22),
    new THREE.MeshStandardMaterial({ color: '#c98550', metalness: 1, roughness: 0.2, envMapIntensity: 1.6 }),
  ))
  const trail = new THREE.Mesh(
    new THREE.ConeGeometry(0.4, 6, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: '#ffb866', transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  )
  trail.rotation.x = Math.PI
  trail.position.y = -3
  bullet.add(trail)
  bullet.visible = false
  scene.add(bullet)

  function holsterRig(obj: THREE_NS.Object3D) {
    const r = new THREE.Group()
    const i = new THREE.Group()
    i.position.copy(PISTOL_OFFSET)
    i.add(obj)
    r.add(i)
    r.visible = false
    scene.add(r)
    return r
  }
  const iwbMats = kit.materials('black')
  const pocketMats = kit.materials('black')
  const holsters = {
    iwb: { rig: holsterRig(kit.buildIwbHolster(iwbMats)), mat: [iwbMats.kydex] },
    pocket: { rig: holsterRig(kit.buildPocketHolster(pocketMats)), mat: [pocketMats.coyote] },
  }

  // Soft contact shadow that follows the pistol.
  const shadowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128
    const x = c.getContext('2d')!; const g = x.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
  })()
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }))
  shadow.rotation.x = -Math.PI / 2
  scene.add(shadow)

  let vw = 0, vh = 0
  function resize() {
    vw = window.innerWidth; vh = window.innerHeight
    renderer.setSize(vw, vh, false)
    camera.aspect = vw / vh
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)
  audioWarm = () => { if (sfxOn()) warmAudio() }

  // ── interaction: drag to turn the pistol, click the trigger to fire ──
  const ray = new THREE.Raycaster()
  const ndc = new THREE.Vector2()
  const userRot = { x: 0, y: 0 }
  const tilt = { x: 0, y: 0 }
  const ptr = { x: -1, y: -1, type: 'mouse', dirty: false }
  let canPlay = false
  let drag: null | { x: number; y: number; moved: number; trigger: boolean; id: number } = null
  let lastTouch = 0
  let hover: 'none' | 'gun' | 'trigger' = 'none'
  let idleCalm = 1
  let fired = false
  let shakeAmp = 0
  const html = document.documentElement
  const setCursor = (c: '' | 'gun-grab' | 'gun-grabbing' | 'gun-aim') => { for (const k of ['gun-grab', 'gun-grabbing', 'gun-aim']) html.classList.toggle(k, k === c) }
  const trigBox = new THREE.Box3()
  const trigC = new THREE.Vector3()
  function trigScreen() {
    trigBox.setFromObject(fx.trigger).getCenter(trigC)
    trigC.project(camera)
    return { x: (trigC.x * 0.5 + 0.5) * vw, y: (-trigC.y * 0.5 + 0.5) * vh }
  }
  function pick(px: number, py: number) {
    ndc.set((px / vw) * 2 - 1, -(py / vh) * 2 + 1)
    ray.setFromCamera(ndc, camera)
    const hits = ray.intersectObject(pistol.root, true)
    const ts = trigScreen()
    const rad = Math.max(ptr.type === 'touch' ? 34 : 20, (1.9 * rig.scale.x) / (VIS_H / vh))
    const nearTrig = Math.hypot(px - ts.x, py - ts.y) < rad
    return { gun: hits.length > 0 || nearTrig, trigger: nearTrig || (hits.length > 0 && hits[0].object === fx.trigger) }
  }
  const isUi = (t: EventTarget | null) => !!(t as HTMLElement | null)?.closest?.('a, button, input, select, textarea, label, header, nav, summary')
  function onMove(e: PointerEvent) {
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.type = e.pointerType; ptr.dirty = true
    if (drag && e.pointerId === drag.id) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y
      drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy)
      if (drag.moved > 8 && !shot) {
        userRot.y += dx * 0.5
        userRot.x = Math.max(-40, Math.min(40, userRot.x + dy * 0.35))
        lastTouch = performance.now()
        fired = true // they found it: stop pulsing the hint
        setCursor('gun-grabbing')
      }
    }
  }
  function onDown(e: PointerEvent) {
    if (!canPlay || shot || e.button !== 0 || isUi(e.target)) return
    ptr.type = e.pointerType
    const p = pick(e.clientX, e.clientY)
    if (!p.gun) return
    drag = { x: e.clientX, y: e.clientY, moved: 0, trigger: p.trigger, id: e.pointerId }
    if (e.pointerType !== 'touch') { e.preventDefault(); document.body.style.userSelect = 'none' }
  }
  function onUp(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.id) return
    const d = drag
    drag = null
    document.body.style.userSelect = ''
    userRot.y = ((((userRot.y + 180) % 360) + 360) % 360) - 180
    if (d.trigger && d.moved < 8 && canPlay) fire()
    setCursor(hover === 'trigger' ? 'gun-aim' : hover === 'gun' ? 'gun-grab' : '')
  }
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerdown', onDown)
  window.addEventListener('pointerup', onUp)
  window.addEventListener('pointercancel', onUp)

  // ── the shot ──
  type Shot = { t0: number; pg: THREE_NS.Vector3; c: THREE_NS.Vector3; sx: number; sy: number; bang: boolean; hit: boolean; m0: THREE_NS.Vector3; aim: THREE_NS.Vector3 }
  let shot: Shot | null = null
  const BANG = 0.09, FLIGHT = 0.3, TAIL = 0.9
  const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
  const easeInOut = (t: number) => t * t * (3 - 2 * t)
  const UP = new THREE.Vector3(0, 1, 0)
  const qK = new THREE.Quaternion()
  const qKick = new THREE.Quaternion()
  const vA = new THREE.Vector3()

  function fire() {
    if (shot || !canPlay) return
    audioWarm()
    fired = true
    rig.updateMatrixWorld(true)
    const m0 = pistol.root.localToWorld(fx.muzzle.clone())
    const aim = new THREE.Vector3(1, 0, 0).transformDirection(pistol.root.matrixWorld)
    // The pistol fires where it points. Follow the barrel's line across the screen from the muzzle: that is the part
    // of the glass the bullet goes through, so that is where it breaks.
    const p0 = m0.clone().project(camera)
    const p1 = m0.clone().addScaledVector(aim, 30).project(camera)
    const mx = (p0.x * 0.5 + 0.5) * vw, my = (-p0.y * 0.5 + 0.5) * vh
    let dx = (p1.x - p0.x) * 0.5 * vw, dy = -(p1.y - p0.y) * 0.5 * vh
    const len = Math.hypot(dx, dy)
    const reach = Math.min(Math.max(Math.min(vw, vh) * 0.3, 150), 320)
    if (len > 8) { dx = (dx / len) * reach; dy = (dy / len) * reach } else { dx = 0; dy = 0 }
    const pad = Math.min(130, vw * 0.3)
    const top = ((document.querySelector('header') as HTMLElement | null)?.getBoundingClientRect().height ?? 70) + pad * 0.7
    const sx = Math.min(Math.max(mx + dx, pad), Math.max(pad, vw - pad))
    const sy = Math.min(Math.max(my + dy, top), Math.max(top, vh - pad))
    const target = new THREE.Vector3((sx / vw) * 2 - 1, -(sy / vh) * 2 + 1, 0.5).unproject(camera).sub(camera.position).normalize()
    const pg = camera.position.clone().addScaledVector(target, 9)
    shot = { t0: performance.now(), pg, c: m0.clone(), sx, sy, bang: false, hit: false, m0: m0.clone(), aim }
  }

  /** Aim swing, recoil and trigger/slide travel for the current moment of the shot (applied after the pose). */
  /** Seconds since the trigger was pulled (a test hook can pin it, so the sequence can be inspected frame by frame). */
  const shotTime = (now: number) => { const d = (window as any).__shotT; return typeof d === 'number' ? d : (now - shot!.t0) / 1000 }
  function shotPose(now: number) {
    let slideBack = 0, trigBack = 0
    if (shot) {
      const st = shotTime(now)
      const e = st - BANG
      if (e >= 0) {
        const kick = (1 - Math.exp(-e * 70)) * Math.exp(-e * 8)
        rig.position.addScaledVector(shot.aim, -kick * 1.2 * rig.scale.x)
        qKick.setFromAxisAngle(vA.crossVectors(shot.aim, UP).normalize(), 0.17 * kick)
        rig.quaternion.premultiply(qKick)
        slideBack = e < 0.04 ? e / 0.04 : Math.exp(-(e - 0.04) * 20)
      }
      trigBack = st < BANG ? easeOut(st / BANG) : e < 0.1 ? 1 : 1 - Math.min(1, (e - 0.1) / 0.14)
      if (st > BANG + FLIGHT + TAIL) { shot = null; bullet.visible = false; (window as any).__shotT = undefined }
    }
    return { slideBack, trigBack }
  }

  function pageShake(px: number) {
    if (reduced) return
    const hero = document.querySelector('.hero-grid') as HTMLElement | null
    hero?.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${px}px,${-px * 0.6}px)` }, { transform: `translate(${-px * 0.8}px,${px * 0.5}px)` }, { transform: `translate(${px * 0.45}px,${px * 0.3}px)` }, { transform: 'translate(0,0)' }], { duration: 280, easing: 'ease-out' })
  }

  function spawnCrack(x: number, y: number) {
    const host = glassEl.value
    if (!host) return
    while (host.children.length >= 3) host.firstElementChild?.remove()
    const wrap = document.createElement('div')
    wrap.className = 'crack-wrap'
    wrap.innerHTML = crackSvg(x, y, window.innerWidth, window.innerHeight)
    for (let n = 0; n < 12; n++) {
      const sh = document.createElement('i')
      sh.className = 'shard'
      const size = 7 + Math.random() * 22, ang = Math.random() * Math.PI * 2, dist = 25 + Math.random() * 85
      const tri = `${Math.random() * 30}% 0,100% ${Math.random() * 60}%,${30 + Math.random() * 40}% 100%`
      sh.style.cssText = `left:${x + Math.cos(ang) * Math.random() * 50}px;top:${y + Math.sin(ang) * Math.random() * 50}px;width:${size}px;height:${size * (0.6 + Math.random() * 0.8)}px;--dx:${Math.cos(ang) * dist}px;--dy:${Math.sin(ang) * dist * 0.5}px;--fall:${140 + Math.random() * 340}px;--rot:${(Math.random() - 0.5) * 600}deg;animation-delay:${Math.random() * 0.06}s;clip-path:polygon(${tri})`
      wrap.appendChild(sh)
    }
    host.appendChild(wrap)
    // The glass stays broken for five seconds, then clears.
    setTimeout(() => wrap.classList.add('out'), 5000)
    setTimeout(() => wrap.remove(), 6300)
    const fl = flashEl.value
    if (fl && !reduced) {
      fl.style.setProperty('--fx', `${x}px`); fl.style.setProperty('--fy', `${y}px`)
      fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on')
    }
    pageShake(11)
    shakeAmp = 0.8
    playGlass()
  }

  /** Everything that happens in the world after the trigger breaks: flash, bullet, casing, smoke, impact. */
  function updateFx(dt: number, now: number) {
    const s = rig.scale.x
    if (shot) {
      const st = shotTime(now)
      if (!shot.bang && st >= BANG) {
        shot.bang = true
        rig.updateMatrixWorld(true)
        shot.m0.copy(pistol.root.localToWorld(fx.muzzle.clone()))
        shot.aim.set(1, 0, 0).transformDirection(pistol.root.matrixWorld)
        shot.c.copy(shot.m0).addScaledVector(shot.aim, shot.pg.distanceTo(shot.m0) * 0.4)
        playShot()
        pageShake(5)
        shakeAmp = Math.max(shakeAmp, 0.3)
        // the flash and its light
        flash.visible = true
        // spent case flies out of the port, to the shooter's right and up
        const port = pistol.root.localToWorld(fx.port.clone())
        const cm = new THREE.Mesh(caseGeo, brassMat)
        cm.scale.setScalar(s * 0.9)
        cm.position.copy(port)
        scene.add(cm)
        const out = new THREE.Vector3(-0.35, 1.5, 1.9).transformDirection(pistol.root.matrixWorld)
        casings.push({ m: cm, v: out.multiplyScalar(42 * s), w: new THREE.Vector3((Math.random() - 0.5) * 30, (Math.random() - 0.5) * 30, 20 + Math.random() * 20), born: now })
        // smoke from the muzzle and a thin wisp from the port
        for (let n = 0; n < 9; n++) {
          const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0 }))
          const fromPort = n >= 7
          sp.position.copy(fromPort ? port : shot.m0)
          const v = shot.aim.clone().multiplyScalar(fromPort ? 1 : 5 + Math.random() * 9).multiplyScalar(s)
          v.add(new THREE.Vector3((Math.random() - 0.5) * 3, 1.2 + Math.random() * 2, (Math.random() - 0.5) * 3).multiplyScalar(s))
          scene.add(sp)
          puffs.push({ s: sp, v, born: now, life: 1.3 + Math.random() * 1.1, s0: (fromPort ? 0.8 : 1.4) * s, s1: (fromPort ? 2.4 : 5 + Math.random() * 3) * s, a: fromPort ? 0.3 : 0.55, spin: (Math.random() - 0.5) * 2 })
        }
        bullet.visible = true
      }
      if (shot.bang && !shot.hit) {
        const tau = Math.min(1, (st - BANG) / FLIGHT)
        const e = Math.pow(tau, 1.9), q = 1 - e
        bullet.position.set(0, 0, 0).addScaledVector(shot.m0, q * q).addScaledVector(shot.c, 2 * q * e).addScaledVector(shot.pg, e * e)
        vA.set(0, 0, 0).addScaledVector(shot.c.clone().sub(shot.m0), 2 * q).addScaledVector(shot.pg.clone().sub(shot.c), 2 * e).normalize()
        bullet.quaternion.setFromUnitVectors(UP, vA)
        bullet.rotateY(st * 60)
        bullet.scale.setScalar(s * 1.05)
        trail.scale.set(1, 0.6 + tau * 0.8, 1)
        if (tau >= 1) { shot.hit = true; bullet.visible = false; spawnCrack(shot.sx, shot.sy) }
      }
      // muzzle flash: a short, hard burst
      const fe = st - BANG
      if (fe >= 0 && fe < 0.13) {
        const k = 1 - fe / 0.13
        flash.scale.setScalar(10 * (0.5 + k * 0.6))
        flash.material.opacity = Math.min(1, k * 1.4)
        flash.material.rotation = Math.random() * Math.PI
        flame.visible = true
        flame.scale.set(0.6 + k * 0.7, 1 + k * 0.5, 1 + k * 0.5)
        ;(flame.material as THREE_NS.MeshBasicMaterial).opacity = 0.75 * k
        muzzleLight.intensity = 260 * k * k
      } else { flash.visible = false; flame.visible = false; muzzleLight.intensity = 0 }
    }
    // smoke
    for (let n = puffs.length - 1; n >= 0; n--) {
      const p = puffs[n]
      const age = (now - p.born) / 1000
      if (age >= p.life) { scene.remove(p.s); (p.s.material as THREE_NS.Material).dispose(); puffs.splice(n, 1); continue }
      const k = age / p.life
      p.s.position.addScaledVector(p.v, dt)
      p.v.multiplyScalar(Math.exp(-dt * 1.6))
      p.s.scale.setScalar(p.s0 + (p.s1 - p.s0) * Math.sqrt(k))
      ;(p.s.material as THREE_NS.SpriteMaterial).opacity = p.a * Math.min(1, age * 14) * (1 - k) * (1 - k)
      ;(p.s.material as THREE_NS.SpriteMaterial).rotation += p.spin * dt
    }
    // spent casings
    for (let n = casings.length - 1; n >= 0; n--) {
      const c = casings[n]
      const age = (now - c.born) / 1000
      if (age > 1.8) { scene.remove(c.m); casings.splice(n, 1); continue }
      c.v.y -= 140 * s * dt
      c.m.position.addScaledVector(c.v, dt)
      c.m.rotation.x += c.w.x * dt; c.m.rotation.y += c.w.y * dt; c.m.rotation.z += c.w.z * dt
    }
    // camera shake
    shakeAmp *= Math.exp(-dt * 9)
    camera.position.x = shakeAmp > 0.01 ? (Math.random() - 0.5) * shakeAmp : 0
    camera.position.y = shakeAmp > 0.01 ? (Math.random() - 0.5) * shakeAmp : 0
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const tmp = new THREE.Vector3()
  const smooth: Pose = { x: 0, y: 0, w: 0, rx: 0, ry: 0, rz: 0, fit: 0, explode: 0, dot: 0, idle: 0, oy: 0 }
  let first = true

  function readPose(d: HTMLElement, r: DOMRect): Pose {
    return {
      x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width,
      rx: num(d, 'rx'), ry: num(d, 'ry'), rz: num(d, 'rz'), fit: vw < 700 ? num(d, 'fitM', num(d, 'fit', 0.9)) : num(d, 'fit', 0.9),
      explode: num(d, 'explode'), dot: num(d, 'dot'), idle: num(d, 'idle'),
      oy: ((vw < 700 ? num(d, 'oyM', num(d, 'oy')) : num(d, 'oy')) / 100) * vh,
    }
  }

  function applyPose(target: THREE_NS.Object3D, p: Pose) {
    const u = VIS_H / vh
    target.position.set((p.x - (vw < 700 ? p.explode * vw * 0.07 : 0) - vw / 2) * u, -(p.y - vh / 2) * u, 0)
    target.rotation.set(THREE.MathUtils.degToRad(p.rx), THREE.MathUtils.degToRad(p.ry), THREE.MathUtils.degToRad(p.rz))
    const byWidth = (p.fit * p.w * u) / GUN_LEN
    // Keep the whole (exploded) gun below the header and above the bottom edge of the screen.
    const headerPx = (document.querySelector('header') as HTMLElement | null)?.getBoundingClientRect().height ?? 72
    const room = 2 * Math.max(60, vh / 2 - headerPx - 18)
    const byHeight = (Math.min(room / 1.12, vh * (vw < 700 ? 0.46 : 0.8)) * u) / heightOf(p.explode)
    target.scale.setScalar(Math.max(0.001, Math.min(byWidth, byHeight)))
  }

  const t0 = performance.now()
  // Overall height of the gun in local units (assembled → exploded), used to keep it inside the viewport.
  const heightOf = (explode: number) => 15.2 + explode * 15.5
  const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
  const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
  let last = performance.now()
  let alphaS = 0
  function frame() {
    raf = requestAnimationFrame(frame)
    const now = performance.now()
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
    last = now
    const docks = [...document.querySelectorAll<HTMLElement>('[data-dock]')]
    if (!docks.length) { visible.value = false; return }
    const rects = docks.map((d) => d.getBoundingClientRect())
    const centers = rects.map((r) => r.top + r.height / 2)
    const vc = vh / 2

    // The pistol is held on the centre line of the screen while the page scrolls underneath it. Between two docks it blends
    // rotation, size, exploded state and sideways position; it lands exactly in a dock when that dock reaches the centre.
    const sY = window.scrollY
    let i = 0
    while (i < docks.length - 1 && centers[i + 1] <= vc) i++
    const j = Math.min(i + 1, docks.length - 1)
    const a = readPose(docks[i], rects[i])
    const b = readPose(docks[j], rects[j])
    let tLin = 0
    let y = a.y
    if (i !== j) {
      if (i === 0) {
        // Leaving the hero: it starts where it sits in the hero, then glides to the middle of the screen and stays there.
        tLin = clamp01(sY / Math.max(1, centers[1] + sY - vc))
        y = lerp(a.y + sY, vc, smoother(clamp01(sY / (vh * 0.45))))
      } else {
        tLin = clamp01((vc - centers[i]) / Math.max(1, centers[j] - centers[i]))
        y = vc
      }
    }
    const t = smoother(tLin)
    const target: Pose = {
      x: lerp(a.x, b.x, t), y, w: lerp(a.w, b.w, t), rx: lerp(a.rx, b.rx, t), ry: lerp(a.ry, b.ry, t),
      rz: lerp(a.rz, b.rz, t), fit: lerp(a.fit, b.fit, t), explode: lerp(a.explode, b.explode, t), dot: lerp(a.dot, b.dot, t),
      idle: lerp(a.idle, b.idle, t), oy: lerp(a.oy, b.oy, t),
    }

    // Frame-rate independent smoothing: rotation, size and state glide, position tracks the page almost 1:1.
    const kr = first ? 1 : 1 - Math.exp(-dt * 9)
    const kp = first ? 1 : 1 - Math.exp(-dt * 24)
    for (const key of ['rx', 'ry', 'rz', 'fit', 'explode', 'dot', 'idle', 'oy'] as const) smooth[key] = lerp(smooth[key], target[key], kr)
    for (const key of ['x', 'y', 'w'] as const) smooth[key] = lerp(smooth[key], target[key], kp)

    // The pistol stays on screen for the whole journey, from the first dock to the last, not only while a dock is visible.
    const onScreen = (vc >= centers[0] && vc <= centers[docks.length - 1]) || rects.some((r) => r.bottom > -vh * 0.2 && r.top < vh * 1.2)
    // Always fully opaque; only hidden when no dock is anywhere near the viewport.
    alphaS = first ? (onScreen ? 1 : 0) : lerp(alphaS, onScreen ? 1 : 0, 1 - Math.exp(-dt * 10))
    first = false
    if (rootEl.value) rootEl.value.style.opacity = String(alphaS)
    visible.value = onScreen
    if (!onScreen || alphaS < 0.01) return

    const time = (performance.now() - t0) / 1000
    const pose = { ...smooth }
    // The hero pistol can be played with only while the page is still at the top.
    canPlay = i === 0 && sY < vh * 0.12
    idleCalm = lerp(idleCalm, drag || shot || performance.now() - lastTouch < 1800 ? 0 : 1, 1 - Math.exp(-dt * 4))
    if (!reduced && pose.idle > 0) {
      pose.ry += Math.sin(time * 0.6) * 10 * pose.idle * idleCalm
      pose.rx += Math.sin(time * 0.9) * 2.5 * pose.idle * idleCalm
      pose.y += Math.sin(time * 1.1) * 6 * pose.idle * idleCalm
    }
    // The user's own turn (drag) and a gentle lean towards the cursor. Both ease back to rest.
    const quiet = !drag && performance.now() - lastTouch > 1800
    if (!canPlay || quiet) { const kk = 1 - Math.exp(-dt * (canPlay ? 0.9 : 7)); userRot.x -= userRot.x * kk; userRot.y -= userRot.y * kk }
    const leanOn = canPlay && ptr.type === 'mouse' && !drag && !shot && ptr.x >= 0
    const kt = 1 - Math.exp(-dt * 5)
    tilt.y = lerp(tilt.y, leanOn ? (ptr.x / vw - 0.5) * 2 * 9 : 0, kt)
    tilt.x = lerp(tilt.x, leanOn ? (ptr.y / vh - 0.5) * 2 * 4.5 : 0, kt)
    pose.ry += userRot.y + tilt.y
    pose.rx += userRot.x + tilt.x
    pose.y += pose.oy
    applyPose(rig, pose)
    // Exploded assemblies are taller than the assembled gun: re-centre them on the pivot.
    inner.position.set(PISTOL_OFFSET.x, PISTOL_OFFSET.y + pose.explode * 0.85, 0)
    const sp = shotPose(now)

    // Exploded view.
    for (const [key, part] of Object.entries(pistol.parts)) {
      const off = pistol.explode[key as keyof typeof pistol.explode]
      part.position.copy(off).multiplyScalar(pose.explode)
    }
    // slide (and the optic bolted to it) cycle back; the trigger blade travels with the finger
    pistol.parts.slide.position.x -= sp.slideBack * 1.75
    pistol.parts.optic.position.x -= sp.slideBack * 1.75
    pistol.parts.barrel.position.x -= sp.slideBack * 0.3
    fx.trigger.position.x = -sp.trigBack * 0.5
    // Callouts: a pin on each part, a leader line, and the cards stacked in one tidy column to the right of the gun.
    rig.updateMatrixWorld(true)
    const o = Math.max(0, (pose.explode - 0.6) / 0.4)
    const pins = labels.map((l) => {
      tmp.copy(pistol.anchors[l.key]).add(pistol.explode[l.key as keyof typeof pistol.explode].clone().multiplyScalar(pose.explode))
      inner.localToWorld(tmp)
      tmp.project(camera)
      return { x: (tmp.x * 0.5 + 0.5) * vw, y: (-tmp.y * 0.5 + 0.5) * vh }
    })
    tmp.set(9.2, 0, 0)
    inner.localToWorld(tmp)
    tmp.project(camera)
    const frontX = (tmp.x * 0.5 + 0.5) * vw
    const cardW = Math.max(...labelEls.value.map((n) => n.offsetWidth || 0), 120)
    const cardH = (labelEls.value[0]?.offsetHeight || 44) + (vw < 700 ? 6 : 10)
    const colX = Math.min(Math.max(frontX, ...pins.map((p) => p.x)) + (vw < 700 ? 22 : 44), vw - cardW - 10)
    const order = pins.map((p, n2) => n2).sort((p, q) => pins[p].y - pins[q].y)
    const ys: number[] = []
    order.forEach((idx, k) => { ys[idx] = k === 0 ? pins[idx].y : Math.max(pins[idx].y, ys[order[k - 1]] + cardH) })
    const over = Math.max(...ys.map((y) => y + cardH / 2)) - (vh - 12)
    if (over > 0) order.forEach((idx) => { ys[idx] -= over })
    labels.forEach((l, n2) => {
      const card = labelEls.value[n2], pin = pinEls.value[n2], line = lineEls.value[n2]
      if (!card || !pin || !line) return
      card.style.transform = `translate(${colX}px, ${ys[n2] - card.offsetHeight / 2}px)`
      card.style.opacity = String(o)
      pin.style.transform = `translate(${pins[n2].x}px, ${pins[n2].y}px)`
      pin.style.opacity = String(o)
      line.setAttribute('points', `${pins[n2].x},${pins[n2].y} ${colX - 26},${pins[n2].y} ${colX},${ys[n2]}`)
      line.style.opacity = String(o)
    })

    // Red dot brightness.
    if (dotGlow) {
      const s = 0.9 + pose.dot * 2.4 + (reduced ? 0 : Math.sin(time * 3) * 0.08 * pose.dot)
      dotGlow.scale.set(s, s, 1)
    }

    // A holster rides with the pistol and is drawn only once the pose has (almost) become that holster's pose.
    for (const [kind, h] of Object.entries(holsters)) {
      const idx = docks.findIndex((d) => d.dataset.holster === kind)
      const weight = idx < 0 ? 0 : idx === i ? 1 - t : idx === j ? t : 0
      const op = clamp01((weight - 0.55) / 0.25)
      h.rig.visible = op > 0.01
      if (h.rig.visible) {
        applyPose(h.rig, pose)
        h.mat.forEach((m) => (m.opacity = 1))
      }
    }

    // Contact shadow under the pistol (hidden when it's in a holster or exploded).
    const box = new THREE.Box3().setFromObject(pistol.root)
    shadow.position.set(rig.position.x, box.min.y - 0.6, 0)
    const sw = (box.max.x - box.min.x) * 1.1
    shadow.scale.set(sw, sw * 0.35, 1)
    ;(shadow.material as THREE_NS.MeshBasicMaterial).opacity = Math.max(0, pose.idle) * (1 - pose.explode)

    // effects, hover feedback and the on-screen hints
    updateFx(dt, now)
    if (ptr.dirty) {
      ptr.dirty = false
      if (canPlay && !drag && !shot && ptr.type === 'mouse') {
        const hit = pick(ptr.x, ptr.y)
        hover = hit.trigger ? 'trigger' : hit.gun ? 'gun' : 'none'
        setCursor(hover === 'trigger' ? 'gun-aim' : hover === 'gun' ? 'gun-grab' : '')
      } else if (!canPlay) { hover = 'none'; setCursor('') }
    }
    if (hintEl.value) {
      const ts = trigScreen()
      hintEl.value.style.transform = `translate(${ts.x}px, ${ts.y}px)`
      hintEl.value.style.opacity = canPlay && !fired && !shot && pose.explode < 0.05 ? '1' : '0'
    }
    if (coachEl.value) {
      tmp.set(shadow.position.x, shadow.position.y, 0).project(camera)
      coachEl.value.style.transform = `translate(${(tmp.x * 0.5 + 0.5) * vw}px, ${Math.min(vh - 70, (-tmp.y * 0.5 + 0.5) * vh + 18)}px)`
      coachEl.value.style.opacity = canPlay && !shot ? '1' : '0'
      coachEl.value.style.pointerEvents = canPlay ? 'auto' : 'none'
    }

    renderer.render(scene, camera)
  }
  frame()
  emit('ready')

  dispose = () => {
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', resize)
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerdown', onDown)
    window.removeEventListener('pointerup', onUp)
    window.removeEventListener('pointercancel', onUp)
    setCursor('')
    document.body.style.userSelect = ''
    renderer.dispose()
    scene.traverse((o: any) => { o.geometry?.dispose?.(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: any) => m?.dispose?.()) })
  }
}

onBeforeUnmount(() => {
  unmounted = true
  dispose()
})
</script>

<template>
  <div ref="rootEl" class="gun3d" :class="{ on: visible }" aria-hidden="true">
    <canvas ref="canvas" />
    <span ref="hintEl" class="hint"><i /><i /><b>{{ touchy ? 'Tap the trigger' : 'Pull the trigger' }}</b></span>
    <div ref="coachEl" class="coach"><span>Drag to turn it. Click the trigger to fire.</span><button type="button" class="sfx" :aria-pressed="sound" :title="sound ? 'Sound on' : 'Sound off'" @click="toggleSound">
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" /><path v-if="sound" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /><path v-else d="M16 9l6 6M22 9l-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg>
    </button></div>
    <svg class="leaders" aria-hidden="true"><polyline v-for="(l, i) in labels" :key="l.key" :ref="(e) => { if (e) lineEls[i] = e as SVGPolylineElement }" fill="none" /></svg>
    <span v-for="(l, i) in labels" :key="'p' + l.key" :ref="(e) => { if (e) pinEls[i] = e as HTMLElement }" class="pin" />
    <div v-for="(l, i) in labels" :key="l.key" :ref="(e) => { if (e) labelEls[i] = e as HTMLElement }" class="card">
      <strong>{{ l.t }}</strong><small>{{ l.d }}</small>
    </div>
    <Teleport to="body">
      <div ref="flashEl" class="shot-flash" aria-hidden="true" />
      <div ref="glassEl" class="glass" aria-hidden="true" />
    </Teleport>
  </div>
</template>

<style scoped>
.gun3d { position: fixed; inset: 0; z-index: 4; pointer-events: none; opacity: 0; }
canvas { width: 100%; height: 100%; display: block; }
.leaders { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.leaders polyline { stroke: var(--fde); stroke-width: 1; opacity: 0; stroke-linejoin: round; }
.pin { position: absolute; left: 0; top: 0; width: 9px; height: 9px; margin: -4.5px 0 0 -4.5px; border-radius: 50%; border: 2px solid var(--fde); background: var(--steel-950); opacity: 0; will-change: transform, opacity; }
.card { position: absolute; left: 0; top: 0; opacity: 0; display: grid; gap: .1rem; padding: .4rem .7rem; background: var(--glass); border-left: 2px solid var(--fde); white-space: nowrap; will-change: transform, opacity; }
.card strong { font-family: var(--font-display); font-weight: 700; font-size: 1.05rem; line-height: 1.1; }
.card small { color: var(--steel-300); font-size: .78rem; }
@media (max-width: 700px) { .card { padding: .3rem .55rem; } .card small { display: none; } .card strong { font-size: .88rem; } }
.hint { position: absolute; left: 0; top: 0; width: 0; height: 0; opacity: 0; transition: opacity .35s; will-change: transform; }
.hint i { position: absolute; left: -16px; top: -16px; width: 32px; height: 32px; border-radius: 50%; border: 2px solid var(--dot); animation: ping 1.8s var(--ease) infinite; }
.hint i + i { animation-delay: .9s; }
.hint b { position: absolute; left: 24px; top: -11px; white-space: nowrap; font-family: var(--font-display); font-weight: 700; font-size: .95rem; letter-spacing: .03em; padding: .15rem .55rem; background: var(--glass); border-left: 2px solid var(--dot); }
@keyframes ping { 0% { transform: scale(.35); opacity: .95; } 80%, 100% { transform: scale(1.5); opacity: 0; } }
.coach { position: absolute; left: 0; top: 0; display: flex; align-items: center; gap: .6rem; margin-left: -150px; width: 300px; justify-content: center; opacity: 0; transition: opacity .3s; font-size: .8rem; color: var(--steel-300); will-change: transform; }
.sfx { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; border: 1px solid var(--steel-600); background: var(--glass); color: var(--bone-dim); padding: 0; }
.sfx:hover { color: var(--fde); border-color: var(--fde); }
@media (max-width: 700px) { .coach { display: none; } .hint b { left: -60px; top: 22px; } }
</style>

<style>
/* the broken-glass layer lives on <body>, above the header */
html.gun-grab, html.gun-grab * { cursor: grab !important; }
html.gun-grabbing, html.gun-grabbing * { cursor: grabbing !important; }
html.gun-aim, html.gun-aim * { cursor: crosshair !important; }
.glass { position: fixed; inset: 0; z-index: 80; pointer-events: none; overflow: hidden; }
.crack-wrap { position: absolute; inset: 0; transition: opacity 1.2s ease; }
.crack-wrap.out { opacity: 0; }
.crack-wrap svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.crack .d { stroke-dasharray: 1; stroke-dashoffset: 1; stroke-linecap: butt; animation: crack-draw .22s cubic-bezier(.2, .7, .2, 1) both; }
.crack .light .m { stroke-width: 1.3; }
.crack .light .f { stroke-width: .8; opacity: .85; }
.crack .shadow .m { stroke-width: 2.6; }
.crack .shadow .f { stroke-width: 1.7; }
.crack .facets, .crack .crater, .crack .whiten { animation: crack-fade .3s ease-out both; }
@keyframes crack-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes crack-fade { from { opacity: 0; } to { opacity: 1; } }
.shard { position: absolute; background: linear-gradient(135deg, rgba(255, 255, 255, .9), rgba(185, 215, 235, .35)); filter: drop-shadow(0 1px 1px rgba(0, 0, 0, .45)); animation: shard 1.25s cubic-bezier(.3, .1, .6, 1) both; }
@keyframes shard { 0% { transform: translate(0, 0) rotate(0); opacity: 1; } 100% { transform: translate(var(--dx), calc(var(--dy) + var(--fall))) rotate(var(--rot)); opacity: 0; } }
.shot-flash { position: fixed; inset: 0; z-index: 79; pointer-events: none; opacity: 0; background: radial-gradient(circle at var(--fx, 50%) var(--fy, 50%), rgba(255, 255, 255, .95), rgba(255, 255, 255, .3) 30%, transparent 62%); }
.shot-flash.on { animation: shot-flash .24s ease-out; }
@keyframes shot-flash { 0% { opacity: 1; } 100% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .shard { display: none; } }
</style>
