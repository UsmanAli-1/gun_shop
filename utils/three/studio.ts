import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/** Renderer + studio lighting shared by the hero and the product renderer. */
export function createStudio(canvas: HTMLCanvasElement, opts: { alpha?: boolean; dpr?: number; exposure?: number } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: opts.alpha ?? true, powerPreference: 'high-performance', preserveDrawingBuffer: false })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.dpr ?? 1.75))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = opts.exposure ?? 1.05
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const env = new RoomEnvironment()
  // Long soft-box strips: on a rounded metal shoulder they reflect as the crisp highlight bands you see in product photos.
  const strip = (w: number, h: number, d: number, x: number, y: number, z: number, power: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(power) }))
    m.position.set(x, y, z)
    env.add(m)
  }
  strip(8, 0.3, 0.6, 0, 6.3, 1.2, 4)
  strip(0.35, 4.6, 0.6, -4.6, 3.4, 2.4, 3)
  strip(0.35, 3.6, 0.6, 4.6, 3.2, -2.2, 2.5)
  scene.environment = pmrem.fromScene(env, 0.04).texture
  scene.environmentIntensity = 1.0

  // Key, rim and fill: a classic product-shot setup.
  const key = new THREE.DirectionalLight('#fff3e2', 3.4)
  key.position.set(-14, 22, 26)
  const rim = new THREE.DirectionalLight('#c9dcff', 5.5)
  rim.position.set(20, 10, -24)
  const warm = new THREE.DirectionalLight('#ffd9b0', 0.5)
  warm.position.set(18, -12, 10)
  const fill = new THREE.HemisphereLight('#c9d2db', '#1a1612', 0.35)
  const top = new THREE.SpotLight('#ffffff', 900, 120, 0.5, 0.6)
  top.position.set(0, 45, 12)
  scene.add(top)
  scene.add(key, rim, warm, fill)

  return { renderer, scene, lights: { key, rim, warm, fill } }
}

/** Fit an object inside the camera frustum, centred at the origin. */
export function centerObject(obj: THREE.Object3D) {
  const box = new THREE.Box3().setFromObject(obj)
  const c = box.getCenter(new THREE.Vector3())
  obj.position.sub(c)
  return box.getSize(new THREE.Vector3())
}
