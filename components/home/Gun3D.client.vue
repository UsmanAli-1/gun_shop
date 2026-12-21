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
 */
import type * as THREE_NS from 'three'

const emit = defineEmits<{ ready: []; fail: [] }>()
const canvas = ref<HTMLCanvasElement>()
const visible = ref(false)

const labels = [
  { key: 'optic', t: 'Ember micro dot', d: '3 MOA, motion wake' },
  { key: 'slide', t: 'Nitrided slide', d: 'Front and rear serrations' },
  { key: 'barrel', t: 'Match barrel', d: 'TiN coated, 3.9 in' },
  { key: 'spring', t: 'Captured spring', d: 'Flat-wire, 18 lb' },
  { key: 'frame', t: 'Polymer frame', d: 'Stippled grip, 18° angle' },
  { key: 'magazine', t: 'Steel-lined mag', d: '15 rounds, witness holes' },
]
const labelEls = ref<HTMLElement[]>([])

let raf = 0
let dispose = () => {}

type Pose = { x: number; y: number; w: number; rx: number; ry: number; rz: number; fit: number; explode: number; dot: number; idle: number }
const num = (el: HTMLElement, k: string, d = 0) => (el.dataset[k] !== undefined ? Number(el.dataset[k]) : d)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => t * t * (3 - 2 * t)

let unmounted = false
onMounted(() => {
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

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const tmp = new THREE.Vector3()
  const smooth: Pose = { x: 0, y: 0, w: 0, rx: 0, ry: 0, rz: 0, fit: 0, explode: 0, dot: 0, idle: 0 }
  let first = true

  function readPose(d: HTMLElement, r: DOMRect): Pose {
    return {
      x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width,
      rx: num(d, 'rx'), ry: num(d, 'ry'), rz: num(d, 'rz'), fit: vw < 700 ? num(d, 'fitM', num(d, 'fit', 0.9)) : num(d, 'fit', 0.9),
      explode: num(d, 'explode'), dot: num(d, 'dot'), idle: num(d, 'idle'),
    }
  }

  function applyPose(target: THREE_NS.Object3D, p: Pose) {
    const u = VIS_H / vh
    target.position.set((p.x - vw / 2) * u, -(p.y - vh / 2) * u, 0)
    target.rotation.set(THREE.MathUtils.degToRad(p.rx), THREE.MathUtils.degToRad(p.ry), THREE.MathUtils.degToRad(p.rz))
    target.scale.setScalar(Math.max(0.001, (p.fit * p.w * u) / GUN_LEN))
  }

  const t0 = performance.now()
  function frame() {
    raf = requestAnimationFrame(frame)
    const docks = [...document.querySelectorAll<HTMLElement>('[data-dock]')]
    if (!docks.length) { visible.value = false; return }
    const rects = docks.map((d) => d.getBoundingClientRect())
    const centers = rects.map((r) => r.top + r.height / 2)
    const vc = vh / 2

    let i = 0
    while (i < docks.length - 1 && centers[i + 1] <= vc) i++
    const j = Math.min(i + 1, docks.length - 1)
    const span = centers[j] - centers[i]
    const t = i === j || span <= 0 ? 0 : ease(Math.min(1, Math.max(0, (vc - centers[i]) / span)))
    const a = readPose(docks[i], rects[i])
    const b = readPose(docks[j], rects[j])
    const target: Pose = {
      x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), rx: lerp(a.rx, b.rx, t), ry: lerp(a.ry, b.ry, t),
      rz: lerp(a.rz, b.rz, t), fit: lerp(a.fit, b.fit, t), explode: lerp(a.explode, b.explode, t), dot: lerp(a.dot, b.dot, t), idle: lerp(a.idle, b.idle, t),
    }
    // Before the first dock / after the last, ride along with it.
    if (vc < centers[0]) Object.assign(target, a)

    // Light smoothing so wheel steps feel continuous; position is not smoothed (it must track the page).
    const k = first ? 1 : 0.16
    for (const key of ['rx', 'ry', 'rz', 'fit', 'explode', 'dot', 'idle'] as const) smooth[key] = lerp(smooth[key], target[key], k)
    smooth.x = target.x; smooth.y = target.y; smooth.w = target.w
    first = false

    const onScreen = rects.some((r) => r.bottom > -vh * 0.2 && r.top < vh * 1.2)
    visible.value = onScreen
    if (!onScreen) return

    const time = (performance.now() - t0) / 1000
    const pose = { ...smooth }
    if (!reduced && pose.idle > 0) {
      pose.ry += Math.sin(time * 0.6) * 10 * pose.idle
      pose.rx += Math.sin(time * 0.9) * 2.5 * pose.idle
      pose.y += Math.sin(time * 1.1) * 6 * pose.idle
    }
    applyPose(rig, pose)

    // Exploded view.
    for (const [key, part] of Object.entries(pistol.parts)) {
      const off = pistol.explode[key as keyof typeof pistol.explode]
      part.position.copy(off).multiplyScalar(pose.explode)
    }
    // Labels follow their part.
    rig.updateMatrixWorld(true)
    labels.forEach((l, n) => {
      const node = labelEls.value[n]
      if (!node) return
      const anchor = pistol.anchors[l.key].clone().add(pistol.explode[l.key as keyof typeof pistol.explode].clone().multiplyScalar(pose.explode))
      tmp.copy(anchor)
      inner.localToWorld(tmp)
      tmp.project(camera)
      const sx = (tmp.x * 0.5 + 0.5) * vw
      const sy = (-tmp.y * 0.5 + 0.5) * vh
      const o = Math.max(0, (pose.explode - 0.6) / 0.4)
      node.style.transform = `translate(${sx}px, ${sy}px)`
      node.style.opacity = String(o)
    })

    // Red dot brightness.
    if (dotGlow) {
      const s = 0.9 + pose.dot * 2.4 + (reduced ? 0 : Math.sin(time * 3) * 0.08 * pose.dot)
      dotGlow.scale.set(s, s, 1)
    }

    // Holsters sit on their own docks and fade with distance from the centre line.
    for (const [kind, h] of Object.entries(holsters)) {
      const idx = docks.findIndex((d) => d.dataset.holster === kind)
      if (idx < 0) { h.rig.visible = false; continue }
      const dist = Math.abs(centers[idx] - vc)
      const op = 1 - Math.min(1, Math.max(0, (dist - vh * 0.35) / (vh * 0.4)))
      h.rig.visible = op > 0.01
      if (h.rig.visible) {
        applyPose(h.rig, readPose(docks[idx], rects[idx]))
        h.mat.forEach((m) => (m.opacity = op))
      }
    }

    // Contact shadow under the pistol (hidden when it's in a holster or exploded).
    const box = new THREE.Box3().setFromObject(pistol.root)
    shadow.position.set(rig.position.x, box.min.y - 0.6, 0)
    const sw = (box.max.x - box.min.x) * 1.1
    shadow.scale.set(sw, sw * 0.35, 1)
    ;(shadow.material as THREE_NS.MeshBasicMaterial).opacity = Math.max(0, pose.idle) * (1 - pose.explode)

    renderer.render(scene, camera)
  }
  frame()
  emit('ready')

  dispose = () => {
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', resize)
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
  <div class="gun3d" :class="{ on: visible }" aria-hidden="true">
    <canvas ref="canvas" />
    <div v-for="(l, i) in labels" :key="l.key" :ref="(e) => { if (e) labelEls[i] = e as HTMLElement }" class="lbl">
      <span class="pin" />
      <span class="txt"><strong>{{ l.t }}</strong><small>{{ l.d }}</small></span>
    </div>
  </div>
</template>

<style scoped>
.gun3d { position: fixed; inset: 0; z-index: 4; pointer-events: none; opacity: 0; transition: opacity .4s; }
.gun3d.on { opacity: 1; }
canvas { width: 100%; height: 100%; display: block; }
.lbl { position: absolute; left: 0; top: 0; opacity: 0; display: flex; align-items: center; gap: .6rem; will-change: transform, opacity; }
.pin { width: 9px; height: 9px; border-radius: 50%; border: 2px solid var(--fde); background: var(--steel-950); margin-left: -4.5px; flex: none; }
.txt { display: grid; padding: .35rem .6rem; background: rgba(14, 17, 21, .78); border-left: 2px solid var(--fde); backdrop-filter: blur(6px); white-space: nowrap; }
.txt strong { font-family: var(--font-display); font-weight: 700; font-size: 1.05rem; line-height: 1.1; }
.txt small { color: var(--steel-300); font-size: .78rem; }
@media (max-width: 700px) { .txt small { display: none; } .txt strong { font-size: .9rem; } }
</style>
