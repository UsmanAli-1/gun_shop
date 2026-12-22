<script setup lang="ts">
import type { Media } from '~~/server/data/catalog'
import { renders, type PhotoKey, type RenderKey } from '~/utils/media'
// One gallery entry: a real photo fills the frame; a 3D render sits on a lit studio plate.
const props = withDefaults(defineProps<{ media?: Media; sizes?: string; eager?: boolean; alt: string }>(), { sizes: '(max-width: 700px) 100vw, 400px' })
const isRender = computed(() => !!props.media?.render)
</script>

<template>
  <div class="pm" :class="{ render: isRender }">
    <img v-if="isRender" :src="renders[media!.render as RenderKey]" :alt="alt" :loading="eager ? 'eager' : 'lazy'" decoding="async" width="1200" height="900" />
    <!-- The whole photo is shown (contain); a blurred copy of it fills the rest of the frame. -->
    <template v-else-if="media?.photo">
      <Photo class="fill" :name="media.photo as PhotoKey" sizes="80px" alt="" aria-hidden="true" />
      <Photo class="whole" fit="contain" :name="media.photo as PhotoKey" :sizes="sizes" :eager="eager" :alt="alt" />
    </template>
  </div>
</template>

<style scoped>
.pm { position: relative; width: 100%; height: 100%; overflow: hidden; background: var(--steel-850); }
.pm.render { background: radial-gradient(70% 70% at 50% 42%, #333c46 0%, #1e242b 55%, #14181d 100%); }
.pm.render::after { content: ''; position: absolute; left: 18%; right: 18%; bottom: 13%; height: 7%; background: radial-gradient(closest-side, rgba(0,0,0,.55), transparent); pointer-events: none; }
.pm.render img { position: relative; z-index: 1; width: 100%; height: 100%; object-fit: contain; padding: 6%; }
.pm :deep(.photo) { transition: transform .8s var(--ease); }
.pm :deep(.photo.fill) { position: absolute; inset: 0; filter: blur(26px) saturate(1.1) brightness(.7); transform: scale(1.25) !important; }
.pm :deep(.photo.whole) { position: relative; z-index: 1; }
</style>
