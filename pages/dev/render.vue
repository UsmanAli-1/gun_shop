<script setup lang="ts">
// Dev-only product renderer: /dev/render?kind=pistol&finish=black&yaw=-25&pitch=12
// scripts/render-products.mjs screenshots this page into public/renders/*.webp
definePageMeta({ layout: false })
if (!import.meta.dev) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
useHead({ meta: [{ name: 'robots', content: 'noindex' }], style: [{ innerHTML: 'html,body{background:transparent!important}' }] })
const route = useRoute()
const canvas = ref<HTMLCanvasElement>()
onMounted(async () => {
  const THREE = await import('three')
  const { createStudio, centerObject } = await import('~/utils/three/studio')
  const { buildProduct } = await import('~/utils/three/kit')
  const W = Number(route.query.w || 1200), H = Number(route.query.h || 900)
  const el = canvas.value!
  el.width = W; el.height = H
  const { renderer, scene } = createStudio(el, { dpr: 1 })
  renderer.setSize(W, H, false)
  const obj = buildProduct(String(route.query.kind || 'pistol'), (route.query.finish as any) || 'black')
  const pivot = new THREE.Group()
  pivot.add(obj)
  const size = centerObject(obj)
  pivot.rotation.set(THREE.MathUtils.degToRad(Number(route.query.pitch ?? 10)), THREE.MathUtils.degToRad(Number(route.query.yaw ?? -28)), THREE.MathUtils.degToRad(Number(route.query.roll ?? 0)))
  scene.add(pivot)
  const cam = new THREE.PerspectiveCamera(22, W / H, 1, 1000)
  const box = new THREE.Box3().setFromObject(pivot)
  const s = box.getSize(new THREE.Vector3())
  const fitH = s.y / (2 * Math.tan(THREE.MathUtils.degToRad(11)))
  const fitW = s.x / (2 * Math.tan(THREE.MathUtils.degToRad(11)) * (W / H))
  const dist = Math.max(fitH, fitW) * Number(route.query.pad || 1.22) + s.z / 2
  cam.position.set(0, 0, dist)
  cam.lookAt(0, 0, 0)
  renderer.render(scene, cam)
  ;(window as any).__ready = true
})
</script>
<template>
  <canvas ref="canvas" style="display:block;background:transparent" />
</template>
